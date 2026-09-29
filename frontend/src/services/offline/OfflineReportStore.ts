/**
 * OfflineReportStore: IndexedDB-backed persistence for offline disease reports.
 * 
 * Guarantees zero data loss in disconnected rural environments.
 * Stores queued reports with stable clientReportId for server-side idempotency.
 * NOTE: NEVER stores passwords, JWT tokens, or authentication secrets.
 */

export type QueuedReportStatus = 'PENDING' | 'SYNCING' | 'SYNCED' | 'FAILED';

export interface QueuedDiseaseReport {
  clientReportId: string;
  createdAt: string; // ISO 8601 timestamp
  status: QueuedReportStatus;
  retryCount: number;
  lastAttemptAt?: string;
  lastError?: string;
  payload: {
    animalId: string;
    animalName: string;
    animalType: string;
    symptoms: string[];
    description: string;
    photoUrl?: string;
    voiceNoteDuration?: string;
    latitude?: number;
    longitude?: number;
    locationAccuracyMeters?: number;
    weatherContext?: {
      temperatureC: number;
      humidityPercent: number;
      rainfallMm: number;
      windSpeedKmh: number;
      condition: string;
      observedAt: string;
      source: string;
      unavailable?: boolean;
    };
    weatherUnavailable?: boolean;
  };
  serverCaseNumber?: string;
  serverRiskScore?: number;
  serverPriority?: string;
  serverSuspectedCondition?: string;
}

const DB_NAME = 'pashupulse-offline-db';
const DB_VERSION = 1;
const STORE_NAME = 'offline_reports';

class OfflineReportStore {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB is not supported in this environment'));
        return;
      }

      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'clientReportId' });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
    });

    return this.dbPromise;
  }

  async saveReport(report: QueuedDiseaseReport): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(report);

      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error || new Error('Failed to save offline report'));
    });
  }

  async getReport(clientReportId: string): Promise<QueuedDiseaseReport | undefined> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(clientReportId);

      req.onsuccess = () => resolve(req.result as QueuedDiseaseReport | undefined);
      req.onerror = () => reject(req.error || new Error('Failed to read report'));
    });
  }

  async getPendingReports(): Promise<QueuedDiseaseReport[]> {
    const all = await this.getAllReports();
    return all.filter((r) => r.status === 'PENDING' || r.status === 'SYNCING');
  }

  async getAllReports(): Promise<QueuedDiseaseReport[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();

      req.onsuccess = () => {
        const reports = (req.result as QueuedDiseaseReport[]) || [];
        // Sort descending by createdAt
        reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        resolve(reports);
      };
      req.onerror = () => reject(req.error || new Error('Failed to fetch offline reports'));
    });
  }

  async updateReportStatus(
    clientReportId: string,
    status: QueuedReportStatus,
    updates?: Partial<QueuedDiseaseReport>
  ): Promise<void> {
    const existing = await this.getReport(clientReportId);
    if (!existing) {
      throw new Error(`Report not found in offline store: ${clientReportId}`);
    }

    const updated: QueuedDiseaseReport = {
      ...existing,
      ...updates,
      status,
      lastAttemptAt: new Date().toISOString(),
    };

    return this.saveReport(updated);
  }

  async removeReport(clientReportId: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(clientReportId);

      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error || new Error('Failed to delete offline report'));
    });
  }

  async getPendingCount(): Promise<number> {
    const pending = await this.getPendingReports();
    return pending.length;
  }

  async clearAll(): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.clear();

      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error || new Error('Failed to clear offline store'));
    });
  }
}

export const offlineReportStore = new OfflineReportStore();

