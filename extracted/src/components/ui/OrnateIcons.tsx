import React from 'react';

export const CoinIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => {
  const gradId = React.useId();
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="38%" stopColor="#fde047" />
          <stop offset="78%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="16.2" fill="#5c2807" />
      <circle cx="18" cy="17.5" r="14.6" fill={`url(#${gradId})`} stroke="#fef08a" strokeWidth="1.5" />
      <circle cx="18" cy="17.5" r="11" fill="none" stroke="#92400e" strokeWidth="1.2" opacity="0.6" strokeDasharray="2 1.8" />
      {/* Eight-pointed Persian Shamsa rosette star */}
      <path
        d="M18 9.8L20.3 14.3L25.4 13.7L22.9 18L25.4 22.3L20.3 21.7L18 26.2L15.7 21.7L10.6 22.3L13.1 18L10.6 13.7L15.7 14.3Z"
        fill="#fef9c3"
        stroke="#92400e"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="18" r="2.2" fill="#0e7490" stroke="#fef08a" strokeWidth="0.7" />
    </svg>
  );
};

export const GoldStarIcon: React.FC<{ filled?: boolean; className?: string }> = ({
  filled = true,
  className = 'w-6 h-6',
}) => {
  const gradId = React.useId();
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="38%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      <path
        d="M20 3L25.1 13.6L36.8 15.2L28.3 23.4L30.4 35L20 29.4L9.6 35L11.7 23.4L3.2 15.2L14.9 13.6Z"
        fill={filled ? `url(#${gradId})` : '#0b2632'}
        stroke={filled ? '#fef08a' : '#475569'}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {filled && (
        <path
          d="M20 7.2L23.5 14.5L31.2 15.6L25.6 21L26.9 28.4"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />
      )}
    </svg>
  );
};

export const LightbulbIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => {
  const gradId = React.useId();
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="40%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="42%" stopColor="#fef08a" />
          <stop offset="85%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </radialGradient>
      </defs>
      {/* Subtle golden glow rays */}
      <g stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
        <line x1="18" y1="1.5" x2="18" y2="3.8" />
        <line x1="6" y1="7" x2="7.8" y2="8.8" />
        <line x1="30" y1="7" x2="28.2" y2="8.8" />
      </g>
      <path
        d="M18 5.2C12.2 5.2 7.5 9.8 7.5 15.4C7.5 19.2 9.7 22.3 12.8 24V26.2H23.2V24C26.3 22.3 28.5 19.2 28.5 15.4C28.5 9.8 23.8 5.2 18 5.2Z"
        fill={`url(#${gradId})`}
        stroke="#78350f"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="13" y="26.4" width="10" height="3.1" rx="1.2" fill="#0e7490" stroke="#fef08a" strokeWidth="1.1" />
      <rect x="14.6" y="29.9" width="6.8" height="2.6" rx="1.2" fill="#155e75" stroke="#fef08a" strokeWidth="1" />
      <path d="M15 16.5L18 19.6L21 16.5" fill="none" stroke="#92400e" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const TitleEmblem: React.FC = () => {
  const leafGradId = React.useId();
  return (
    <div className="relative flex flex-col items-center select-none pointer-events-none">
      {/* Emerald Persian leaf crown */}
      <svg viewBox="0 0 120 48" className="w-24 h-10 -mb-3 z-10 drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]" aria-hidden="true">
        <defs>
          <linearGradient id={leafGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="50%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#14532d" />
          </linearGradient>
        </defs>
        <path d="M60 4C49 16 48 31 60 44C72 31 71 16 60 4Z" fill={`url(#${leafGradId})`} stroke="#fef08a" strokeWidth="1.8" />
        <path d="M60 42C44 40 28 31 20 15C36 16 51 25 60 42Z" fill={`url(#${leafGradId})`} stroke="#fef08a" strokeWidth="1.6" />
        <path d="M60 42C76 40 92 31 100 15C84 16 69 25 60 42Z" fill={`url(#${leafGradId})`} stroke="#fef08a" strokeWidth="1.6" />
        <circle cx="60" cy="40" r="3.5" fill="#fde047" />
      </svg>

      {/* Ornate wood & gold carved plaque */}
      <div
        className="relative px-7 pt-4 pb-3 rounded-[26px] border-[3px] border-amber-300 shadow-[0_12px_28px_rgba(0,0,0,0.65),inset_0_2px_6px_rgba(254,240,138,0.4)]"
        style={{
          background: 'linear-gradient(180deg, #6e3d19 0%, #44230b 52%, #2b1506 100%)',
        }}
      >
        {/* Decorative side turquoise-inset diamond studs */}
        <span className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rotate-45 bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-700 border-2 border-amber-950 rounded-[3px] flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
        </span>
        <span className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rotate-45 bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-700 border-2 border-amber-950 rounded-[3px] flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
        </span>

        <h1
          className="font-display text-[2.85rem] sm:text-[3.1rem] leading-[1.08] tracking-normal text-transparent bg-clip-text whitespace-nowrap"
          style={{
            backgroundImage: 'linear-gradient(180deg, #fffbe0 0%, #fde047 42%, #d97706 96%)',
            filter: 'drop-shadow(0 3px 0 #3b1905) drop-shadow(0 5px 10px rgba(0,0,0,0.55))',
          }}
        >
          راز واژه‌ها
        </h1>
      </div>
    </div>
  );
};

export const CornerFiligree: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 40 40" className={`w-9 h-9 pointer-events-none ${className}`} aria-hidden="true">
    <path
      d="M4 36V12C4 7.6 7.6 4 12 4H36"
      fill="none"
      stroke="#fde047"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M10 26C10 17 17 10 26 10"
      fill="none"
      stroke="#22d3ee"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.7"
    />
    <circle cx="9" cy="9" r="3" fill="#fef08a" stroke="#0e7490" strokeWidth="1" />
  </svg>
);

export const RoseCluster: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" className={`pointer-events-none ${className}`} aria-hidden="true">
    <path d="M10 42C2 28 14 14 28 20C22 32 18 38 10 42Z" fill="#15803d" stroke="#14532d" strokeWidth="1" />
    <path d="M48 48C56 34 48 20 34 24C40 36 42 42 48 48Z" fill="#16a34a" stroke="#14532d" strokeWidth="1" />
    <circle cx="28" cy="30" r="14" fill="#be185d" />
    <circle cx="28" cy="30" r="10.5" fill="#ec4899" />
    <circle cx="27" cy="29" r="6.5" fill="#f9a8d4" />
    <circle cx="27" cy="29" r="2.8" fill="#fdf2f8" />
    <circle cx="44" cy="20" r="7.5" fill="#db2777" />
    <circle cx="44" cy="20" r="4" fill="#fbcfe8" />
  </svg>
);
