import Dexie, { type Table } from 'dexie';

export interface OfflineMutation {
  id?: number;
  clientMutationId: string;
  tableName: string;
  operation: 'insert' | 'update' | 'delete';
  recordId: string;
  payload: Record<string, unknown>;
  baseVersion?: number;
  status: 'pending' | 'syncing' | 'synced' | 'conflict' | 'failed';
  errorMessage?: string;
  conflictServerPayload?: Record<string, unknown>;
  createdAt: string;
}

export interface OfflineRecordCache {
  key: string; // `${tableName}:${id}`
  tableName: string;
  recordId: string;
  data: Record<string, unknown>;
  updatedAt: string;
}

export interface SyncHistoryItem {
  id?: number;
  timestamp: string;
  syncedCount: number;
  conflictCount: number;
  failedCount: number;
  summary: string;
}

class M360OfflineDatabase extends Dexie {
  mutations!: Table<OfflineMutation, number>;
  cache!: Table<OfflineRecordCache, string>;
  syncHistory!: Table<SyncHistoryItem, number>;

  constructor() {
    super('M360OfflineDB');
    this.version(1).stores({
      mutations: '++id, clientMutationId, tableName, recordId, status, createdAt',
      cache: 'key, tableName, recordId, updatedAt',
      syncHistory: '++id, timestamp',
    });
  }
}

export const offlineDb = new M360OfflineDatabase();

export async function clearSensitiveOfflineCache() {
  await offlineDb.cache.where('tableName').anyOf(['jrn_entries', 'hft_medical_records', 'fin_transactions']).delete();
}

export async function clearAllOfflineDataOnLogout() {
  await offlineDb.mutations.clear();
  await offlineDb.cache.clear();
  await offlineDb.syncHistory.clear();
}
