/**
 * SyncManager: Coordinates offline report queue synchronization with the backend gateway.
 * 
 * Responsibilities:
 * 1. Monitors network state via ConnectivityService.
 * 2. Processes pending offline reports sequentially.
 * 3. Applies exponential backoff (2s -> 4s -> 8s, max 3 retries) on network failure.
 * 4. Updates OfflineReportStore with server-assigned case numbers and triage results.
 * 5. Provides observable state for UI badges, notifications, and manual sync triggers.
 */

import { offlineReportStore, QueuedDiseaseReport } from './OfflineReportStore';
import { connectivityService } from './ConnectivityService';
import { syncApi, SyncReportResponseData } from '../api/syncApi';

export interface SyncSummary {
  total: number;
  synced: number;
  failed: number;
  skipped: number;
}

export interface SyncManagerState {
  isSyncing: boolean;
  pendingCount: number;
  lastSyncAt: string | null;
  lastSummary: SyncSummary | null;
}

type SyncListener = (state: SyncManagerState) => void;

class SyncManager {
  private isSyncing = false;
  private lastSyncAt: string | null = null;
  private lastSummary: SyncSummary | null = null;
  private listeners: Set<SyncListener> = new Set();
  private maxRetries = 3;

  constructor() {
    if (typeof window !== 'undefined') {
      // Auto-trigger sync when connectivity is restored
      connectivityService.subscribe((connState) => {
        if (connState.status === 'ONLINE' && !this.isSyncing) {
          this.syncPendingReports().catch((err) => {
            console.warn('[SyncManager] Auto-sync on reconnection failed:', err);
          });
        }
      });
    }
  }

  public getState(): SyncManagerState {
    return {
      isSyncing: this.isSyncing,
      pendingCount: 0, // Will be queried dynamically when listeners are notified
      lastSyncAt: this.lastSyncAt,
      lastSummary: this.lastSummary,
    };
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    this.notifyState();
    return () => this.listeners.delete(listener);
  }

  private async notifyState() {
    let pendingCount = 0;
    try {
      pendingCount = await offlineReportStore.getPendingCount();
    } catch {
      // IndexedDB might not be available yet
    }

    const state: SyncManagerState = {
      isSyncing: this.isSyncing,
      pendingCount,
      lastSyncAt: this.lastSyncAt,
      lastSummary: this.lastSummary,
    };

    this.listeners.forEach((listener) => {
      try {
        listener(state);
      } catch (err) {
        console.error('[SyncManager] Error in sync listener:', err);
      }
    });
  }

  /**
   * Main synchronization routine. Processes all pending reports sequentially.
   */
  public async syncPendingReports(): Promise<SyncSummary> {
    if (this.isSyncing) {
      return { total: 0, synced: 0, failed: 0, skipped: 0 };
    }

    if (!connectivityService.isOnline()) {
      return { total: 0, synced: 0, failed: 0, skipped: 0 };
    }

    this.isSyncing = true;
    await this.notifyState();

    const summary: SyncSummary = { total: 0, synced: 0, failed: 0, skipped: 0 };

    try {
      const pending = await offlineReportStore.getPendingReports();
      summary.total = pending.length;

      for (const report of pending) {
        // Double check connectivity before each report
        if (!connectivityService.isOnline()) {
          summary.skipped++;
          continue;
        }

        const success = await this.syncSingleReport(report);
        if (success) {
          summary.synced++;
        } else {
          summary.failed++;
        }
      }

      this.lastSyncAt = new Date().toISOString();
      this.lastSummary = summary;
    } catch (err) {
      console.error('[SyncManager] Error during sync run:', err);
    } finally {
      this.isSyncing = false;
      await this.notifyState();
    }

    return summary;
  }

  /**
   * Processes a single report with exponential backoff for network retries.
   */
  private async syncSingleReport(report: QueuedDiseaseReport): Promise<boolean> {
    try {
      await offlineReportStore.updateReportStatus(report.clientReportId, 'SYNCING');

      const payload = {
        clientReportId: report.clientReportId,
        animalId: report.payload.animalId,
        symptoms: report.payload.symptoms,
        description: report.payload.description,
        photoUrl: report.payload.photoUrl,
        voiceNoteDuration: report.payload.voiceNoteDuration,
        latitude: report.payload.latitude,
        longitude: report.payload.longitude,
        locationAccuracyMeters: report.payload.locationAccuracyMeters,
        weatherUnavailable: report.payload.weatherUnavailable,
        weatherContext: report.payload.weatherContext,
      };

      const response = await syncApi.syncDiseaseReport(payload);

      if (response.success && response.data) {
        const data: SyncReportResponseData = response.data;
        const isSuccessStatus = data.status === 'SYNCED' || data.status === 'ALREADY_EXISTS';

        if (isSuccessStatus) {
          await offlineReportStore.updateReportStatus(report.clientReportId, 'SYNCED', {
            serverCaseNumber: data.caseNumber,
            serverRiskScore: data.riskScore,
            serverPriority: data.priority,
            serverSuspectedCondition: data.suspectedCondition,
          });
          return true;
        }
      }

      // If we received an explicit rejection (422 REJECTED)
      await offlineReportStore.updateReportStatus(report.clientReportId, 'FAILED', {
        lastError: response.message || 'Server rejected report',
      });
      return false;
    } catch (error: any) {
      const currentRetry = (report.retryCount || 0) + 1;
      const errorMsg = error?.message || 'Network sync error';

      if (currentRetry >= this.maxRetries) {
        // Exhausted retries
        await offlineReportStore.updateReportStatus(report.clientReportId, 'FAILED', {
          retryCount: currentRetry,
          lastError: `Max retries (${this.maxRetries}) exceeded: ${errorMsg}`,
        });
      } else {
        // Exponential backoff: 2s, 4s, 8s
        const backoffMs = Math.min(1000 * Math.pow(2, currentRetry), 8000);
        await offlineReportStore.updateReportStatus(report.clientReportId, 'PENDING', {
          retryCount: currentRetry,
          lastError: `${errorMsg} (will retry)`,
        });

        // Delay before the next attempt in this run
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
      }
      return false;
    }
  }

  /**
   * Resets a failed report back to PENDING so it can be re-attempted.
   */
  public async retryReport(clientReportId: string): Promise<void> {
    await offlineReportStore.updateReportStatus(clientReportId, 'PENDING', {
      retryCount: 0,
      lastError: undefined,
    });
    await this.notifyState();
    if (connectivityService.isOnline()) {
      this.syncPendingReports().catch(console.error);
    }
  }
}

export const syncManager = new SyncManager();

