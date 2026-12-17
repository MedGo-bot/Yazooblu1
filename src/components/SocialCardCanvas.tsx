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
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [imgLoadFailed, setImgLoadFailed] = useState(false);
  const resolvedHeadline = (headline || text || '').trim();
  const activeImageSrc = aiImageData || (!imgLoadFailed ? photoUrl : '') || '';
  const brand = BRANDS[brandKey] || BRANDS.bes_outkast || BRANDS.bhw_pr || Object.values(BRANDS)[0] || ({} as any);
  const accent = brand?.palette?.accent || brand?.colors?.accent || '#D97706';
  const bg = brand?.palette?.bg || brand?.colors?.primary || '#0F172A';
  const secondary = brand?.palette?.secondary || brand?.colors?.secondary || '#4B5563';
  const textColor = brand?.palette?.text || '#F8FAFC';
  const brandName = brand?.name || 'Sovereign Brand';
  const brandKeyStr = (brand?.key || brandKey || 'BRAND').toString();
  const archetypeStr = (brand?.archetype || 'SOVEREIGN DIRECTIVE').toString();
  const lexiconList: string[] = Array.isArray(brand?.lexicon) && brand.lexicon.length ? brand.lexicon : ['STRATEGIC AUTHORITY'];

  useEffect(() => setImgLoadFailed(false), [photoUrl, aiImageData]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    if (activeImageSrc) {
      const scrim = ctx.createLinearGradient(0, 0, 0, height);
      scrim.addColorStop(0, `${bg}cc`);
      scrim.addColorStop(0.5, `${bg}88`);
      scrim.addColorStop(1, `${bg}e6`);
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, width, height);
    } else {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, bg);
      grad.addColorStop(0.75, bg);
      grad.addColorStop(1, `${secondary}45`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = `${accent}12`;
      ctx.lineWidth = 1;
      for (let x = 100; x < width; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke(); }
      for (let y = 100; y < height; y += 120) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke(); }
    }

    ctx.fillStyle = accent; ctx.fillRect(0, 0, 24, height); ctx.fillRect(28, 0, width - 28, 4);
    ctx.fillStyle = secondary; ctx.fillRect(24, 0, 4, height);
    ctx.fillStyle = accent; ctx.font = 'bold 36px monospace'; ctx.fillText(`[${brandKeyStr.toUpperCase()}]`, 75, 92);
    ctx.fillStyle = `${textColor}b0`; ctx.font = '600 22px system-ui'; ctx.fillText(brandName.toUpperCase(), 75, 130);

    const tag = archetypeStr.toUpperCase();
    ctx.font = '600 18px monospace';
    const tagWidth = Math.min(ctx.measureText(tag).width + 28, width - 170);
    ctx.fillStyle = `${accent}22`; ctx.fillRect(75, 155, tagWidth, 34);
    ctx.strokeStyle = `${accent}55`; ctx.strokeRect(75, 155, tagWidth, 34);
    ctx.fillStyle = accent; ctx.fillText(tag, 89, 178, width - 190);
    ctx.strokeStyle = `${accent}45`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(75, 222); ctx.lineTo(width - 80, 222); ctx.stroke();

    const title = resolvedHeadline || `${brandName} Executive Briefing`;
    const words = title.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = '';
    ctx.font = '800 64px "Inter", system-ui, sans-serif';
    const maxTextWidth = width - 155;
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(candidate).width > maxTextWidth) { lines.push(line); line = word; }
      else line = candidate;
    }
    if (line) lines.push(line);
    const fontSize = lines.length > 4 ? 54 : 64;
    const lineHeight = fontSize + 20;
    ctx.fillStyle = textColor; ctx.font = `800 ${fontSize}px "Inter", system-ui, sans-serif`; ctx.textBaseline = 'top';
    const maxLines = Math.min(lines.length, 6);
    const footerTop = height - 135;
    const maxHeadlineHeight = footerTop - 285;
    const actualLineHeight = Math.min(lineHeight, maxHeadlineHeight / Math.max(maxLines, 1));
    const headlineStart = 260 + Math.max(0, (maxHeadlineHeight - maxLines * actualLineHeight) / 2);
    lines.slice(0, 6).forEach((value, i) => ctx.fillText(value, 75, headlineStart + i * actualLineHeight, maxTextWidth));

    // Reserve separate footer columns so the mandate and studio label cannot collide.
    ctx.strokeStyle = `${secondary}50`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(75, footerTop); ctx.lineTo(width - 80, footerTop); ctx.stroke();
    const mandate = `MANDATE: ${(lexiconList[0] || 'EXECUTIVE PROTOCOL').toUpperCase()}`;
    ctx.font = '500 19px monospace'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = `${textColor}95`; ctx.textAlign = 'left';
    const mandateMaxWidth = width * 0.53;
    ctx.fillText(mandate, 75, height - 88, mandateMaxWidth);
    ctx.fillStyle = `${accent}cc`; ctx.font = '600 18px monospace'; ctx.textAlign = 'right';
    ctx.fillText('YAZOOBLU // STUDIO OS', width - 80, height - 88, width * 0.34);
    ctx.textAlign = 'left';
    [bg, accent, secondary, textColor].forEach((color, i) => {
      ctx.beginPath(); ctx.arc(75 + i * 22, height - 48, 6, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = `${textColor}40`; ctx.lineWidth = 1; ctx.stroke();
    });
  }, [brandKey, resolvedHeadline, activeImageSrc, width, height, brand, accent, bg, secondary, textColor, brandName, brandKeyStr, archetypeStr, lexiconList]);

  const handleDownload = async () => {
    const overlayCanvas = canvasRef.current;
    if (!overlayCanvas) return;
    setDownloading(true);
    try {
      const output = document.createElement('canvas'); output.width = width; output.height = height;
      const ctx = output.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);
      // Do not set crossOrigin or draw a remote image into the export canvas: that taints
      // toDataURL in browsers without Pixabay CORS. The on-screen HTML image remains visible.
      const img = imageRef.current;
      if (img && img.complete && img.naturalWidth && (!activeImageSrc || activeImageSrc.startsWith('data:'))) {
        const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
        const drawW = img.naturalWidth * scale, drawH = img.naturalHeight * scale;
        ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
      }
      ctx.drawImage(overlayCanvas, 0, 0);
      const link = document.createElement('a'); link.download = `${brandKeyStr}-social-card-${Date.now()}.png`;
      link.href = output.toDataURL('image/png'); document.body.appendChild(link); link.click(); link.remove();
    } catch (error) { console.error('Canvas export error:', error); }
    finally { setTimeout(() => setDownloading(false), 600); }
  };

  const handleCopy = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !navigator.clipboard?.write || typeof ClipboardItem === 'undefined') return;
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) return;
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    } catch { console.warn('Direct clipboard image copy not supported in this browser'); }
  };

  return (
    <>
      <div
        className={`relative w-full max-w-[420px] aspect-square overflow-hidden rounded-xl shadow-2xl border border-white/10 ${className}`}
        style={{ backgroundColor: bg, boxShadow: `0 20px 40px -15px ${accent}25` }}
      >
        {activeImageSrc && (
          <img
            ref={imageRef}
            src={activeImageSrc}
            alt={resolvedHeadline || brandName}
            onError={() => setImgLoadFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
          />
        )}
        <canvas
          ref={canvasRef}
          className="relative z-10 w-full h-full object-contain block"
          style={{ imageRendering: 'crisp-edges' }}
        />
      </div>

      {showActions && (
        <div className="mt-3 w-full max-w-[420px] flex flex-wrap items-center gap-2 px-1 text-xs text-neutral-400">
          <span className="mr-auto flex items-center gap-1.5 font-mono text-[11px]">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {aiImageData
              ? 'Gemini AI + 1080p Card'
              : activeImageSrc
              ? 'Pixabay Photo + 1080p Card'
              : '1080×1080 Native Card'}
          </span>
          <button
            type="button"
            onClick={handleDownload}
            className="px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-[11px] flex items-center gap-1 transition cursor-pointer"
          >
            <Download className="w-3 h-3 text-amber-400" />
            {downloading ? 'Exporting...' : 'Download PNG'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-[11px] flex items-center gap-1 transition cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy'}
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
              <ImageIcon className="w-3 h-3 text-emerald-400" />
              Raw Photo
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
              <Video className="w-3 h-3 text-purple-400" />
              MP4 Video
            </a>
          )}
        </div>
      )}

      {videoUrl && (
        <div className="mt-3 w-full max-w-[420px] rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950">
          <div className="px-3 py-1.5 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between text-[10px] font-mono text-neutral-400">
            <span className="flex items-center gap-1.5 text-purple-300">
              <Video className="w-3 h-3" /> B-Roll Video Clip Ready
            </span>
            <a href={videoUrl} target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">
              Open Fullscreen ↗
            </a>
          </div>
          <video src={videoUrl} controls muted loop playsInline className="w-full max-h-[220px] object-cover bg-black" />
        </div>
      )}
    </>
  );
};

export default SocialCardCanvas;
