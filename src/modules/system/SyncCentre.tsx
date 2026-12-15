import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { RefreshCw, Trash2 } from 'lucide-react';
import { offlineDb, clearSensitiveOfflineCache } from '@/lib/offline-db';
import { flushOfflineQueue, resolveConflictMutation } from '@/engines/sync-engine';
import { useAuth } from '@/providers/AuthProvider';

export function SyncCentre() {
  const { user } = useAuth();
  const [syncing, setSyncing] = useState(false);

  const mutations = useLiveQuery(() => offlineDb.mutations.orderBy('createdAt').reverse().toArray(), []) ?? [];
  const history = useLiveQuery(() => offlineDb.syncHistory.orderBy('timestamp').reverse().limit(15).toArray(), []) ?? [];

  const handleSyncNow = async () => {
    if (!user?.id) return;
    setSyncing(true);
    try {
      await flushOfflineQueue(user.id);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-xl font-semibold">Offline & Synchronization Centre</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Dexie.js IndexedDB mutation queue · Version-checked conflict detection · Foreground sync fallback
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => clearSensitiveOfflineCache()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--m360-border)] text-xs"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear Sensitive Cache
          </button>
          <button
            type="button"
            onClick={handleSyncNow}
            disabled={syncing || !navigator.onLine}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Sync Now'}
          </button>
        </div>
      </div>

      <div className="m360-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--m360-border)] font-headline text-sm font-semibold">
          Mutation Queue ({mutations.length})
        </div>
        {mutations.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--m360-text-muted)]">
            Queue is empty. Offline edits automatically queue here and sync on reconnection.
          </div>
        ) : (
          <div className="divide-y divide-[var(--m360-border-subtle)]">
            {mutations.map((m) => (
              <div key={m.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-mono font-medium">
                    {m.operation.toUpperCase()} · {m.tableName} ({m.status})
                  </div>
                  <div className="text-[var(--m360-text-muted)]">{m.createdAt}</div>
                </div>
                {m.status === 'conflict' && m.id && user?.id && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => resolveConflictMutation(m.id!, 'keep_local', user.id)}
                      className="px-2.5 py-1 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)]"
                    >
                      Keep Local
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveConflictMutation(m.id!, 'accept_server', user.id)}
                      className="px-2.5 py-1 rounded border border-[var(--m360-border)]"
                    >
                      Accept Server
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="m360-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--m360-border)] font-headline text-sm font-semibold">
          Sync History
        </div>
        {history.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--m360-text-muted)]">No sync runs recorded yet.</div>
        ) : (
          <div className="divide-y divide-[var(--m360-border-subtle)]">
            {history.map((h) => (
              <div key={h.id} className="px-4 py-2.5 flex justify-between text-xs">
                <span>{h.summary}</span>
                <span className="font-mono text-[11px] text-[var(--m360-text-muted)]">
                  {new Date(h.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
