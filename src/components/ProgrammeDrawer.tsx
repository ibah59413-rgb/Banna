import { useEffect, useState } from 'react';
import { CalendarPlus, Check, Copy, Trash2, X } from 'lucide-react';
import { CulturalEvent } from '../types/events';
import { DISCIPLINE_SINGULAR, downloadEventsIcs } from '../utils/eventAssets';

interface ProgrammeDrawerProps {
  isOpen: boolean;
  savedEvents: CulturalEvent[];
  onClose: () => void;
  onRemoveEvent: (id: string) => void;
  onClearAll: () => void;
  onInspectEvent: (event: CulturalEvent) => void;
}

export function ProgrammeDrawer({
  isOpen,
  savedEvents,
  onClose,
  onRemoveEvent,
  onClearAll,
  onInspectEvent,
}: ProgrammeDrawerProps) {
  const [copied, setCopied] = useState(false);
  const [exported, setExported] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sorted = [...savedEvents].sort((a, b) => a.isoDate.localeCompare(b.isoDate));
  const freeCount = sorted.filter((e) => e.isFree).length;

  const handleExportIcs = () => {
    downloadEventsIcs(sorted, 'civic-almanac-programme.ics');
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  const handleCopyText = async () => {
    const lines = sorted.map(
      (ev, i) =>
        `${i + 1}. ${ev.title}\n   ${ev.venue} (${ev.neighborhood})\n   ${ev.dateDisplay} · ${ev.timeDisplay} · ${ev.admission}${
          ev.officialUrl ? `\n   ${ev.officialUrl}` : ''
        }`
    );
    try {
      await navigator.clipboard.writeText(
        `Civic Almanac — My Cultural Programme\n\n${lines.join('\n\n')}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="programme-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FBF9F5] h-full overflow-y-auto border-l border-[#E7E2D8] shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E7E2D8] px-6 py-4 flex items-center justify-between gap-4">
          <h2 id="programme-title" className="font-serif text-2xl font-semibold text-[#1C1917]">
            My Cultural Programme
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close programme"
            className="p-2 text-[#57534E] hover:text-[#1C1917] rounded-md hover:bg-[#EBE6DF] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex-1 flex flex-col">
          {sorted.length === 0 ? (
            <div className="my-auto py-16 text-center space-y-3 max-w-xs mx-auto">
              <p className="font-serif text-2xl text-[#1C1917]">Your programme is empty</p>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Save museum exhibitions, heritage walking tours, or archival lectures to assemble
                your personal itinerary and export calendar reminders.
              </p>
            </div>
          ) : (
            <>
              <div className="pb-4 mb-4 border-b border-[#E7E2D8] flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E] tabular-nums">
                <span>
                  {sorted.length} {sorted.length === 1 ? 'program' : 'programs'} saved · {freeCount}{' '}
                  free admission
                </span>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-[#9A3412] hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              <div className="divide-y divide-[#E7E2D8] flex-1">
                {sorted.map((ev) => (
                  <div key={ev.id} className="py-4 space-y-2">
                    <div className="text-xs text-[#57534E] flex items-center gap-2">
                      <span>{DISCIPLINE_SINGULAR[ev.discipline]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{ev.dateDisplay}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onInspectEvent(ev);
                      }}
                      className="text-left font-serif text-xl font-semibold text-[#1C1917] hover:text-[#9A3412] transition-colors block cursor-pointer"
                    >
                      {ev.title}
                    </button>
                    <p className="text-sm text-[#44403C]">
                      {ev.venue} · {ev.neighborhood}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-[#57534E]">{ev.admission}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveEvent(ev.id)}
                        aria-label={`Remove ${ev.title}`}
                        className="text-xs text-[#57534E] hover:text-[#9A3412] inline-flex items-center gap-1 cursor-pointer py-1 px-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-6 mt-6 border-t border-[#E7E2D8] flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExportIcs}
                  aria-label="Export saved events as ICS calendar file"
                  className="flex-1 px-4 py-2.5 text-sm font-medium bg-[#9A3412] hover:bg-[#7C2D12] text-[#FBF9F5] rounded-md inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {exported ? <Check className="w-4 h-4" /> : <CalendarPlus className="w-4 h-4" />}
                  {exported ? 'Exported (.ics)' : 'Export Calendar (.ics)'}
                </button>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="px-4 py-2.5 text-sm font-medium bg-[#F3EFE6] hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] rounded-md inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="w-4 h-4 text-[#14532D]" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy Itinerary'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
