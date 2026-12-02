import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Mic,
  Sparkles,
  Download,
  Loader2,
  Check,
  Coins,
} from 'lucide-react';

interface VoiceoverPlayerProps {
  script: string;
  brandKey: string;
  brandName: string;
}

interface CachedAudioEntry {
  url: string;
  voiceName: string;
  creditsUsed: number;
}

// Module-level cache so switching between LinkedIn, Instagram, TikTok, YouTube, or Facebook
// in a multi-platform batch shares 1 synthesized MP3 and never bills twice for the same script.
const SHARED_TTS_CACHE = new Map<string, CachedAudioEntry>();

const ELEVENLABS_PROFILES = [
  { id: 'primary', label: 'Primary Brand Voice', desc: 'Assigned ElevenLabs brand signature voice' },
  { id: 'Bill', label: 'Secondary / Deep Voice', desc: 'Deep, authoritative alternate register (Bill / Daniel)' },
];

export const VoiceoverPlayer: React.FC<VoiceoverPlayerProps> = ({
  script,
  brandKey,
  brandName,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate] = useState(1.0);
  const [cleanText, setCleanText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('primary');
  const [resolvedVoiceName, setResolvedVoiceName] = useState<string | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioSource, setAudioSource] = useState<'elevenlabs' | 'browser'>('elevenlabs');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reusedFromCache, setReusedFromCache] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const textOnly = script
      .replace(/\[\d+:\d+-\d+:\d+[^\]]*\]/g, '')
      .replace(/\[Music[^\]]*\]/gi, '')
      .replace(/\[Tone[^\]]*\]/gi, '')
      .replace(/"/g, '')
      .trim();
    setCleanText(textOnly);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);

    // Check if this exact master script was already synthesized for another platform tab
    const cacheKey = `${brandKey}:${selectedVoice}:${textOnly}`;
    const cached = textOnly ? SHARED_TTS_CACHE.get(cacheKey) : undefined;
    if (cached) {
      setAudioUrl(cached.url);
      setResolvedVoiceName(cached.voiceName);
      setAudioSource('elevenlabs');
      setReusedFromCache(true);
    } else {
      setAudioUrl(null);
      setResolvedVoiceName(null);
      setReusedFromCache(false);
    }
  }, [script, brandKey, selectedVoice]);

  const estimatedFlashCredits = Math.ceil(cleanText.length * 0.5);
  const estimatedStandardCredits = cleanText.length;

  const handleGenerateElevenLabsTTS = async (voiceOverride?: string) => {
    if (!cleanText) return;
    const activeVoice = voiceOverride || selectedVoice;
    const cacheKey = `${brandKey}:${activeVoice}:${cleanText}`;

    // Reuse cached MP3 if already synthesized (0 extra credits)
    const cached = SHARED_TTS_CACHE.get(cacheKey);
    if (cached) {
      setAudioUrl(cached.url);
      setResolvedVoiceName(cached.voiceName);
      setAudioSource('elevenlabs');
      setReusedFromCache(true);
      if (audioRef.current) {
        audioRef.current.src = cached.url;
        await audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    setIsSynthesizing(true);
    setErrorMsg(null);
    setReusedFromCache(false);

    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          script: cleanText,
          brand_key: brandKey,
          voice_name: activeVoice === 'primary' ? undefined : activeVoice,
          style_prompt: `Voiceover direction for ${brandName} (${brandKey}). Authoritative, disciplined, measured, non-dramatic pacing.`,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.audioBase64) {
        throw new Error(data?.error || 'ElevenLabs TTS server returned an error');
      }

      const url = `data:${data.mimeType || 'audio/mpeg'};base64,${data.audioBase64}`;
      const voiceLabel = data.voiceName || 'ElevenLabs Neural';

      SHARED_TTS_CACHE.set(cacheKey, {
        url,
        voiceName: voiceLabel,
        creditsUsed: estimatedFlashCredits,
      });

      setAudioUrl(url);
      setAudioSource('elevenlabs');
      setResolvedVoiceName(voiceLabel);

      if (audioRef.current) {
        audioRef.current.src = url;
        await audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (err: any) {
      console.warn('ElevenLabs TTS error, falling back to browser synthesis:', err);
      setErrorMsg(`${err?.message || 'ElevenLabs synthesis unavailable'} — using browser fallback.`);
      handleBrowserSpeak();
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleBrowserSpeak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser window.');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const enVoices = voices.filter((v) => v.lang.startsWith('en'));
    if (enVoices.length > 0) {
      utterance.voice = enVoices[0];
    }

    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
    setAudioSource('browser');
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (audioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    if (isPlaying) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
      return;
    }

    // Synthesize via ElevenLabs on first Audition click if audio hasn't been generated yet
    handleGenerateElevenLabsTTS();
  };

  const handleReset = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  const sections = script.split(/(?=\[\d+:\d+-\d+:\d+)/g).filter(Boolean);

  return (
    <div className="rounded-xl bg-neutral-900/90 border border-neutral-800 p-4 text-neutral-200 space-y-3.5">
      <audio
        ref={audioRef}
        onEnded={() => setIsPlaying(false)}
        onError={() => setIsPlaying(false)}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-purple-500/10 text-purple-400">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-xs font-semibold text-white tracking-wider uppercase">
                Voiceover Director • 30-45s Audio
              </h4>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/10 text-purple-300 border border-purple-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-purple-400" />
                ElevenLabs Neural TTS
              </span>
            </div>
            <span className="text-[11px] text-neutral-400">
              1 shared master MP3 across all video channels in this batch
            </span>
          </div>
        </div>

        {/* Audio Controls */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleBrowserSpeak}
            disabled={isSynthesizing || !cleanText}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-neutral-950 hover:bg-neutral-800 text-neutral-300 border border-neutral-700 transition cursor-pointer disabled:opacity-50"
            title="Test pacing locally using browser voice (0 ElevenLabs credits)"
          >
            Free Preview (0 cr)
          </button>

          <button
            type="button"
            onClick={() => handleGenerateElevenLabsTTS()}
            disabled={isSynthesizing}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md transition cursor-pointer disabled:opacity-50"
            title="Synthesize studio-quality voiceover audio using ElevenLabs"
          >
            {isSynthesizing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Synthesizing...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" /> {audioUrl ? 'Play Master VO' : 'ElevenLabs Voice'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            disabled={isSynthesizing}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 ${
              isPlaying
                ? 'bg-amber-500 text-black hover:bg-amber-400'
                : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-lg'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> {audioUrl ? 'Play' : 'Audition'}
              </>
            )}
          </button>

          {isPlaying && (
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition cursor-pointer"
              title="Stop Audio"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          {audioUrl && (
            <a
              href={audioUrl}
              download={`${brandKey}-master-voiceover-${Date.now()}.mp3`}
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-purple-300 hover:text-white transition cursor-pointer flex items-center gap-1 text-xs"
              title="Download Master MP3 Audio"
            >
              <Download className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* ElevenLabs Brand Voice Selector & Credit Budget Telemetry */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider mr-1">
          ElevenLabs Profile:
        </span>
        {ELEVENLABS_PROFILES.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setSelectedVoice(v.id)}
            className={`px-2 py-1 rounded-md text-[11px] font-mono transition cursor-pointer ${
              selectedVoice === v.id
                ? 'bg-purple-950/80 border border-purple-500/50 text-purple-200'
                : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
            title={v.desc}
          >
            {v.label}
          </button>
        ))}

        <span className="ml-auto text-[10px] font-mono flex items-center gap-1.5">
          {audioUrl ? (
            <span className="text-emerald-400 flex items-center gap-1">
              <Check className="w-3 h-3" />
              {reusedFromCache
                ? `Shared Master Cached (0 extra cr • ${resolvedVoiceName || brandName})`
                : `MP3 Ready (${resolvedVoiceName || brandName})`}
            </span>
          ) : (
            <span className="text-neutral-400 flex items-center gap-1" title="Spoken characters excluding timestamps">
              <Coins className="w-3 h-3 text-amber-400" />
              {cleanText.length} chars (~{estimatedFlashCredits} cr Flash / ~{estimatedStandardCredits} cr Std)
            </span>
          )}
        </span>
      </div>

      {errorMsg && (
        <div className="p-2 rounded bg-amber-950/40 border border-amber-800/40 text-[11px] text-amber-300 font-mono">
          {errorMsg}
        </div>
      )}

      {/* Script Blocks */}
      <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1 text-xs">
        {sections.length > 0 ? (
          sections.map((sec, idx) => {
            const isMusicNote =
              sec.toLowerCase().includes('[music') || sec.toLowerCase().includes('[tone');
            return (
              <div
                key={idx}
                className={`p-2.5 rounded-lg border font-mono ${
                  isMusicNote
                    ? 'bg-amber-950/20 border-amber-900/40 text-amber-200/90'
                    : 'bg-neutral-950/60 border-neutral-800 text-neutral-300'
                }`}
              >
                <p className="whitespace-pre-line leading-relaxed">{sec.trim()}</p>
              </div>
            );
          })
        ) : (
          <div className="p-3 bg-neutral-950 rounded-lg font-mono text-neutral-300 whitespace-pre-line">
            {script}
          </div>
        )}
      </div>

      {/* Audio Wave Visualizer when playing */}
      {isPlaying && (
        <div className="mt-3 flex items-center gap-1.5 justify-center py-1.5 bg-black/40 rounded-lg border border-purple-900/30">
          <span className="text-[10px] font-mono text-purple-400 mr-2 flex items-center gap-1">
            <Volume2 className="w-3 h-3 animate-pulse" />
            {audioSource === 'elevenlabs'
              ? `ELEVENLABS (${(resolvedVoiceName || brandName).toUpperCase()}) ACTIVE`
              : 'NARRATING LIVE (FREE BROWSER PREVIEW)'}
          </span>
          {[40, 75, 90, 60, 100, 45, 80, 65, 95, 30, 85, 50, 70, 85, 45].map((h, i) => (
            <span
              key={i}
              className="w-1 bg-purple-400 rounded-full animate-pulse"
              style={{
                height: `${h * 0.18}px`,
                animationDelay: `${i * 0.07}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
