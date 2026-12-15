import { useState } from 'react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';

export function KnowledgeWorkspace() {
  const [tab, setTab] = useState<'notes' | 'flashcards'>('notes');

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setTab('notes')}
          className={`px-3 py-1.5 rounded text-xs font-medium border ${
            tab === 'notes'
              ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
              : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
          }`}
        >
          Markdown Notes & Folders
        </button>
        <button
          type="button"
          onClick={() => setTab('flashcards')}
          className={`px-3 py-1.5 rounded text-xs font-medium border ${
            tab === 'flashcards'
              ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
              : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
          }`}
        >
          Flashcards & Active Recall
        </button>
      </div>

      {tab === 'notes' ? (
        <ModuleCrudPage
          moduleId="knowledge"
          title="Knowledge & Learning Notes"
          subtitle="Nested folders, Markdown, code snippets, offline notes & backlinks"
          tableName="knw_notes"
          offlineCapable
          fields={[
            { key: 'title', label: 'Note Title', type: 'text', required: true },
            { key: 'folder_path', label: 'Folder Path', type: 'text', placeholder: '/SystemDesign' },
            { key: 'content_md', label: 'Markdown Content', type: 'textarea', required: true },
          ]}
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'folder_path', label: 'Folder' },
            { key: 'updated_at', label: 'Updated' },
          ]}
        />
      ) : (
        <ModuleCrudPage
          moduleId="knowledge"
          title="Spaced Repetition Flashcards"
          subtitle="Active recall decks with SM-2 interval scheduling"
          tableName="knw_flashcards"
          fields={[
            { key: 'deck_name', label: 'Deck', type: 'text', required: true },
            { key: 'front_text', label: 'Question / Prompt', type: 'textarea', required: true },
            { key: 'back_text', label: 'Answer', type: 'textarea', required: true },
          ]}
          columns={[
            { key: 'deck_name', label: 'Deck' },
            { key: 'front_text', label: 'Prompt' },
            { key: 'interval_days', label: 'Interval (d)', isNumeric: true },
          ]}
        />
      )}
    </div>
  );
}
