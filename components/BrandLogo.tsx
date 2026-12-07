import React from 'react';

export type BrandLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const AFRIESTATE_ICON_SRC = '/images/AfriEstate%20icon@1x.png';

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  xs: 'w-6 h-6 rounded-lg',
  sm: 'w-8 h-8 rounded-xl',
  md: 'w-10 h-10 rounded-xl',
  lg: 'w-12 h-12 rounded-2xl',
  xl: 'w-16 h-16 rounded-2xl',
};

interface BrandLogoProps {
  size?: BrandLogoSize;
  showWordmark?: boolean;
  wordmark?: string;
  subtitle?: string;
  tone?: 'dark' | 'light' | 'auto';
  className?: string;
  imgClassName?: string;
  wordmarkClassName?: string;
}

const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'sm',
  showWordmark = false,
  wordmark = 'AfriEstate',
  subtitle,
  tone = 'auto',
  className = '',
  imgClassName = '',
  wordmarkClassName = '',
}) => {
  const titleColor =
    tone === 'light'
      ? 'text-white'
      : tone === 'dark'
      ? 'text-slate-900'
      : 'text-slate-900 dark:text-white';

  const subtitleColor =
    tone === 'light'
      ? 'text-amber-300'
      : tone === 'dark'
      ? 'text-amber-600'
      : 'text-amber-600 dark:text-amber-400';

  const imgEl = (
    <span
      className={`inline-flex items-center justify-center overflow-hidden bg-[#FBF7EE] shrink-0 shadow-xs ring-1 ring-black/10 dark:ring-white/15 ${SIZE_CLASSES[size]} ${imgClassName}`}
    >
      <img
        src={AFRIESTATE_ICON_SRC}
        alt={`${wordmark} logo`}
        className="w-full h-full object-cover"
        loading="eager"
        decoding="async"
      />
    </span>
  );

  if (!showWordmark) {
    return <span className={`inline-flex items-center shrink-0 ${className}`}>{imgEl}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      {imgEl}
      <span className="inline-flex flex-col text-left leading-tight min-w-0">
        <span className={`font-black tracking-tight whitespace-nowrap truncate ${titleColor} ${wordmarkClassName || 'text-lg'}`}>
          {wordmark}
        </span>
        {subtitle && (
          <span className={`text-[10px] font-bold uppercase tracking-widest whitespace-nowrap truncate ${subtitleColor}`}>
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
};

export default BrandLogo;
