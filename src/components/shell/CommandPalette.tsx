import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, ShieldAlert, Database } from 'lucide-react';
import { M360_MODULES, SYSTEM_WORKSPACES } from '@/lib/module-registry';
import { useAppStore } from '@/stores/app-store';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';

interface LiveSearchHit {
  id: string;
  label: string;
  sub: string;
  route: string;
}

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useAppStore();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [liveHits, setLiveHits] = useState<LiveSearchHit[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      } else if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    const q = query.trim();
    if (!commandPaletteOpen || q.length < 2 || !supabase || !user?.id) {
      setLiveHits([]);
      return;
    }
    const timer = setTimeout(async () => {
      if (!supabase) return;
      const pattern = `%${q}%`;
      const [tasksRes, studentsRes, projectsRes, clientsRes, docsRes] = await Promise.all([
        supabase.from('tasks').select('id, title, module').eq('owner_id', user.id).ilike('title', pattern).limit(4),
        supabase.from('tuition_students').select('id, student_name, grade').eq('owner_id', user.id).ilike('student_name', pattern).limit(4),
        supabase.from('zentro_projects').select('id, name, stage').eq('owner_id', user.id).ilike('name', pattern).limit(4),
        supabase.from('zentro_clients').select('id, company_name').eq('owner_id', user.id).ilike('company_name', pattern).limit(4),
        supabase.from('m360_documents').select('id, file_name, module_id').eq('owner_id', user.id).ilike('file_name', pattern).limit(4),
      ]);

      const hits: LiveSearchHit[] = [];
      for (const t of tasksRes.data ?? []) {
        hits.push({ id: `task-${t.id}`, label: t.title, sub: `Task · ${t.module}`, route: '/planner' });
      }
      for (const s of studentsRes.data ?? []) {
        hits.push({ id: `student-${s.id}`, label: s.student_name, sub: `RM Tuition Student (${s.grade})`, route: `/tuition/students/${s.id}` });
      }
      for (const p of projectsRes.data ?? []) {
        hits.push({ id: `proj-${p.id}`, label: p.name, sub: `ZENTRO Project (${p.stage})`, route: '/zentro/projects' });
      }
      for (const c of clientsRes.data ?? []) {
        hits.push({ id: `client-${c.id}`, label: c.company_name, sub: 'ZENTRO Client', route: '/zentro/clients' });
      }
      for (const d of docsRes.data ?? []) {
        hits.push({ id: `doc-${d.id}`, label: d.file_name, sub: `Document · ${d.module_id}`, route: '/system/documents' });
      }
      setLiveHits(hits);
    }, 220);

    return () => clearTimeout(timer);
  }, [query, commandPaletteOpen, user?.id]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = [
      { id: 'home', label: 'Command Centre', sub: '40 live widgets & daily overview', route: '/', privacy: 2 },
      { id: 'modules', label: 'All 19 Modules Directory', sub: 'Browse all life dimensions', route: '/modules', privacy: 2 },
      ...M360_MODULES.map((m) => ({
        id: m.id,
        label: `${m.number} · ${m.name}`,
        sub: m.description,
        route: m.route,
        privacy: m.aiPrivacyLevel,
      })),
      ...SYSTEM_WORKSPACES.map((s) => ({
        id: s.id,
        label: `${s.prefix} · ${s.name}`,
        sub: 'System Workspace',
        route: s.route,
        privacy: 2,
      })),
    ];
    if (!q) return base.slice(0, 10);
    return base.filter(
      (item) => item.label.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q),
    );
  }, [query]);

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-3 sm:px-4 bg-black/60"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="m360-card w-full max-w-xl overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Universal Command Palette"
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--m360-border)]">
          <Search className="w-4 h-4 text-[var(--m360-text-muted)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search modules, students, projects, tasks, or files (Ctrl+K)..."
            className="w-full bg-transparent text-sm outline-none text-[var(--m360-text)] placeholder:text-[var(--m360-text-muted)]"
          />
          <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto m360-scroll-subtle divide-y divide-[var(--m360-border-subtle)]">
          {liveHits.length > 0 && (
            <div className="bg-[var(--m360-surface-secondary)]/40">
              <div className="px-4 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[var(--m360-text-muted)] flex items-center gap-1.5">
                <Database className="w-3 h-3" /> Live Database Records
              </div>
              {liveHits.map((hit) => (
                <button
                  key={hit.id}
                  type="button"
                  onClick={() => {
                    navigate(hit.route);
                    setCommandPaletteOpen(false);
                    setQuery('');
                  }}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-[var(--m360-surface-secondary)] transition-colors"
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-sm font-medium truncate">{hit.label}</div>
                    <div className="text-xs text-[var(--m360-text-muted)] truncate">{hit.sub}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[var(--m360-text-muted)]" />
                </button>
              ))}
            </div>
          )}

          {results.length === 0 && liveHits.length === 0 ? (
            <div className="p-6 text-center text-sm text-[var(--m360-text-muted)]">
              No matching destinations or records found.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(item.route);
                  setCommandPaletteOpen(false);
                  setQuery('');
                }}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[var(--m360-surface-secondary)] transition-colors"
              >
                <div className="min-w-0 pr-3">
                  <div className="text-sm font-medium truncate flex items-center gap-2">
                    <span>{item.label}</span>
                    {item.privacy === 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)]">
                        <ShieldAlert className="w-3 h-3" /> Level 0
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--m360-text-muted)] truncate">{item.sub}</div>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0 text-[var(--m360-text-muted)]" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
