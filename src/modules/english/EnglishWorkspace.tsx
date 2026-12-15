import { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';

export function EnglishWorkspace() {
  const [tab, setTab] = useState<'vocab' | 'speaking'>('vocab');
  const [micStatus, setMicStatus] = useState<'idle' | 'granted' | 'denied'>('idle');

  const requestMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicStatus('granted');
    } catch {
      setMicStatus('denied');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab('vocab')}
            className={`px-3 py-1.5 rounded text-xs font-medium border ${
              tab === 'vocab'
                ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
            }`}
          >
            Vocabulary & Tamil Meanings
          </button>
          <button
            type="button"
            onClick={() => setTab('speaking')}
            className={`px-3 py-1.5 rounded text-xs font-medium border ${
              tab === 'speaking'
                ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] border-[var(--m360-primary)]'
                : 'border-[var(--m360-border)] text-[var(--m360-text-muted)]'
            }`}
          >
            Speaking & Stage Practice
          </button>
        </div>

        <button
          type="button"
          onClick={requestMic}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--m360-border)] text-xs"
        >
          {micStatus === 'denied' ? <MicOff className="w-3.5 h-3.5 text-[var(--m360-error)]" /> : <Mic className="w-3.5 h-3.5" />}
          {micStatus === 'granted' ? 'Microphone Ready' : micStatus === 'denied' ? 'Mic Permission Denied' : 'Enable Microphone'}
        </button>
      </div>

      {tab === 'vocab' ? (
        <ModuleCrudPage
          moduleId="english"
          title="English & Tanglish Vocabulary Notebook"
          subtitle="Business vocabulary, Tamil meanings, synonyms & spaced repetition"
          tableName="eng_vocabulary"
          fields={[
            { key: 'word', label: 'Word / Phrase', type: 'text', required: true },
            { key: 'tamil_meaning', label: 'Tamil Meaning', type: 'text' },
            { key: 'english_meaning', label: 'English Meaning', type: 'text', required: true },
            { key: 'example_sentence', label: 'Example Sentence', type: 'text' },
            {
              key: 'category',
              label: 'Category',
              type: 'select',
              options: [
                { value: 'business', label: 'Business' },
                { value: 'interview', label: 'Interview' },
                { value: 'speech', label: 'Public Speaking' },
                { value: 'daily', label: 'Daily' },
              ],
            },
          ]}
          columns={[
            { key: 'word', label: 'Word' },
            { key: 'tamil_meaning', label: 'Tamil Meaning' },
            { key: 'english_meaning', label: 'English Meaning' },
            { key: 'category', label: 'Category' },
          ]}
        />
      ) : (
        <ModuleCrudPage
          moduleId="english"
          title="Speaking & Extempore Sessions"
          subtitle="1-minute, 5-minute, extempore, interview & stage confidence logs"
          tableName="eng_speaking_sessions"
          fields={[
            { key: 'topic', label: 'Speaking Topic', type: 'text', required: true },
            {
              key: 'mode',
              label: 'Mode',
              type: 'select',
              options: [
                { value: 'one_minute', label: '1-Minute Speaking' },
                { value: 'five_minute', label: '5-Minute Speaking' },
                { value: 'extempore', label: 'Extempore' },
                { value: 'interview', label: 'Interview Practice' },
                { value: 'speech', label: 'Stage Speech' },
              ],
            },
            { key: 'duration_seconds', label: 'Duration (seconds)', type: 'number' },
            { key: 'filler_words_count', label: 'Filler Words', type: 'number' },
            { key: 'transcript', label: 'Transcript / Reflection', type: 'textarea' },
          ]}
          columns={[
            { key: 'topic', label: 'Topic' },
            { key: 'mode', label: 'Mode' },
            { key: 'duration_seconds', label: 'Seconds', isNumeric: true },
            { key: 'filler_words_count', label: 'Fillers', isNumeric: true },
          ]}
        />
      )}
    </div>
  );
}
