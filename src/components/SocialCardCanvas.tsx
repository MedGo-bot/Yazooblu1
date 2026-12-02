import React, { useEffect, useRef, useState } from 'react';
import { Download, Copy, Check, Sparkles, Video, Image as ImageIcon } from 'lucide-react';
import { BRANDS, BrandKey } from '../types';

interface SocialCardCanvasProps {
  brandKey: BrandKey;
  headline?: string;
  text?: string;
  photoUrl?: string;
  aiImageData?: string;
  videoUrl?: string;
  width?: number;
  height?: number;
  className?: string;
  showActions?: boolean;
}

export const SocialCardCanvas: React.FC<SocialCardCanvasProps> = ({
  brandKey,
  headline,
  text,
  photoUrl,
  aiImageData,
  videoUrl,
  width = 1080,
  height = 1080,
  className = '',
  showActions = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [imgLoadFailed, setImgLoadFailed] = useState(false);

  const resolvedHeadline = (headline || text || '').trim();
  const activeImageSrc = aiImageData || (!imgLoadFailed ? photoUrl : '') || '';

  useEffect(() => {
    setImgLoadFailed(false);
  }, [photoUrl, aiImageData]);

  const brand =
    BRANDS[brandKey] ||
    BRANDS.bes_outkast ||
    BRANDS.bhw_pr ||
    Object.values(BRANDS)[0] ||
    ({} as any);

  const accent = brand?.palette?.accent || brand?.colors?.accent || '#D97706';
  const bg = brand?.palette?.bg || brand?.colors?.primary || '#0F172A';
  const secondary = brand?.palette?.secondary || brand?.colors?.secondary || '#4B5563';
  const textColor = brand?.palette?.text || '#F8FAFC';
  const brandName = brand?.name || 'Sovereign Brand';
  const brandKeyStr = (brand?.key || brandKey || 'BRAND').toString();
  const archetypeStr = (brand?.archetype || 'SOVEREIGN DIRECTIVE').toString();
  const lexiconList: string[] =
    Array.isArray(brand?.lexicon) && brand.lexicon.length > 0
      ? brand.lexicon
      : ['STRATEGIC AUTHORITY', 'EXECUTIVE INTEGRITY'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    if (activeImageSrc) {
      // Translucent readability scrim so the underlying <img> shines through
      const scrim = ctx.createLinearGradient(0, 0, 0, height);
      scrim.addColorStop(0, `${bg}cc`);
      scrim.addColorStop(0.5, `${bg}88`);
      scrim.addColorStop(1, `${bg}e6`);
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, width, height);
    } else {
      // Full opaque brand gradient + grid when no photo is present
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, bg);
      bgGrad.addColorStop(0.7, bg);
      bgGrad.addColorStop(1, `${secondary}45`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.strokeStyle = `${accent}12`;
      ctx.lineWidth = 1;
      for (let x = 100; x < width; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 100; y < height; y += 120) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Signature Brand Accent Bars
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 24, height);

    ctx.fillStyle = secondary;
    ctx.fillRect(24, 0, 4, height);

    ctx.fillStyle = accent;
    ctx.fillRect(28, 0, width - 28, 4);

    // Header Block
    ctx.fillStyle = accent;
    ctx.font = 'bold 36px monospace, ui-monospace, sans-serif';
    ctx.fillText(`[${brandKeyStr.toUpperCase()}]`, 75, 92);

    ctx.fillStyle = `${textColor}b0`;
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(brandName.toUpperCase(), 75, 130);

    // Archetype Pill
    const tagText = archetypeStr.toUpperCase();
    ctx.font = '600 18px monospace';
    const maxTagW = width - 170;
    const measuredTagW = Math.min(ctx.measureText(tagText).width + 28, maxTagW);
    ctx.fillStyle = `${accent}22`;
    ctx.fillRect(75, 155, measuredTagW, 34);
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 1;
    ctx.strokeRect(75, 155, measuredTagW, 34);
    ctx.fillStyle = accent;
    ctx.fillText(tagText, 89, 178, maxTagW - 20);

    // Divider
    ctx.strokeStyle = `${accent}45`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(75, 222);
    ctx.lineTo(width - 80, 222);
    ctx.stroke();

    // Word-Wrapped Headline
    const displayHeadline = resolvedHeadline || `${brandName} Executive Briefing`;
    const words = displayHeadline.split(/\s+/);
    const lines: string[] = [];
    let currentLine: string[] = [];

    for (const word of words) {
      currentLine.push(word);
      if (currentLine.join(' ').length > 23) {
        if (currentLine.length > 1) {
          lines.push(currentLine.slice(0, -1).join(' '));
          currentLine = [word];
        } else {
          lines.push(currentLine.join(' '));
          currentLine = [];
        }
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine.join(' '));
    }

    const fontSize = lines.length > 4 ? 54 : 64;
    const lineHeight = fontSize + 20;

    ctx.fillStyle = textColor;
    ctx.font = `800 ${fontSize}px "Inter", system-ui, -apple-system, sans-serif`;
    ctx.textBaseline = 'top';

    const startY = Math.max(320, 510 - (lines.length * lineHeight) / 2);
    let yPos = startY;

    lines.slice(0, 6).forEach((line) => {
      ctx.fillText(line, 75, yPos, width - 155);
      yPos += lineHeight;
    });

    // Non-Overlapping Footer Area
    ctx.strokeStyle = `${secondary}50`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(75, height - 135);
    ctx.lineTo(width - 80, height - 135);
    ctx.stroke();

    ctx.fillStyle = `${textColor}95`;
    ctx.font = '500 19px monospace';
    const primaryLexicon = (lexiconList[0] || 'EXECUTIVE PROTOCOL').toUpperCase();
    ctx.fillText(`MANDATE: ${primaryLexicon}`, 75, height - 88, 560);

    ctx.fillStyle = `${accent}cc`;
    ctx.font = '600 18px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('YAZOOBLU // STUDIO OS', width - 80, height - 88);
    ctx.textAlign = 'left';

    const swatches = [bg, accent, secondary, textColor];
    swatches.forEach((swatchColor, idx) => {
      ctx.beginPath();
      ctx.arc(75 + idx * 22, height - 48, 6, 0, Math.PI * 2);
      ctx.fillStyle = swatchColor;
      ctx.fill();
      ctx.strokeStyle = `${textColor}40`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });
  }, [
    brandKey,
    resolvedHeadline,
    activeImageSrc,
    width,
    height,
    brand,
    accent,
    bg,
    secondary,
    textColor,
    brandName,
    brandKeyStr,
    archetypeStr,
    lexiconList,
  ]);

  const handleDownload = async () => {
    const overlayCanvas = canvasRef.current;
    if (!overlayCanvas) return;
    setDownloading(true);
    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = width;
      exportCanvas.height = height;
      const eCtx = exportCanvas.getContext('2d');
      if (!eCtx) return;

      eCtx.fillStyle = bg;
      eCtx.fillRect(0, 0, width, height);

      if (activeImageSrc) {
        await new Promise<void>((resolve) => {
          const bgImg = new Image();
          bgImg.crossOrigin = 'anonymous';
          bgImg.onload = () => {
            const scale = Math.max(width / bgImg.width, height / bgImg.height);
            const drawW = bgImg.width * scale;
            const drawH = bgImg.height * scale;
            eCtx.drawImage(bgImg, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
            resolve();
          };
          bgImg.onerror = () => resolve();
          bgImg.src = activeImageSrc;
        });
      }

      eCtx.drawImage(overlayCanvas, 0, 0);

      const dataUrl = exportCanvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${brandKeyStr}-social-card-${Date.now()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Canvas export error:', err);
    } finally {
      setTimeout(() => setDownloading(false), 600);
    }
  };

  const handleCopy = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    } catch {
      console.warn('Direct clipboard image copy not supported in this browser');
    }
  };

  return (
    <div className={`flex flex-col items-center space-y-3 ${className}`}>
      <div
        className="relative rounded-xl overflow-hidden shadow-2xl border border-white/10 w-full aspect-square max-w-[420px] group"
        style={{ backgroundColor: bg, boxShadow: `0 20px 40px -15px ${accent}25` }}
      >
        {/* Native HTML Image Layer (immune to Canvas CORS tainting) */}
        {activeImageSrc && (
          <img
            src={activeImageSrc}
            alt={resolvedHeadline || brandName}
            onError={() => setImgLoadFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
          />
        )}

        {/* Transparent Typography & Brand Frame Canvas */}
        <canvas
          ref={canvasRef}
          className="relative z-10 w-full h-full object-contain block"
          style={{ imageRendering: 'crisp-edges' }}
        />

        {showActions && (
          <div className="absolute inset-0 z-20 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 p-4">
            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2 bg-white text-black font-semibold rounded-lg text-sm flex items-center gap-2 hover:bg-neutral-200 transition shadow-lg cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {downloading ? 'Exporting...' : 'Download PNG'}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2 bg-black/85 text-white border border-white/30 font-medium rounded-lg text-sm flex items-center gap-2 hover:bg-black transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-white" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
      </div>

      {/* Persistent Download & Media Source Bar */}
      {showActions && (
        <div className="w-full max-w-[420px] flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-neutral-400">
          <span className="flex items-center gap-1.5 font-mono text-[11px]">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {aiImageData
              ? 'Gemini AI + 1080p Card'
              : activeImageSrc
              ? 'Pixabay Photo + 1080p Card'
              : '1080×1080 Native Card'}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-[11px] flex items-center gap-1 transition cursor-pointer"
            >
              <Download className="w-3 h-3 text-amber-400" /> PNG
            </button>

            {photoUrl && (
              <a
                href={photoUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={`${brandKeyStr}-source-photo.jpg`}
                className="px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-mono text-[11px] flex items-center gap-1 transition"
                title="Open / Download Raw Pixabay Photo"
              >
                <ImageIcon className="w-3 h-3 text-emerald-400" /> Raw Photo
              </a>
            )}

            {videoUrl && (
              <a
                href={videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={`${brandKeyStr}-video-clip.mp4`}
                className="px-2.5 py-1 rounded-md bg-purple-600/20 hover:bg-purple-600/30 text-purple-200 border border-purple-500/40 font-mono text-[11px] flex items-center gap-1 transition"
                title="Open / Download HD Video Clip"
              >
                <Video className="w-3 h-3 text-purple-400" /> MP4 Video
              </a>
            )}
          </div>
        </div>
      )}

      {/* Inline HD Video Preview when video_url is available */}
      {videoUrl && (
        <div className="w-full max-w-[420px] rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950">
          <div className="px-3 py-1.5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between text-[10px] font-mono text-neutral-400">
            <span className="flex items-center gap-1.5 text-purple-300">
              <Video className="w-3 h-3" /> B-Roll Video Clip Ready
            </span>
            <a
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 hover:underline"
            >
              Open Fullscreen ↗
            </a>
          </div>
          <video
            src={videoUrl}
            controls
            muted
            loop
            playsInline
            className="w-full max-h-[220px] object-cover bg-black"
          />
        </div>
      )}
    </div>
  );
};

export default SocialCardCanvas;
