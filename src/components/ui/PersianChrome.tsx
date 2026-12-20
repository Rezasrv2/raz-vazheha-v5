import React from 'react';

export const FloatingPetals: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  if (!enabled) return null;
  const petals = [
    { left: '8%', delay: '0s', duration: '15s', size: 11, color: '#f9a8d4', isLeaf: false },
    { left: '24%', delay: '3.2s', duration: '18s', size: 12, color: '#86efac', isLeaf: true },
    { left: '46%', delay: '1.6s', duration: '16s', size: 9, color: '#fde047', isLeaf: false },
    { left: '68%', delay: '5.4s', duration: '19s', size: 12, color: '#fbcfe8', isLeaf: false },
    { left: '84%', delay: '2.1s', duration: '17s', size: 11, color: '#4ade80', isLeaf: true },
    { left: '93%', delay: '6.8s', duration: '16s', size: 8, color: '#fef08a', isLeaf: false },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
      {petals.map((p, idx) => (
        <span
          key={idx}
          className="absolute -top-6 animate-petal opacity-70"
          style={{
            left: p.left,
            width: p.size,
            height: p.isLeaf ? p.size * 0.58 : p.size * 0.72,
            backgroundColor: p.color,
            borderRadius: p.isLeaf ? '80% 0 80% 0' : '65% 35% 65% 35%',
            animationDelay: p.delay,
            animationDuration: p.duration,
            boxShadow: '0 0 5px rgba(255,255,255,0.4)',
          }}
        />
      ))}
    </div>
  );
};

export const LivingGardenOverlay: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  if (!enabled) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-[6]" aria-hidden="true">
      {/* Gentle warm sunlight shafts slanting across the garden arch */}
      <div
        className="absolute -top-10 left-[18%] w-24 h-[68%] animate-sun-ray"
        style={{
          background:
            'linear-gradient(180deg, rgba(254,249,195,0.52) 0%, rgba(254,240,138,0.12) 60%, transparent 100%)',
        }}
      />
      <div
        className="absolute -top-12 left-[48%] w-16 h-[55%] animate-sun-ray"
        style={{
          animationDelay: '3.8s',
          background:
            'linear-gradient(180deg, rgba(255,251,235,0.42) 0%, rgba(253,224,71,0.08) 65%, transparent 100%)',
        }}
      />

      {/* Swaying upper-left leafy branch with pink blossoms */}
      <svg
        viewBox="0 0 110 120"
        className="absolute top-[8%] -left-3 w-[88px] h-[96px] animate-branch-sway-left opacity-88 drop-shadow-[0_4px_6px_rgba(0,0,0,0.28)]"
      >
        <path d="M0 16 Q34 26 78 58" fill="none" stroke="#3f2711" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="26" cy="22" rx="13" ry="5.5" transform="rotate(-22 26 22)" fill="#15803d" />
        <ellipse cx="42" cy="36" rx="14" ry="6" transform="rotate(24 42 36)" fill="#16a34a" />
        <ellipse cx="56" cy="32" rx="13" ry="5.5" transform="rotate(-18 56 32)" fill="#22c55e" />
        <ellipse cx="68" cy="50" rx="12" ry="5" transform="rotate(30 68 50)" fill="#15803d" />
        <ellipse cx="78" cy="54" rx="10" ry="4.5" transform="rotate(-10 78 54)" fill="#4ade80" />
        <circle cx="34" cy="20" r="4.5" fill="#f472b6" />
        <circle cx="34" cy="20" r="1.8" fill="#fef08a" />
        <circle cx="62" cy="40" r="4" fill="#fb7185" />
        <circle cx="62" cy="40" r="1.6" fill="#fffbeb" />
      </svg>

      {/* Swaying upper-right cypress & jasmine branch */}
      <svg
        viewBox="0 0 110 120"
        className="absolute top-[11%] -right-3 w-[84px] h-[92px] animate-branch-sway-right opacity-85 drop-shadow-[0_4px_6px_rgba(0,0,0,0.28)]"
      >
        <path d="M110 18 Q74 28 32 62" fill="none" stroke="#3f2711" strokeWidth="3.2" strokeLinecap="round" />
        <ellipse cx="86" cy="22" rx="13" ry="5.5" transform="rotate(20 86 22)" fill="#15803d" />
        <ellipse cx="68" cy="36" rx="14" ry="5.8" transform="rotate(-24 68 36)" fill="#16a34a" />
        <ellipse cx="54" cy="34" rx="12" ry="5" transform="rotate(18 54 34)" fill="#22c55e" />
        <ellipse cx="42" cy="52" rx="12" ry="4.8" transform="rotate(-30 42 52)" fill="#15803d" />
        <ellipse cx="32" cy="58" rx="9" ry="4" transform="rotate(10 32 58)" fill="#4ade80" />
        <circle cx="76" cy="22" r="4.2" fill="#f9a8d4" />
        <circle cx="76" cy="22" r="1.6" fill="#fef08a" />
        <circle cx="48" cy="42" r="3.8" fill="#fde047" />
        <circle cx="48" cy="42" r="1.5" fill="#fffbeb" />
      </svg>

      {/* Subtle golden garden light motes / drifting pollen */}
      {[
        { left: '16%', top: '34%', delay: '0s', duration: '9.5s', size: 5 },
        { left: '72%', top: '28%', delay: '2.4s', duration: '11s', size: 4 },
        { left: '54%', top: '52%', delay: '1.1s', duration: '8.5s', size: 6 },
        { left: '32%', top: '62%', delay: '4.2s', duration: '10.2s', size: 4 },
        { left: '82%', top: '48%', delay: '3.0s', duration: '9.2s', size: 5 },
      ].map((mote, i) => (
        <span
          key={i}
          className="absolute rounded-full animate-firefly-drift"
          style={{
            left: mote.left,
            top: mote.top,
            width: mote.size,
            height: mote.size,
            background: 'radial-gradient(circle, #fef9c3 0%, rgba(253,224,71,0.55) 55%, transparent 100%)',
            boxShadow: '0 0 8px rgba(254,240,138,0.85)',
            animationDelay: mote.delay,
            animationDuration: mote.duration,
          }}
        />
      ))}
    </div>
  );
};


interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}

export const PersianSwitch: React.FC<SwitchProps> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative w-14 h-8 rounded-full border-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 shrink-0 ${
      checked
        ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 border-yellow-200'
        : 'bg-gradient-to-b from-slate-600 to-slate-800 border-amber-500/60'
    }`}
  >
    <span
      className={`absolute top-0.5 w-6 h-6 rounded-full bg-gradient-to-b from-white to-amber-100 shadow-md transition-transform duration-200 ${
        checked ? 'left-0.5' : 'left-[calc(100%-1.625rem)]'
      }`}
    />
  </button>
);

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'bonus' | 'error' | 'info';
}

export const GameToast: React.FC<{ toast: ToastMessage | null }> = ({ toast }) => {
  if (!toast) return null;
  const styles: Record<ToastMessage['tone'], string> = {
    success: 'from-emerald-600 to-emerald-800 border-yellow-200 text-amber-50',
    bonus: 'from-amber-500 to-orange-700 border-yellow-100 text-white',
    error: 'from-rose-700 to-red-900 border-rose-200 text-rose-50',
    info: 'from-cyan-700 to-teal-900 border-amber-300 text-amber-50',
  };
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none absolute top-3 left-1/2 z-[60] px-4 py-1.5 rounded-2xl border-2 bg-gradient-to-b shadow-[0_10px_25px_rgba(0,0,0,0.6)] font-bold text-xs sm:text-sm whitespace-nowrap animate-toast-in ${styles[toast.tone]}`}
    >
      {toast.text}
    </div>
  );
};
