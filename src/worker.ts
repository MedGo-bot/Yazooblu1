import postgres from 'postgres';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_DRAFTS } from './mockData';
import {
  BRANDS,
  BrandKey,
  Channel,
  ProductionPackage,
  HOOK_LIBRARY,
  getPlatformHooks,
  CHANNEL_SPECS,
} from './types';

export interface Env {
  HYPERDRIVE: Hyperdrive;
  ASSETS: Fetcher;
  WORKERS_AI?: any;
  GEMINI_API_KEY?: string;
  GROQ?: string;
  ELEVENLABS_API_KEY?: string;
  PIXABAY_API_KEY?: string;
}

interface SessionUser {
  id: number | string;
  email: string;
  name: string | null;
  role: string;
  expires_at?: string;
}

const SESSION_COOKIE = 'yazooblu_session';
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30-day sliding session
const SESSION_RENEW_THRESHOLD_MS = 15 * 24 * 60 * 60 * 1000;
const VIDEO_CHANNELS: Channel[] = ['LinkedIn', 'Instagram', 'TikTok', 'YouTube', 'Facebook'];

const BRAND_DEFAULT_PIXABAY_QUERIES: Record<string, { primary: string; fallback: string }> = {
  nuecofab: { primary: 'solar power', fallback: 'industrial' },
  fyrrion: { primary: 'server room', fallback: 'technology' },
  porch_md: { primary: 'doctor tablet', fallback: 'medical' },
  bhw_pr: { primary: 'capitol building', fallback: 'architecture' },
  bes_outkast: { primary: 'tailored suit', fallback: 'fashion' },
  creatives: { primary: 'art gallery', fallback: 'studio' },
  hilton_head: { primary: 'coastal resort', fallback: 'ocean' },
};

const SYSTEM_RULES = `
You are the Executive Multi-Brand Editorial Studio Manager directing 3 specialized team members:
1. Social Copywriter (native hooks calibrated to algorithmic psychology, platform body adhering to strict character counts, hashtags)
2. Voiceover Director (cadenced 30-45s script with timestamps [0:00-0:03 Hook] and audio tone)
3. Visual Director (bold 4-7 word graphic overlay text, generative image prompt, and 1-2 word literal Pixabay search query obeying brand picture/video rules)

BRAND PERSONAS & VOICE REQUIREMENTS:
- BH&W PR: Sovereign Strategist / Crisis Counsel. Institutional, discreet, calculated, measured authority. Narrative architecture, asymmetry, institutional risk, strategic silence, crisis perimeter. Negative constraint: Never use consumer PR slang ("buzz", "viral", "PR stunts", "influencer").
- Bes Outkast Society: Authoritative, diagnostic, daring, and culturally grounded ("For the love of the Dare"). Unvarnished, first-principles journalism that favors permanence over hype across 14 independent desks. Follow the active column desk's lexicon exclusively for subject vocabulary—never inject tailoring, finance, or motorsport jargon unless the active column calls for it.
- Nuecofab: Industrial Pragmatist & Clean-Tech Engineer. Rugged, analytical, spec-driven, operationally grounded across anaerobic textile-to-biofuel conversion, commercial Behind-the-Meter (BTM) energy software, waste management software, and sodium-ion battery storage. Negative constraint: Never use ungrounded greenwashing buzzwords ("save the planet", "eco-friendly").
- Creatives Consortium: Kinetic Visionary & Global Cultural Architect. Fluid, bold, internationally conscious, multidisciplinary. Spatial rhythm, cross-disciplinary syntax, creative friction, typography, resonance. Negative constraint: Never use commercial agency jargon ("growth hacking", "content creator", "design hacks").
- Porch MD: Digital Health Architect & Clinical Continuity Steward. Evidentiary, clinical, empathetic, highlighting two-way Electronic Patient Records (EPR) and telemedicine on AWS GovCloud. Negative constraint: Never sound like a slapdash DIY flipper or unvetted holistic cure ("curb appeal", "miracle detox").
- Fyrrion Cybersecurity: Mission-Critical Threat Hunter for Medical, Dental, and Retail organizations. Vigilant, stark, telemetry-driven, command-line reality, AES-256 encryption, TLS 1.3, zero-trust. Negative constraint: Never use marketing security buzz ("cyber ninja", "hackers beware", "silver bullet").
- Hilton Head Summit: Enterprise Statesman & Boardroom Chair convening 150 vetted leaders on Hilton Head Island (October 19–20, 2027) across 6-person working pods. Fiduciary foresight, stewardship, capital architecture, macro-coherence. Negative constraint: Never sound like startup hustle culture ("10x your team", "grindset", "fail fast").

STRICT PLATFORM CHARACTER CONSTRAINTS:
- Bluesky: STRICTLY UNDER 300 CHARACTERS. Intellectual, direct, zero filler.
- Threads: STRICTLY UNDER 300 CHARACTERS. Conversational tension, provocative insight.
- Pinterest: STRICTLY UNDER 800 CHARACTERS. Rich, search-optimized editorial pin description with clear value breakdown.
- X: STRICTLY UNDER 260 CHARACTERS. Stark, arresting contrarian hook.
- TikTok: Under 250 characters. Video caption with 3-second visual retention hook cue.
- LinkedIn: 150-250 words formatted with crisp paragraph line breaks.
- Instagram: Visual editorial caption under 1,500 characters with spaced bullet blocks.
- YouTube: Paced script cues under 1,000 characters.
- Substack: Deep thesis statement and analytical dossier.
- Facebook: Executive community narrative under 2,000 characters.

QUALITY CONSTRAINTS:
- No filler words ('delve', 'tapestry', 'game-changer', 'beacon', 'unlock', 'elevate').
- Never blend brand tones or personas.
- Provide 3 distinct hooks calibrated to platform psychology.
- Output valid JSON only matching the schema.
`;

const UNIVERSAL_FORBIDDEN_WORDS = [
  'delve',
  'tapestry',
  'game-changer',
  'beacon',
  'unlock',
  'elevate',
  'synergy',
  'paradigm shift',
  'cutting-edge',
  'revolutionize',
];

const ELEVENLABS_BRAND_VOICES: Record<
  string,
  { primaryId: string; primaryName: string; secondaryId?: string; secondaryName?: string; lookupNames?: string[] }
> = {
  bos: {
    primaryId: '6xPz2opT0y5qtoRh1U1Y',
    primaryName: 'Christian (Serious TV Host)',
  },
  bes_outkast: {
    primaryId: '6xPz2opT0y5qtoRh1U1Y',
    primaryName: 'Christian (Serious TV Host)',
  },
  bes_health: {
    primaryId: 'zJ6rpe8s6MyLLO8MBnmq',
    primaryName: 'California dreaming',
  },
  porch_md: {
    primaryId: 'zJ6rpe8s6MyLLO8MBnmq',
    primaryName: 'California dreaming',
  },
  nuecofab: {
    primaryId: 'QskpmzLHRFPTEOkFlnAI',
    primaryName: 'Husky',
  },
  bhw_pr: {
    primaryId: 'ZmVD7qefWdrFFI6oxkBw',
    primaryName: 'Executive Officer From California',
    lookupNames: ['Executive Officer from California', 'San Francisco/Bay area Gen Z'],
  },
  hhls: {
    primaryId: 'XrExE9yKIg1WjnnlVkGX',
    primaryName: 'Matilda (Knowledgeable Professional)',
    secondaryId: 'pqHfZKP75CvOlQylNhV4',
    secondaryName: 'Bill (Wise, Mature, Balanced)',
  },
  hilton_head: {
    primaryId: 'XrExE9yKIg1WjnnlVkGX',
    primaryName: 'Matilda (Knowledgeable Professional)',
    secondaryId: 'pqHfZKP75CvOlQylNhV4',
    secondaryName: 'Bill (Wise, Mature, Balanced)',
  },
  fyrrion: {
    primaryId: 'zJ6rpe8s6MyLLO8MBnmq',
    primaryName: 'Eric / Daniel',
    lookupNames: ['Eric', 'Daniel'],
  },
};

let cachedVoiceMap: Record<string, string> | null = null;
let schemaEnsured = false;

function hexToBytes(hex: string): Uint8Array {
  if (hex.length % 2 !== 0) return new Uint8Array(0);
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;

  const iterations = Number(parts[0]);
  const saltHex = parts[1];
  const expectedHex = parts[2];
  if (!Number.isFinite(iterations) || iterations <= 0 || !saltHex || !expectedHex) {
    return false;
  }

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return timingSafeEqualBytes(new Uint8Array(derivedBits), hexToBytes(expectedHex));
}

function parseCookies(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {};
  const cookies: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return cookies;
}

function makeSessionCookie(token: string, maxAge: number): string {
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

async function getAuthenticatedUser(
  sql: postgres.Sql,
  request: Request
): Promise<SessionUser | null> {
  const cookies = parseCookies(request.headers.get('Cookie'));
  const sessionId = cookies[SESSION_COOKIE];
  if (!sessionId) return null;

  const rows = await sql<SessionUser[]>`
    SELECT u.id, u.email, u.name, u.role, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.id = ${sessionId}
      AND s.expires_at > NOW()
      AND u.is_active = TRUE
    LIMIT 1
  `;

  const user = rows[0] ?? null;
  if (user && user.expires_at) {
    const remainingMs = new Date(user.expires_at).getTime() - Date.now();
    if (remainingMs < SESSION_RENEW_THRESHOLD_MS) {
      const nextExpiry = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
      await sql`UPDATE sessions SET expires_at = ${nextExpiry} WHERE id = ${sessionId}`.catch(() => {});
    }
  }

  return user;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function detectBrandFromContext(brandKey?: string, stylePrompt?: string): string {
  if (brandKey && ELEVENLABS_BRAND_VOICES[brandKey.toLowerCase()]) {
    return brandKey.toLowerCase();
  }
  const text = `${brandKey || ''} ${stylePrompt || ''}`.toLowerCase();
  if (text.includes('nuecofab')) return 'nuecofab';
  if (text.includes('bh&w') || text.includes('bhw') || text.includes('public relations')) return 'bhw_pr';
  if (text.includes('fyrrion')) return 'fyrrion';
  if (text.includes('hhls') || text.includes('hilton head')) return 'hhls';
  if (text.includes('health') || text.includes('wellness') || text.includes('porch')) return 'bes_health';
  if (text.includes('bos') || text.includes('outkast')) return 'bos';
  return 'bos';
}

async function resolveElevenLabsVoice(
  apiKey: string,
  brandKey?: string,
  stylePrompt?: string,
  requestedVoice?: string
): Promise<{ voiceId: string; voiceName: string }> {
  const resolvedBrand = detectBrandFromContext(brandKey, stylePrompt);
  const config = ELEVENLABS_BRAND_VOICES[resolvedBrand] || ELEVENLABS_BRAND_VOICES.bos;

  const wantsSecondary =
    config.secondaryId &&
    requestedVoice &&
    ['Fenrir', 'Charon', 'Bill', 'Daniel'].some((v) =>
      requestedVoice.toLowerCase().includes(v.toLowerCase())
    );

  if (wantsSecondary && config.secondaryId) {
    return {
      voiceId: config.secondaryId,
      voiceName: config.secondaryName || config.primaryName,
    };
  }

  if (config.lookupNames && config.lookupNames.length > 0 && resolvedBrand === 'fyrrion') {
    try {
      if (!cachedVoiceMap) {
        const res = await fetch('https://api.elevenlabs.io/v1/voices', {
          headers: { 'xi-api-key': apiKey },
        });
        if (res.ok) {
          const data = (await res.json()) as { voices?: Array<{ voice_id: string; name: string }> };
          cachedVoiceMap = {};
          for (const v of data.voices || []) {
            cachedVoiceMap[v.name.toLowerCase()] = v.voice_id;
          }
        }
      }
      if (cachedVoiceMap) {
        const preferredOrder =
          requestedVoice && ['Fenrir', 'Charon', 'Daniel'].includes(requestedVoice)
            ? ['daniel', 'eric']
            : ['eric', 'daniel'];
        for (const candidate of preferredOrder) {
          const matchedKey = Object.keys(cachedVoiceMap).find((k) => k.includes(candidate));
          if (matchedKey) {
            return {
              voiceId: cachedVoiceMap[matchedKey],
              voiceName: candidate === 'eric' ? 'Eric (Smooth, Trustworthy)' : 'Daniel (Steady Broadcaster)',
            };
          }
        }
      }
    } catch (e) {
      console.warn('ElevenLabs voice directory lookup failed, using default:', e);
    }
  }

  return {
    voiceId: config.primaryId,
    voiceName: config.primaryName,
  };
}

const PIXABAY_HEADERS = {
  'User-Agent': 'YazooBlu-Studio/1.0 (https://yazooblu.theinternationalconsortiumofcreatives.com)',
  Accept: 'application/json',
};

async function resolveMediaLexicon(
  sql: postgres.Sql,
  brandKey: string,
  contextText: string
): Promise<{
  photoQuery: string;
  videoQuery: string;
  category: string;
  bannedTerms: string;
  matchedTheme: string;
}> {
  try {
    const rows = await sql<
      Array<{
        theme_slug: string;
        trigger_keywords: string[];
        photo_query: string;
        video_query: string;
        pixabay_category: string;
        banned_terms: string;
        is_default: boolean;
      }>
    >`
      SELECT theme_slug, trigger_keywords, photo_query, video_query, pixabay_category, banned_terms, is_default
      FROM brand_media_lexicon
      WHERE brand_key = ${brandKey}
    `;

    const haystack = contextText.toLowerCase();
    let bestRow = rows.find((r) => r.is_default) || rows[0];
    let bestScore = 0;

    for (const row of rows) {
      const keywords = Array.isArray(row.trigger_keywords) ? row.trigger_keywords : [];
      const score = keywords.reduce(
        (acc, kw) => (kw && haystack.includes(kw.toLowerCase()) ? acc + 1 : acc),
        0
      );
      if (score > bestScore) {
        bestScore = score;
        bestRow = row;
      }
    }

    if (bestRow) {
      return {
        photoQuery: bestRow.photo_query,
        videoQuery: bestRow.video_query,
        category: bestRow.pixabay_category || '',
        bannedTerms: bestRow.banned_terms || '',
        matchedTheme: bestRow.theme_slug,
      };
    }
  } catch (err) {
    console.warn('brand_media_lexicon lookup fallback:', err);
  }

  const fallback = BRAND_DEFAULT_PIXABAY_QUERIES[brandKey] || {
    primary: 'architecture',
    fallback: 'building',
  };
  return {
    photoQuery: fallback.primary,
    videoQuery: fallback.primary,
    category: '',
    bannedTerms: '',
    matchedTheme: 'code_fallback',
  };
}

const PIXABAY_QUERY_STOP_WORDS = new Set([
  'a', 'an', 'and', 'at', 'for', 'from', 'in', 'of', 'on', 'the', 'to', 'with',
]);

function sanitizePixabayQuery(query: unknown, fallback = 'architecture'): string {
  const cleanWords = (value: unknown) =>
    String(value || '')
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')
      .filter((word) => word.length > 1 && !PIXABAY_QUERY_STOP_WORDS.has(word.toLowerCase()));
  const words = cleanWords(query).slice(0, 6);
  const fallbackWords = cleanWords(fallback).slice(0, 6);
  return (words.length > 0 ? words : fallbackWords).join(' ').slice(0, 100).trim() || 'architecture';
}

async function fetchPixabayAssets(
  apiKey: string | undefined,
  query: string,
  fallbackQuery: string,
  category: string,
  mode: 'photo' | 'video'
): Promise<{ photoUrl?: string; videoUrl?: string; status: string }> {
  if (!apiKey) return { status: 'pixabay_key_missing' };

  const searchPhoto = async (term: string, cat: string) => {
    const params = new URLSearchParams({
      key: apiKey,
      q: sanitizePixabayQuery(term, fallbackQuery),
      image_type: 'photo',
      orientation: 'horizontal',
      safesearch: 'true',
      per_page: '10',
    });
    if (cat) params.set('category', cat);
    const res = await fetch(`https://pixabay.com/api/?${params.toString()}`, {
      headers: PIXABAY_HEADERS,
    });
    if (!res.ok) {
      const error = (await res.text().catch(() => '')).trim().replace(/\s+/g, ' ').slice(0, 180);
      return { url: undefined, http: res.status, error };
    }
    const data = (await res.json()) as { hits?: any[] };
    const hits = Array.isArray(data.hits) ? data.hits : [];
    const candidates = hits.filter((h) => (h.downloads || 0) < 60000 && h.largeImageURL);
    const pool = candidates.length ? candidates : hits;
    const curated = pool[Math.floor(Math.random() * Math.min(pool.length, 10))] || null;
    return { url: curated?.largeImageURL || curated?.webformatURL, http: 200 };
  };

  const searchVideo = async (term: string, cat: string) => {
    const params = new URLSearchParams({
      key: apiKey,
      q: sanitizePixabayQuery(term, fallbackQuery),
      safesearch: 'true',
      per_page: '10',
    });
    if (cat) params.set('category', cat);
    const res = await fetch(`https://pixabay.com/api/videos/?${params.toString()}`, {
      headers: PIXABAY_HEADERS,
    });
    if (!res.ok) {
      const error = (await res.text().catch(() => '')).trim().replace(/\s+/g, ' ').slice(0, 180);
      return { url: undefined, http: res.status, error };
    }
    const data = (await res.json()) as { hits?: any[] };
    const hits = Array.isArray(data.hits) ? data.hits : [];
    const curated =
      hits.find((h) => (h.downloads || 0) < 40000 && h.videos) || hits[0] || null;
    const url =
      curated?.videos?.medium?.url ||
      curated?.videos?.small?.url ||
      curated?.videos?.large?.url;
    return { url, http: 200 };
  };

  let photoUrl: string | undefined;
  let videoUrl: string | undefined;
  let status: string;

  if (mode === 'photo') {
    let photoRes = await searchPhoto(query, category);
    if (!photoRes.url && category) {
      photoRes = await searchPhoto(query, '');
    }
    if (!photoRes.url && fallbackQuery && fallbackQuery !== query) {
      photoRes = await searchPhoto(fallbackQuery, '');
    }
    photoUrl = photoRes.url;
    status = photoUrl
      ? 'ok'
      : `no_photo_${photoRes.http}${photoRes.error ? `: ${photoRes.error}` : ''}`;
  } else {
    let videoRes = await searchVideo(query, category);
    if (!videoRes.url && category) {
      videoRes = await searchVideo(query, '');
    }
    if (!videoRes.url && fallbackQuery && fallbackQuery !== query) {
      videoRes = await searchVideo(fallbackQuery, '');
    }
    videoUrl = videoRes.url;
    status = videoUrl
      ? 'ok'
      : `no_video_${videoRes.http}${videoRes.error ? `: ${videoRes.error}` : ''}`;
  }

  return { photoUrl, videoUrl, status };
}

async function generateGeminiEditorialImage(
  env: Env,
  apiKey: string | undefined,
  prompt: string,
  bannedTerms?: string
): Promise<{ imageData?: string; status: string }> {
  if (!prompt) {
    return { status: 'gemini_key_missing' };
  }

  const exclusionText = bannedTerms ? ` Strictly exclude: ${bannedTerms}.` : '';
  const safePrompt = `${prompt}. Editorial photography, high contrast, clean composition, no text, no letters, no watermarks.${exclusionText}`;
  const errors: string[] = [];

  if (env.WORKERS_AI) {
    try {
      const res = await env.WORKERS_AI.run('@cf/black-forest-labs/flux-1-schnell', {
        prompt: safePrompt.slice(0, 2048),
        steps: 4,
        seed: Math.floor(Math.random() * 2147483647),
      });
      if (res && res.image) {
        return {
          imageData: `data:image/jpeg;base64,${res.image}`,
          status: 'ok:workers-ai/flux-1-schnell',
        };
      }
    } catch {
      errors.push('workers-ai:err');
    }
  }

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return { status: errors.join('|') || 'gemini_key_missing' };
  }

  const geminiImageModels = [
    'gemini-2.5-flash-image',
    'gemini-2.5-flash-image-preview',
    'gemini-2.0-flash-exp-image-generation',
  ];

  for (const model of geminiImageModels) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: safePrompt }] }],
            generationConfig: {
              responseModalities: ['IMAGE'],
            },
          }),
        }
      );

      if (!res.ok) {
        errors.push(`${model}:${res.status}`);
        continue;
      }
      const data = (await res.json()) as any;
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p: any) => p.inlineData?.data);
      if (imgPart?.inlineData?.data) {
        const mime = imgPart.inlineData.mimeType || 'image/png';
        return {
          imageData: `data:${mime};base64,${imgPart.inlineData.data}`,
          status: `ok:${model}`,
        };
      }
    } catch {
      errors.push(`${model}:err`);
    }
  }

  try {
    const imagenRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instances: [{ prompt: safePrompt }],
          parameters: { sampleCount: 1, aspectRatio: '1:1' },
        }),
      }
    );
    if (imagenRes.ok) {
      const imgJson = (await imagenRes.json()) as any;
      const b64 = imgJson?.predictions?.[0]?.bytesBase64Encoded;
      if (b64) {
        return {
          imageData: `data:image/png;base64,${b64}`,
          status: 'ok:imagen-3.0-generate-002',
        };
      }
    } else {
      errors.push(`imagen-3:${imagenRes.status}`);
    }
  } catch {
    errors.push('imagen-3:err');
  }

  return { status: errors.join('|') || 'unavailable' };
}

function json(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      ...(extraHeaders || {}),
    },
  });
}

function getSql(env: Env) {
  return postgres(env.HYPERDRIVE.connectionString, {
    max: 5,
    fetch_types: false,
  });
}

async function ensureMediaColumns(sql: postgres.Sql) {
  if (schemaEnsured) return;
  try {
    await sql`ALTER TABLE drafts ADD COLUMN IF NOT EXISTS photo_url TEXT`;
    await sql`ALTER TABLE drafts ADD COLUMN IF NOT EXISTS video_url TEXT`;
    await sql`ALTER TABLE drafts ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMPTZ`;
    schemaEnsured = true;
  } catch (e) {
    console.warn('Media column check skipped:', e);
  }
}

function getAiClient(env: Env): GoogleGenAI | null {
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  try {
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });
  } catch {
    return null;
  }
}

async function generateWithFallback(client: GoogleGenAI, options: { contents: any; config?: any }) {
  try {
    return await client.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      ...options,
    });
  } catch (primaryErr: any) {
    console.warn(`Primary model error (${primaryErr?.message}). Failing over to gemini-3.5-flash-lite...`);
    return await client.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      ...options,
    });
  }
}

function generateFallbackPackage(
  brandKey: BrandKey,
  brandName: string,
  audience: string,
  channel: Channel,
  topic: string,
  activeColumn: any
): any {
  const brand = BRANDS[brandKey] || BRANDS['fyrrion'];
  const anchorsText =
    activeColumn && Array.isArray(activeColumn.lexiconAnchors) && activeColumn.lexiconAnchors.length > 0
      ? activeColumn.lexiconAnchors.slice(0, 3).join(', ')
      : (brand.lexicon || []).filter((term: string) => !/worsted wool/i.test(term)).slice(0, 3).join(', ') || brand.name;
  const platformHooks = typeof getPlatformHooks === 'function' ? getPlatformHooks(channel) : [];

  let postBody = '';
  if (channel === 'Bluesky') {
    postBody = `When evaluating ${topic.toLowerCase()}, standard assumptions collapse. True authority in our domain requires ${brand?.lexicon?.[0]?.toLowerCase() || 'rigor'} over transient sentiment. Rigorous standards dictate real-world outcomes.`.slice(0, 290);
  } else if (channel === 'Threads') {
    postBody = `Unpopular truth: The conversation around ${topic.toLowerCase()} is treating a structural crisis with cosmetic rhetoric. If you ignore ${brand?.lexicon?.[0]?.toLowerCase() || 'fundamentals'}, failure is guaranteed. Agree or disagree?`.slice(0, 290);
  } else if (channel === 'Pinterest') {
    postBody = `THE EDITORIAL BLUEPRINT: ${(brand?.name || 'STUDIO').toUpperCase()}\n\nTopic: ${topic}\n\nKey Spec Breakdown:\n• ${brand?.lexicon?.[0] || 'Rigor'}: Fundamental baseline verification\n• ${brand?.lexicon?.[1] || 'Precision'}: Eliminating cosmetic shortcuts\n• Operational Integrity: Verifiable evidence over marketing sentiment\n\nSave this Pin to your permanent resource board for technical reference.`.slice(0, 780);
  } else if (channel === 'X') {
    postBody = `${topic.slice(0, 130)}. Conventional practices ignore ${brand?.lexicon?.[0]?.toLowerCase() || 'core metrics'}. Signal over noise. Precision over panic.`.slice(0, 255);
  } else if (channel === 'TikTok') {
    postBody = `Watch what happens when you evaluate ${topic.toLowerCase()} through raw ${brand?.lexicon?.[0]?.toLowerCase() || 'data'}. This single operational shift changes the entire outcome. Save this workflow.`.slice(0, 240);
  } else if (channel === 'Instagram') {
    postBody = `THE STANDARD OF EXCELLENCE.\n\n${topic}.\n\nIn our domain, ${brand?.lexicon?.[0]?.toLowerCase() || 'rigor'} is not an ornamental phrase. It is the boundary between lasting authority and operational compromise.\n\n1. Establish definitive benchmarks.\n2. Reject cosmetic remedies.\n3. Demand evidentiary precision.\n\nRead the full dossier in our archive.`;
  } else {
    postBody = `The conversation surrounding ${topic.toLowerCase()} is too often clouded by superficial rhetoric.\n\nIn high-stakes environments, true authority requires grounding in ${anchorsText}.\n\nWhen leadership evaluates this challenge, three principles emerge:\n\n1. Structural Reality: Avoid short-term expedients that sacrifice permanent durability.\n2. Telemetry and Evidence: Validate every assertion against verifiable real-world metrics.\n3. Institutional Discipline: Protect core integrity before public posturing.\n\nTrue mastery is recognized not in the volume of claims made, but in the measurable permanence of execution.`;
  }

  const selectedHookTemplates = platformHooks.slice(0, 3);
  const hooks =
    selectedHookTemplates.length > 0
      ? selectedHookTemplates.map((template) =>
          template
            .replace(/\[X\]/g, topic)
            .replace(/\[Entity\]/g, brand.name)
            .replace(/\[Subject\]/g, topic)
        )
      : [
          `The conventional approach to ${topic.toLowerCase()} ignores ${brand?.lexicon?.[0] || 'core realities'}.`,
          `Why most executive strategies around ${topic.toLowerCase()} fail within 90 days.`,
          `The evidentiary framework for resolving ${topic.toLowerCase()}.`,
        ];

  const accentColor = brand?.palette?.accent || brand?.colors?.accent || '#f59e0b';
  const visualHeadline = topic.split(' ').slice(0, 6).join(' ');
  const imagePrompt = `High-contrast cinematic editorial visual depicting "${topic}" for ${brand.name}, color palette accents of ${accentColor} and deep rich background tones, architectural precision, 8k documentary photograph, award-winning editorial composition`;
  const tags = `#${brand.key.replace('_', '')} #${channel.replace(' ', '')} #${(brand?.lexicon?.[0] || 'Leadership').replace(/\s+/g, '')} #ExecutiveLeadership`;
  const voiceoverScript = `[0:00-0:05 Hook]\n"${hooks[0]}"\n\n[0:05-0:18 Context]\n"Too many organizations treat ${topic.toLowerCase()} as a secondary consideration. But in reality, ${(brand?.lexicon?.[1] || 'precision').toLowerCase()} dictates the outcome."\n\n[0:18-0:32 Protocol]\n"When we analyze the underlying architecture, the evidentiary standard leaves no room for ambiguity."\n\n[0:32-0:45 Directive]\n"Ground your decisions in measurable reality. Measure what endures."\n\n[Music / Tone: ${brand?.posture?.slice(0, 40) || 'Measured Gravitas'}]`;

  return {
    brand_name: brandName,
    channel,
    hook_options: hooks,
    post_body: postBody,
    voiceover_script: voiceoverScript,
    visual_headline: visualHeadline.slice(0, 56),
    image_prompt: imagePrompt,
    pixabay_query: BRAND_DEFAULT_PIXABAY_QUERIES[brandKey]?.primary || 'architecture',
    hashtags: tags,
  };
}

async function insertDraft(
  sql: postgres.Sql,
  draft: ProductionPackage & { photo_url?: string; video_url?: string; image_card_data?: string }
) {
  await ensureMediaColumns(sql);
  await sql`
    INSERT INTO drafts (
      id, brand_key, brand_name, channel, audience, topic, magazine_column,
      hook_options, selected_hook, post_body, voiceover_script,
      visual_headline, image_prompt, photo_url, video_url, hashtags, status, rejection_reason, created_at,
      scheduled_at
    ) VALUES (
      ${draft.id},
      ${draft.brand_key},
      ${draft.brand_name},
      ${draft.channel},
      ${draft.audience || null},
      ${draft.topic || null},
      ${draft.magazine_column || null},
      ${sql.json(draft.hook_options || [])},
      ${draft.selected_hook || null},
      ${draft.post_body || ''},
      ${draft.voiceover_script || ''},
      ${draft.visual_headline || ''},
      ${draft.image_prompt || ''},
      ${draft.photo_url || draft.image_card_data || null},
      ${draft.video_url || null},
      ${draft.hashtags || ''},
      ${draft.status || 'pending_review'},
      ${draft.rejection_reason || null},
      ${draft.created_at || new Date().toISOString()},
      ${draft.scheduled_at || null}
    )
    ON CONFLICT (id) DO NOTHING
  `;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    if (!pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    const sql = getSql(env);

    try {
      await sql`
        DELETE FROM drafts
        WHERE status = 'vault'
          AND vault_expires_at IS NOT NULL
          AND vault_expires_at <= NOW()
      `.catch(() => {});

      // ==================== HEALTH CHECK ====================
      if (pathname === '/api/health' && method === 'GET') {
        const result = await sql`SELECT NOW() AS server_time`;
        return json({
          status: 'ok',
          database: 'connected',
          gemini_configured: Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
          elevenlabs_configured: Boolean(env.ELEVENLABS_API_KEY),
          pixabay_configured: Boolean(env.PIXABAY_API_KEY),
          server_time: result[0]?.server_time,
        });
      }

      // ==================== AUTH ROUTES ====================
      if (pathname === '/api/auth/login' && method === 'POST') {
        const body = (await request.json().catch(() => null)) as {
          email?: string;
          password?: string;
        } | null;
        const email = body?.email?.trim().toLowerCase();
        const password = body?.password ?? '';

        if (!email || !password) {
          return json({ error: 'Email and password are required.' }, 400);
        }

        const rows = await sql`
          SELECT id, email, password_hash, name, role, is_active
          FROM users
          WHERE LOWER(email) = ${email}
          LIMIT 1
        `;
        const user = rows[0];
        if (!user || !user.is_active) {
          return json({ error: 'Invalid email or password.' }, 401);
        }

        const valid = await verifyPassword(password, user.password_hash);
        if (!valid) {
          return json({ error: 'Invalid email or password.' }, 401);
        }

        const sessionId = `${crypto.randomUUID()}-${crypto.randomUUID()}`;
        const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();

        await sql`
          INSERT INTO sessions (id, user_id, expires_at)
          VALUES (${sessionId}, ${user.id}, ${expiresAt})
        `;

        return json(
          {
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role,
            },
          },
          200,
          { 'Set-Cookie': makeSessionCookie(sessionId, SESSION_TTL_SECONDS) }
        );
      }

      if (pathname === '/api/auth/me' && method === 'GET') {
        const cookies = parseCookies(request.headers.get('Cookie'));
        const sessionId = cookies[SESSION_COOKIE];
        if (!sessionId) {
          return json({ error: 'Not authenticated.' }, 401);
        }

        const rows = await sql`
          SELECT u.id, u.email, u.name, u.role
          FROM sessions s
          JOIN users u ON u.id = s.user_id
          WHERE s.id = ${sessionId}
            AND s.expires_at > NOW()
            AND u.is_active = TRUE
          LIMIT 1
        `;
        const user = rows[0];
        if (!user) {
          return json({ error: 'Session expired or invalid.' }, 401, {
            'Set-Cookie': makeSessionCookie('', 0),
          });
        }

        return json({ user });
      }

      if (pathname === '/api/auth/logout' && method === 'POST') {
        const cookies = parseCookies(request.headers.get('Cookie'));
        const sessionId = cookies[SESSION_COOKIE];
        if (sessionId) {
          await sql`DELETE FROM sessions WHERE id = ${sessionId}`;
        }
        return json({ ok: true }, 200, {
          'Set-Cookie': makeSessionCookie('', 0),
        });
      }

      // ==================== SESSION GUARD FOR PRIVATE /API/* ROUTES ====================
      const isPublicApiRoute =
        pathname === '/api/health' || pathname.startsWith('/api/auth/');

      if (!isPublicApiRoute) {
        const authUser = await getAuthenticatedUser(sql, request);
        if (!authUser) {
          return json({ error: 'Unauthorized' }, 401);
        }
      }

      // ==================== DRAFTS CRUD ROUTES ====================
      if (pathname === '/api/drafts' && method === 'GET') {
        await ensureMediaColumns(sql);
        let rows = await sql`SELECT * FROM drafts ORDER BY created_at DESC`;
        if (rows.length === 0 && Array.isArray(INITIAL_DRAFTS) && INITIAL_DRAFTS.length > 0) {
          for (const seed of INITIAL_DRAFTS) {
            await insertDraft(sql, seed);
          }
          rows = await sql`SELECT * FROM drafts ORDER BY created_at DESC`;
        }
        return json(rows);
      }

      if (pathname === '/api/drafts' && method === 'POST') {
        const body = (await request.json()) as any;
        const newDraft: ProductionPackage & { photo_url?: string; video_url?: string } = {
          ...body,
          id: `draft-${Date.now()}`,
          status: body.status || 'pending_review',
          created_at: new Date().toISOString(),
        };
        await insertDraft(sql, newDraft);
        return json(newDraft, 201);
      }

      const statusMatch = pathname.match(/^\/api\/drafts\/([^/]+)\/status$/);
      if (statusMatch && method === 'PATCH') {
        const id = decodeURIComponent(statusMatch[1]);
        const { status, rejection_reason, scheduled_at } = (await request.json()) as any;
        const updated = scheduled_at !== undefined
          ? rejection_reason !== undefined
            ? await sql`UPDATE drafts SET status = ${status}, rejection_reason = ${rejection_reason}, scheduled_at = ${scheduled_at} WHERE id = ${id} RETURNING *`
            : await sql`UPDATE drafts SET status = ${status}, scheduled_at = ${scheduled_at} WHERE id = ${id} RETURNING *`
          : rejection_reason !== undefined
            ? await sql`UPDATE drafts SET status = ${status}, rejection_reason = ${rejection_reason} WHERE id = ${id} RETURNING *`
            : await sql`UPDATE drafts SET status = ${status} WHERE id = ${id} RETURNING *`;
        if (updated.length === 0) return json({ error: 'Draft not found' }, 404);
        return json(updated[0]);
      }

      const draftIdMatch = pathname.match(/^\/api\/drafts\/([^/]+)$/);
      if (draftIdMatch && method === 'PUT') {
        await ensureMediaColumns(sql);
        const id = decodeURIComponent(draftIdMatch[1]);
        const body = (await request.json()) as any;
        const existing = await sql`SELECT * FROM drafts WHERE id = ${id}`;
        if (existing.length === 0) return json({ error: 'Draft not found' }, 404);
        const merged = { ...existing[0], ...body };
        const updated = await sql`
          UPDATE drafts SET
            brand_key = ${merged.brand_key},
            brand_name = ${merged.brand_name},
            channel = ${merged.channel},
            audience = ${merged.audience || null},
            topic = ${merged.topic || null},
            magazine_column = ${merged.magazine_column || null},
            hook_options = ${sql.json(merged.hook_options || [])},
            selected_hook = ${merged.selected_hook || null},
            post_body = ${merged.post_body || ''},
            voiceover_script = ${merged.voiceover_script || ''},
            visual_headline = ${merged.visual_headline || ''},
            image_prompt = ${merged.image_prompt || ''},
            photo_url = ${merged.photo_url || null},
            video_url = ${merged.video_url || null},
            hashtags = ${merged.hashtags || ''},
            status = ${merged.status || 'pending_review'},
            rejection_reason = ${merged.rejection_reason || null}
          WHERE id = ${id}
          RETURNING *
        `;
        return json(updated[0]);
      }

      if (draftIdMatch && method === 'DELETE') {
        const id = decodeURIComponent(draftIdMatch[1]);
        await sql`DELETE FROM drafts WHERE id = ${id}`;
        return json({ success: true });
      }

      // ==================== STATIC METADATA ROUTES ====================
      if (pathname === '/api/hooks' && method === 'GET') {
        return json(HOOK_LIBRARY || []);
      }

      if (pathname === '/api/forbidden-words' && method === 'GET') {
        const byBrand: Record<string, string[]> = {};
        for (const [key, b] of Object.entries(BRANDS)) {
          byBrand[key] = b.forbiddenWords || [];
        }
        return json({
          universal: UNIVERSAL_FORBIDDEN_WORDS,
          byBrand,
        });
      }

      const brandRulesMatch = pathname.match(/^\/api\/brands\/([^/]+)\/rules$/);
      if (brandRulesMatch && method === 'GET') {
        const brand_key = decodeURIComponent(brandRulesMatch[1]);
        const brand = BRANDS[brand_key as BrandKey];
        if (!brand) return json({ error: 'Brand not found' }, 404);
        return json({
          brand_key: brand.key,
          brand_name: brand.name,
          pictureRules: brand.pictureRules || {},
          videoRules: brand.videoRules || {},
        });
      }

      // ==================== PIXABAY MEDIA CURATION ROUTES ====================
      if (pathname === '/api/media/pixabay-status' && method === 'GET') {
        return json({ configured: Boolean(env.PIXABAY_API_KEY) });
      }

      if (pathname === '/api/media/pixabay-photo' && method === 'POST') {
        const apiKey = env.PIXABAY_API_KEY;
        if (!apiKey) {
          return json({ configured: false, photo: null });
        }
        const { query, orientation } = (await request.json()) as any;
        const orient = orientation === 'vertical' || orientation === 'horizontal' ? orientation : 'all';
        const params = new URLSearchParams({
          key: apiKey,
          q: sanitizePixabayQuery(query),
          image_type: 'photo',
          orientation: orient,
          safesearch: 'true',
          per_page: '15',
        });
        const pixabayUrl = `https://pixabay.com/api/?${params.toString()}`;

        const res = await fetch(pixabayUrl, { headers: PIXABAY_HEADERS });
        if (!res.ok) {
          const errorBody = (await res.text().catch(() => '')).trim().replace(/\s+/g, ' ').slice(0, 180);
          const error = `Pixabay HTTP ${res.status}${errorBody ? `: ${errorBody}` : ''}`;
          return json({ configured: true, photo: null, error });
        }
        const data = (await res.json()) as { hits?: any[] };
        const hits = Array.isArray(data.hits) ? data.hits : [];
        const curated =
          hits.find((h) => (h.downloads || 0) < 60000 && h.largeImageURL) || hits[0] || null;

        if (!curated) {
          return json({ configured: true, photo: null });
        }

        return json({
          configured: true,
          photo: {
            id: curated.id,
            url: curated.largeImageURL || curated.webformatURL,
            previewUrl: curated.webformatURL,
            user: curated.user,
            downloads: curated.downloads,
            tags: curated.tags,
          },
        });
      }

      if (pathname === '/api/media/pixabay-video' && method === 'POST') {
        const apiKey = env.PIXABAY_API_KEY;
        if (!apiKey) {
          return json({ configured: false, video: null, candidates: [] });
        }
        const { query } = (await request.json()) as any;
        const params = new URLSearchParams({
          key: apiKey,
          q: sanitizePixabayQuery(query),
          safesearch: 'true',
          per_page: '20',
        });
        const pixabayUrl = `https://pixabay.com/api/videos/?${params.toString()}`;

        const res = await fetch(pixabayUrl, { headers: PIXABAY_HEADERS });
        if (!res.ok) {
          const errorBody = (await res.text().catch(() => '')).trim().replace(/\s+/g, ' ').slice(0, 180);
          const error = `Pixabay HTTP ${res.status}${errorBody ? `: ${errorBody}` : ''}`;
          return json({ configured: true, video: null, candidates: [], error });
        }
        const data = (await res.json()) as { hits?: any[] };
        const hits = Array.isArray(data.hits) ? data.hits : [];
        const curatedHits = hits
          .filter((h) => (h.downloads || 0) < 30000 && h.videos)
          .map((h) => {
            const bestStream =
              h.videos?.medium?.url ||
              h.videos?.large?.url ||
              h.videos?.small?.url ||
              h.videos?.tiny?.url;
            return {
              id: h.id,
              url: bestStream,
              duration: h.duration,
              user: h.user,
              downloads: h.downloads,
              tags: h.tags,
            };
          })
          .filter((v) => Boolean(v.url));

        return json({
          configured: true,
          video: curatedHits[0] || null,
          candidates: curatedHits.slice(0, 6),
        });
      }

      // ==================== ELEVENLABS VOICE ROUTES (0.5x CREDIT FLASH MODEL) ====================
      if (pathname === '/api/voice/elevenlabs' && method === 'POST') {
        const apiKey = env.ELEVENLABS_API_KEY;
        if (!apiKey) {
          return json({ error: 'ElevenLabs API key not configured.' }, 503);
        }
        const { text, brand_key, style_prompt, voice } = (await request.json()) as any;
        const cleanText = String(text || '').trim();
        if (!cleanText) {
          return json({ error: 'Text is required for voice synthesis.' }, 400);
        }

        const resolved = await resolveElevenLabsVoice(apiKey, brand_key, style_prompt, voice);
        const ttsRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${resolved.voiceId}`, {
          method: 'POST',
          headers: {
            'xi-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: cleanText.slice(0, 2500),
            model_id: 'eleven_flash_v2_5',
          }),
        });

        if (!ttsRes.ok) {
          const errDetail = await ttsRes.text().catch(() => '');
          return json(
            {
              error: `ElevenLabs synthesis failed (${ttsRes.status}): ${errDetail.slice(0, 200)}`,
            },
            502
          );
        }

        const audioBuf = await ttsRes.arrayBuffer();
        return json({
          voiceId: resolved.voiceId,
          voiceName: resolved.voiceName,
          mimeType: 'audio/mpeg',
          audioBase64: arrayBufferToBase64(audioBuf),
        });
      }

      if (pathname === '/api/ai/tts' && method === 'POST') {
        const apiKey = env.ELEVENLABS_API_KEY;
        if (!apiKey) {
          return json({ error: 'ElevenLabs API key not configured.' }, 503);
        }

        const body = (await request.json().catch(() => null)) as
          | { script?: string; brand_key?: string; voice_name?: string; style_prompt?: string }
          | null;

        const cleanText = String(body?.script || '')
          .replace(/\[\d+:\d+-\d+:\d+[^\]]*\]/g, '')
          .replace(/\[Music[^\]]*\]/gi, '')
          .replace(/\[Tone[^\]]*\]/gi, '')
          .replace(/"/g, '')
          .trim();

        if (!cleanText) {
          return json({ error: 'Empty script' }, 400);
        }

        const resolved = await resolveElevenLabsVoice(
          apiKey,
          body?.brand_key,
          body?.style_prompt,
          body?.voice_name
        );

        const ttsRes = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(resolved.voiceId)}`,
          {
            method: 'POST',
            headers: {
              'xi-api-key': apiKey,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              text: cleanText.slice(0, 2500),
              model_id: 'eleven_flash_v2_5',
            }),
          }
        );

        if (!ttsRes.ok) {
          const errDetail = await ttsRes.text().catch(() => '');
          return json(
            {
              error: `ElevenLabs synthesis failed (${ttsRes.status}): ${errDetail.slice(0, 200)}`,
            },
            502
          );
        }

        const audioBuf = await ttsRes.arrayBuffer();
        return json({
          audioBase64: arrayBufferToBase64(audioBuf),
          mimeType: 'audio/mpeg',
          voiceName: resolved.voiceName,
          voiceId: resolved.voiceId,
          source: 'elevenlabs',
        });
      }

      // ==================== AI GENERATION ROUTES ====================
      const aiClient = getAiClient(env);

      if (pathname === '/api/ai/audit' && method === 'POST') {
        const { brand_key, channel, text } = (await request.json()) as any;
        const brand = BRANDS[brand_key as BrandKey];
        const content = (text || '').trim();
        const lower = content.toLowerCase();

        const forbiddenPool = [
          ...UNIVERSAL_FORBIDDEN_WORDS,
          ...(brand?.forbiddenWords || []),
        ];
        const violations = forbiddenPool.filter((word) => lower.includes(word.toLowerCase()));
        const lexiconMatches = (brand?.lexicon || []).filter((term) =>
          lower.includes(term.toLowerCase())
        );

        const spec = channel ? CHANNEL_SPECS[channel as Channel] : undefined;
        const overLimit = spec?.charLimit ? content.length > spec.charLimit : false;

        let score = 92 - violations.length * 14 + Math.min(lexiconMatches.length * 4, 8);
        if (overLimit) score -= 12;
        score = Math.max(20, Math.min(100, score));

        const suggestions: string[] = [];
        if (violations.length > 0) {
          suggestions.push(`Remove flagged terms: ${violations.join(', ')}.`);
        }
        if (lexiconMatches.length === 0 && brand?.lexicon?.length) {
          suggestions.push(
            `Anchor copy with core ${brand.name} lexicon: ${brand.lexicon.slice(0, 2).join(', ')}.`
          );
        }
        if (overLimit && spec?.charLimit) {
          suggestions.push(
            `Trim copy from ${content.length} to under ${spec.charLimit} characters for ${channel}.`
          );
        }
        if (suggestions.length === 0) {
          suggestions.push('Voice posture and lexical discipline align with studio standards.');
        }

        return json({
          result: {
            score,
            status: violations.length === 0 && !overLimit ? 'passed' : 'warning',
            violations,
            lexiconMatches,
            suggestions,
            summary:
              violations.length === 0
                ? `${brand?.name || 'Brand'} voice posture verified (${score}/100).`
                : `${violations.length} lexical violation(s) detected for ${brand?.name || 'brand'}.`,
          },
        });
      }

      if (pathname === '/api/generate' && method === 'POST') {
        const {
          brand_key,
          audience,
          channel,
          topic,
          magazine_column,
          include_voiceover: requestedIncludeVoiceover = false,
          gemini_media_type = 'none',
          generate_ai_image = false,
          pixabay_mode = 'none',
        } = (await request.json()) as any;
        const include_voiceover =
          gemini_media_type === 'video' ? false : requestedIncludeVoiceover;
        const brand = BRANDS[brand_key as BrandKey];
        if (!brand) return json({ error: 'Invalid brand key' }, 400);
        const activeColumn = magazine_column && Array.isArray((brand as any)?.columns)
          ? (brand as any).columns.find((c: any) => c.id === magazine_column || c.name === magazine_column)
          : null;
        const pixabayMode: 'none' | 'photo' | 'video' =
          pixabay_mode === 'photo' || pixabay_mode === 'video' ? pixabay_mode : 'none';

        const isVideoChannel = VIDEO_CHANNELS.includes(channel as Channel);
        const brandMediaDefaults = BRAND_DEFAULT_PIXABAY_QUERIES[brand.key] || {
          primary: 'architecture',
          fallback: 'building',
        };
        const mediaLexicon = await resolveMediaLexicon(
          sql,
          brand.key,
          `${topic} ${audience || ''} ${magazine_column || ''}`
        );
        const pictureRulesText = brand.pictureRules
          ? JSON.stringify(brand.pictureRules)
          : 'Editorial high-contrast photography';
        const videoRulesText = brand.videoRules
          ? JSON.stringify(brand.videoRules)
          : 'Steady architectural B-roll';

        const prompt = `
Brand: ${brand.name} (${brand_key})
Brand Persona: ${brand.archetype}
Rhetorical Posture: ${brand.posture}
Mandatory Lexicon Anchors: ${Array.isArray(brand.lexicon) ? brand.lexicon.join(', ') : ''}
Negative Constraints: ${brand.negativeConstraints}
Forbidden Slang/Terms: ${[...(brand.forbiddenWords || []), ...UNIVERSAL_FORBIDDEN_WORDS].join(', ')}
Mandatory Picture Rules: ${pictureRulesText}
Mandatory Video Rules: ${videoRulesText}
Banned Visual Elements: ${mediaLexicon.bannedTerms || 'clipart, cartoons, generic smiling stock models'}
${magazine_column ? `Magazine Column / Section Desk: ${magazine_column}` : ''}

Target Audience Segment: ${audience}
Channel: ${channel}
Editorial Angle / Source Signal: ${topic}
Include Voiceover Script: ${include_voiceover ? 'YES' : 'NO (return empty string for voiceover_script)'}

Generate a complete production package conforming strictly to this JSON schema:
{
  "brand_name": "${brand.name}",
  "channel": "${channel}",
  "hook_options": ["Hook 1 (Contrarian/Stark)", "Hook 2 (Evidentiary/Telemetry)", "Hook 3 (Institutional/Tactical)"],
  "post_body": "Platform body copy tailored specifically for ${channel}. For Bluesky: STRICTLY UNDER 300 CHARACTERS. For Threads: STRICTLY UNDER 300 CHARACTERS. For Pinterest: STRICTLY UNDER 800 CHARACTERS. For X: STRICTLY UNDER 260 CHARACTERS. For TikTok: UNDER 250 CHARACTERS with visual video cue. For LinkedIn: 150-250 words with crisp line breaks. Never use forbidden words.",
  "voiceover_script": "${include_voiceover ? 'Timed 30-45s script with exact timestamps [0:00-0:03 Hook], [0:03-0:15 Tension], [0:15-0:30 Diagnostic], [0:30-0:45 Command] followed by [Music / Tone: audio atmosphere]' : ''}",
  "visual_headline": "Bold headline for card overlay (4 to 7 words, specific to the topic)",
  "image_prompt": "Cinematic visual prompt strictly obeying Mandatory Picture Rules and excluding Banned Visual Elements, with zero embedded text or letters",
  "pixabay_query": "1 to 2 simple literal stock-photo nouns obeying Mandatory Picture Rules (e.g. '${mediaLexicon.photoQuery}')",
  "hashtags": "#Tag1 #Tag2 #Tag3 #Tag4"
}
`;

        let pkgData: any = null;
        let source = 'studio-autonomous-engine';

        if (aiClient) {
          try {
            const response: any = await generateWithFallback(aiClient, {
              contents: prompt,
              config: {
                systemInstruction: SYSTEM_RULES,
                temperature: 0.35,
                responseMimeType: 'application/json',
              },
            });
            pkgData = JSON.parse(response.text?.trim() || '{}');
            source = 'gemini-active';
          } catch (err: any) {
            console.warn('Gemini API call failed, using fallback:', err?.message);
          }
        }

        if (!pkgData || !pkgData.post_body) {
          pkgData = generateFallbackPackage(brand.key, brand.name, audience, channel, topic, activeColumn);
        }

        const visualKeywords = String(pkgData.visual_headline || topic || '')
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 5)
          .join(' ');
        const pixabayQuery = `${brand.name} ${visualKeywords}`.trim().slice(0, 80);

        const pixabayPromise = (async () => {
          if (pixabayMode === 'none') {
            return { photoUrl: undefined, videoUrl: undefined, status: 'skipped' };
          }
          try {
            const assets = await fetchPixabayAssets(
              env.PIXABAY_API_KEY,
              pixabayQuery,
              brandMediaDefaults.fallback,
              mediaLexicon.category,
              pixabayMode
            );
            const foundUrl = pixabayMode === 'photo' ? assets.photoUrl : assets.videoUrl;
            if (!foundUrl) {
              console.warn(
                `Pixabay ${pixabayMode} search returned no result for "${pixabayQuery}" (${assets.status})`
              );
            }
            return assets;
          } catch (error) {
            console.warn(`Pixabay ${pixabayMode} search failed for "${pixabayQuery}":`, error);
            return {
              photoUrl: undefined,
              videoUrl: undefined,
              status: `pixabay_${pixabayMode}_error`,
            };
          }
        })();

        const [pixabayAssets, geminiImg] = await Promise.all([
          pixabayPromise,
          generate_ai_image
            ? generateGeminiEditorialImage(
                env,
                env.GEMINI_API_KEY,
                pkgData.image_prompt || topic,
                mediaLexicon.bannedTerms
              )
            : Promise.resolve({ imageData: undefined, status: 'skipped' }),
        ]);

        const draft: ProductionPackage & {
          photo_url?: string;
          video_url?: string;
          image_card_data?: string;
        } = {
          id: `draft-${Date.now()}`,
          brand_key: brand.key,
          brand_name: brand.name,
          channel,
          audience,
          topic,
          magazine_column: magazine_column || pkgData.magazine_column || undefined,
          hook_options: pkgData.hook_options || [`New directive in ${brand.lexicon?.[0] || 'strategy'}`],
          selected_hook: pkgData.hook_options?.[0] || '',
          post_body: pkgData.post_body || '',
          voiceover_script: include_voiceover ? pkgData.voiceover_script || '' : '',
          visual_headline: pkgData.visual_headline || topic.split(' ').slice(0, 6).join(' '),
          image_prompt: pkgData.image_prompt || '',
          photo_url: pixabay_mode === 'off' ? undefined : pixabayAssets.photoUrl,
          video_url: pixabayAssets.videoUrl,
          image_card_data: geminiImg.imageData,
          hashtags: pkgData.hashtags || '',
          status: 'pending_review',
          created_at: new Date().toISOString(),
        };

        await insertDraft(sql, draft);
        return json({
          draft,
          source,
          media_status: {
            lexicon_theme: mediaLexicon.matchedTheme,
            pixabay: pixabayAssets.status,
            gemini_image: geminiImg.status,
          },
        });
      }

      if (pathname === '/api/ai/suggest-topics' && method === 'POST') {
        const { brand_key, audience, magazine_column, topic, angle, source_signal } = (await request.json()) as any;
        const brand = BRANDS[brand_key as BrandKey];
        if (!brand) return json({ error: 'Invalid brand key' }, 400);
        const activeColumn = magazine_column && Array.isArray((brand as any)?.columns)
          ? (brand as any).columns.find((c: any) => c.id === magazine_column || c.name === magazine_column)
          : null;

        const userQuery = [topic, angle, source_signal].find(
          (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
        )?.trim();
        const selectedResearchQuery =
          !userQuery &&
          Array.isArray(activeColumn?.researchQueries) &&
          activeColumn.researchQueries.length > 0
            ? activeColumn.researchQueries[Math.floor(Math.random() * activeColumn.researchQueries.length)]
            : undefined;
        const queryTerm =
          userQuery ||
          selectedResearchQuery ||
          (activeColumn ? `${activeColumn.name} ${activeColumn.subtitle || ''}`.trim() : '') ||
          'leadership business culture trends';
        const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(queryTerm)}&hl=en-US&gl=US&ceid=US:en`;
        let rssError: string | undefined;
        let geminiError: string | undefined;
        let groqError: string | undefined;
        const rssHeadlines: string[] = [];
        const forbiddenWords = [
          ...new Set([...UNIVERSAL_FORBIDDEN_WORDS, ...(brand.forbiddenWords || [])]),
        ];
        const buildPrompt = () => `
You are the Assignment Editor for ${brand.name}. Produce exactly 4 original, urgent, publication-grade magazine titles.
Brand archetype: ${brand.archetype}
Brand voice and rhetorical posture: ${brand.posture}
Brand constraints: ${brand.negativeConstraints}
Mandatory brand lexicon: ${Array.isArray(brand.lexicon) ? brand.lexicon.join(', ') : ''}
Forbidden Words (NEVER use in titles): ${forbiddenWords.join(', ')}
Target Audience: ${audience || brand.audiences?.[0]}
${activeColumn ? `Match this magazine column precisely:
Column name: ${activeColumn.name}
Columnist: ${activeColumn.author || ''}
Subtitle: ${activeColumn.subtitle || ''}
Description: ${activeColumn.description || ''}
Lexicon anchors: ${Array.isArray(activeColumn.lexiconAnchors) ? activeColumn.lexiconAnchors.join(', ') : ''}
` : ''}

Use each distinct editorial lens exactly once, in this order:
1. Field Dispatch / Profile
2. Contrarian Take
3. Deep Craft / Mechanics or Economics
4. Stakes / Legacy
${rssHeadlines.length > 0 ? `Editorial friction / live context:
${rssHeadlines.map((headline) => `- ${headline}`).join('\n')}
Treat these headlines as context for fresh angles. Do NOT summarize them, parrot them verbatim, or use constructions like "What [headline] means for...".
` : ''}
Use Google Search to find current developments relevant to ${activeColumn ? `"${activeColumn.name}"` : brand.name}. Titles must be original, publication-grade, and aligned with the column and brand voice.
Return valid JSON only, with exactly 4 titles in this shape: { "topics": ["...", "...", "...", "..."] }.
`;
        let prompt = buildPrompt();

        if (env.GROQ) {
          try {
            const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${env.GROQ}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                model: 'openai/gpt-oss-20b',
                temperature: 0.85,
                response_format: { type: 'json_object' },
                messages: [
                  { role: 'system', content: SYSTEM_RULES },
                  { role: 'user', content: prompt },
                ],
              }),
              signal: AbortSignal.timeout(8000),
            });
            if (!groqRes.ok) {
              const errBody = await groqRes.text();
              throw new Error(`Groq HTTP ${groqRes.status}: ${errBody.slice(0, 200)}`);
            }
            const data = await groqRes.json() as any;
            const parsed = JSON.parse(data.choices[0].message.content);
            if (Array.isArray(parsed.topics) && parsed.topics.length > 0) {
              return json({ topics: parsed.topics.slice(0, 4), source: 'groq-active' });
            }
            throw new Error('Groq response did not contain a topics array');
          } catch (err: any) {
            groqError = err?.message || String(err);
          }
        }

        try {
          const rssRes = await fetch(rssUrl, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; YazoobluBot/1.0)',
              'Accept': 'application/rss+xml, application/xml, text/xml, */*',
            },
            signal: AbortSignal.timeout(3000),
          });
          if (!rssRes.ok) throw new Error(`RSS HTTP ${rssRes.status}`);
          const rssXml = await rssRes.text();
          for (const item of rssXml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
            const titleMatch = item[1].match(/<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/i);
            if (!titleMatch) continue;
            const headline = titleMatch[1]
              .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1')
              .replace(/&(amp|quot|#39|lt|gt);/g, (entity) => ({
                '&amp;': '&',
                '&quot;': '"',
                '&#39;': "'",
                '&lt;': '<',
                '&gt;': '>',
              })[entity]!)
              .trim()
              .replace(/\s+-\s+[^-]+$/, '');
            if (headline) rssHeadlines.push(headline);
            if (rssHeadlines.length === 6) break;
          }
        } catch (err: any) {
          rssError = err?.message || String(err);
          console.warn('Google News RSS fetch failed, continuing with Gemini/fallback:', err?.message);
        }

        if (!aiClient && rssHeadlines.length > 0) {
          return json({
            topics: rssHeadlines.slice(0, 4),
            source: 'google-news-rss',
            groqError: groqError || undefined,
          });
        }

        prompt = buildPrompt();

        if (aiClient) {
  const parseGeminiTopics = (response: any): string[] => {
    const rawText = (response.text || '')
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    const parsed = JSON.parse(rawText || '{}');
    if (!Array.isArray(parsed.topics) || parsed.topics.length === 0) {
      throw new Error('Gemini response did not contain a topics array');
    }
    return parsed.topics.slice(0, 4);
  };

          try {
            const response: any = await generateWithFallback(aiClient, {
              contents: prompt,
              config: {
                systemInstruction: SYSTEM_RULES,
                temperature: 0.85,
                tools: [{ googleSearch: {} }],
              },
            });
            return json({ topics: parseGeminiTopics(response), source: 'gemini-active' });
          } catch (err: any) {
            geminiError = err?.message || String(err);
            console.warn('Topic suggestion Gemini call failed, retrying without Google Search:', geminiError);
          }

          try {
            const response: any = await generateWithFallback(aiClient, {
              contents: prompt,
              config: {
                systemInstruction: SYSTEM_RULES,
                temperature: 0.85,
                responseMimeType: 'application/json',
              },
            });
            return json({ topics: parseGeminiTopics(response), source: 'gemini-active' });
          } catch (err: any) {
            geminiError = err?.message || String(err);
            console.warn('Topic suggestion Gemini retry failed, using fallback:', geminiError);
          }
        }

        if (activeColumn) {
          const colAnchor =
            (Array.isArray(activeColumn.lexiconAnchors) && activeColumn.lexiconAnchors[0]) ||
            activeColumn.name;
          const shuffledTopics = [...(activeColumn.archetypeTopics || [])];
          for (let i = shuffledTopics.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledTopics[i], shuffledTopics[j]] = [shuffledTopics[j], shuffledTopics[i]];
          }
          const colTopics =
            shuffledTopics.length > 0
              ? shuffledTopics.slice(0, 4)
              : [
                  `Why conventional thinking inside ${activeColumn.name} breaks under real-world pressure (${colAnchor})`,
                  `The overlooked shift redefining ${activeColumn.name} for ${audience || 'readers'} right now`,
                  `What separates lasting craft in ${activeColumn.name} from short-lived noise`,
                  `The evidence readers should examine before accepting conventional claims about ${activeColumn.name}`,
                ];
          return json({
            topics: colTopics,
            source: 'column-desk-fallback',
            debugError: rssError || undefined,
            geminiError: geminiError || undefined,
            groqError: groqError || undefined,
          });
        }

        const anchor = brand.lexicon?.[0] || 'Strategic Discipline';
        return json({
          topics: [
            `Why conventional ${brand.name} assumptions break under real-world pressure (${anchor})`,
            `The hidden cost of delaying structural fixes in ${audience || 'executive operations'}`,
            `What separates durable ${brand.name} execution from short-lived noise`,
            `The overlooked evidence that should reshape how ${brand.name} approaches its next decision`,
          ],
          source: 'studio-autonomous-engine',
          debugError: rssError || undefined,
          geminiError: geminiError || undefined,
          groqError: groqError || undefined,
        });
      }

      return json({ error: 'Not found' }, 404);
    } catch (err: any) {
      console.error('Worker error:', err);
      return json({ error: err?.message || 'Internal server error' }, 500);
    } finally {
      await sql.end();
    }
  },
};
