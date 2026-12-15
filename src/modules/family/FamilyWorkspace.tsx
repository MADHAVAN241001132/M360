import { useState } from 'react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';

export function FamilyWorkspace() {
  const [tab, setTab] = useState<'occasions' | 'contacts'>('occasions');

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setTab('occasions')}
          className={`px-3 py-1.5 rounded text-xs font-medium border ${
            tab === 'occasions'
              ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
              : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
          }`}
        >
          Protected Family Time & Occasions
        </button>
        <button
          type="button"
          onClick={() => setTab('contacts')}
          className={`px-3 py-1.5 rounded text-xs font-medium border ${
            tab === 'contacts'
              ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
              : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
          }`}
        >
          Family, Friends & Emergency Contacts
        </button>
      </div>

      {tab === 'occasions' ? (
        <ModuleCrudPage
          moduleId="family"
          title="Family Time, Birthdays & Commitments"
          subtitle="Protected family time, outings, festivals, gifts & errands (no relationship scoring)"
          tableName="fam_occasions"
          fields={[
            { key: 'title', label: 'Occasion / Commitment', type: 'text', required: true },
            {
              key: 'occasion_type',
              label: 'Type',
              type: 'select',
              options: [
                { value: 'family_time', label: 'Protected Family Time' },
                { value: 'birthday', label: 'Birthday' },
                { value: 'anniversary', label: 'Anniversary' },
                { value: 'festival', label: 'Festival' },
                { value: 'outing', label: 'Outing / Vacation' },
                { value: 'errand', label: 'Household Errand' },
              ],
            },
            { key: 'occasion_date', label: 'Date', type: 'date' },
            { key: 'gift_idea', label: 'Gift / Notes', type: 'text' },
          ]}
          columns={[
            { key: 'title', label: 'Occasion' },
            { key: 'occasion_type', label: 'Type' },
            { key: 'occasion_date', label: 'Date' },
            { key: 'gift_idea', label: 'Notes' },
          ]}
        />
      ) : (
        <ModuleCrudPage
          moduleId="family"
          title="Family & Friends Directory"
          subtitle="Profiles, birthdays & emergency contacts"
          tableName="fam_contacts"
          fields={[
            { key: 'full_name', label: 'Name', type: 'text', required: true },
            { key: 'relation', label: 'Relation', type: 'text', required: true },
            { key: 'phone', label: 'Phone', type: 'text' },
            { key: 'birthday', label: 'Birthday', type: 'date' },
          ]}
          columns={[
            { key: 'full_name', label: 'Name' },
            { key: 'relation', label: 'Relation' },
            { key: 'phone', label: 'Phone' },
            { key: 'birthday', label: 'Birthday' },
          ]}
        />
      )}
    </div>
  );
}
