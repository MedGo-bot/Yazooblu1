// functions/api/generate.ts
interface Env {
  GEMINI_API_KEY?: string;
  PIXABAY_API_KEY?: string;
  [key: string]: any;
}

const BRAND_PROFILES: Record<
  string,
  { name: string; voice: string; visualStyle: string; defaultQuery: string }
> = {
  nuecofab: {
    name: 'Nuecofab',
    voice:
      'Clean-Tech & Bio-Conversion Engineer. Authoritative, industrial, spec-driven across anaerobic textile-to-biofuel conversion, commercial Behind-the-Meter (BTM) energy software, waste management software, and sodium-ion battery storage. No greenwashing buzzwords.',
    visualStyle: 'clean energy industrial battery storage facility renewable engineering',
    defaultQuery: 'renewable energy battery storage',
  },
  fyrrion: {
    name: 'Fyrrion Cybersecurity',
    voice:
      'Mission-Critical Threat Hunter for Medical, Dental, and Retail organizations. Vigilant, stark, telemetry-driven, emphasizing zero-trust segmentation, AES-256 encryption, and end-to-end TLS 1.3.',
    visualStyle: 'cybersecurity network operations dark server architecture',
    defaultQuery: 'cybersecurity data network',
  },
  porch_md: {
    name: 'PorchMD',
    voice:
      'Digital Health Architect & Clinical Continuity Steward. Evidentiary, clinical, empathetic, highlighting two-way Electronic Patient Records (EPR) and telemedicine on AWS GovCloud.',
    visualStyle: 'modern physician digital tablet clinical consultation',
    defaultQuery: 'doctor digital health tablet',
  },
  bhw_pr: {
    name: 'BH&W Public Relations Firm',
    voice:
      'Sovereign Strategist & Crisis Counsel headquartered at 500 Capitol Mall in Sacramento. Institutional, discreet, measured authority in public policy, crisis perimeters, and media relations.',
    visualStyle: 'capitol architecture executive boardroom strategy',
    defaultQuery: 'capitol building architecture',
  },
  bes_outkast: {
    name: 'Bes Outkast Society',
    voice:
      'Sartorial Connoisseur & Cultural Critic. Textural, elevated, cinematic authority framing bespoke tailoring and executive power dynamics. No street gossip slang.',
    visualStyle: 'bespoke tailored suit wool fabric luxury craftsmanship',
    defaultQuery: 'bespoke tailored suit luxury',
  },
  creatives: {
    name: 'The International Consortium of Creatives',
    voice:
      'Kinetic Cultural Architect & Creative Guild Steward. Fluid, bold, internationally conscious, championing direct artist grants and institutional commissioning.',
    visualStyle: 'contemporary art gallery studio sculpture architecture',
    defaultQuery: 'contemporary art studio gallery',
  },
  hilton_head: {
    name: 'Hilton Head Leadership Summit',
    voice:
      'Enterprise Statesman & Boardroom Chair convening 150 vetted leaders on Hilton Head Island (October 19–20, 2027) across 6-person working pods.',
    visualStyle: 'oceanfront coastal resort boardroom executive retreat',
    defaultQuery: 'coastal oceanfront luxury resort',
  },
};

const VIDEO_CHANNELS = ['LinkedIn', 'Instagram', 'TikTok', 'YouTube', 'Facebook'];

async function fetchPixabayMedia(
  apiKey: string | undefined,
  query: string,
  wantVideo: boolean
): Promise<{ photoUrl?: string; videoUrl?: string }> {
  if (!apiKey) return {};
  const cleanQuery = encodeURIComponent(query.slice(0, 60));

  try {
    const photoRes = await fetch(
      `https://pixabay.com/api/?key=${apiKey}&q=${cleanQuery}&image_type=photo&orientation=horizontal&safesearch=true&per_page=5`
    );
    let photoUrl: string | undefined;
    if (photoRes.ok) {
      const photoData = (await photoRes.json()) as { hits?: Array<{ largeImageURL?: string; webformatURL?: string }> };
      const hit = photoData.hits?.[0];
      photoUrl = hit?.largeImageURL || hit?.webformatURL;
    }

    let videoUrl: string | undefined;
    if (wantVideo) {
      const vidRes = await fetch(
        `https://pixabay.com/api/videos/?key=${apiKey}&q=${cleanQuery}&safesearch=true&per_page=3`
      );
      if (vidRes.ok) {
        const vidData = (await vidRes.json()) as {
          hits?: Array<{ videos?: { medium?: { url?: string }; small?: { url?: string } } }>;
        };
        const vHit = vidData.hits?.[0]?.videos;
        videoUrl = vHit?.medium?.url || vHit?.small?.url;
      }
    }

    return { photoUrl, videoUrl };
  } catch (err) {
    console.warn('Pixabay fetch warning:', err);
    return {};
  }
}

async function generateGeminiAiImage(
  apiKey: string | undefined,
  prompt: string
): Promise<string | undefined> {
  if (!apiKey || !prompt) return undefined;

  // Cascade across Gemini image-capable models using the single GEMINI_API_KEY
  const imageModels = [
    'gemini-2.5-flash-image-preview',
    'gemini-2.0-flash-exp-image-generation',
  ];

  for (const model of imageModels) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${prompt}. Clean editorial photography, no embedded text, no watermarks.` }] }],
            generationConfig: {
              responseModalities: ['IMAGE'],
            },
          }),
        }
      );

      if (!res.ok) continue;
      const data = (await res.json()) as any;
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p: any) => p.inlineData?.data);
      if (imgPart?.inlineData?.data) {
        const mime = imgPart.inlineData.mimeType || 'image/png';
        return `data:${mime};base64,${imgPart.inlineData.data}`;
      }
    } catch {
      // Try next model in cascade
    }
  }

  return undefined;
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    const body = (await context.request.json()) as {
      brand_key?: string;
      audience?: string;
      channel?: string;
      topic?: string;
      include_voiceover?: boolean;
      generate_ai_image?: boolean;
    };

    const {
      brand_key = 'fyrrion',
      audience = 'Enterprise Leadership',
      channel = 'LinkedIn',
      topic = 'Strategic Execution',
      include_voiceover = false,
      generate_ai_image = false,
    } = body;

    const profile = BRAND_PROFILES[brand_key] || BRAND_PROFILES.fyrrion;
    const geminiKey = context.env.GEMINI_API_KEY;
    const pixabayKey = context.env.PIXABAY_API_KEY;
    const isVideoChannel = VIDEO_CHANNELS.includes(channel);

    let socialCopy = '';
    let voiceoverScript = '';
    let visualHeadline = topic.split(' ').slice(0, 6).join(' ');
    let imagePrompt = `${profile.visualStyle}, editorial photography, cinematic lighting`;
    let pixabayQuery = profile.defaultQuery;
    let hookOptions: string[] = [topic];

    if (geminiKey) {
      const prompt = `You are the senior editorial agency team for ${profile.name}.
Brand Voice & Rules: ${profile.voice}
Target Audience: ${audience}
Distribution Channel: ${channel}
Editorial Angle / Topic: ${topic}
Include Voiceover Script: ${include_voiceover ? 'YES (30-45 seconds, timestamped [0:00-0:05 Hook], [0:05-0:25 Body], [0:25-0:35 Close])' : 'NO (return empty string for voiceover_script)'}

Strict rules:
- Never use generic AI buzzwords ("delve", "tapestry", "game-changer", "unlock", "elevate").
- Respect platform length constraints (X <= 260 chars, Threads/Bluesky <= 300 chars, LinkedIn 150-220 words with crisp line breaks).
- "visual_headline" MUST be a sharp, high-impact 4 to 7 word headline specific to the topic (never generic like "${profile.name} Directive").
- "pixabay_query" MUST be 2 to 3 concrete English nouns for stock photo/video search (e.g., "solar battery grid" or "doctor tablet hospital").

Return ONLY valid JSON with these exact keys:
{
  "hook_options": ["hook 1", "hook 2"],
  "post_body": "the complete native post copy",
  "voiceover_script": "timestamped voiceover script or empty string",
  "visual_headline": "4-7 word sharp card headline",
  "image_prompt": "detailed visual art direction prompt without text",
  "pixabay_query": "2-3 keyword search phrase"
}`;

      const gemRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.7,
            },
          }),
        }
      );

      if (gemRes.ok) {
        const gemData = (await gemRes.json()) as any;
        const rawText = gemData?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        try {
          const parsed = JSON.parse(rawText);
          socialCopy = parsed.post_body || '';
          voiceoverScript = include_voiceover ? parsed.voiceover_script || '' : '';
          visualHeadline = parsed.visual_headline || visualHeadline;
          imagePrompt = parsed.image_prompt || imagePrompt;
          pixabayQuery = parsed.pixabay_query || pixabayQuery;
          if (Array.isArray(parsed.hook_options) && parsed.hook_options.length > 0) {
            hookOptions = parsed.hook_options;
          }
        } catch {
          socialCopy = rawText;
        }
      }
    }

    if (!socialCopy) {
      socialCopy = `${topic}\n\nEngineered for ${audience} by ${profile.name}.`;
    }

    // Fetch real photo (and HD video clip for video platforms) from Pixabay
    const { photoUrl, videoUrl } = await fetchPixabayMedia(
      pixabayKey,
      pixabayQuery,
      isVideoChannel
    );

    // Optionally generate custom Gemini AI artwork if requested
    const aiImageData = generate_ai_image
      ? await generateGeminiAiImage(geminiKey, imagePrompt)
      : undefined;

    const draft = {
      id: `pkg-${brand_key}-${Date.now()}`,
      brand_key,
      brandKey: brand_key,
      brand_name: profile.name,
      audience,
      channel,
      topic,
      hook_options: hookOptions,
      selected_hook: hookOptions[0] || topic,
      post_body: socialCopy,
      socialCopy,
      voiceover_script: voiceoverScript,
      voiceoverScript,
      visual_headline: visualHeadline,
      cardText: visualHeadline,
      image_prompt: imagePrompt,
      image_card_data: aiImageData,
      photo_url: photoUrl,
      video_url: videoUrl,
      hashtags: '',
      status: 'pending_review',
      created_at: new Date().toISOString(),
    };

    return new Response(
      JSON.stringify({
        success: true,
        draft,
        ...draft,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message || 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function onRequest(context: { request: Request; env: Env }) {
  if (context.request.method === 'OPTIONS') return onRequestOptions();
  if (context.request.method === 'POST') return onRequestPost(context);
  return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json' },
  });
}
