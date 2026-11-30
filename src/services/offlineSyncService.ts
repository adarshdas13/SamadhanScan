// PWA Offline Sync and Network Status Engine
export class OfflineSyncService {
  private static isOnlineStatus: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private static listeners: Array<(isOnline: boolean) => void> = [];

  public static init(onStatusChange: (isOnline: boolean) => void): () => void {
    this.listeners.push(onStatusChange);
    this.isOnlineStatus = navigator.onLine;

    const handleOnline = () => {
      this.isOnlineStatus = true;
      this.notifyListeners(true);
      this.syncPendingTickets();
    };

    const handleOffline = () => {
      this.isOnlineStatus = false;
      this.notifyListeners(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      this.listeners = this.listeners.filter(l => l !== onStatusChange);
    };
  }

  public static isOnline(): boolean {
    return this.isOnlineStatus;
  }

  private static notifyListeners(isOnline: boolean) {
    this.listeners.forEach(fn => fn(isOnline));
  }

  /**
   * Sync pending offline tickets to municipal endpoint simulation
   */
  public static async syncPendingTickets(): Promise<number> {
    try {
      const ticketsRaw = localStorage.getItem('samadhanscan_tickets_v1');
      if (!ticketsRaw) return 0;

      const tickets = JSON.parse(ticketsRaw);
      let syncedCount = 0;

      const updated = tickets.map((t: any) => {
        if (t.isOfflinePending) {
          syncedCount++;
          return { ...t, isOfflinePending: false, syncedAt: new Date().toISOString() };
        }
        return t;
      });

      if (syncedCount > 0) {
        localStorage.setItem('samadhanscan_tickets_v1', JSON.stringify(updated));
      }

      return syncedCount;
    } catch (e) {
      return 0;
    }
  }
}
