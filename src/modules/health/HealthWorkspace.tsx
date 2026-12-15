import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';

export function HealthWorkspace() {
  const [tab, setTab] = useState<'workouts' | 'daily' | 'medical'>('workouts');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[
            { id: 'workouts', label: 'Workouts & Splits' },
            { id: 'daily', label: 'Sleep, Nutrition & Biometrics' },
            { id: 'medical', label: 'Medical Vault (Level 0)' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded text-xs font-medium border ${
                tab === t.id
                  ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                  : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-[var(--m360-text-muted)]">
          No medical diagnosis · PWA HealthKit/Health Connect via CSV import
        </span>
      </div>

      {tab === 'workouts' && (
        <ModuleCrudPage
          moduleId="health"
          title="Workouts & Progressive Overload"
          subtitle="Splits, duration, total volume & energy level"
          tableName="hft_workouts"
          fields={[
            { key: 'split_name', label: 'Workout Split (e.g., Push, Pull, Legs)', type: 'text', required: true },
            { key: 'workout_date', label: 'Date', type: 'date' },
            { key: 'duration_minutes', label: 'Duration (min)', type: 'number' },
            { key: 'total_volume_kg', label: 'Total Volume (kg)', type: 'number' },
            { key: 'energy_level', label: 'Energy (1-10)', type: 'number' },
            { key: 'notes', label: 'Exercises & Sets', type: 'textarea' },
          ]}
          columns={[
            { key: 'split_name', label: 'Split' },
            { key: 'workout_date', label: 'Date' },
            { key: 'duration_minutes', label: 'Minutes', isNumeric: true },
            { key: 'total_volume_kg', label: 'Volume kg', isNumeric: true },
            { key: 'energy_level', label: 'Energy', isNumeric: true },
          ]}
        />
      )}

      {tab === 'daily' && (
        <ModuleCrudPage
          moduleId="health"
          title="Daily Wellness, Sleep & Nutrition"
          subtitle="Weight, sleep hours, water intake, calories, protein, steps & mood"
          tableName="hft_daily_logs"
          fields={[
            { key: 'log_date', label: 'Date', type: 'date', required: true },
            { key: 'weight_kg', label: 'Weight (kg)', type: 'number' },
            { key: 'sleep_hours', label: 'Sleep (hrs)', type: 'number' },
            { key: 'water_liters', label: 'Water (L)', type: 'number' },
            { key: 'calories', label: 'Calories', type: 'number' },
            { key: 'protein_grams', label: 'Protein (g)', type: 'number' },
            { key: 'steps', label: 'Steps', type: 'number' },
          ]}
          columns={[
            { key: 'log_date', label: 'Date' },
            { key: 'weight_kg', label: 'Weight', isNumeric: true },
            { key: 'sleep_hours', label: 'Sleep h', isNumeric: true },
            { key: 'water_liters', label: 'Water L', isNumeric: true },
            { key: 'protein_grams', label: 'Protein g', isNumeric: true },
          ]}
        />
      )}

      {tab === 'medical' && (
        <ModuleCrudPage
          moduleId="medical_vault"
          title="Private Medical Vault"
          subtitle="Appointments, prescriptions & medical history"
          tableName="hft_medical_records"
          headerExtra={
            <div className="m360-card p-3 flex items-center gap-2 text-xs text-[var(--m360-text-muted)]">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>
                Medical Vault records are Level 0 AI-excluded by default and stored in private owner-scoped RLS tables.
              </span>
            </div>
          }
          fields={[
            { key: 'title', label: 'Record Title', type: 'text', required: true },
            {
              key: 'record_type',
              label: 'Type',
              type: 'select',
              options: [
                { value: 'appointment', label: 'Appointment' },
                { value: 'report', label: 'Lab Report' },
                { value: 'prescription', label: 'Prescription' },
                { value: 'symptom', label: 'Symptom Log' },
                { value: 'history', label: 'Medical History' },
              ],
            },
            { key: 'record_date', label: 'Date', type: 'date' },
            { key: 'doctor_or_clinic', label: 'Doctor / Clinic', type: 'text' },
            { key: 'notes', label: 'Notes', type: 'textarea' },
          ]}
          columns={[
            { key: 'title', label: 'Record' },
            { key: 'record_type', label: 'Type' },
            { key: 'record_date', label: 'Date' },
            { key: 'doctor_or_clinic', label: 'Clinic' },
          ]}
        />
      )}
    </div>
  );
}
