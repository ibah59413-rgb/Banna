import { useEffect, useState } from 'react';
import {
  Bookmark,
  CalendarPlus,
  ExternalLink,
  Loader2,
  MapPin,
  X,
} from 'lucide-react';
import { CulturalEvent, EventDossier } from '../types/events';
import {
  DISCIPLINE_IMAGES,
  DISCIPLINE_SINGULAR,
  downloadEventsIcs,
} from '../utils/eventAssets';
import { ResilientImage } from './ResilientImage';

interface EventDossierDrawerProps {
  event: CulturalEvent | null;
  resolvedLocation: string;
  isSaved: boolean;
  onToggleSave: (event: CulturalEvent) => void;
  onClose: () => void;
}

export function EventDossierDrawer({
  event,
  resolvedLocation,
  isSaved,
  onToggleSave,
  onClose,
}: EventDossierDrawerProps) {
  const [dossier, setDossier] = useState<EventDossier | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!event) {
      setDossier(null);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setDossier(null);

    fetch('/api/events/dossier', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: event.title,
        venue: event.venue,
        location: resolvedLocation,
        dateDisplay: event.dateDisplay,
        discipline: event.discipline,
        eraOrFocus: event.eraOrFocus,
      }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Could not retrieve curatorial dossier.');
        }
        return data as EventDossier;
      })
      .then((data) => {
        setDossier(data);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load historical context.');
        }
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [event, resolvedLocation]);

  useEffect(() => {
    if (!event) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [event, onClose]);

  if (!event) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FBF9F5] h-full overflow-y-auto border-l border-[#E7E2D8] shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E7E2D8] px-6 py-4 flex items-center justify-between gap-4">
          <p className="text-xs tracking-wider uppercase text-[#57534E] font-medium truncate">
            Curatorial Dossier · {DISCIPLINE_SINGULAR[event.discipline]}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dossier"
            className="p-2 text-[#57534E] hover:text-[#1C1917] rounded-md hover:bg-[#EBE6DF] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          <div>
            <div className="aspect-[16/9] w-full overflow-hidden rounded-sm border border-[#E7E2D8] bg-[#EBE6DF] mb-3">
              <ResilientImage
                src={DISCIPLINE_IMAGES[event.discipline]}
                alt={`${event.title} at ${event.venue}`}
                fallbackTitle={event.title}
              />
            </div>
            <p className="text-xs font-serif italic text-[#57534E]">
              Fig. — {event.venue}, {event.neighborhood}
            </p>
          </div>

          <header className="space-y-3">
            <div className="text-xs text-[#57534E] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{event.eraOrFocus}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{event.dateDisplay}</span>
              <span aria-hidden="true">·</span>
              <span>{event.admission}</span>
            </div>
            <h2
              id="dossier-title"
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {event.title}
            </h2>
            <p className="text-base text-[#44403C] leading-relaxed">{event.summary}</p>
          </header>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onToggleSave(event)}
              className={`px-4 py-2.5 text-sm font-medium rounded-md inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                isSaved
                  ? 'bg-[#1C1917] text-[#FBF9F5] hover:bg-[#44403C]'
                  : 'bg-[#9A3412] text-[#FBF9F5] hover:bg-[#7C2D12]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved in Programme' : 'Save to Programme'}
            </button>

            <button
              type="button"
              onClick={() =>
                downloadEventsIcs(
                  [event],
                  `${event.id.replace(/[^a-z0-9-_]/gi, '-').toLowerCase()}.ics`
                )
              }
              className="px-4 py-2.5 text-sm font-medium text-[#1C1917] bg-[#F3EFE6] hover:bg-[#EBE6DF] border border-[#D6CEBE] rounded-md inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CalendarPlus className="w-4 h-4" />
              Export Calendar (.ics)
            </button>

            {event.officialUrl && (
              <a
                href={event.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 text-sm font-medium text-[#1E3A8A] hover:underline underline-offset-4 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                Institution Listing
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <section aria-label="Accession details">
            <h3 className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-3">
              Schedule &amp; Access Record
            </h3>
            <dl className="border-t border-[#E7E2D8] divide-y divide-[#E7E2D8] text-sm">
              <div className="py-3 grid grid-cols-3 gap-4">
                <dt className="text-[#57534E]">Institution</dt>
                <dd className="col-span-2 text-[#1C1917] font-medium">{event.venue}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-4">
                <dt className="text-[#57534E]">District</dt>
                <dd className="col-span-2 text-[#1C1917]">{event.neighborhood}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-4">
                <dt className="text-[#57534E]">Dates &amp; Hours</dt>
                <dd className="col-span-2 text-[#1C1917] font-mono text-xs sm:text-sm tabular-nums">
                  {event.dateDisplay} · {event.timeDisplay}
                </dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-4">
                <dt className="text-[#57534E]">Admission</dt>
                <dd className="col-span-2 text-[#1C1917]">{event.admission}</dd>
              </div>
              <div className="py-3 grid grid-cols-3 gap-4">
                <dt className="text-[#57534E]">Accessibility</dt>
                <dd className="col-span-2 text-[#44403C]">{event.accessibilityNote}</dd>
              </div>
            </dl>
          </section>

          {event.highlights.length > 0 && (
            <section>
              <h3 className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-3">
                Program Highlights
              </h3>
              <ul className="space-y-2 text-sm text-[#292524]">
                {event.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-[#9A3412] pt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="border-t border-[#E7E2D8] pt-6">
            <h3 className="font-serif text-2xl font-semibold text-[#1C1917] mb-4">
              Historical Context &amp; Walking Pairings
            </h3>

            {loading && (
              <div className="py-8 flex items-center gap-3 text-sm text-[#57534E]">
                <Loader2 className="w-4 h-4 animate-spin text-[#9A3412]" />
                <span>Compiling archival notes and nearby cultural landmarks…</span>
              </div>
            )}

            {error && (
              <div className="p-4 border border-[#E7E2D8] bg-[#F3EFE6] rounded-sm text-sm text-[#7C2D12]">
                {error}
              </div>
            )}

            {dossier && (
              <div className="space-y-6">
                <div className="space-y-3 text-[15px] text-[#292524] leading-relaxed max-w-prose">
                  {dossier.historicalContext
                    .split(/\n+/)
                    .filter(Boolean)
                    .map((para, idx) => (
                      <p
                        key={idx}
                        className={
                          idx === 0
                            ? 'first-letter:text-4xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-[#9A3412]'
                            : ''
                        }
                      >
                        {para}
                      </p>
                    ))}
                </div>

                {dossier.curatorialHighlights.length > 0 && (
                  <div>
                    <h4 className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-2.5">
                      What to Look For
                    </h4>
                    <ul className="space-y-2 text-sm text-[#292524]">
                      {dossier.curatorialHighlights.map((note, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="text-[#9A3412] font-serif text-base leading-snug">
                            —
                          </span>
                          <span className="leading-relaxed">{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {dossier.nearbyPairings.length > 0 && (
                  <div>
                    <h4 className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-3">
                      Make It a Half-Day Cultural Walk
                    </h4>
                    <div className="divide-y divide-[#E7E2D8] border-y border-[#E7E2D8]">
                      {dossier.nearbyPairings.map((place, idx) => (
                        <div key={idx} className="py-3.5 space-y-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-serif text-lg font-semibold text-[#1C1917] flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#9A3412] shrink-0" />
                              {place.name}
                            </span>
                            <span className="text-xs font-mono text-[#57534E] shrink-0 tabular-nums">
                              {place.distanceNote}
                            </span>
                          </div>
                          <p className="text-xs text-[#57534E]">{place.category}</p>
                          <p className="text-sm text-[#44403C] leading-relaxed">
                            {place.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {dossier.visitorTips && (
                  <div className="p-4 bg-[#F3EFE6] border border-[#E7E2D8] rounded-sm">
                    <h4 className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-1.5">
                      Practical Visitor Notes
                    </h4>
                    <p className="text-sm text-[#292524] leading-relaxed">
                      {dossier.visitorTips}
                    </p>
                  </div>
                )}

                {dossier.sources.length > 0 && (
                  <div>
                    <h4 className="text-xs uppercase tracking-widest text-[#57534E] font-medium mb-2">
                      Archival &amp; Official Sources
                    </h4>
                    <ul className="space-y-1.5 text-xs">
                      {dossier.sources.map((src, idx) => (
                        <li key={idx}>
                          <a
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#1E3A8A] hover:underline inline-flex items-center gap-1 break-all"
                          >
                            <span>{src.title}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
