import React from 'react';
import { Code2, Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../../utils/clipboard';

export interface TechnicalPoint {
  heading: string;
  body: string;
}

interface TechnicalDeepDivePanelProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  points: TechnicalPoint[];
  codeTitle?: string;
  codeSnippet?: string;
}

export const TechnicalDeepDivePanel: React.FC<TechnicalDeepDivePanelProps> = ({
  visible,
  title = 'دیدگاه معماری و فنی (ویژه واحد IT و مدیران فنی)',
  subtitle,
  points,
  codeTitle,
  codeSnippet,
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!visible) return null;

  const handleCopy = async () => {
    if (!codeSnippet) return;
    const ok = await copyToClipboard(codeSnippet);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <aside className="rounded-2xl bg-cyan-950/25 border border-cyan-500/45 p-5 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-3 border-b border-cyan-500/25 pb-3.5">
        <div className="space-y-1">
          <h4 className="flex items-center gap-2 text-sm sm:text-base font-bold text-cyan-300">
            <Code2 className="h-4 w-4 shrink-0 text-cyan-400" />
            <span>{title}</span>
          </h4>
          {subtitle && <p className="text-xs text-slate-300 leading-relaxed">{subtitle}</p>}
        </div>
        <span className="text-[11px] font-medium text-cyan-300/90 whitespace-nowrap shrink-0">
          مسیر فنی و پیشرفته
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {points.map((pt, idx) => (
          <div
            key={idx}
            className="rounded-xl bg-slate-950/75 border border-cyan-500/20 p-3.5 space-y-1.5"
          >
            <h5 className="text-xs font-bold text-cyan-200">{pt.heading}</h5>
            <p className="text-xs text-slate-300 leading-relaxed">{pt.body}</p>
          </div>
        ))}
      </div>

      {codeSnippet && (
        <div className="rounded-xl bg-slate-950/95 border border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-800 bg-slate-900/80">
            <span className="text-[11px] font-semibold text-cyan-300">
              {codeTitle ?? 'نمونه ساختار فنی پیشنهادی'}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>کپی ساختار</span>
                </>
              )}
            </button>
          </div>
          <pre
            dir="ltr"
            className="p-3.5 text-[11px] sm:text-xs font-mono text-cyan-100/90 overflow-x-auto leading-relaxed text-left"
          >
            <code>{codeSnippet}</code>
          </pre>
        </div>
      )}
    </aside>
  );
};
