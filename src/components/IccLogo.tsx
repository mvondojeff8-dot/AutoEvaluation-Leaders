import React from 'react';

export const ICC_LOGO_PATH = '/assets/aistudio/logoicc2_71d98b5d.png';

interface IccLogoProps {
  variant?: 'default' | 'compact';
  onDark?: boolean;
  className?: string;
}

export const IccLogo: React.FC<IccLogoProps> = ({
  variant = 'default',
  onDark = false,
  className = '',
}) => {
  if (variant === 'compact') {
    if (onDark) {
      return (
        <div
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-[#C6922C]/50 ${className}`}
        >
          <img
            src={ICC_LOGO_PATH}
            alt="Logo Impact Centre Chrétien"
            className="h-full w-full object-contain"
          />
        </div>
      );
    }

    return (
      <img
        src={ICC_LOGO_PATH}
        alt="Logo Impact Centre Chrétien"
        className={`h-9 w-9 shrink-0 object-contain ${className}`}
      />
    );
  }

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div
        className={
          onDark
            ? 'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-[#C6922C]/50'
            : 'inline-flex h-12 w-12 shrink-0 items-center justify-center'
        }
      >
        <img
          src={ICC_LOGO_PATH}
          alt="Logo Impact Centre Chrétien"
          className="h-full w-full object-contain"
        />
      </div>
      <div className="leading-tight">
        <div
          className={`font-display text-sm font-bold tracking-wide ${
            onDark ? 'text-white' : 'text-[#0F294A]'
          }`}
        >
          IMPACT CENTRE CHRÉTIEN
        </div>
        <div
          className={`text-[11px] font-medium ${
            onDark ? 'text-slate-300' : 'text-[#64748B]'
          }`}
        >
          Leadership &amp; Croissance Spirituelle
        </div>
      </div>
    </div>
  );
};
