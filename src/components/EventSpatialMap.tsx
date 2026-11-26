/// <reference types="google.maps" />
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ArrowRight, Bookmark, Loader2, LocateFixed, MapPin } from 'lucide-react';
import { CulturalEvent, DisciplineCategory, EventCoordinates } from '../types/events';
import { DISCIPLINE_SINGULAR } from '../utils/eventAssets';

interface EventSpatialMapProps {
  apiKey: string;
  events: CulturalEvent[];
  resolvedLocation: string;
  savedIds: Set<string>;
  onSelectEvent: (event: CulturalEvent) => void;
  onToggleSave: (event: CulturalEvent) => void;
}

const Z_INDEX_SELECTED = 1000;
const Z_INDEX_HOVER = 999;

const DEFAULT_FALLBACK_CENTER: google.maps.LatLngLiteral = {
  lat: 42.3601,
  lng: -71.0589,
};

const DISCIPLINE_PIN_PALETTE: Record<
  Exclude<DisciplineCategory, 'all'>,
  { background: string; borderColor: string; label: string }
> = {
  exhibition: { background: '#1C1917', borderColor: '#44403C', label: 'Exhibitions' },
  'walking-tour': { background: '#14532D', borderColor: '#0F3F22', label: 'Walking Tours' },
  lecture: { background: '#1E3A8A', borderColor: '#172554', label: 'Lectures & Archives' },
  'living-heritage': { background: '#78350F', borderColor: '#451A03', label: 'Living Heritage' },
  'historic-site': { background: '#57534E', borderColor: '#292524', label: 'Historic Sites' },
};

function isQuotaError(err: unknown): boolean {
  const msg =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null
        ? JSON.stringify(err)
        : String(err);
  return (
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('QuotaExceededError') ||
    msg.includes('429')
  );
}

interface EventMarkerWithRefProps {
  event: CulturalEvent;
  coords: EventCoordinates;
  orderNumber: number;
  zIndex: number;
  isSelected: boolean;
  isHovered: boolean;
  onMarkerClick: (
    event: CulturalEvent,
    marker: google.maps.marker.AdvancedMarkerElement
  ) => void;
  onHoverChange: (id: string | null) => void;
}

function EventMarkerWithRef({
  event,
  coords,
  orderNumber,
  zIndex,
  isSelected,
  isHovered,
  onMarkerClick,
  onHoverChange,
}: EventMarkerWithRefProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const palette = DISCIPLINE_PIN_PALETTE[event.discipline];
  const highlighted = isSelected || isHovered;

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: coords.lat, lng: coords.lng }}
      zIndex={zIndex}
      title={`${orderNumber}. ${event.title} — ${event.venue}`}
      onClick={() => {
        if (marker) {
          onMarkerClick(event, marker);
        }
      }}
      onMouseEnter={() => onHoverChange(event.id)}
      onMouseLeave={() => onHoverChange(null)}
    >
      <Pin
        background={highlighted ? '#9A3412' : palette.background}
        borderColor={highlighted ? '#7C2D12' : palette.borderColor}
        glyphColor="#FBF9F5"
        glyphText={String(orderNumber)}
        scale={isSelected ? 1.2 : isHovered ? 1.12 : 1}
      />
    </AdvancedMarker>
  );
}

function SpatialMapInner({
  events,
  resolvedLocation,
  savedIds,
  onSelectEvent,
  onToggleSave,
}: Omit<EventSpatialMapProps, 'apiKey'>) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const coreLib = useMapsLibrary('core');
  const loadingStatus = useApiLoadingStatus();

  const cacheRef = useRef<Record<string, EventCoordinates>>({});
  const markerInstancesRef = useRef<Record<string, google.maps.marker.AdvancedMarkerElement>>({});

  const [coordsByEventId, setCoordsByEventId] = useState<Record<string, EventCoordinates>>({});
  const [regionCenter, setRegionCenter] = useState<google.maps.LatLngLiteral | null>(null);
  const [resolvingCoords, setResolvingCoords] = useState(false);

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedMarker, setSelectedMarker] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);

  useEffect(() => {
    if (loadingStatus === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [loadingStatus]);

  // Resolve venue coordinates dynamically via Google Maps Places Library (no LLM-sourced coords)
  useEffect(() => {
    if (!placesLib || events.length === 0) {
      setCoordsByEventId({});
      return;
    }

    let cancelled = false;
    const PlaceCtor = placesLib.Place;

    async function resolveSingleQuery(textQuery: string): Promise<EventCoordinates | null> {
      const cached = cacheRef.current[textQuery];
      if (cached) return cached;

      const request: google.maps.places.SearchByTextRequest = {
        textQuery,
        fields: ['location', 'formattedAddress'],
        maxResultCount: 1,
        internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
      } as google.maps.places.SearchByTextRequest;

      const { places } = await PlaceCtor.searchByText(request);
      const match = places?.[0];
      if (!match?.location) return null;

      const lat =
        typeof match.location.lat === 'function' ? match.location.lat() : Number(match.location.lat);
      const lng =
        typeof match.location.lng === 'function' ? match.location.lng() : Number(match.location.lng);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

      const result: EventCoordinates = {
        lat,
        lng,
        formattedAddress: match.formattedAddress || undefined,
      };
      cacheRef.current[textQuery] = result;
      return result;
    }

    async function resolveAllVenues() {
      setResolvingCoords(true);
      try {
        if (resolvedLocation.trim()) {
          try {
            const centerHit = await resolveSingleQuery(resolvedLocation.trim());
            if (!cancelled && centerHit) {
              setRegionCenter({ lat: centerHit.lat, lng: centerHit.lng });
            }
          } catch (err) {
            if (isQuotaError(err)) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            }
          }
        }

        const nextCoords: Record<string, EventCoordinates> = {};
        for (const ev of events) {
          if (cancelled) return;
          const primaryQuery = `${ev.venue}, ${ev.neighborhood}, ${resolvedLocation}`.trim();
          const fallbackQuery = `${ev.neighborhood}, ${resolvedLocation}`.trim();

          try {
            let resolved = await resolveSingleQuery(primaryQuery);
            if (!resolved && fallbackQuery) {
              resolved = await resolveSingleQuery(fallbackQuery);
            }
            if (resolved) {
              nextCoords[ev.id] = resolved;
            }
          } catch (err) {
            if (isQuotaError(err)) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
              break;
            }
          }
        }

        if (!cancelled) {
          setCoordsByEventId(nextCoords);
        }
      } finally {
        if (!cancelled) {
          setResolvingCoords(false);
        }
      }
    }

    void resolveAllVenues();

    return () => {
      cancelled = true;
    };
  }, [placesLib, events, resolvedLocation]);

  // Clear stale InfoWindow if selected event is filtered out
  useEffect(() => {
    if (selectedEventId && !events.some((ev) => ev.id === selectedEventId)) {
      setSelectedEventId(null);
      setSelectedMarker(null);
    }
  }, [events, selectedEventId]);

  // Fit bounds when mapped events or core library update
  const fitAllMarkers = useCallback(() => {
    if (!map || !coreLib) return;
    const mapped = events
      .map((ev) => coordsByEventId[ev.id])
      .filter((c): c is EventCoordinates => Boolean(c));

    if (mapped.length === 0) {
      if (regionCenter) {
        map.panTo(regionCenter);
        map.setZoom(12);
      }
      return;
    }

    if (mapped.length === 1) {
      map.panTo({ lat: mapped[0].lat, lng: mapped[0].lng });
      map.setZoom(14);
      return;
    }

    const bounds = new coreLib.LatLngBounds();
    for (const coord of mapped) {
      bounds.extend({ lat: coord.lat, lng: coord.lng });
    }
    map.fitBounds(bounds, { top: 48, right: 48, bottom: 48, left: 48 });
  }, [map, coreLib, events, coordsByEventId, regionCenter]);

  useEffect(() => {
    fitAllMarkers();
  }, [fitAllMarkers]);

  // Sort mapped events by descending latitude so southern markers render cleanly in front
  const sortedMarkers = useMemo(() => {
    const ordered = events
      .map((ev, index) => ({
        event: ev,
        orderNumber: index + 1,
        coords: coordsByEventId[ev.id],
      }))
      .filter((item): item is { event: CulturalEvent; orderNumber: number; coords: EventCoordinates } =>
        Boolean(item.coords)
      );

    return [...ordered]
      .sort((a, b) => b.coords.lat - a.coords.lat)
      .map((item, idx) => ({
        ...item,
        baseZIndex: idx,
      }));
  }, [events, coordsByEventId]);

  const selectedItem = useMemo(
    () => events.find((ev) => ev.id === selectedEventId) || null,
    [events, selectedEventId]
  );

  const handleMarkerClick = useCallback(
    (ev: CulturalEvent, marker: google.maps.marker.AdvancedMarkerElement) => {
      markerInstancesRef.current[ev.id] = marker;
      setSelectedEventId(ev.id);
      setSelectedMarker(marker);
      const coord = coordsByEventId[ev.id];
      if (map && coord) {
        map.panTo({ lat: coord.lat, lng: coord.lng });
      }
    },
    [map, coordsByEventId]
  );

  const handleDirectoryClick = (ev: CulturalEvent) => {
    const coord = coordsByEventId[ev.id];
    setSelectedEventId(ev.id);
    if (map && coord) {
      map.panTo({ lat: coord.lat, lng: coord.lng });
      if ((map.getZoom() || 12) < 13) {
        map.setZoom(14);
      }
    }
    const marker = markerInstancesRef.current[ev.id];
    if (marker) {
      setSelectedMarker(marker);
    } else {
      setSelectedMarker(null);
    }
  };

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="p-8 bg-[#FFFFFF] border border-[#E7E2D8] rounded-sm text-center space-y-2">
        <p className="font-serif text-xl font-semibold text-[#1C1917]">
          Interactive map unavailable
        </p>
        <p className="text-sm text-[#57534E]">
          Unable to load the map display. Please verify your Google Maps API configuration or use
          the editorial listings below.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E7E2D8] bg-[#FFFFFF] rounded-sm overflow-hidden">
        {/* Left: Spatial Event Directory */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E7E2D8] flex flex-col max-h-[340px] lg:max-h-[580px]">
          <div className="px-5 py-3.5 border-b border-[#E7E2D8] bg-[#F3EFE6]/60 flex items-center justify-between gap-3">
            <span className="text-xs uppercase tracking-widest text-[#57534E] font-medium">
              Spatial Directory
            </span>
            <span className="text-xs font-mono text-[#57534E] tabular-nums">
              {resolvingCoords ? (
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin text-[#9A3412]" />
                  Locating…
                </span>
              ) : (
                `${sortedMarkers.length}/${events.length} mapped`
              )}
            </span>
          </div>

          <div className="divide-y divide-[#E7E2D8] overflow-y-auto flex-1">
            {events.length === 0 ? (
              <div className="p-6 text-sm text-[#57534E] leading-relaxed">
                No events match the active discipline or admission filter. Reset filters above to
                display pins on the map.
              </div>
            ) : (
              events.map((ev, index) => {
                const coord = coordsByEventId[ev.id];
                const isSelected = selectedEventId === ev.id;
                const isHovered = hoveredEventId === ev.id;
                const orderNumber = index + 1;

                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => handleDirectoryClick(ev)}
                    onMouseEnter={() => setHoveredEventId(ev.id)}
                    onMouseLeave={() => setHoveredEventId(null)}
                    className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer space-y-1 ${
                      isSelected
                        ? 'bg-[#F3EFE6]'
                        : isHovered
                          ? 'bg-[#FBF9F5]'
                          : 'bg-[#FFFFFF] hover:bg-[#FBF9F5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#57534E]">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className={`font-mono font-medium tabular-nums ${
                            isSelected ? 'text-[#9A3412]' : 'text-[#1C1917]'
                          }`}
                        >
                          {String(orderNumber).padStart(2, '0')}.
                        </span>
                        <span>{DISCIPLINE_SINGULAR[ev.discipline]}</span>
                      </span>
                      <span className="font-mono tabular-nums">{ev.dateDisplay}</span>
                    </div>

                    <p className="font-serif text-lg font-semibold text-[#1C1917] leading-snug">
                      {ev.title}
                    </p>

                    <p className="text-xs text-[#44403C] truncate">
                      {ev.venue} · {ev.neighborhood}
                    </p>

                    {coord?.formattedAddress ? (
                      <p className="text-[11px] text-[#78716C] truncate">{coord.formattedAddress}</p>
                    ) : resolvingCoords ? (
                      <p className="text-[11px] text-[#78716C]">Resolving map coordinates…</p>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Google Map Canvas (explicit height per CF2) */}
        <div className="lg:col-span-8 relative h-[460px] lg:h-[580px] w-full bg-[#EBE6DF]">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={regionCenter || DEFAULT_FALLBACK_CENTER}
            defaultZoom={12}
            gestureHandling="greedy"
            mapTypeControl={false}
            streetViewControl={false}
            fullscreenControl={true}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
          >
            {sortedMarkers.map(({ event, coords, orderNumber, baseZIndex }) => {
              const isSelected = selectedEventId === event.id;
              const isHovered = hoveredEventId === event.id;
              const zIndex = isSelected
                ? Z_INDEX_SELECTED
                : isHovered
                  ? Z_INDEX_HOVER
                  : baseZIndex;

              return (
                <EventMarkerWithRef
                  key={event.id}
                  event={event}
                  coords={coords}
                  orderNumber={orderNumber}
                  zIndex={zIndex}
                  isSelected={isSelected}
                  isHovered={isHovered}
                  onMarkerClick={handleMarkerClick}
                  onHoverChange={setHoveredEventId}
                />
              );
            })}

            {selectedItem && coordsByEventId[selectedItem.id] && (
              <InfoWindow
                anchor={selectedMarker || undefined}
                position={selectedMarker ? undefined : coordsByEventId[selectedItem.id]}
                pixelOffset={[0, -4]}
                maxWidth={300}
                onCloseClick={() => {
                  setSelectedEventId(null);
                  setSelectedMarker(null);
                }}
              >
                <div className="p-1 space-y-2 text-[#1C1917] font-sans">
                  <div className="text-[11px] text-[#57534E]">
                    {DISCIPLINE_SINGULAR[selectedItem.discipline]} · {selectedItem.dateDisplay}
                  </div>
                  <h4 className="font-serif text-lg font-semibold leading-snug text-[#1C1917]">
                    {selectedItem.title}
                  </h4>
                  <p className="text-xs text-[#44403C]">
                    {selectedItem.venue} · {selectedItem.admission}
                  </p>
                  {coordsByEventId[selectedItem.id]?.formattedAddress && (
                    <p className="text-[11px] text-[#78716C] flex items-start gap-1">
                      <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-[#9A3412]" />
                      <span>{coordsByEventId[selectedItem.id].formattedAddress}</span>
                    </p>
                  )}
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectEvent(selectedItem)}
                      className="px-2.5 py-1.5 text-xs font-medium bg-[#9A3412] hover:bg-[#7C2D12] text-[#FBF9F5] rounded-sm inline-flex items-center gap-1 cursor-pointer"
                    >
                      Open Dossier
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(selectedItem)}
                      className="px-2.5 py-1.5 text-xs font-medium bg-[#F3EFE6] hover:bg-[#EBE6DF] text-[#1C1917] border border-[#D6CEBE] rounded-sm inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Bookmark
                        className={`w-3 h-3 ${
                          savedIds.has(selectedItem.id) ? 'fill-current text-[#9A3412]' : ''
                        }`}
                      />
                      {savedIds.has(selectedItem.id) ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>

          <button
            type="button"
            onClick={fitAllMarkers}
            className="absolute bottom-4 left-4 z-10 px-3 py-2 text-xs font-medium bg-[#FBF9F5] hover:bg-[#F3EFE6] text-[#1C1917] border border-[#D6CEBE] rounded-sm shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5 text-[#9A3412]" />
            Fit All Markers
          </button>
        </div>
      </div>

      {/* Discipline Marker Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#57534E]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {Object.entries(DISCIPLINE_PIN_PALETTE).map(([key, item]) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
                style={{ backgroundColor: item.background }}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
        <p className="text-[11px] text-[#78716C]">
          Select any numbered pin or directory entry to inspect venue location and open its
          curatorial dossier.
        </p>
      </div>
    </div>
  );
}

export function EventSpatialMap(props: EventSpatialMapProps) {
  if (!props.apiKey) {
    return (
      <div className="p-8 bg-[#FFFFFF] border border-[#E7E2D8] rounded-sm text-center space-y-2">
        <p className="font-serif text-xl font-semibold text-[#1C1917]">
          Spatial map requires a Google Maps API key
        </p>
        <p className="text-sm text-[#57534E]">
          Configure <span className="font-mono text-xs">VITE_GOOGLE_MAPS_API_KEY</span> to enable
          interactive map pins and venue geolocation.
        </p>
      </div>
    );
  }

  return (
    <APIProvider apiKey={props.apiKey} libraries={['places', 'marker']} language="en">
      <SpatialMapInner
        events={props.events}
        resolvedLocation={props.resolvedLocation}
        savedIds={props.savedIds}
        onSelectEvent={props.onSelectEvent}
        onToggleSave={props.onToggleSave}
      />
    </APIProvider>
  );
}
