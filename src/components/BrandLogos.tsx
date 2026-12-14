import React, { useState } from 'react';
import { DEFAULT_LOGOS } from '../data/seadulfOrg';
import type { CustomLogosConfig } from '../types/lms';

export type BrandLogosVariant = 'login' | 'header' | 'footer' | 'compact';

interface BrandLogosProps {
  variant?: BrandLogosVariant;
  customLogos?: CustomLogosConfig;
  className?: string;
}

interface LogoSlotItem {
  id: 'seadulf' | 'epsilon' | 'hormozganStp';
  name: string;
  caption: string;
  src: string;
  monogram: string;
  accentColor: string;
  imgClass: string;
}

function LogoMonogramFallback({
  monogram,
  accentColor,
  compact,
}: {
  monogram: string;
  accentColor: string;
  compact?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 40"
      className={compact ? 'h-7 w-10' : 'h-10 w-16'}
      role="img"
      aria-label={monogram}
    >
      <rect width="64" height="40" rx="8" fill="#0F172A" />
      <rect x="2" y="2" width="60" height="36" rx="6" fill="none" stroke={accentColor} strokeWidth="2" />
      <text
        x="32"
        y="25"
        textAnchor="middle"
        fill={accentColor}
        fontSize="14"
        fontWeight="700"
        fontFamily="Vazirmatn, sans-serif"
      >
        {monogram}
      </text>
    </svg>
  );
}

export const BrandLogos: React.FC<BrandLogosProps> = ({
  variant = 'header',
  customLogos,
  className = '',
}) => {
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});

  const items: LogoSlotItem[] = [
    {
      id: 'seadulf',
      name: 'شرکت خدمات دریایی و بندری سی‌دلف',
      caption: 'کارفرما',
      src: customLogos?.seadulf?.trim() || DEFAULT_LOGOS.seadulf,
      monogram: 'سی‌دلف',
      accentColor: '#22D3EE',
      imgClass:
        variant === 'login'
          ? 'h-11 sm:h-12 w-24 sm:w-28'
          : variant === 'header'
          ? 'h-7 w-14 sm:h-8 sm:w-20'
          : variant === 'compact'
          ? 'h-6 w-12'
          : 'h-9 w-22',
    },
    {
      id: 'epsilon',
      name: 'آکادمی مهارتی اپسیلون',
      caption: 'برگزارکننده',
      src: customLogos?.epsilon?.trim() || DEFAULT_LOGOS.epsilon,
      monogram: 'اپسیلون',
      accentColor: '#38BDF8',
      imgClass:
        variant === 'login'
          ? 'h-11 sm:h-12 w-16 sm:w-20'
          : variant === 'header'
          ? 'h-7 w-9 sm:h-8 sm:w-12'
          : variant === 'compact'
          ? 'h-6 w-8'
          : 'h-9 w-14',
    },
    {
      id: 'hormozganStp',
      name: 'پارک علم و فناوری هرمزگان',
      caption: 'حامی برگزاری دوره',
      src: customLogos?.hormozganStp?.trim() || DEFAULT_LOGOS.hormozganStp,
      monogram: 'پارک علم',
      accentColor: '#10B981',
      imgClass:
        variant === 'login'
          ? 'h-11 sm:h-12 w-16 sm:w-20'
          : variant === 'header'
          ? 'h-7 w-9 sm:h-8 sm:w-12'
          : variant === 'compact'
          ? 'h-6 w-8'
          : 'h-9 w-14',
    },
  ];

  const markFailed = (id: string) => {
    setFailedMap((prev) => ({ ...prev, [id]: true }));
  };

  if (variant === 'login') {
    return (
      <div
        className={`grid grid-cols-3 gap-3 sm:gap-5 items-stretch ${className}`}
        aria-label="نشان‌های سازمانی دوره"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col items-center justify-between gap-2 rounded-xl bg-slate-900/60 border border-slate-700/60 px-2.5 py-3 text-center"
          >
            <div className="flex items-center justify-center rounded-lg bg-white/95 px-2.5 py-1.5 shadow-sm w-full min-h-[56px]">
              {failedMap[item.id] ? (
                <LogoMonogramFallback monogram={item.monogram} accentColor={item.accentColor} />
              ) : (
                <img
                  src={item.src}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  onError={() => markFailed(item.id)}
                  className={`${item.imgClass} object-contain`}
                />
              )}
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] font-semibold text-sky-300 leading-tight">{item.caption}</p>
              <p className="text-[11px] text-slate-400 leading-tight line-clamp-1 hidden sm:block">
                {item.name}
              </p>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'header') {
    return (
      <div className={`flex items-center gap-2 sm:gap-2.5 shrink-0 ${className}`}>
        {items.map((item, idx) => (
          <React.Fragment key={item.id}>
            <div
              title={`${item.name} (${item.caption})`}
              className="flex items-center justify-center rounded-lg bg-white/95 px-1.5 py-1 shadow-sm border border-slate-200/20"
            >
              {failedMap[item.id] ? (
                <LogoMonogramFallback monogram={item.monogram} accentColor={item.accentColor} compact />
              ) : (
                <img
                  src={item.src}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  onError={() => markFailed(item.id)}
                  className={`${item.imgClass} object-contain`}
                />
              )}
            </div>
            {idx < items.length - 1 && (
              <span className="h-5 w-px bg-slate-700/80 hidden sm:inline-block" aria-hidden="true" />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2 shrink-0 ${className}`}>
        {items.map((item) => (
          <div
            key={item.id}
            title={`${item.name} — ${item.caption}`}
            className="flex items-center justify-center rounded-md bg-white/95 px-1.5 py-1"
          >
            {failedMap[item.id] ? (
              <LogoMonogramFallback monogram={item.monogram} accentColor={item.accentColor} compact />
            ) : (
              <img
                src={item.src}
                alt={item.name}
                referrerPolicy="no-referrer"
                onError={() => markFailed(item.id)}
                className={`${item.imgClass} object-contain`}
              />
            )}
          </div>
        ))}
      </div>
    );
  }

  // Footer variant
  return (
    <div className={`flex flex-wrap items-center justify-center sm:justify-start gap-4 ${className}`}>
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-2.5">
          <div className="flex items-center justify-center rounded-lg bg-white/95 px-2 py-1 shadow-sm">
            {failedMap[item.id] ? (
              <LogoMonogramFallback monogram={item.monogram} accentColor={item.accentColor} compact />
            ) : (
              <img
                src={item.src}
                alt={item.name}
                referrerPolicy="no-referrer"
                onError={() => markFailed(item.id)}
                className={`${item.imgClass} object-contain`}
              />
            )}
          </div>
          <div className="text-right">
            <p className="text-[11px] font-medium text-sky-300/90 leading-tight">{item.caption}</p>
            <p className="text-xs text-slate-300 leading-tight">{item.name}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
