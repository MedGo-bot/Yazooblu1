// src/types.ts
import { ALL_BRANDS } from './brands/registry';

export type BrandKey =
  | 'fyrrion'
  | 'porch_md'
  | 'nuecofab'
  | 'bhw_pr'
  | 'bes_outkast'
  | 'creatives'
  | 'hilton_head';

export type SocialPlatform =
  | 'Facebook'
  | 'LinkedIn'
  | 'Pinterest'
  | 'X'
  | 'TikTok'
  | 'Bluesky'
  | 'Instagram'
  | 'Threads'
  | 'YouTube'
  | 'Substack';

export type Channel = SocialPlatform;

export type DraftStatus = 'pending_review' | 'approved' | 'scheduled' | 'vault' | 'rejected';

export interface ChannelSpec {
  name: Channel;
  charLimit?: number;
  wordLimit?: number;
  desc: string;
  badge: string;
}

export const CHANNEL_SPECS: Record<Channel, ChannelSpec> = {
  Bluesky: { name: 'Bluesky', charLimit: 300, desc: '300 characters limit. Intellectual nuance.', badge: '300 chars' },
  Threads: { name: 'Threads', charLimit: 300, desc: '300 characters limit. Conversational hook & community debate.', badge: '300 chars' },
  Pinterest: { name: 'Pinterest', charLimit: 800, desc: '800 characters limit. Search-optimized Pin description.', badge: '800 chars' },
  X: { name: 'X', charLimit: 260, desc: 'Under 260 characters. Stark contrarian hook.', badge: '260 chars' },
  TikTok: { name: 'TikTok', charLimit: 250, desc: 'Punchy video caption with retention cue.', badge: 'Video Hook' },
  LinkedIn: { name: 'LinkedIn', charLimit: 2000, wordLimit: 250, desc: '150-250 words with crisp line breaks.', badge: '150-250w' },
  Instagram: { name: 'Instagram', charLimit: 2200, desc: 'Elevated visual caption with line breaks.', badge: 'Visual Post' },
  YouTube: { name: 'YouTube', charLimit: 4000, desc: 'Paced script cue with high retention hook.', badge: 'Paced Script' },
  Substack: { name: 'Substack', charLimit: 6000, desc: 'Intellectual thesis statement and analytical dossier.', badge: 'Longform' },
  Facebook: { name: 'Facebook', charLimit: 3500, desc: 'Executive narrative and community briefing.', badge: 'Narrative' },
};

export interface BrandPalette {
  bg: string;
  cardBg: string;
  text: string;
  accent: string;
  secondary?: string;
  names?: {
    bg?: string;
    accent?: string;
    secondary?: string;
    text?: string;
  };
  bgRgb?: [number, number, number];
  accentRgb?: [number, number, number];
  secondaryRgb?: [number, number, number];
  textRgb?: [number, number, number];
}

export interface BrandConfig {
  key: string;
  name: string;
  tagline?: string;
  description?: string;
  primaryChannels?: SocialPlatform[];
  colors?: { primary: string; accent: string; secondary?: string; bg?: string };
  palette?: BrandPalette;
  archetype?: string;
  posture?: string;
  lexicon?: string[];
  negativeConstraints?: string;
  forbiddenWords?: string[];
  audiences?: string[];
  sampleTopics?: string[];
  pictureRules?: any;
  videoRules?: any;
}

const DEFAULT_PALETTE: BrandPalette = {
  bg: '#0a0a0a',
  cardBg: '#171717',
  text: '#ffffff',
  accent: '#f59e0b',
  secondary: '#3b82f6',
  names: { bg: 'Dark Obsidian', accent: 'Amber Gold', secondary: 'Cobalt Blue', text: 'Pure White' },
  bgRgb: [10, 10, 10],
  accentRgb: [245, 158, 11],
  secondaryRgb: [59, 130, 246],
  textRgb: [255, 255, 255],
};

// Sovereign brand persona metadata so every studio card renders its true archetype and voice rules
const BRAND_PERSONA_DEFAULTS: Record<
  string,
  {
    archetype: string;
    posture: string;
    lexicon: string[];
    negativeConstraints: string;
    audiences: string[];
    sampleTopics: string[];
  }
> = {
  bes_outkast: {
    archetype: 'Sartorial Connoisseur / Cultural Critic',
    posture: 'Textural, elevated, cinematic, and authoritative—framing bespoke tailoring as executive armor.',
    lexicon: ['For the love of the Dare', 'First Principles', 'Unvarnished', 'Diagnostic Rigor', 'Contrarian Spine', 'Tactile Precision'],
    negativeConstraints: 'Never use fast-fashion or street gossip slang ("drip", "outfit check", "steal the look").',
    audiences: ['C-Suite Executives & Founders', 'Bespoke Tailoring Patrons', 'Cultural & Power Analysts'],
    sampleTopics: [
      'Why bespoke tailoring operates as psychological armor in high-stakes negotiations',
      'Editorial architecture: testing first principles and contrarian judgment against institutional consensus',
    ],
  },
  bhw_pr: {
    archetype: 'Sovereign Strategist / Crisis Counsel',
    posture: 'Institutional, discreet, calculated, and measured authority.',
    lexicon: ['Narrative Architecture', 'Institutional Risk', 'Strategic Silence', 'Crisis Perimeter', 'Asymmetry'],
    negativeConstraints: 'Never use consumer PR slang ("buzz", "viral", "PR stunts", "influencer").',
    audiences: ['Corporate Boards & General Counsel', 'Public Policy & Civic Leaders', 'Institutional Founders'],
    sampleTopics: [
      'Securing the crisis perimeter before media narratives harden into regulatory risk',
      'Why strategic silence outperforms reactive press releases in institutional disputes',
    ],
  },
  nuecofab: {
    archetype: 'Clean-Tech & Bio-Conversion Engineer / Industrial Pragmatist',
    posture: 'Analytical, spec-driven, and operationally grounded across textile-to-biofuel conversion, BTM energy software, waste management software, and sodium-ion battery storage.',
    lexicon: [
      'Textile-to-Biofuel Conversion',
      'Anaerobic Bio-Feedstock',
      'Commercial BTM Energy Software',
      'Waste Management Software',
      'Sodium-Ion Battery Storage',
    ],
    negativeConstraints: 'Never use ungrounded greenwashing buzzwords ("save the planet", "eco-friendly").',
    audiences: [
      'Commercial Fleet & Depot Operators (BTM Energy & Sodium Storage)',
      'Municipal & Industrial Waste Management Directors',
      'Textile Manufacturers & EPR Compliance Leads',
    ],
    sampleTopics: [
      'Converting end-of-life textile waste into commercial biofuel and agricultural bio-feedstock',
      'Eliminating fleet peak-demand charges with BTM energy software and sodium-ion battery storage',
      'Waste management software for verifiable textile and commercial feedstock diversion',
    ],
  },
  porch_md: {
    archetype: 'Forensic Restorative Specialist / Digital Health Architect',
    posture: 'Empathetic, evidentiary, clinical, and premises-safety focused.',
    lexicon: ['Two-Way EPR', 'Clinical Telemetry', 'Environmental Burden', 'Air-Pathway Integrity', 'AWS GovCloud'],
    negativeConstraints: 'Never sound like a slapdash DIY flipper or unvetted holistic cure ("curb appeal", "miracle detox").',
    audiences: ['Physicians & Clinical Practices', 'Healthcare Administrators', 'Patients & Preventive Care Advocates'],
    sampleTopics: [
      'Closing diagnostic gaps with two-way Electronic Patient Records and real-time telemedicine',
      'Evaluating environmental burden and indoor air-pathway integrity in patient recovery',
    ],
  },
  fyrrion: {
    archetype: 'Mission-Critical Threat Hunter / Zero-Trust Architect',
    posture: 'Vigilant, stark, telemetry-driven, and grounded in command-line reality.',
    lexicon: ['Telemetry Fidelity', 'Zero-Trust Architecture', 'TLS 1.3', 'AES-256', 'Dwell Time'],
    negativeConstraints: 'Never use marketing security buzz ("cyber ninja", "hackers beware", "silver bullet").',
    audiences: ['Healthcare & Retail CISOs', 'IT Infrastructure Directors', 'Compliance & Risk Officers'],
    sampleTopics: [
      'Reducing attacker dwell time through high-fidelity telemetry and zero-trust segmentation',
      'Enforcing AES-256 and end-to-end TLS 1.3 across distributed healthcare and retail endpoints',
    ],
  },
  creatives: {
    archetype: 'Kinetic Cultural Architect / Creative Guild Steward',
    posture: 'Fluid, bold, internationally conscious, and multidisciplinary.',
    lexicon: ['Spatial Rhythm', 'Cross-Disciplinary Syntax', 'Creative Equity', 'Grant Architecture', 'Resonance'],
    negativeConstraints: 'Never use commercial agency jargon ("growth hacking", "content creator", "design hacks").',
    audiences: ['Independent Artists & Guild Members', 'Cultural Grant Foundations', 'Commissioning Institutions'],
    sampleTopics: [
      'Building sustainable grant and commissioning pipelines for independent multidisciplinary artists',
      'Why cross-disciplinary creative guilds outperform transactional gig marketplaces',
    ],
  },
  hilton_head: {
    archetype: 'Enterprise Statesman / Boardroom Chair',
    posture: 'Stately, peer-to-peer, and focused on long-horizon governance.',
    lexicon: ['Fiduciary Foresight', 'Stewardship', 'Capital Architecture', 'Macro-Coherence', 'Board Composition'],
    negativeConstraints: 'Never sound like startup hustle culture ("10x your team", "grindset", "fail fast").',
    audiences: ['Summit Delegates & C-Suite Peers', 'Institutional Capital Allocators', 'Board Directors'],
    sampleTopics: [
      'Fiduciary foresight and capital architecture ahead of the October 2027 Hilton Head Leadership Summit',
      'Board composition and macro-coherence during multi-year industrial transitions',
    ],
  },
};

// Normalize every brand in the registry on module load
export const BRANDS: Record<string, BrandConfig> = ((ALL_BRANDS as any[]) || []).reduce((acc, rawBrand) => {
  if (!rawBrand || !rawBrand.key) return acc;

  const defaults = BRAND_PERSONA_DEFAULTS[rawBrand.key];
  const accentColor = rawBrand.palette?.accent || rawBrand.colors?.accent || '#f59e0b';
  const bgColor = rawBrand.palette?.bg || rawBrand.colors?.bg || '#0a0a0a';
  const secondaryColor = rawBrand.palette?.secondary || rawBrand.colors?.secondary || '#3b82f6';

  acc[rawBrand.key] = {
    ...rawBrand,
    palette: {
      ...DEFAULT_PALETTE,
      ...(rawBrand.palette || {}),
      accent: accentColor,
      bg: bgColor,
      secondary: secondaryColor,
    },
    archetype: rawBrand.archetype || defaults?.archetype || rawBrand.tagline || 'Brand Studio',
    posture: rawBrand.posture || defaults?.posture || rawBrand.description || 'Authoritative & Strategic',
    lexicon:
      Array.isArray(rawBrand.lexicon) && rawBrand.lexicon.length > 0
        ? rawBrand.lexicon
        : defaults?.lexicon || ['Strategy', 'Leadership'],
    negativeConstraints:
      rawBrand.negativeConstraints ||
      defaults?.negativeConstraints ||
      'Avoid ungrounded marketing buzzwords.',
    audiences:
      Array.isArray(rawBrand.audiences) && rawBrand.audiences.length > 0
        ? rawBrand.audiences
        : defaults?.audiences || ['Executive Leadership'],
    sampleTopics:
      Array.isArray(rawBrand.sampleTopics) && rawBrand.sampleTopics.length > 0
        ? rawBrand.sampleTopics
        : defaults?.sampleTopics || ['Strategic Leadership'],
  };
  return acc;
}, {} as Record<string, BrandConfig>);

export interface ProductionPackage {
  id: string;
  brand_key: BrandKey;
  brandKey: BrandKey;
  brand_name: string;
  channel: Channel;
  audience: string;
  topic: string;
  magazine_column?: string;
  hook_options: string[];
  selected_hook?: string;
  post_body: string;
  socialCopy: string;
  voiceover_script: string;
  voiceoverScript: string;
  visual_headline: string;
  cardText: string;
  image_prompt: string;
  image_card_data?: string;
  photo_url?: string;
  video_url?: string;
  video_storyboard?: any[];
  video_prompt?: string;
  hashtags: string;
  status: DraftStatus;
  rejection_reason?: string;
  created_at: string;
  scheduled_at?: string;
  approved_at?: string;
  downloaded_at?: string;
  vault_expires_at?: string;
}

export function normalizePackage(raw: any): ProductionPackage {
  const bKey = raw.brand_key || raw.brandKey || 'fyrrion';
  const bodyText = raw.post_body || raw.socialCopy || '';
  const voScript = raw.voiceover_script || raw.voiceoverScript || '';
  const headlineText = raw.visual_headline || raw.cardText || 'Executive Protocol';

  return {
    id: raw.id || `draft-${Date.now()}`,
    brand_key: bKey,
    brandKey: bKey,
    brand_name: raw.brand_name || BRANDS[bKey]?.name || 'Brand Package',
    channel: raw.channel || 'LinkedIn',
    audience: raw.audience || 'Executive Leadership',
    topic: raw.topic || 'Strategic Alignment',
    magazine_column: raw.magazine_column,
    hook_options: Array.isArray(raw.hook_options) ? raw.hook_options : ['Strategic Directive'],
    selected_hook: raw.selected_hook || raw.hook_options?.[0] || '',
    post_body: bodyText,
    socialCopy: bodyText,
    voiceover_script: voScript,
    voiceoverScript: voScript,
    visual_headline: headlineText,
    cardText: headlineText,
    image_prompt: raw.image_prompt || '',
    image_card_data: raw.image_card_data,
    photo_url: raw.photo_url,
    video_url: raw.video_url,
    video_storyboard: raw.video_storyboard,
    video_prompt: raw.video_prompt,
    hashtags: raw.hashtags || '',
    status: raw.status || 'pending_review',
    rejection_reason: raw.rejection_reason,
    created_at: raw.created_at || new Date().toISOString(),
    scheduled_at: raw.scheduled_at,
  };
}

export function getPlatformHooks(channel: Channel): string[] {
  return [
    "When evaluating [X], standard assumptions collapse.",
    "Unpopular truth: The conversation around [X] treats a structural crisis with cosmetic rhetoric.",
    "The conventional approach to [X] ignores fundamental operational reality.",
  ];
}

export interface HookTemplate {
  id?: number | string;
  channel_key: string;
  hook_text: string;
  channel_name?: string;
  badge?: string;
}

export const HOOK_LIBRARY: Record<string, string[]> = {
  linkedin: [
    "When evaluating corporate strategy, standard assumptions collapse.",
    "Why conventional executive models fail within 90 days.",
    "The evidentiary framework for resolving operational friction."
  ],
  x: [
    "Unpopular truth about leadership alignment.",
    "Stop optimizing legacy metrics."
  ],
  threads: [
    "Let's discuss the elephant in the executive boardroom."
  ],
  bluesky: [
    "A structural analysis of executive decision-making."
  ],
  pinterest: [
    "Executive Protocol Infographic & Blueprint."
  ],
  tiktok: [
    "The 3-second rule for executive retention."
  ],
  instagram: [
    "Visualizing the 2027 Leadership Framework."
  ],
  youtube: [
    "Full Breakdown: Autonomous Pipeline Architecture."
  ],
  facebook: [
    "Community Briefing: Hilton Head Leadership Summit."
  ]
};
