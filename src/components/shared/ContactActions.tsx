import { useState } from 'react';
import { Phone, MessageCircle, Mail, Copy, Check, ExternalLink, Github, Globe, Video } from 'lucide-react';

export function normalizePhoneForDial(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^\d+]/g, '');
  if (!cleaned) return null;
  if (cleaned.startsWith('+')) return cleaned.length >= 8 ? cleaned : null;
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return `+${digits}`;
  return digits.length >= 7 ? digits : null;
}

export function normalizePhoneForWhatsApp(raw?: string | null): string | null {
  const dialed = normalizePhoneForDial(raw);
  if (!dialed) return null;
  return dialed.replace(/\D/g, '');
}

export function isSafeHttpUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`);
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.toString();
    return null;
  } catch {
    return null;
  }
}

interface ContactActionsProps {
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  label?: string;
  prefillMessage?: string;
  compact?: boolean;
}

export function ContactActions({
  phone,
  whatsapp,
  email,
  label,
  prefillMessage,
  compact = false,
}: ContactActionsProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const dialPhone = normalizePhoneForDial(phone);
  const waDigits = normalizePhoneForWhatsApp(whatsapp ?? phone);
  const cleanEmail = email?.trim() || null;

  if (!dialPhone && !waDigits && !cleanEmail) return null;

  const copyValue = (key: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const waHref = waDigits
    ? `https://wa.me/${waDigits}${prefillMessage ? `?text=${encodeURIComponent(prefillMessage)}` : ''}`
    : null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {label && (
        <span className="text-[11px] font-medium text-[var(--m360-text-muted)] mr-1">{label}:</span>
      )}

      {dialPhone && (
        <div className="inline-flex items-center rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] overflow-hidden">
          <a
            href={`tel:${dialPhone}`}
            title={`Call ${dialPhone}`}
            aria-label={`Call ${label ?? dialPhone}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--m360-surface)] transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-[var(--m360-success)]" />
            {!compact && <span className="font-mono">{dialPhone}</span>}
          </a>
          <button
            type="button"
            onClick={() => copyValue('phone', dialPhone)}
            title="Copy phone number"
            aria-label="Copy phone number"
            className="px-2 py-1.5 border-l border-[var(--m360-border)] text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
          >
            {copiedKey === 'phone' ? <Check className="w-3 h-3 text-[var(--m360-success)]" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>
      )}

      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          title={`WhatsApp ${waDigits}`}
          aria-label={`WhatsApp ${label ?? waDigits}`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] text-xs font-medium hover:bg-[var(--m360-surface)] transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[var(--m360-success)]" />
          {!compact && <span>WhatsApp</span>}
        </a>
      )}

      {cleanEmail && (
        <div className="inline-flex items-center rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] overflow-hidden">
          <a
            href={`mailto:${cleanEmail}`}
            title={`Email ${cleanEmail}`}
            aria-label={`Email ${label ?? cleanEmail}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--m360-surface)] transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[var(--m360-accent)]" />
            {!compact && <span className="truncate max-w-[160px]">{cleanEmail}</span>}
          </a>
          <button
            type="button"
            onClick={() => copyValue('email', cleanEmail)}
            title="Copy email address"
            aria-label="Copy email address"
            className="px-2 py-1.5 border-l border-[var(--m360-border)] text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
          >
            {copiedKey === 'email' ? <Check className="w-3 h-3 text-[var(--m360-success)]" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>
      )}
    </div>
  );
}

interface ActionableLinkProps {
  url?: string | null;
  kind: 'website' | 'github' | 'deployment' | 'meeting';
  label?: string;
}

export function ActionableLink({ url, kind, label }: ActionableLinkProps) {
  const [copied, setCopied] = useState(false);
  const safeUrl = isSafeHttpUrl(url);
  if (!safeUrl) return null;

  const Icon =
    kind === 'github' ? Github : kind === 'meeting' ? Video : kind === 'deployment' ? ExternalLink : Globe;
  const defaultLabel =
    kind === 'github'
      ? 'GitHub Repo'
      : kind === 'meeting'
        ? 'Join Meeting'
        : kind === 'deployment'
          ? 'Live App'
          : 'Website';

  return (
    <div className="inline-flex items-center rounded-lg border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] overflow-hidden">
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--m360-surface)] transition-colors"
      >
        <Icon className="w-3.5 h-3.5" />
        <span>{label ?? defaultLabel}</span>
      </a>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(safeUrl);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        title="Copy URL"
        aria-label="Copy URL"
        className="px-2 py-1.5 border-l border-[var(--m360-border)] text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
      >
        {copied ? <Check className="w-3 h-3 text-[var(--m360-success)]" /> : <Copy className="w-3 h-3" />}
      </button>
    </div>
  );
}
