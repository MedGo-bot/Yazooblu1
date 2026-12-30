import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles,
  Send,
  Zap,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ChevronRight,
  Compass,
  Save,
  RotateCcw,
  Wand2,
  ShieldCheck,
  Loader2,
  Bot,
  CheckSquare,
  Square,
  Volume2,
  VolumeX,
  Image as ImageIcon,
} from 'lucide-react';
import { BRANDS, BrandKey, Channel, ProductionPackage, CHANNEL_SPECS } from '../types';
import { SocialCardCanvas } from './SocialCardCanvas';
import { VoiceoverPlayer } from './VoiceoverPlayer';
import { HookLibraryModal } from './HookLibraryModal';

// Channels that support video/audio reels vs. strictly text + graphic card channels
const VIDEO_VO_CHANNELS: Channel[] = ['LinkedIn', 'Instagram', 'TikTok', 'YouTube', 'Facebook'];

const ALL_CHANNELS: { value: Channel; label: string; badge: string; supportsVo: boolean }[] = [
  { value: 'LinkedIn', label: 'LinkedIn', badge: '150-250w + Video', supportsVo: true },
  { value: 'Instagram', label: 'Instagram', badge: 'Reels / Visual', supportsVo: true },
  { value: 'TikTok', label: 'TikTok', badge: 'Video + Hook Cue', supportsVo: true },
  { value: 'YouTube', label: 'YouTube', badge: 'Shorts / Script', supportsVo: true },
  { value: 'Facebook', label: 'Facebook', badge: 'Exec Video / Post', supportsVo: true },
  { value: 'X', label: 'X', badge: 'Text Only (<260)', supportsVo: false },
  { value: 'Threads', label: 'Threads', badge: 'Text Only (300)', supportsVo: false },
  { value: 'Bluesky', label: 'Bluesky', badge: 'Text Only (300)', supportsVo: false },
  { value: 'Pinterest', label: 'Pinterest', badge: 'Card + SEO (800)', supportsVo: false },
  { value: 'Substack', label: 'Substack', badge: 'Longform Thesis', supportsVo: false },
];

const getStorageKey = (brandKey: BrandKey) => `yazooblu_studio_draft_${brandKey}_v3`;

type VisualMediaChoice = 'none' | 'photo' | 'video';

interface SavedStudioDraft {
  selectedBrandKey: BrandKey;
  selectedAudience: string;
  selectedChannels: Channel[];
  includeMasterVo: boolean;
  generateAiImage: boolean;
  pixabayMediaType?: VisualMediaChoice;
  geminiMediaType?: VisualMediaChoice;
  topic: string;
  timestamp: number;
}

const loadSavedDraftForBrand = (brandKey: BrandKey): Partial<SavedStudioDraft> | null => {
  try {
    const raw = localStorage.getItem(getStorageKey(brandKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.selectedBrandKey === brandKey) {
      return parsed;
    }
  } catch (e) {
    console.error('Failed to load saved studio draft:', e);
  }
  return null;
};

interface ProductionStudioProps {
  onDraftCreated: (draft: ProductionPackage) => void;
  latestDraft?: ProductionPackage | null;
  onNavigateToQueue: () => void;
  initialBrandKey?: BrandKey;
  initialTopic?: string;
  initialChannel?: Channel;
}

export const ProductionStudio: React.FC<ProductionStudioProps> = ({
  onDraftCreated,
  latestDraft,
  onNavigateToQueue,
  initialBrandKey,
  initialTopic,
  initialChannel,
}) => {
  const startingBrandKey: BrandKey =
    initialBrandKey && initialBrandKey in BRANDS ? initialBrandKey : 'fyrrion';

  const [selectedBrandKey, setSelectedBrandKey] = useState<BrandKey>(startingBrandKey);
  const brand = BRANDS[selectedBrandKey] || BRANDS['fyrrion'];
  const brandColumns: Array<{ id: string; name: string; author?: string }> =
    (brand as any)?.columns || [];
  const [selectedMagazineColumn, setSelectedMagazineColumn] = useState<string>('');

  const initialSaved = loadSavedDraftForBrand(startingBrandKey);

  useEffect(() => {
    setSelectedMagazineColumn('');
  }, [selectedBrandKey]);

  const [selectedAudience, setSelectedAudience] = useState<string>(() => {
    if (
      initialSaved?.selectedAudience &&
      Array.isArray(brand?.audiences) &&
      brand.audiences.includes(initialSaved.selectedAudience)
    ) {
      return initialSaved.selectedAudience;
    }
    return brand?.audiences?.[0] || 'Enterprise Leadership';
  });

  const [selectedChannels, setSelectedChannels] = useState<Channel[]>(() => {
    if (initialChannel) return [initialChannel];
    if (Array.isArray(initialSaved?.selectedChannels) && initialSaved.selectedChannels.length > 0) {
      return initialSaved.selectedChannels;
    }
    return ['LinkedIn'];
  });

  // Explicit credit-saving gate: defaults to false unless enabled for a video campaign
  const [includeMasterVo, setIncludeMasterVo] = useState<boolean>(() => {
    return typeof initialSaved?.includeMasterVo === 'boolean' ? initialSaved.includeMasterVo : false;
  });

  const [pixabayMediaType, setPixabayMediaType] = useState<VisualMediaChoice>(() => {
    const savedChoice = initialSaved?.pixabayMediaType;
    return savedChoice === 'none' || savedChoice === 'photo' || savedChoice === 'video'
      ? savedChoice
      : 'photo';
  });
  const [geminiMediaType, setGeminiMediaType] = useState<VisualMediaChoice>(() => {
    const savedChoice = initialSaved?.geminiMediaType;
    if (savedChoice === 'none' || savedChoice === 'photo' || savedChoice === 'video') {
      return savedChoice;
    }
    return initialSaved?.generateAiImage ? 'photo' : 'none';
  });
  const generateAiImage = geminiMediaType === 'photo';

  useEffect(() => {
    if (geminiMediaType === 'video') {
      setIncludeMasterVo(false);
    }
  }, [geminiMediaType]);

  const [topic, setTopic] = useState<string>(() => {
    if (initialTopic) return initialTopic;
    if (typeof initialSaved?.topic === 'string' && initialSaved.topic.trim().length > 0) {
      return initialSaved.topic;
    }
    return brand?.sampleTopics?.[0] || 'Strategic Leadership & Market Disruption';
  });

  const [batchDrafts, setBatchDrafts] = useState<ProductionPackage[]>([]);
  const [activePreviewChannel, setActivePreviewChannel] = useState<Channel | null>(null);

  const [isHookModalOpen, setIsHookModalOpen] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<Date | null>(() => {
    return initialSaved?.timestamp ? new Date(initialSaved.timestamp) : null;
  });

  const [autoSaveState, setAutoSaveState] = useState<'saved' | 'saving' | 'idle'>(() => {
    return initialSaved?.timestamp ? 'saved' : 'idle';
  });

  const [showRestoredNotice, setShowRestoredNotice] = useState<boolean>(() => {
    return !!(initialSaved && initialSaved.topic && initialSaved.topic !== brand?.sampleTopics?.[0]);
  });

  const [copiedScript, setCopiedScript] = useState(false);

  const hasVideoChannelSelected = selectedChannels.some((ch) => VIDEO_VO_CHANNELS.includes(ch));

  useEffect(() => {
    if (initialBrandKey && initialBrandKey in BRANDS && initialBrandKey !== selectedBrandKey) {
      handleBrandChange(initialBrandKey);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBrandKey]);

  useEffect(() => {
    if (initialTopic) {
      setTopic(initialTopic);
      setShowRestoredNotice(false);
    }
  }, [initialTopic]);

  useEffect(() => {
    if (initialChannel) {
      setSelectedChannels([initialChannel]);
    }
  }, [initialChannel]);

  const stateRef = useRef({
    selectedBrandKey,
    selectedAudience,
    selectedChannels,
    includeMasterVo,
    generateAiImage,
    pixabayMediaType,
    geminiMediaType,
    topic,
  });

  useEffect(() => {
    stateRef.current = {
      selectedBrandKey,
      selectedAudience,
      selectedChannels,
      includeMasterVo,
      generateAiImage,
      pixabayMediaType,
      geminiMediaType,
      topic,
    };
  }, [
    selectedBrandKey,
    selectedAudience,
    selectedChannels,
    includeMasterVo,
    generateAiImage,
    pixabayMediaType,
    geminiMediaType,
    topic,
  ]);

  const saveDraftToStorage = useCallback(() => {
    try {
      const current = stateRef.current;
      if (!current.topic.trim()) return;

      setAutoSaveState('saving');
      const now = Date.now();
      const payload: SavedStudioDraft = {
        selectedBrandKey: current.selectedBrandKey,
        selectedAudience: current.selectedAudience,
        selectedChannels: current.selectedChannels,
        includeMasterVo: current.includeMasterVo,
        generateAiImage: current.generateAiImage,
        pixabayMediaType: current.pixabayMediaType,
        geminiMediaType: current.geminiMediaType,
        topic: current.topic,
        timestamp: now,
      };

      localStorage.setItem(getStorageKey(current.selectedBrandKey), JSON.stringify(payload));
      setLastSavedTime(new Date(now));
      setTimeout(() => {
        setAutoSaveState('saved');
      }, 350);
    } catch (err) {
      console.error('Failed to auto-save draft to local storage:', err);
      setAutoSaveState('idle');
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      saveDraftToStorage();
    }, 4000);

    return () => {
      clearInterval(timer);
      saveDraftToStorage();
    };
  }, [saveDraftToStorage]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      saveDraftToStorage();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [saveDraftToStorage]);

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(getStorageKey(selectedBrandKey));
    } catch (e) {
      console.error(e);
    }
    const currentBrand = BRANDS[selectedBrandKey] || BRANDS['fyrrion'];
    setSelectedAudience(currentBrand?.audiences?.[0] || '');
    setSelectedChannels(['LinkedIn']);
    setIncludeMasterVo(false);
    setPixabayMediaType('photo');
    setGeminiMediaType('none');
    setTopic(currentBrand?.sampleTopics?.[0] || '');
    setLastSavedTime(null);
    setAutoSaveState('idle');
    setShowRestoredNotice(false);
  };

  const [isGenerating, setIsGenerating] = useState(false);
  const [pipelineStep, setPipelineStep] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleBrandChange = (newKey: BrandKey) => {
    setSelectedBrandKey(newKey);
    const newBrand = BRANDS[newKey];
    const savedForBrand = loadSavedDraftForBrand(newKey);

    if (savedForBrand) {
      setSelectedAudience(
        savedForBrand.selectedAudience && newBrand?.audiences?.includes(savedForBrand.selectedAudience)
          ? savedForBrand.selectedAudience
          : newBrand?.audiences?.[0] || ''
      );
      setSelectedChannels(
        Array.isArray(savedForBrand.selectedChannels) && savedForBrand.selectedChannels.length > 0
          ? savedForBrand.selectedChannels
          : ['LinkedIn']
      );
      setIncludeMasterVo(Boolean(savedForBrand.includeMasterVo));
      const savedPixabayChoice = savedForBrand.pixabayMediaType;
      setPixabayMediaType(
        savedPixabayChoice === 'none' || savedPixabayChoice === 'photo' || savedPixabayChoice === 'video'
          ? savedPixabayChoice
          : 'photo'
      );
      const savedGeminiChoice = savedForBrand.geminiMediaType;
      setGeminiMediaType(
        savedGeminiChoice === 'none' || savedGeminiChoice === 'photo' || savedGeminiChoice === 'video'
          ? savedGeminiChoice
          : savedForBrand.generateAiImage
          ? 'photo'
          : 'none'
      );
      setTopic(savedForBrand.topic || newBrand?.sampleTopics?.[0] || '');
      setLastSavedTime(savedForBrand.timestamp ? new Date(savedForBrand.timestamp) : null);
      setAutoSaveState(savedForBrand.timestamp ? 'saved' : 'idle');
      setShowRestoredNotice(!!savedForBrand.topic && savedForBrand.topic !== newBrand?.sampleTopics?.[0]);
    } else {
      if (newBrand) {
        setSelectedAudience(newBrand.audiences?.[0] || '');
        setTopic(newBrand.sampleTopics?.[0] || '');
      }
      setSelectedChannels(['LinkedIn']);
      setIncludeMasterVo(false);
      setPixabayMediaType('photo');
      setGeminiMediaType('none');
      setLastSavedTime(null);
      setAutoSaveState('idle');
      setShowRestoredNotice(false);
    }

    setBatchDrafts([]);
    setActivePreviewChannel(null);
    setAiSuggestions([]);
    setAuditResult(null);
    setError(null);
  };

  const toggleChannel = (channel: Channel) => {
    setSelectedChannels((prev) => {
      if (prev.includes(channel)) {
        return prev.length > 1 ? prev.filter((c) => c !== channel) : prev;
      }
      return [...prev, channel];
    });
  };

  const handleSelectAllChannels = () => {
    if (selectedChannels.length === ALL_CHANNELS.length) {
      setSelectedChannels(['LinkedIn']);
    } else {
      setSelectedChannels(ALL_CHANNELS.map((c) => c.value));
    }
  };

  const [isBrainstorming, setIsBrainstorming] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [aiSuggestionSource, setAiSuggestionSource] = useState<string | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<{
    compliance_score?: number;
    score?: number;
    verdict?: string;
    status?: string;
    identified_violations?: string[];
    violations?: string[];
    critique?: string;
    summary?: string;
    surgical_rewrite?: string;
  } | null>(null);

  const primaryChannel: Channel = selectedChannels[0] || 'LinkedIn';

  const handleBrainstormAngles = async () => {
    setIsBrainstorming(true);
    setAiSuggestions([]);
    setAiSuggestionSource(null);
    try {
      const res = await fetch('/api/ai/suggest-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          brand_key: selectedBrandKey,
          audience: selectedAudience,
          ...(selectedMagazineColumn ? { magazine_column: selectedMagazineColumn } : {}),
        }),
      });
      const contentType = res.headers.get('content-type');
      if (res.ok && contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (data?.source) setAiSuggestionSource(data.source);
        if (Array.isArray(data?.topics)) {
          setAiSuggestions(data.topics);
        }
      }
    } catch (e) {
      console.error('Failed to brainstorm angles:', e);
    } finally {
      setIsBrainstorming(false);
    }
  };

  const handleRunAudit = async () => {
    if (!topic.trim()) return;
    setIsAuditing(true);
    try {
      const res = await fetch('/api/ai/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          brand_key: selectedBrandKey,
          channel: primaryChannel,
          text: topic,
        }),
      });
      const contentType = res.headers.get('content-type');
      if (res.ok && contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (data?.result) setAuditResult(data.result);
      }
    } catch (e) {
      console.error('Audit failed:', e);
    } finally {
      setIsAuditing(false);
    }
  };

  const handleDispatch = async () => {
    if (selectedChannels.length === 0) return;
    setIsGenerating(true);
    setError(null);
    setPipelineStep(1);
    setStatusMessage(
      `1/3 Social Copywriter drafting for ${brand.name} across ${selectedChannels.length} platform(s)...`
    );

    const timer1 = setTimeout(() => {
      setPipelineStep(2);
      setStatusMessage(
        includeMasterVo && hasVideoChannelSelected
          ? '2/3 Voiceover Director pacing 1 shared master VO script for video channels...'
          : '2/3 Skipping VO script allocation (Text + Card Only mode — 0 VO credits)...'
      );
    }, 700);

    const timer2 = setTimeout(() => {
      setPipelineStep(3);
      setStatusMessage(
        generateAiImage
          ? '3/3 Visual Director generating bespoke Gemini AI artwork...'
          : pixabayMediaType === 'none'
          ? '3/3 Visual Director rendering the 1080p card...'
          : `3/3 Visual Director fetching Pixabay ${pixabayMediaType} and rendering the 1080p card...`
      );
    }, 1400);

    try {
      const generatedList: ProductionPackage[] = [];
      let sharedMasterVoScript = '';
      let sharedAiImage: string | undefined = undefined;

      for (let i = 0; i < selectedChannels.length; i++) {
        const ch = selectedChannels[i];
        const chSupportsVo =
          VIDEO_VO_CHANNELS.includes(ch) && includeMasterVo && geminiMediaType !== 'video';
        const shouldGenerateAiArt = generateAiImage && i === 0;

        setStatusMessage(
          `Generating ${brand.name} package for ${ch} (${i + 1} of ${selectedChannels.length})...`
        );

        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            brand_key: selectedBrandKey,
            audience: selectedAudience,
            channel: ch,
            topic,
            magazine_column: selectedMagazineColumn || undefined,
            include_voiceover: chSupportsVo,
            pixabay_mode: pixabayMediaType,
            gemini_media_type: geminiMediaType,
            generate_ai_image: shouldGenerateAiArt,
          }),
        });

        const contentType = response.headers.get('content-type');
        if (!response.ok || !contentType || !contentType.includes('application/json')) {
          throw new Error(`Generation failed for ${ch} (${response.status})`);
        }

        const data = await response.json();
        const rawDraft = data?.draft || data;
        if (rawDraft && (rawDraft.post_body || rawDraft.socialCopy || rawDraft.id)) {
          const pkg: ProductionPackage = { ...rawDraft };

          if (!chSupportsVo) {
            pkg.voiceover_script = '';
            pkg.voiceoverScript = '';
          } else {
            if (!sharedMasterVoScript) {
              sharedMasterVoScript = pkg.voiceoverScript || pkg.voiceover_script || '';
            } else {
              pkg.voiceover_script = sharedMasterVoScript;
              pkg.voiceoverScript = sharedMasterVoScript;
            }
          }

          if (pkg.image_card_data) {
            sharedAiImage = pkg.image_card_data;
          } else if (sharedAiImage) {
            pkg.image_card_data = sharedAiImage;
          }

          generatedList.push(pkg);
          onDraftCreated(pkg);
        }
      }

      clearTimeout(timer1);
      clearTimeout(timer2);

      if (generatedList.length > 0) {
        setBatchDrafts(generatedList);
        setActivePreviewChannel(generatedList[0].channel);
      }

      setPipelineStep(4);
      setStatusMessage(
        `${generatedList.length} ${brand.name} package(s) complete and routed to Human Approval Queue!`
      );
    } catch (err: any) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      console.error(err);
      setError(err.message || 'Generation failed');
    } finally {
      setTimeout(() => {
        setIsGenerating(false);
        setPipelineStep(0);
      }, 1200);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const activePreviewDraft: ProductionPackage | null = (() => {
    if (batchDrafts.length > 0) {
      const matched = batchDrafts.find(
        (d) =>
          (d.brand_key === selectedBrandKey || d.brandKey === selectedBrandKey) &&
          (!activePreviewChannel || d.channel === activePreviewChannel)
      );
      if (matched) return matched;
    }
    if (
      latestDraft &&
      (latestDraft.brand_key === selectedBrandKey || latestDraft.brandKey === selectedBrandKey)
    ) {
      return latestDraft;
    }
    return null;
  })();

  const activeDraftIsVideoChannel = activePreviewDraft
    ? VIDEO_VO_CHANNELS.includes(activePreviewDraft.channel)
    : false;

  const auditVerdict = auditResult?.verdict || (auditResult?.status === 'passed' ? 'COMPLIANT' : 'WARNING');
  const auditScore = auditResult?.compliance_score ?? auditResult?.score ?? 0;
  const auditCritique = auditResult?.critique || auditResult?.summary || '';
  const auditViolations = auditResult?.identified_violations || auditResult?.violations || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT COLUMN: Directive Setup */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-neutral-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-wide">
                  1. Directive Setup & Agent Dispatch
                </h3>
                <p className="text-xs text-neutral-400">
                  Target a sovereign brand persona and execute the 3-agent pipeline
                </p>
              </div>
            </div>

            {/* Auto-save status indicator & reset action */}
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-neutral-950 border border-neutral-800 text-[11px] font-mono transition"
                title="Draft inputs auto-save per brand to local storage"
              >
                <span
                  className={`w-2 h-2 rounded-full transition-all ${
                    autoSaveState === 'saving'
                      ? 'bg-amber-400 animate-ping'
                      : lastSavedTime
                      ? 'bg-emerald-400'
                      : 'bg-neutral-600'
                  }`}
                />
                <span className="text-neutral-300">
                  {autoSaveState === 'saving' ? (
                    <span className="text-amber-300 font-semibold">Auto-saving...</span>
                  ) : lastSavedTime ? (
                    <>
                      <span className="text-neutral-400">Auto-saved:</span>{' '}
                      <span className="text-neutral-200">
                        {lastSavedTime.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </>
                  ) : (
                    <span className="text-neutral-400">Auto-save ready</span>
                  )}
                </span>
              </div>

              {lastSavedTime && (
                <button
                  type="button"
                  onClick={handleClearDraft}
                  title="Clear saved draft for this brand and reset fields"
                  className="px-2 py-1 rounded-md bg-neutral-950 hover:bg-neutral-800 text-neutral-400 hover:text-rose-300 border border-neutral-800 hover:border-rose-900/40 text-[10px] font-mono transition cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {showRestoredNotice && (
            <div className="mb-5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs text-amber-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong>{brand.name} Draft Restored:</strong> Recovered your previous inputs for this brand.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowRestoredNotice(false)}
                className="text-[10px] font-mono text-amber-400/80 hover:text-white px-2 py-0.5 rounded bg-black/40 hover:bg-black/60 transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Brand Selector Cards */}
          <div className="space-y-2 mb-5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block">
              Sovereign Brand Persona
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {(Object.keys(BRANDS) as BrandKey[]).map((key) => {
                const b = BRANDS[key];
                if (!b) return null;
                const isSelected = selectedBrandKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleBrandChange(key)}
                    className={`p-2.5 rounded-xl border text-left transition relative cursor-pointer ${
                      isSelected
                        ? 'border-white bg-neutral-800 shadow-md ring-1 ring-white/20'
                        : 'border-neutral-800/80 bg-neutral-950/60 hover:bg-neutral-900 text-neutral-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: b?.palette?.accent || '#f59e0b' }}
                      />
                      <span
                        className={`text-xs font-bold truncate ${
                          isSelected ? 'text-white' : 'text-neutral-300'
                        }`}
                      >
                        {b?.name?.split(' ')?.[0] || key}
                      </span>
                    </div>
                    <div className="text-[10px] text-neutral-400 truncate font-mono">
                      {b?.archetype?.split('/')?.[0] || 'Persona'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Brand Voice Banner */}
          {brand && (
            <div
              className="p-3.5 rounded-xl border mb-5 text-xs transition"
              style={{
                backgroundColor: `${brand?.palette?.bg || '#171717'}dd`,
                borderColor: `${brand?.palette?.accent || '#f59e0b'}40`,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: brand?.palette?.accent || '#f59e0b' }}
                    />
                    {brand.name}
                    <span className="text-[10px] font-normal text-neutral-300/80 px-2 py-0.5 rounded bg-black/40">
                      {brand.archetype}
                    </span>
                  </span>
                  <p className="mt-1.5 text-neutral-300 leading-relaxed text-[11px]">
                    <strong className="text-white">Posture:</strong> {brand.posture}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {Array.isArray(brand.lexicon) &&
                      brand.lexicon.filter(Boolean).map((term, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-black/40 text-neutral-200 border border-white/10"
                        >
                          +{term}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center gap-2 text-[10px] text-rose-300 font-mono">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-400" />
                <span>Negative constraint: {brand.negativeConstraints}</span>
              </div>
            </div>
          )}

          {/* Target Audience Lane */}
          <div className="mb-5">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider block mb-1.5">
              Target Audience Lane
            </label>
            <select
              value={selectedAudience}
              onChange={(e) => setSelectedAudience(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400/50 cursor-pointer"
            >
              {Array.isArray(brand?.audiences) &&
                brand.audiences.filter(Boolean).map((aud, idx) => (
                  <option key={idx} value={aud}>
                    {aud}
                  </option>
                ))}
            </select>
          </div>

          {/* Multi-Select Distribution Platforms (Checkboxes) */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Distribution Platforms ({selectedChannels.length} Selected)
              </label>
              <button
                type="button"
                onClick={handleSelectAllChannels}
                className="text-[11px] font-mono text-amber-400 hover:text-amber-300 cursor-pointer"
              >
                {selectedChannels.length === ALL_CHANNELS.length ? 'Reset to LinkedIn' : 'Select All 10 Platforms'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ALL_CHANNELS.map((ch) => {
                const checked = selectedChannels.includes(ch.value);
                return (
                  <button
                    key={ch.value}
                    type="button"
                    onClick={() => toggleChannel(ch.value)}
                    className={`p-2.5 rounded-xl border text-left transition flex items-start gap-2 cursor-pointer ${
                      checked
                        ? 'bg-amber-500/10 border-amber-500/50 text-white'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                        <span>{ch.label}</span>
                        {ch.supportsVo && (
                          <span className="text-[9px] font-mono px-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            VO
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono text-neutral-400 truncate">
                        {ch.badge}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Credit-Saving Master Voiceover Gate */}
            <div className="mt-3 p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2.5">
                {includeMasterVo && hasVideoChannelSelected ? (
                  <Volume2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <VolumeX className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs font-semibold text-white">
                    Master Voiceover Track (1 Shared Audio for Video Platforms)
                  </div>
                  <p className="text-[11px] text-neutral-400 font-mono">
                    {!hasVideoChannelSelected
                      ? 'Only text/card platforms selected — 0 ElevenLabs VO credits will be used.'
                      : includeMasterVo
                      ? 'Enabled: Generates 1 master VO script shared across checked video channels (~300–600 credits when auditioned). Text channels stay text + card only.'
                      : 'Off (Credit Saver): All selected platforms generate text + card only (0 ElevenLabs VO credits).'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={!hasVideoChannelSelected || geminiMediaType === 'video'}
                onClick={() => setIncludeMasterVo((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  includeMasterVo && hasVideoChannelSelected && geminiMediaType !== 'video'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-neutral-900 text-neutral-300 border border-neutral-700 hover:border-neutral-500'
                }`}
              >
                {includeMasterVo && hasVideoChannelSelected && geminiMediaType !== 'video'
                  ? 'VO Enabled (1 Master)'
                  : 'Text + Card Only'}
              </button>
            </div>

            {/* Pixabay Media Choice */}
            <div className="mt-2.5 p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2.5">
                <ImageIcon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-white">
                    Pixabay Media (Free HD Stock)
                  </div>
                  <p className="text-[11px] text-neutral-400 font-mono">
                    Select a stock image or video, or turn Pixabay media off.
                  </p>
                </div>
              </div>

              <div className="inline-flex shrink-0 rounded-lg border border-neutral-800 bg-neutral-900 p-0.5">
                {([
                  { value: 'none', label: 'Off' },
                  { value: 'photo', label: 'Picture' },
                  { value: 'video', label: 'Video' },
                ] as const).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={pixabayMediaType === option.value}
                    onClick={() => setPixabayMediaType(option.value)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold transition cursor-pointer ${
                      pixabayMediaType === option.value
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Gemini AI Media Choice */}
            <div className="mt-2.5 p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-white">
                    Gemini AI Media (Bespoke Generation)
                  </div>
                  <p className="text-[11px] text-neutral-400 font-mono">
                    Picture uses Gemini AI artwork generation; video is coming soon.
                  </p>
                </div>
              </div>

              <div className="inline-flex shrink-0 rounded-lg border border-neutral-800 bg-neutral-900 p-0.5">
                {([
                  { value: 'none', label: 'Off' },
                  { value: 'photo', label: 'Picture' },
                  { value: 'video', label: 'Video' },
                ] as const).map((option) => {
                  const isComingSoon = option.value === 'video';
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={geminiMediaType === option.value}
                      title={isComingSoon ? 'Coming soon' : undefined}
                      disabled={isComingSoon}
                      onClick={() => setGeminiMediaType(option.value)}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
                        geminiMediaType === option.value
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'text-neutral-400 hover:text-white disabled:hover:text-neutral-400'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Editorial Angle / Source Signal */}
          <div className="space-y-2 mb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                Editorial Angle / Source Signal
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleBrainstormAngles}
                  disabled={isBrainstorming}
                  title="Generate fresh, high-impact editorial angles tailored to this persona and audience"
                  className="text-xs font-mono text-purple-300 hover:text-purple-200 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 transition cursor-pointer disabled:opacity-50"
                >
                  {isBrainstorming ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5 text-purple-400" />
                  )}
                  AI Brainstorm Angles
                </button>
                {aiSuggestionSource &&
                  [
                    'google-news-rss',
                    'gemini-active',
                    'groq-active',
                    'column-desk-fallback',
                    'brand-fallback',
                  ].includes(aiSuggestionSource) && (
                  <span
                    className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${
                      aiSuggestionSource === 'google-news-rss' ||
                      aiSuggestionSource === 'gemini-active' ||
                      aiSuggestionSource === 'groq-active'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                    }`}
                  >
                    {aiSuggestionSource === 'google-news-rss'
                      ? 'Live Web (Google News)'
                      : aiSuggestionSource === 'gemini-active'
                        ? 'Live Web (Gemini)'
                        : aiSuggestionSource === 'groq-active'
                          ? 'Live Web (Groq)'
                          : aiSuggestionSource === 'column-desk-fallback'
                            ? 'Column Fallback'
                            : 'Brand Fallback'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleRunAudit}
                  disabled={isAuditing || !topic.trim()}
                  title="Run real-time voice and negative constraint compliance audit"
                  className="text-xs font-mono text-emerald-300 hover:text-emerald-200 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 transition cursor-pointer disabled:opacity-50"
                >
                  {isAuditing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  AI Voice Audit
                </button>
                <button
                  type="button"
                  onClick={saveDraftToStorage}
                  title="Save current editorial angle and parameters to local storage"
                  className="text-xs font-mono text-neutral-400 hover:text-neutral-200 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 transition cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-neutral-400" />
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => setIsHookModalOpen(true)}
                  className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Browse Hook Library ({primaryChannel})
                </button>
              </div>
            </div>
            {brandColumns.length > 0 && (
              <div className="mb-3">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-400 mb-1.5">
                  Magazine Column / Section Desk
                </label>
                <select
                  value={selectedMagazineColumn}
                  onChange={(e) => setSelectedMagazineColumn(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400/50"
                >
                  <option value="">General / Unassigned Column</option>
                  {brandColumns.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name}{col.author ? ` — ${col.author}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                if (auditResult) setAuditResult(null);
              }}
              placeholder="Enter editorial angle, incident signal, or strategic insight..."
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-400/50 resize-y leading-relaxed font-sans"
            />

            {Array.isArray(aiSuggestions) && aiSuggestions.length > 0 && (
              <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-800/50 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] text-purple-300 font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    Proposed {brand.name} Editorial Angles:
                  </span>
                  <button
                    type="button"
                    onClick={() => setAiSuggestions([])}
                    className="text-[10px] text-neutral-500 hover:text-neutral-300"
                  >
                    Dismiss
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {aiSuggestions.filter(Boolean).map((sugg, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setTopic(sugg);
                        setAiSuggestions([]);
                      }}
                      className="text-left text-xs p-2 rounded-lg bg-neutral-950/80 hover:bg-purple-900/30 border border-purple-900/40 hover:border-purple-500/60 text-neutral-200 transition flex items-start justify-between gap-2 cursor-pointer group"
                    >
                      <span className="leading-snug">{sugg}</span>
                      <span className="text-[10px] font-mono text-purple-400 group-hover:text-purple-300 shrink-0">
                        Select →
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {auditResult && (
              <div
                className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                  auditVerdict === 'COMPLIANT'
                    ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-200'
                    : 'bg-rose-950/30 border-rose-800/50 text-rose-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Audit Verdict: {auditVerdict} • Score: {auditScore}/100
                  </span>
                  <button
                    type="button"
                    onClick={() => setAuditResult(null)}
                    className="text-[10px] text-neutral-400 hover:text-white"
                  >
                    Close
                  </button>
                </div>
                <p className="text-[11px] opacity-90">{auditCritique}</p>
                {Array.isArray(auditViolations) && auditViolations.length > 0 && (
                  <div className="text-[10px] font-mono text-rose-300">
                    Flagged: {auditViolations.join('; ')}
                  </div>
                )}
                {auditResult.surgical_rewrite && auditResult.surgical_rewrite !== topic && (
                  <div className="pt-1.5 border-t border-neutral-800/60 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-neutral-300 italic truncate">
                      Suggestion: &quot;{auditResult.surgical_rewrite}&quot;
                    </span>
                    <button
                      type="button"
                      onClick={() => setTopic(auditResult.surgical_rewrite!)}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-200 hover:bg-purple-500/30 border border-purple-500/40 shrink-0 cursor-pointer"
                    >
                      Apply Rewrite
                    </button>
                  </div>
                )}
              </div>
            )}

            {Array.isArray(brand?.sampleTopics) && (
              <div>
                <span className="text-[10px] font-mono text-neutral-400 block mb-1.5">
                  {brand.name} Core Archetype Anchors:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {brand.sampleTopics.filter(Boolean).map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTopic(sample)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 hover:border-neutral-700 transition text-left cursor-pointer"
                    >
                      {sample.slice(0, 52)}...
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {isGenerating && (
            <div className="p-3.5 rounded-xl bg-neutral-950 border border-amber-500/30 mb-5 animate-pulse">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-mono text-amber-400 flex items-center gap-1.5 font-medium">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" /> {statusMessage}
                </span>
                <span className="text-[10px] font-mono text-neutral-400">
                  Step {pipelineStep} of 3
                </span>
              </div>
              <div className="w-full bg-neutral-900 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-amber-400 h-1.5 transition-all duration-300"
                  style={{ width: `${(pipelineStep / 3) * 100}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-900/60 text-rose-300 text-xs mb-5 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            disabled={isGenerating || !topic.trim() || selectedChannels.length === 0}
            onClick={handleDispatch}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm tracking-wide bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-neutral-950 hover:brightness-105 active:scale-[0.99] transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-neutral-950" />
                Executing Multi-Agent Editorial Pipeline ({selectedChannels.length} Platforms)...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-neutral-950" />
                Dispatch {brand.name} Agent Team ({selectedChannels.length}{' '}
                {selectedChannels.length === 1 ? 'Platform' : 'Platforms'})
              </>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: Latest Generation Snapshot */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-neutral-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-wide">
                  2. Live Production Preview
                </h3>
                <span className="text-[10px] font-mono text-neutral-400">
                  Isolated to {brand.name}
                </span>
              </div>
            </div>
            {activePreviewDraft && (
              <button
                type="button"
                onClick={onNavigateToQueue}
                className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                Approval Queue <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {batchDrafts.length > 1 && (
            <div className="flex flex-wrap gap-1.5 mb-4 pb-3 border-b border-neutral-800/80">
              {batchDrafts.map((d) => {
                const isVoTab = Boolean(d.voiceoverScript || d.voiceover_script);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActivePreviewChannel(d.channel)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition cursor-pointer flex items-center gap-1 ${
                      activePreviewDraft?.id === d.id
                        ? 'bg-amber-500 text-black font-bold'
                        : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:text-white'
                    }`}
                  >
                    <span>{d.channel}</span>
                    {isVoTab && (
                      <span
                        className={`text-[9px] px-1 rounded ${
                          activePreviewDraft?.id === d.id
                            ? 'bg-black/20 text-black'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        VO
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {activePreviewDraft ? (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono text-neutral-400 block text-[10px]">
                    {activePreviewDraft.brand_name || brand.name}
                  </span>
                  <span className="font-mono text-amber-400 font-bold">{activePreviewDraft.id}</span>
                </div>
                <div className="text-right">
                  <span className="font-mono text-neutral-400 block text-[10px]">Channel Format</span>
                  <span className="font-mono text-white font-bold">
                    {activePreviewDraft.channel}{' '}
                    <span className="text-[10px] font-normal text-neutral-400">
                      ({activeDraftIsVideoChannel && (activePreviewDraft.voiceoverScript || activePreviewDraft.voiceover_script)
                        ? 'Shared Master VO'
                        : 'Text + Card Only'})
                    </span>
                  </span>
                </div>
              </div>

              {(activePreviewDraft.socialCopy || activePreviewDraft.post_body) && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span className="font-mono uppercase text-[10px] font-semibold">Social Hook & Copy</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(activePreviewDraft.socialCopy || activePreviewDraft.post_body || '')
                      }
                      className="hover:text-white transition flex items-center gap-1 cursor-pointer text-[10px]"
                    >
                      {copiedScript ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copiedScript ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="p-3 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-neutral-200 font-sans whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                    {activePreviewDraft.socialCopy || activePreviewDraft.post_body}
                  </div>
                </div>
              )}

              {/* Master Voiceover Player (Only shown on video channels when VO is enabled) */}
              {activeDraftIsVideoChannel &&
              (activePreviewDraft.voiceoverScript || activePreviewDraft.voiceover_script) ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono uppercase text-[10px] text-emerald-400 font-semibold">
                      Shared Master Voiceover (1 Audio File Across Video Channels)
                    </span>
                  </div>
                  <VoiceoverPlayer
                    script={activePreviewDraft.voiceoverScript || activePreviewDraft.voiceover_script || ''}
                    brandKey={selectedBrandKey}
                    brandName={brand.name}
                  />
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-neutral-950/70 border border-neutral-800/80 flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>Voiceover Disabled for {activePreviewDraft.channel}</span>
                  <span className="text-emerald-400">0 VO Credits Used</span>
                </div>
              )}

              {(activePreviewDraft.cardText || activePreviewDraft.visual_headline || activePreviewDraft.topic) && (
                <div className="flex flex-col items-center">
                  <span className="mb-1.5 self-start font-mono uppercase text-[10px] text-neutral-400 font-semibold block">
                    Card Visual & Media Assets
                  </span>
                  <SocialCardCanvas
                    headline={activePreviewDraft.visual_headline || activePreviewDraft.cardText || activePreviewDraft.topic}
                    brandKey={selectedBrandKey}
                    photoUrl={activePreviewDraft.photo_url}
                    aiImageData={activePreviewDraft.image_card_data}
                    videoUrl={activePreviewDraft.video_url}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 text-center text-neutral-500 space-y-3">
              <Compass className="w-10 h-10 mx-auto text-neutral-700 animate-pulse" />
              <p className="text-xs">
                No active production package generated for <strong className="text-neutral-300">{brand.name}</strong> yet.
                <br />
                Select your target platforms and click <strong>Dispatch {brand.name} Agent Team</strong>.
              </p>
            </div>
          )}
        </div>
      </div>

      {isHookModalOpen && (
        <HookLibraryModal
          channel={primaryChannel}
          onSelectHook={(hookText) => {
            setTopic(hookText);
            setIsHookModalOpen(false);
          }}
          onClose={() => setIsHookModalOpen(false)}
        />
      )}
    </div>
  );
};
