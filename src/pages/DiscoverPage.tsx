import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Compass,
  ExternalLink,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  AdmissionFilter,
  CulturalEvent,
  DisciplineCategory,
  DiscoveryResponse,
  TimeframeFilter,
} from '../types/events';
import {
  DISCIPLINE_IMAGES,
  DISCIPLINE_LABELS,
  DISCIPLINE_SINGULAR,
  HERO_IMAGE_PATH,
  QUICK_CITIES,
} from '../utils/eventAssets';
import { TopBar } from '../components/TopBar';
import { ResilientImage } from '../components/ResilientImage';
import { EventDossierDrawer } from '../components/EventDossierDrawer';
import { ProgrammeDrawer } from '../components/ProgrammeDrawer';
import { EventSpatialMap } from '../components/EventSpatialMap';
import { Link } from '../router';

const SAVED_STORAGE_KEY = 'civic_almanac_saved_events_v1';

const OPERATIONS_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/projects', label: 'Projects' },
  { to: '/tasks', label: 'Tasks' },
  { to: '/reports', label: 'Reports' },
  { to: '/users', label: 'Team' },
  { to: '/logs', label: 'Logs' },
  { to: '/settings', label: 'Settings' },
];

const TIMEFRAME_OPTIONS: Array<{ value: TimeframeFilter; label: string }> = [
  { value: 'this-week', label: 'This Week' },
  { value: 'this-weekend', label: 'This Weekend' },
  { value: 'this-month', label: 'This Month' },
  { value: 'upcoming', label: 'Upcoming Season' },
];

const DISCIPLINE_KEYS: DisciplineCategory[] = [
  'all',
  'exhibition',
  'walking-tour',
  'lecture',
  'living-heritage',
  'historic-site',
];

export function DiscoverPage() {
  const [locationInput, setLocationInput] = useState('Boston, MA');
  const [topicInput, setTopicInput] = useState('');
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('this-month');
  const [activeDiscipline, setActiveDiscipline] = useState<DisciplineCategory>('all');
  const [admissionFilter, setAdmissionFilter] = useState<AdmissionFilter>('all');

  const [discovery, setDiscovery] = useState<DiscoveryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedEvent, setSelectedEvent] = useState<CulturalEvent | null>(null);
  const [programmeOpen, setProgrammeOpen] = useState(false);
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    () => (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || ''
  );
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [showSpatialMap, setShowSpatialMap] = useState(true);

  const [savedEvents, setSavedEvents] = useState<CulturalEvent[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    if (mapsApiKey) return;
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.mapsApiKey) {
          setMapsApiKey(String(data.mapsApiKey));
        }
      })
      .catch(() => {
        // Non-fatal; EventSpatialMap handles missing key gracefully
      });
  }, [mapsApiKey]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedEvents));
    } catch {
      // Ignore storage write errors
    }
  }, [savedEvents]);

  const fetchEvents = useCallback(
    async (params: {
      location: string;
      timeframe: TimeframeFilter;
      discipline: DisciplineCategory;
      query: string;
    }) => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch('/api/events/discover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Unable to load local cultural events.');
        }
        setDiscovery(data as DiscoveryResponse);
      } catch (err: any) {
        setError(err?.message || 'Unable to connect to the discovery service.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchEvents({
      location: 'Boston, MA',
      timeframe: 'this-month',
      discipline: 'all',
      query: '',
    });
  }, [fetchEvents]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    fetchEvents({
      location: locationInput,
      timeframe,
      discipline: activeDiscipline,
      query: topicInput,
    });
  };

  const handleQuickCity = (city: string) => {
    setLocationInput(city);
    fetchEvents({
      location: city,
      timeframe,
      discipline: activeDiscipline,
      query: topicInput,
    });
  };

  const handleTimeframeChange = (nextTimeframe: TimeframeFilter) => {
    setTimeframe(nextTimeframe);
    fetchEvents({
      location: locationInput,
      timeframe: nextTimeframe,
      discipline: activeDiscipline,
      query: topicInput,
    });
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Location services are unavailable in this browser. Enter a city or ZIP code.');
      return;
    }

    setLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const geoRes = await fetch('/api/events/geocode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lat: latitude, lng: longitude }),
          });
          const geoData = await geoRes.json();
          const cityLabel = geoData.cityLabel || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
          setLocationInput(cityLabel);
          await fetchEvents({
            location: cityLabel,
            timeframe,
            discipline: activeDiscipline,
            query: topicInput,
          });
        } catch (err: any) {
          setError(err?.message || 'Could not resolve your current location.');
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setError('Location permission was declined. You can search any city or neighborhood above.');
      },
      { timeout: 8000 }
    );
  };

  const savedIds = useMemo(() => new Set(savedEvents.map((e) => e.id)), [savedEvents]);

  const toggleSaveEvent = (ev: CulturalEvent) => {
    setSavedEvents((prev) =>
      prev.some((item) => item.id === ev.id)
        ? prev.filter((item) => item.id !== ev.id)
        : [...prev, ev]
    );
  };

  const filteredEvents = useMemo(() => {
    const base = discovery?.events || [];
    return base.filter((ev) => {
      if (activeDiscipline !== 'all' && ev.discipline !== activeDiscipline) {
        return false;
      }
      if (admissionFilter === 'free' && !ev.isFree) {
        return false;
      }
      if (admissionFilter === 'ticketed' && ev.isFree) {
        return false;
      }
      return true;
    });
  }, [discovery, activeDiscipline, admissionFilter]);

  const sortedSchedule = useMemo(() => {
    return [...filteredEvents].sort((a, b) => a.isoDate.localeCompare(b.isoDate));
  }, [filteredEvents]);

  const leadEvent = filteredEvents[0] || null;
  const secondaryEvents = filteredEvents.slice(1, 4);
  const remainingCount = Math.max(0, filteredEvents.length - 4);

  const totalFreeCount = useMemo(
    () => (discovery?.events || []).filter((e) => e.isFree).length,
    [discovery]
  );

  const activeTimeframeLabel =
    TIMEFRAME_OPTIONS.find((t) => t.value === timeframe)?.label || 'This Month';

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <TopBar savedCount={savedEvents.length} onOpenProgramme={() => setProgrammeOpen(true)} />

      <main className="flex-1">
        {/* Hero & Local Discovery Section */}
        <section id="discover" className="border-b border-[#E7E2D8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <p className="text-xs uppercase tracking-widest text-[#57534E] font-medium">
                    Regional Heritage &amp; Cultural Calendar
                  </p>
                  <h1
                    className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1917] leading-[1.08] tracking-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    History &amp; culture events happening around you
                  </h1>
                  <p className="text-base text-[#44403C] leading-relaxed max-w-xl">
                    Locate museum exhibitions, architectural walking tours, archival lectures, and
                    living heritage programs hosted by local historical societies and civic
                    institutions.
                  </p>
                </div>

                <form
                  onSubmit={handleSearchSubmit}
                  className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-sm p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-7">
                      <label
                        htmlFor="location-input"
                        className="block text-xs font-medium text-[#57534E] mb-1.5"
                      >
                        City, Neighborhood, or Postal Code
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="location-input"
                          type="text"
                          value={locationInput}
                          onChange={(e) => setLocationInput(e.target.value)}
                          placeholder="e.g. Boston, MA or Santa Fe"
                          className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FBF9F5] border border-[#D6CEBE] rounded-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#9A3412] focus:ring-1 focus:ring-[#9A3412]"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-5">
                      <label
                        htmlFor="timeframe-select"
                        className="block text-xs font-medium text-[#57534E] mb-1.5"
                      >
                        Timeframe
                      </label>
                      <select
                        id="timeframe-select"
                        value={timeframe}
                        onChange={(e) => handleTimeframeChange(e.target.value as TimeframeFilter)}
                        className="w-full px-3 py-2.5 text-sm bg-[#FBF9F5] border border-[#D6CEBE] rounded-sm text-[#1C1917] focus:outline-none focus:border-[#9A3412] focus:ring-1 focus:ring-[#9A3412]"
                      >
                        {TIMEFRAME_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-7">
                      <label
                        htmlFor="topic-input"
                        className="block text-xs font-medium text-[#57534E] mb-1.5"
                      >
                        Historical Era or Cultural Interest (Optional)
                      </label>
                      <div className="relative">
                        <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="topic-input"
                          type="text"
                          value={topicInput}
                          onChange={(e) => setTopicInput(e.target.value)}
                          placeholder="e.g. maritime, architecture, jazz, printmaking"
                          className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FBF9F5] border border-[#D6CEBE] rounded-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#9A3412] focus:ring-1 focus:ring-[#9A3412]"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-5 flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 px-4 py-2.5 text-sm font-medium text-[#FBF9F5] bg-[#9A3412] hover:bg-[#7C2D12] disabled:opacity-60 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Searching
                          </>
                        ) : (
                          'Find Events'
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleUseMyLocation}
                        disabled={locating || loading}
                        title="Use current browser location"
                        aria-label="Use my current location"
                        className="px-3 py-2.5 text-sm font-medium text-[#1C1917] bg-[#F3EFE6] hover:bg-[#EBE6DF] border border-[#D6CEBE] rounded-sm transition-colors shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        {locating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Compass className="w-4 h-4 text-[#9A3412]" />
                        )}
                        <span className="hidden xl:inline whitespace-nowrap">Near Me</span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E7E2D8] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#57534E]">
                    <span>Notable districts:</span>
                    {QUICK_CITIES.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => handleQuickCity(city)}
                        className={`hover:text-[#9A3412] hover:underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer ${
                          locationInput.toLowerCase() === city.toLowerCase()
                            ? 'text-[#9A3412] font-medium underline'
                            : ''
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </form>
              </div>

              <div className="lg:col-span-6 flex flex-col">
                <div className="flex-1 min-h-[280px] lg:min-h-[380px] overflow-hidden rounded-sm border border-[#E7E2D8] bg-[#EBE6DF]">
                  <ResilientImage
                    src={HERO_IMAGE_PATH}
                    alt="Visitors studying historical cartography inside a sunlit limestone museum gallery"
                    fallbackTitle="Civic Archival Galleries"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs font-serif italic text-[#57534E] mt-2.5">
                  Fig. 1 — Civic archival galleries, preservation districts, and museum programs
                  currently open for public attendance.
                </p>
              </div>
            </div>

            {/* Operational Utility Ribbon */}
            <div className="mt-8 pt-6 border-t border-[#E7E2D8] grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#57534E]">Region</p>
                <p className="font-serif text-xl font-semibold text-[#1C1917] mt-1 truncate">
                  {discovery?.resolvedLocation || locationInput}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-[#57534E]">Active Window</p>
                <p className="font-serif text-xl font-semibold text-[#1C1917] mt-1">
                  {activeTimeframeLabel}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-[#57534E]">Programs Listed</p>
                <p className="font-mono text-xl font-medium text-[#1C1917] mt-1 tabular-nums">
                  {loading ? '—' : discovery?.events.length ?? 0}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-[#57534E]">Free Admission</p>
                <p className="font-mono text-xl font-medium text-[#1C1917] mt-1 tabular-nums">
                  {loading ? '—' : totalFreeCount}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Filter Toolbar */}
        <section className="bg-[#F3EFE6]/70 border-b border-[#E7E2D8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter by cultural discipline"
              className="flex flex-wrap items-center gap-1.5"
            >
              {DISCIPLINE_KEYS.map((key) => {
                const isActive = activeDiscipline === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveDiscipline(key)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#1C1917] text-[#FBF9F5]'
                        : 'text-[#44403C] hover:bg-[#EBE6DF] hover:text-[#1C1917]'
                    }`}
                  >
                    {DISCIPLINE_LABELS[key]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-[#57534E] mr-1">Admission:</span>
              {(['all', 'free', 'ticketed'] as AdmissionFilter[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAdmissionFilter(mode)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    admissionFilter === mode
                      ? 'bg-[#FFFFFF] text-[#1C1917] border border-[#D6CEBE]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {mode === 'all' ? 'All' : mode === 'free' ? 'Free Only' : 'Ticketed'}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Error Banner */}
        {error && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <div className="p-5 bg-[#FFFFFF] border border-[#D6CEBE] rounded-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <p className="font-serif text-lg font-semibold text-[#9A3412]">
                  Discovery Request Notice
                </p>
                <p className="text-sm text-[#44403C]">{error}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  fetchEvents({
                    location: locationInput,
                    timeframe,
                    discipline: activeDiscipline,
                    query: topicInput,
                  })
                }
                className="px-4 py-2 text-sm font-medium bg-[#1C1917] text-[#FBF9F5] hover:bg-[#9A3412] rounded-sm inline-flex items-center gap-2 shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <RotateCcw className="w-4 h-4" />
                Retry Search
              </button>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
            <div className="space-y-2">
              <div className="h-3 w-40 bg-[#EBE6DF] rounded-sm" />
              <div className="h-8 w-96 max-w-full bg-[#EBE6DF] rounded-sm" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#E7E2D8]">
              <div className="lg:col-span-6 aspect-[4/3] bg-[#EBE6DF] rounded-sm animate-pulse" />
              <div className="lg:col-span-6 space-y-4 py-2">
                <div className="h-4 w-48 bg-[#EBE6DF] rounded-sm" />
                <div className="h-10 w-full bg-[#EBE6DF] rounded-sm" />
                <div className="h-24 w-full bg-[#EBE6DF] rounded-sm" />
                <div className="h-10 w-44 bg-[#EBE6DF] rounded-sm" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[4/3] bg-[#EBE6DF] rounded-sm animate-pulse" />
                  <div className="h-3 w-36 bg-[#EBE6DF] rounded-sm" />
                  <div className="h-7 w-full bg-[#EBE6DF] rounded-sm" />
                  <div className="h-16 w-full bg-[#EBE6DF] rounded-sm" />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Main Discovery Content */}
        {!loading && discovery && (
          <>
            {/* Spatial Cultural Atlas */}
            <section id="spatial-map" className="border-b border-[#E7E2D8] py-10 bg-[#FBF9F5]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#57534E]">
                      Spatial Cultural Atlas · {discovery.resolvedLocation}
                    </p>
                    <h2 className="font-serif text-3xl font-semibold text-[#1C1917] mt-1">
                      Explore Programs on the Map
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSpatialMap((prev) => !prev)}
                    className="px-3.5 py-2 text-xs font-medium bg-[#F3EFE6] hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] rounded-sm transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
                  >
                    {showSpatialMap ? 'Hide Map' : 'Show Map'}
                  </button>
                </div>

                {showSpatialMap && (
                  <EventSpatialMap
                    apiKey={mapsApiKey}
                    events={filteredEvents}
                    resolvedLocation={discovery.resolvedLocation}
                    savedIds={savedIds}
                    onSelectEvent={(ev) => setSelectedEvent(ev)}
                    onToggleSave={toggleSaveEvent}
                  />
                )}
              </div>
            </section>

            {/* Empty Filter State */}
            {filteredEvents.length === 0 ? (
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
                <h2 className="font-serif text-3xl font-semibold text-[#1C1917]">
                  No matching programs in this filter
                </h2>
                <p className="text-sm text-[#57534E] max-w-md mx-auto leading-relaxed">
                  {discovery.events.length > 0
                    ? `There are ${discovery.events.length} programs in ${discovery.resolvedLocation}, but none match your current discipline or admission filter.`
                    : `No events were returned for "${locationInput}" in this timeframe. Try expanding to "Upcoming Season" or searching a nearby metropolitan area.`}
                </p>
                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDiscipline('all');
                      setAdmissionFilter('all');
                    }}
                    className="px-4 py-2 text-sm font-medium bg-[#1C1917] text-[#FBF9F5] hover:bg-[#9A3412] rounded-sm cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTimeframeChange('upcoming')}
                    className="px-4 py-2 text-sm font-medium bg-[#F3EFE6] text-[#1C1917] border border-[#D6CEBE] hover:bg-[#EBE6DF] rounded-sm cursor-pointer"
                  >
                    Search Upcoming Season
                  </button>
                </div>
              </section>
            ) : (
              <>
                {/* Tier 1 + Tier 2: Editorial Front Page */}
                <section
                  id="featured-season"
                  className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12"
                >
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E7E2D8]">
                    <div className="space-y-1.5 max-w-3xl">
                      <p className="text-xs uppercase tracking-widest text-[#57534E]">
                        Curatorial Dispatch · {discovery.resolvedLocation}
                      </p>
                      <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                        Featured Historical &amp; Cultural Programs
                      </h2>
                      {discovery.regionalContext && (
                        <p className="text-sm sm:text-base text-[#44403C] leading-relaxed pt-1">
                          {discovery.regionalContext}
                        </p>
                      )}
                    </div>
                    <p className="text-xs font-mono text-[#57534E] shrink-0 tabular-nums">
                      Showing {filteredEvents.length} of {discovery.events.length} programs
                    </p>
                  </div>

                  {/* Tier 1: Lead Spotlight */}
                  {leadEvent && (
                    <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-[#E7E2D8] items-stretch">
                      <div className="lg:col-span-6">
                        <div className="aspect-[4/3] w-full h-full overflow-hidden rounded-sm border border-[#E7E2D8] bg-[#EBE6DF]">
                          <ResilientImage
                            src={DISCIPLINE_IMAGES[leadEvent.discipline]}
                            alt={`${leadEvent.title} at ${leadEvent.venue}`}
                            fallbackTitle={leadEvent.title}
                          />
                        </div>
                      </div>

                      <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                        <div className="space-y-3">
                          <div className="text-xs text-[#57534E] flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-medium text-[#9A3412]">Lead Dispatch</span>
                            <span aria-hidden="true">·</span>
                            <span>{DISCIPLINE_SINGULAR[leadEvent.discipline]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{leadEvent.eraOrFocus}</span>
                          </div>

                          <h3
                            className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight"
                            style={{ textWrap: 'balance' }}
                          >
                            {leadEvent.title}
                          </h3>

                          <p className="text-sm font-medium text-[#292524]">
                            {leadEvent.venue} · {leadEvent.neighborhood}
                          </p>

                          <p className="text-xs font-mono text-[#57534E] tabular-nums">
                            {leadEvent.dateDisplay} · {leadEvent.timeDisplay} · {leadEvent.admission}
                          </p>

                          <p className="text-base text-[#44403C] leading-relaxed pt-1">
                            {leadEvent.summary}
                          </p>

                          {leadEvent.highlights.length > 0 && (
                            <ul className="pt-2 space-y-1.5 text-sm text-[#292524]">
                              {leadEvent.highlights.map((h, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-[#9A3412]">—</span>
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setSelectedEvent(leadEvent)}
                            className="px-5 py-2.5 text-sm font-medium bg-[#9A3412] hover:bg-[#7C2D12] text-[#FBF9F5] rounded-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Open Curatorial Dossier
                            <ArrowRight className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleSaveEvent(leadEvent)}
                            className={`px-4 py-2.5 text-sm font-medium rounded-sm border inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                              savedIds.has(leadEvent.id)
                                ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                                : 'bg-[#FFFFFF] text-[#1C1917] border-[#D6CEBE] hover:bg-[#F3EFE6]'
                            }`}
                          >
                            <Bookmark
                              className={`w-4 h-4 ${savedIds.has(leadEvent.id) ? 'fill-current' : ''}`}
                            />
                            {savedIds.has(leadEvent.id) ? 'Saved' : 'Save'}
                          </button>
                        </div>
                      </div>
                    </article>
                  )}

                  {/* Tier 2: Secondary Features */}
                  {secondaryEvents.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {secondaryEvents.map((ev) => {
                        const isSaved = savedIds.has(ev.id);
                        return (
                          <article
                            key={ev.id}
                            className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-sm flex flex-col justify-between overflow-hidden"
                          >
                            <div>
                              <div className="aspect-[4/3] w-full bg-[#EBE6DF] border-b border-[#E7E2D8] overflow-hidden">
                                <ResilientImage
                                  src={DISCIPLINE_IMAGES[ev.discipline]}
                                  alt={`${ev.title} at ${ev.venue}`}
                                  fallbackTitle={ev.title}
                                />
                              </div>

                              <div className="p-6 space-y-3">
                                <div className="text-xs text-[#57534E] flex flex-wrap items-center gap-x-2 gap-y-1">
                                  <span>{DISCIPLINE_SINGULAR[ev.discipline]}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">{ev.dateDisplay}</span>
                                </div>

                                <h3 className="font-serif text-2xl font-semibold text-[#1C1917] leading-snug">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedEvent(ev)}
                                    className="text-left hover:text-[#9A3412] transition-colors cursor-pointer"
                                  >
                                    {ev.title}
                                  </button>
                                </h3>

                                <p className="text-xs text-[#57534E]">
                                  {ev.venue} · {ev.neighborhood}
                                </p>

                                <p className="text-sm text-[#44403C] leading-relaxed line-clamp-3">
                                  {ev.summary}
                                </p>
                              </div>
                            </div>

                            <div className="px-6 py-4 border-t border-[#E7E2D8] flex items-center justify-between gap-3">
                              <span className="text-xs font-mono text-[#57534E] truncate">
                                {ev.admission}
                              </span>

                              <div className="flex items-center gap-3 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => toggleSaveEvent(ev)}
                                  aria-label={isSaved ? `Remove ${ev.title}` : `Save ${ev.title}`}
                                  className={`text-xs font-medium inline-flex items-center gap-1 cursor-pointer py-1 ${
                                    isSaved
                                      ? 'text-[#9A3412]'
                                      : 'text-[#57534E] hover:text-[#1C1917]'
                                  }`}
                                >
                                  <Bookmark
                                    className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                                  />
                                  {isSaved ? 'Saved' : 'Save'}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSelectedEvent(ev)}
                                  className="text-xs font-medium text-[#1C1917] hover:text-[#9A3412] inline-flex items-center gap-1 cursor-pointer py-1"
                                >
                                  Dossier
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Tier 3: Chronological Archive Schedule */}
                <section
                  id="archive-index"
                  className="bg-[#F3EFE6]/50 border-t border-[#E7E2D8] py-12"
                >
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-widest text-[#57534E]">
                          Complete Chronological Schedule
                        </p>
                        <h2 className="font-serif text-3xl font-semibold text-[#1C1917] mt-1">
                          Regional Archive Index
                        </h2>
                      </div>
                      {remainingCount > 0 && (
                        <p className="text-xs text-[#57534E]">
                          Includes {remainingCount} additional{' '}
                          {remainingCount === 1 ? 'listing' : 'listings'} beyond featured dispatches
                        </p>
                      )}
                    </div>

                    <div className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-sm divide-y divide-[#E7E2D8]">
                      {sortedSchedule.map((ev) => {
                        const isSaved = savedIds.has(ev.id);
                        return (
                          <div
                            key={ev.id}
                            className="p-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center hover:bg-[#FBF9F5] transition-colors"
                          >
                            <div className="lg:col-span-3 space-y-0.5">
                              <p className="font-mono text-xs text-[#1C1917] tabular-nums">
                                {ev.dateDisplay}
                              </p>
                              <p className="font-mono text-xs text-[#57534E] tabular-nums">
                                {ev.timeDisplay}
                              </p>
                            </div>

                            <div className="lg:col-span-5 space-y-1">
                              <p className="text-xs text-[#57534E]">
                                {DISCIPLINE_SINGULAR[ev.discipline]} · {ev.eraOrFocus}
                              </p>
                              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                                <button
                                  type="button"
                                  onClick={() => setSelectedEvent(ev)}
                                  className="text-left hover:text-[#9A3412] transition-colors cursor-pointer"
                                >
                                  {ev.title}
                                </button>
                              </h3>
                              <p className="text-sm text-[#44403C]">
                                {ev.venue} · {ev.neighborhood}
                              </p>
                            </div>

                            <div className="lg:col-span-2 text-xs text-[#57534E]">
                              <p className="font-medium text-[#292524]">{ev.admission}</p>
                              <p className="mt-0.5">{ev.accessibilityNote}</p>
                            </div>

                            <div className="lg:col-span-2 flex items-center lg:justify-end gap-3">
                              <button
                                type="button"
                                onClick={() => toggleSaveEvent(ev)}
                                className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer whitespace-nowrap ${
                                  isSaved
                                    ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                                    : 'bg-[#FBF9F5] text-[#1C1917] border-[#D6CEBE] hover:bg-[#EBE6DF]'
                                }`}
                              >
                                {isSaved ? 'Saved' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedEvent(ev)}
                                className="px-3 py-1.5 text-xs font-medium text-[#9A3412] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                              >
                                View Details
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </>
            )}
          </>
        )}

        {/* Institutional Sources & Editorial Note */}
        <section id="about" className="border-t border-[#E7E2D8] py-12 bg-[#FBF9F5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs uppercase tracking-widest text-[#57534E]">
                About Civic Almanac
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                Curated local discovery grounded in civic institutions
              </h2>
              <p className="text-sm text-[#44403C] leading-relaxed">
                Civic Almanac surfaces upcoming exhibitions, walking tours, archival talks, and
                living heritage gatherings directly from regional museums, preservation trusts, and
                historical societies. Open any event dossier to review historical background and
                build a walkable half-day cultural itinerary.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs uppercase tracking-widest text-[#57534E]">
                Verified Reference Links for This Search
              </p>
              {discovery && discovery.sources.length > 0 ? (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
                  {discovery.sources.map((src, idx) => (
                    <li key={idx} className="truncate">
                      <a
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1E3A8A] hover:underline inline-flex items-center gap-1.5 max-w-full"
                      >
                        <span className="truncate">{src.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#57534E]">
                  Institution links and official calendars appear here whenever a regional search
                  completes.
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E7E2D8] bg-[#F3EFE6] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Operations console"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#44403C]"
          >
            <span className="uppercase tracking-widest text-[#78716C]">Operations</span>
            {OPERATIONS_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="hover:text-[#9A3412] hover:underline underline-offset-4 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#57534E]">
            <p>
              <span className="font-serif text-base font-semibold text-[#1C1917] mr-2">
                Civic Almanac
              </span>
              Local History &amp; Culture Discovery
            </p>
            <p>Verify hours and ticket availability directly with hosting institutions prior to visit.</p>
          </div>
        </div>
      </footer>

      <EventDossierDrawer
        event={selectedEvent}
        resolvedLocation={discovery?.resolvedLocation || locationInput}
        isSaved={selectedEvent ? savedIds.has(selectedEvent.id) : false}
        onToggleSave={toggleSaveEvent}
        onClose={() => setSelectedEvent(null)}
      />

      <ProgrammeDrawer
        isOpen={programmeOpen}
        savedEvents={savedEvents}
        onClose={() => setProgrammeOpen(false)}
        onRemoveEvent={(id) =>
          setSavedEvents((prev) => prev.filter((item) => item.id !== id))
        }
        onClearAll={() => setSavedEvents([])}
        onInspectEvent={(ev) => setSelectedEvent(ev)}
      />
    </div>
  );
}
