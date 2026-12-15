interface M360LogoProps {
  variant?: 'mark' | 'wordmark' | 'full';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: { box: 'w-7 h-7', text: 'text-sm', sub: 'text-[10px]' },
  sm: { box: 'w-9 h-9', text: 'text-base', sub: 'text-[11px]' },
  md: { box: 'w-10 h-10', text: 'text-lg', sub: 'text-xs' },
  lg: { box: 'w-12 h-12', text: 'text-xl', sub: 'text-xs' },
};

export function M360Mark({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-xl bg-[var(--m360-primary)] text-[var(--m360-on-primary)] flex items-center justify-center shrink-0 shadow-sm`}
      aria-label="M360 Monogram"
    >
      <svg viewBox="0 0 64 64" fill="none" className="w-[78%] h-[78%]">
        <path
          d="M32 10 A22 22 0 1 1 13.4 20.3"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <circle cx="17.5" cy="15.5" r="2.3" fill="currentColor" />
        <path
          d="M20 43V23L32 34L44 23V43"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="43" r="1.9" fill="currentColor" opacity="0.75" />
      </svg>
    </div>
  );
}

export function M360Logo({ variant = 'full', size = 'md', className = '' }: M360LogoProps) {
  const s = SIZE_MAP[size];
  if (variant === 'mark') {
    return <M360Mark className={`${s.box} ${className}`} />;
  }
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <M360Mark className={s.box} />
      <div className="leading-tight">
        <div className={`font-display font-bold tracking-tight ${s.text}`}>M360</div>
        {variant === 'full' && (
          <div className={`text-[var(--m360-text-muted)] ${s.sub}`}>Your Life. In Every Dimension.</div>
        )}
      </div>
    </div>
  );
}
