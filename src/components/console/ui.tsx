import { LucideIcon, Search, TrendingDown, TrendingUp } from 'lucide-react';
import { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'green' | 'amber' | 'red' | 'terracotta' | 'blue';

const BADGE_TONES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F3EFE6] text-[#44403C] border-[#D6CEBE]',
  green: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  amber: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  red: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  terracotta: 'bg-[#FFF7ED] text-[#9A3412] border-[#FED7AA]',
  blue: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
};

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${BADGE_TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 border-b border-[#E7E2D8] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs uppercase tracking-widest text-[#78716C]">{eyebrow}</p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
          {title}
        </h1>
        <p className="text-sm leading-relaxed text-[#57534E]">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-sm border border-[#E7E2D8] bg-[#FFFFFF] ${className}`}>
      {children}
    </section>
  );
}

export function PanelHeading({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E7E2D8] px-5 py-4">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[#1C1917]">{title}</h2>
        {hint && <p className="mt-0.5 text-xs text-[#78716C]">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  delta,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  delta?: number | null;
}) {
  const isUp = typeof delta === 'number' && delta >= 0;
  return (
    <div className="rounded-sm border border-[#E7E2D8] bg-[#FFFFFF] p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs uppercase tracking-widest text-[#78716C]">{label}</p>
        <Icon className="h-4 w-4 shrink-0 text-[#9A3412]" aria-hidden="true" />
      </div>
      <p className="mt-3 font-serif text-3xl font-semibold tabular-nums text-[#1C1917]">{value}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        {typeof delta === 'number' && (
          <span
            className={`inline-flex items-center gap-1 font-medium tabular-nums ${
              isUp ? 'text-[#047857]' : 'text-[#B91C1C]'
            }`}
          >
            {isUp ? (
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isUp ? '+' : ''}
            {delta.toFixed(1)}%
          </span>
        )}
        <span className="text-[#78716C]">{hint}</span>
      </div>
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] py-2 pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#9A3412] focus:outline-none focus:ring-1 focus:ring-[#9A3412]"
      />
    </div>
  );
}

export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:bg-[#EBE6DF] hover:text-[#1C1917]'
            }`}
          >
            {option.label}
            {typeof option.count === 'number' && (
              <span
                className={`tabular-nums text-[10px] ${
                  isActive ? 'text-[#FBF9F5]/70' : 'text-[#78716C]'
                }`}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <p className="font-serif text-2xl font-semibold text-[#1C1917]">{title}</p>
      <p className="max-w-md text-sm leading-relaxed text-[#57534E]">{description}</p>
      {action}
    </div>
  );
}

export function ProgressBar({ value, tone = '#9A3412' }: { value: number; tone?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-full min-w-16 overflow-hidden rounded-full bg-[#E7E2D8]">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${Math.min(100, Math.max(0, value))}%`, backgroundColor: tone }}
        />
      </div>
      <span className="w-8 shrink-0 text-right font-mono text-[11px] tabular-nums text-[#57534E]">
        {value}%
      </span>
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412] focus-visible:ring-offset-2 ${
        checked ? 'border-[#9A3412] bg-[#9A3412]' : 'border-[#D6CEBE] bg-[#E7E2D8]'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export function DemoFootnote({ children }: { children: ReactNode }) {
  return (
    <p className="border-t border-[#E7E2D8] px-1 pt-4 text-[11px] leading-relaxed text-[#78716C]">
      {children}
    </p>
  );
}
