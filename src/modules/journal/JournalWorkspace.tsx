import { ShieldAlert } from 'lucide-react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';

export function JournalWorkspace() {
  return (
    <ModuleCrudPage
      moduleId="journal"
      title="Journal & Self Reflection"
      subtitle="Daily, morning, evening, decision journal & private letters"
      tableName="jrn_entries"
      headerExtra={
        <div className="m360-card p-3.5 flex items-center gap-2.5 text-xs">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            <strong>Strict Level 0 AI Isolation:</strong> Journal entries are permanently excluded from AI reads, embeddings, cross-module search, and analytics prompts.
          </span>
        </div>
      }
      fields={[
        { key: 'title', label: 'Title', type: 'text' },
        {
          key: 'entry_type',
          label: 'Entry Type',
          type: 'select',
          options: [
            { value: 'daily', label: 'Daily Reflection' },
            { value: 'morning', label: 'Morning Journal' },
            { value: 'evening', label: 'Evening Journal' },
            { value: 'decision', label: 'Decision Journal' },
            { value: 'letter', label: 'Private Letter' },
            { value: 'freeform', label: 'Freeform' },
          ],
        },
        { key: 'mood', label: 'Mood', type: 'text' },
        { key: 'gratitude', label: 'Gratitude', type: 'text' },
        { key: 'entry_date', label: 'Date', type: 'date' },
        { key: 'content', label: 'Private Reflection', type: 'textarea', required: true },
      ]}
      columns={[
        { key: 'entry_date', label: 'Date' },
        { key: 'entry_type', label: 'Type' },
        { key: 'title', label: 'Title' },
        { key: 'mood', label: 'Mood' },
      ]}
    />
  );
}
