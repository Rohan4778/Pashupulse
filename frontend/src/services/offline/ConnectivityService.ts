/**
 * ConnectivityService: Reliable network and backend reachability monitor.
 *
 * Detects browser online/offline events, runs lightweight health checks against
 * the backend API, and provides a 'simulateOffline' toggle for deterministic demo verification.
 */

import { API_BASE_URL } from '../api/endpoints';

export type ConnectivityStatus = 'ONLINE' | 'OFFLINE';

export interface ConnectivityState {
  status: ConnectivityStatus;
  isSimulated: boolean;
  isBackendReachable: boolean;
  lastCheckedAt: string;
}

type ConnectivityListener = (state: ConnectivityState) => void;

class ConnectivityService {
  private simulatedOffline: boolean = false;
  private isBrowserOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private isBackendReachable: boolean = true;
  private listeners: Set<ConnectivityListener> = new Set();
  private checkIntervalId: any = null;

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleBrowserNetworkChange(true));
      window.addEventListener('offline', () => this.handleBrowserNetworkChange(false));

      // Periodic lightweight reachability check every 15 seconds
      this.checkIntervalId = setInterval(() => this.checkBackendReachability(), 15000);
      // Run initial check
      this.checkBackendReachability();
    }
  }

  private handleBrowserNetworkChange(isOnline: boolean) {
    this.isBrowserOnline = isOnline;
    if (!isOnline) {
      this.isBackendReachable = false;
      this.notifyListeners();
    } else {
      this.checkBackendReachability();
    }
  }

  /**
   * Pings the backend health endpoint. If the browser is online but the backend
   * is unreachable (e.g. server down or captive portal), reports OFFLINE.
   */
  async checkBackendReachability(): Promise<boolean> {
    if (this.simulatedOffline) {
      this.isBackendReachable = false;
      this.notifyListeners();
      return false;
    }

    if (!this.isBrowserOnline) {
      this.isBackendReachable = false;
      this.notifyListeners();
      return false;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });

      clearTimeout(timeoutId);
      this.isBackendReachable = response.ok;
    } catch {
      this.isBackendReachable = false;
    }

    this.notifyListeners();
    return this.isBackendReachable;
  }

  /**
   * Toggles offline simulation mode for local testing and demos.
   */
  setSimulateOffline(enable: boolean) {
    this.simulatedOffline = enable;
    if (enable) {
      this.isBackendReachable = false;
    } else {
      this.checkBackendReachability();
    }
    this.notifyListeners();
  }

  toggleSimulateOffline(): boolean {
    this.setSimulateOffline(!this.simulatedOffline);
    return this.simulatedOffline;
  }

  isOnline(): boolean {
    if (this.simulatedOffline) return false;
    return this.isBrowserOnline && this.isBackendReachable;
  }

  isSimulatingOffline(): boolean {
    return this.simulatedOffline;
  }

  getState(): ConnectivityState {
    const online = this.isOnline();
    return {
      status: online ? 'ONLINE' : 'OFFLINE',
      isSimulated: this.simulatedOffline,
      isBackendReachable: this.isBackendReachable,
      lastCheckedAt: new Date().toISOString(),
    };
  }

  subscribe(listener: ConnectivityListener): () => void {
    this.listeners.add(listener);
    // Emit immediate current state
    listener(this.getState());
    return () => this.listeners.delete(listener);
  }

  private notifyListeners() {
    const state = this.getState();
    this.listeners.forEach((listener) => {
      try {
        listener(state);
      } catch (err) {
        console.error('Error in connectivity listener:', err);
      }
    });
  }

  destroy() {
    if (this.checkIntervalId) {
      clearInterval(this.checkIntervalId);
    }
    this.listeners.clear();
  }
}

export const connectivityService = new ConnectivityService();

