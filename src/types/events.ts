export type DisciplineCategory =
  | 'all'
  | 'exhibition'
  | 'walking-tour'
  | 'lecture'
  | 'living-heritage'
  | 'historic-site';

export type TimeframeFilter = 'this-week' | 'this-weekend' | 'this-month' | 'upcoming';

export type AdmissionFilter = 'all' | 'free' | 'ticketed';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface CulturalEvent {
  id: string;
  title: string;
  discipline: Exclude<DisciplineCategory, 'all'>;
  venue: string;
  neighborhood: string;
  dateDisplay: string;
  timeDisplay: string;
  isoDate: string;
  admission: string;
  isFree: boolean;
  eraOrFocus: string;
  summary: string;
  highlights: string[];
  officialUrl: string;
  accessibilityNote: string;
}

export interface DiscoveryResponse {
  resolvedLocation: string;
  regionalContext: string;
  events: CulturalEvent[];
  sources: GroundingSource[];
  searchedAt: string;
}

export interface EventCoordinates {
  lat: number;
  lng: number;
  formattedAddress?: string;
}

export interface NearbyPairing {
  name: string;
  category: string;
  distanceNote: string;
  description: string;
}

export interface EventDossier {
  historicalContext: string;
  curatorialHighlights: string[];
  nearbyPairings: NearbyPairing[];
  visitorTips: string;
  sources: GroundingSource[];
}
