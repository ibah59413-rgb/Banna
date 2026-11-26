import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractGroundingSources(response: any): Array<{ title: string; uri: string }> {
  const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  const seen = new Set<string>();
  const sources: Array<{ title: string; uri: string }> = [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (typeof uri === 'string' && uri.startsWith('http') && !seen.has(uri)) {
      seen.add(uri);
      sources.push({
        title: typeof title === 'string' && title.trim() ? title.trim() : new URL(uri).hostname,
        uri,
      });
    }
  }
  return sources.slice(0, 12);
}

function parseJsonSafe<T>(rawText: string | undefined): T {
  if (!rawText || !rawText.trim()) {
    throw new Error('Model returned an empty response.');
  }
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return JSON.parse(cleaned) as T;
}

function formatApiError(err: any, fallback: string): { status: number; message: string } {
  let status = err?.status && Number.isInteger(err.status) ? err.status : 500;
  let message = typeof err?.message === 'string' && err.message ? err.message : fallback;

  try {
    if (message.trim().startsWith('{')) {
      const parsed = JSON.parse(message);
      if (parsed?.error?.code && Number.isInteger(parsed.error.code)) {
        status = parsed.error.code;
      }
      if (typeof parsed?.error?.message === 'string' && parsed.error.message) {
        message = parsed.error.message;
      }
    }
  } catch {
    // Keep original message if not JSON
  }

  if (status === 429) {
    message = `Gemini API quota or rate limit reached: ${message}`;
  }

  return { status, message };
}

const DISCIPLINE_LABELS: Record<string, string> = {
  all: 'all history and culture disciplines (museum exhibitions, heritage walking tours, archival lectures, living heritage festivals, and historic house/site programs)',
  exhibition: 'museum exhibitions, archival showcases, and historical gallery openings',
  'walking-tour': 'guided historic walking tours, architectural preservation walks, and neighborhood heritage trails',
  lecture: 'historical society lectures, author talks, archival symposia, and civic library panels',
  'living-heritage': 'living heritage demonstrations, traditional craft workshops, folklore performances, and cultural heritage festivals',
  'historic-site': 'historic house tours, preservation site open days, archaeological digs, and monument programs',
};

const TIMEFRAME_LABELS: Record<string, string> = {
  'this-week': 'occurring during the next 7 days',
  'this-weekend': 'occurring this coming Friday through Sunday',
  'this-month': 'occurring within the next 30 days',
  upcoming: 'occurring over the next 2 to 3 months or currently on view this season',
};

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/config', (_req: Request, res: Response) => {
    res.json({
      mapsApiKey:
        process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '',
    });
  });

  app.post('/api/events/geocode', async (req: Request, res: Response) => {
    try {
      const { lat, lng } = req.body as { lat?: number; lng?: number };
      if (typeof lat !== 'number' || typeof lng !== 'number') {
        res.status(400).json({ error: 'Valid latitude and longitude are required.' });
        return;
      }

      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&zoom=12`;

      const geoRes = await fetch(url, {
        headers: {
          'User-Agent': 'CivicAlmanac/1.0',
          'Accept-Language': 'en',
        },
      });

      if (geoRes.ok) {
        const data = (await geoRes.json()) as {
          address?: {
            city?: string;
            town?: string;
            village?: string;
            county?: string;
            state?: string;
            country?: string;
          };
        };
        const addr = data.address || {};
        const locality = addr.city || addr.town || addr.village || addr.county;
        const region = addr.state || addr.country;
        const cityLabel = [locality, region].filter(Boolean).join(', ');
        if (cityLabel) {
          res.json({ cityLabel });
          return;
        }
      }

      res.json({ cityLabel: `${lat.toFixed(3)}, ${lng.toFixed(3)}` });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || 'Unable to resolve coordinates.' });
    }
  });

  app.post('/api/events/discover', async (req: Request, res: Response) => {
    try {
      const {
        location = 'Boston, MA',
        timeframe = 'this-month',
        discipline = 'all',
        query = '',
      } = req.body as {
        location?: string;
        timeframe?: string;
        discipline?: string;
        query?: string;
      };

      const cleanLocation = location.trim() || 'Boston, MA';
      const todayIso = new Date().toISOString().split('T')[0];
      const disciplineFocus = DISCIPLINE_LABELS[discipline] || DISCIPLINE_LABELS.all;
      const timeframeFocus = TIMEFRAME_LABELS[timeframe] || TIMEFRAME_LABELS['this-month'];
      const topicClause = query.trim()
        ? ` Pay special attention to topics matching: "${query.trim()}".`
        : '';

      const ai = getGeminiClient();

      const prompt = [
        `Today's date is ${todayIso}.`,
        `Search for real, verified, currently active or upcoming local history and culture events in and around "${cleanLocation}"`,
        `(${timeframeFocus}) focused on ${disciplineFocus}.${topicClause}`,
        `Prioritize authentic local museums, historical societies, civic libraries, historic house trusts, preservation alliances, architectural tours, and regional cultural centers.`,
        `Return 8 distinct events with accurate venues, neighborhoods, admission details, realistic dates/schedules relative to ${todayIso}, and official event or institution URLs discovered via Google Search.`,
        `Every event must have discipline set to one of: "exhibition", "walking-tour", "lecture", "living-heritage", or "historic-site".`,
      ].join(' ');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are an erudite cultural archivist and local civic historian. Use Google Search to locate real, verifiable history and culture programming at museums, historical societies, historic sites, and cultural institutions. Never invent fake institutions or fake URLs; if an exact event URL is not in search results, provide the institution official calendar URL or leave officialUrl as an empty string.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              resolvedLocation: {
                type: Type.STRING,
                description: 'Normalized City, State/Country label for the searched area.',
              },
              regionalContext: {
                type: Type.STRING,
                description:
                  'A crisp 1-2 sentence curatorial overview of the historical and cultural institutions active in this area right now.',
              },
              events: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    discipline: {
                      type: Type.STRING,
                      description:
                        'One of: exhibition, walking-tour, lecture, living-heritage, historic-site',
                    },
                    venue: { type: Type.STRING },
                    neighborhood: { type: Type.STRING },
                    dateDisplay: { type: Type.STRING },
                    timeDisplay: { type: Type.STRING },
                    isoDate: {
                      type: Type.STRING,
                      description: 'ISO YYYY-MM-DD start or next session date',
                    },
                    admission: { type: Type.STRING },
                    isFree: { type: Type.BOOLEAN },
                    eraOrFocus: {
                      type: Type.STRING,
                      description: 'Historical period or cultural focus, e.g. 19th-Century Maritime',
                    },
                    summary: {
                      type: Type.STRING,
                      description: 'Concise 2-sentence curatorial description.',
                    },
                    highlights: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: '2 to 3 specific highlights or featured works.',
                    },
                    officialUrl: {
                      type: Type.STRING,
                      description: 'Official institution or event URL if verified, else empty string.',
                    },
                    accessibilityNote: {
                      type: Type.STRING,
                      description: 'Brief visitor access note such as step-free access or walking distance.',
                    },
                  },
                  required: [
                    'id',
                    'title',
                    'discipline',
                    'venue',
                    'neighborhood',
                    'dateDisplay',
                    'timeDisplay',
                    'isoDate',
                    'admission',
                    'isFree',
                    'eraOrFocus',
                    'summary',
                    'highlights',
                    'officialUrl',
                    'accessibilityNote',
                  ],
                },
              },
            },
            required: ['resolvedLocation', 'regionalContext', 'events'],
          },
        },
      });

      const parsed = parseJsonSafe<{
        resolvedLocation: string;
        regionalContext: string;
        events: any[];
      }>(response.text);

      const allowedDisciplines = new Set([
        'exhibition',
        'walking-tour',
        'lecture',
        'living-heritage',
        'historic-site',
      ]);

      const normalizedEvents = (parsed.events || []).map((ev, index) => ({
        id: String(ev.id || `evt-${index}-${Date.now()}`),
        title: String(ev.title || 'Untitled Cultural Program'),
        discipline: allowedDisciplines.has(ev.discipline) ? ev.discipline : 'exhibition',
        venue: String(ev.venue || 'Local Cultural Institution'),
        neighborhood: String(ev.neighborhood || parsed.resolvedLocation || cleanLocation),
        dateDisplay: String(ev.dateDisplay || 'Upcoming'),
        timeDisplay: String(ev.timeDisplay || 'Check venue schedule'),
        isoDate: /^\d{4}-\d{2}-\d{2}$/.test(String(ev.isoDate || ''))
          ? String(ev.isoDate)
          : todayIso,
        admission: String(ev.admission || 'See venue for admission'),
        isFree: Boolean(ev.isFree),
        eraOrFocus: String(ev.eraOrFocus || 'Local History & Heritage'),
        summary: String(ev.summary || ''),
        highlights: Array.isArray(ev.highlights) ? ev.highlights.map(String).slice(0, 3) : [],
        officialUrl:
          typeof ev.officialUrl === 'string' && ev.officialUrl.startsWith('http')
            ? ev.officialUrl
            : '',
        accessibilityNote: String(ev.accessibilityNote || 'Contact venue for access details'),
      }));

      res.json({
        resolvedLocation: parsed.resolvedLocation || cleanLocation,
        regionalContext: parsed.regionalContext || '',
        events: normalizedEvents,
        sources: extractGroundingSources(response),
        searchedAt: new Date().toISOString(),
      });
    } catch (err: any) {
      const formatted = formatApiError(
        err,
        'Failed to discover local history and culture events.'
      );
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/events/dossier', async (req: Request, res: Response) => {
    try {
      const { title, venue, location, dateDisplay, discipline, eraOrFocus } = req.body as {
        title?: string;
        venue?: string;
        location?: string;
        dateDisplay?: string;
        discipline?: string;
        eraOrFocus?: string;
      };

      if (!title || !venue) {
        res.status(400).json({ error: 'Event title and venue are required.' });
        return;
      }

      const ai = getGeminiClient();

      const prompt = [
        `Prepare a concise curatorial visitor dossier for the local history/culture event "${title}" at "${venue}" in "${location || 'the area'}" (${dateDisplay || 'upcoming'}, focus: ${eraOrFocus || discipline || 'history & culture'}).`,
        `Use Google Search to verify historical context about the venue or subject, key highlights to look for, 2-3 nearby historic landmarks or independent cultural spots within walking distance to pair into a half-day outing, and practical visitor tips.`,
      ].join(' ');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are a museum curator and urban historian writing a field guide dossier for thoughtful travelers and local residents. Keep prose crisp, authoritative, and historically grounded.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              historicalContext: {
                type: Type.STRING,
                description:
                  '2 concise paragraphs explaining the historical significance of the venue, collection, or cultural tradition.',
              },
              curatorialHighlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 specific things, artifacts, or architectural details to notice.',
              },
              nearbyPairings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: { type: Type.STRING },
                    distanceNote: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['name', 'category', 'distanceNote', 'description'],
                },
                description: '2 to 3 nearby historic sites, archives, or cultural spots to pair.',
              },
              visitorTips: {
                type: Type.STRING,
                description: 'Practical transit, reservation, or timing advice.',
              },
            },
            required: ['historicalContext', 'curatorialHighlights', 'nearbyPairings', 'visitorTips'],
          },
        },
      });

      const parsed = parseJsonSafe<{
        historicalContext: string;
        curatorialHighlights: string[];
        nearbyPairings: Array<{
          name: string;
          category: string;
          distanceNote: string;
          description: string;
        }>;
        visitorTips: string;
      }>(response.text);

      res.json({
        historicalContext: parsed.historicalContext || '',
        curatorialHighlights: Array.isArray(parsed.curatorialHighlights)
          ? parsed.curatorialHighlights
          : [],
        nearbyPairings: Array.isArray(parsed.nearbyPairings) ? parsed.nearbyPairings : [],
        visitorTips: parsed.visitorTips || '',
        sources: extractGroundingSources(response),
      });
    } catch (err: any) {
      const formatted = formatApiError(err, 'Failed to prepare curatorial dossier.');
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Civic Almanac server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
