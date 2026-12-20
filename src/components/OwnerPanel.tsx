import React, { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_RELEASE_MANIFEST,
  fetchReleaseManifest,
  formatArtifactSize,
  initializeOwnerPassword,
  INVALID_OWNER_CREDS_MSG,
  isOwnerPasswordConfigured,
  ReleaseArtifactInfo,
  ReleaseManifest,
  verifyOwnerCredentials,
} from '../game/ownerAuth';
import { toPersianDigits } from '../game/persian';
import { CornerFiligree } from './ui/OrnateIcons';
import { ArrowRight, Download, Lock, Package, RefreshCw, ShieldCheck } from 'lucide-react';

interface OwnerLoginScreenProps {
  onAuthenticated: () => void;
  onBack: () => void;
}

export const OwnerLoginScreen: React.FC<OwnerLoginScreenProps> = ({
  onAuthenticated,
  onBack,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Guarantee both fields open strictly empty with no pre-filled values
  useEffect(() => {
    setUsername('');
    setPassword('');
    setErrorMsg(null);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = isOwnerPasswordConfigured()
        ? await verifyOwnerCredentials(username, password)
        : await initializeOwnerPassword(username, password);
      if (!res.ok) {
        setErrorMsg(res.error ?? INVALID_OWNER_CREDS_MSG);
        setPassword('');
        return;
      }
      setUsername('');
      setPassword('');
      onAuthenticated();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="relative w-full h-full flex flex-col overflow-hidden px-4 py-4"
      style={{
        background: 'radial-gradient(circle at 50% 0%, #0d5361 0%, #062c38 58%, #041b23 100%)',
      }}
    >
      <div className="relative z-20 flex items-center justify-between mb-4 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت"
          className="w-11 h-11 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
        >
          <ArrowRight className="w-6 h-6 stroke-[2.5]" />
        </button>
        <h1 className="font-display text-[1.75rem] text-amber-200 drop-shadow">
          ورود مالک
        </h1>
        <div className="w-11" />
      </div>

      <div className="flex-1 flex items-center justify-center">
        <form
          onSubmit={handleSubmit}
          data-testid="owner-login-form"
          className="panel-turquoise relative w-full max-w-[340px] rounded-[26px] p-5 flex flex-col gap-3.5"
          autoComplete="off"
        >
          <CornerFiligree className="absolute top-1.5 right-1.5 opacity-60" />
          <CornerFiligree className="absolute bottom-1.5 left-1.5 -scale-100 opacity-60" />

          <div className="flex flex-col items-center gap-1.5 pb-1">
            <span className="w-12 h-12 rounded-2xl bg-[#042029]/85 border-2 border-amber-300/75 flex items-center justify-center text-amber-200 shadow">
              <Lock className="w-6 h-6" />
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="owner-username" className="text-xs font-extrabold text-amber-100">
              نام کاربری
            </label>
            <input
              id="owner-username"
              name="owner-user-field"
              data-testid="owner-username"
              type="text"
              dir="ltr"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl bg-[#041c25] border border-amber-300/65 px-3 py-2.5 text-sm font-bold text-amber-50 focus:outline-none focus:ring-2 focus:ring-yellow-300"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="owner-password" className="text-xs font-extrabold text-amber-100">
              رمز عبور
            </label>
            <input
              id="owner-password"
              name="owner-pass-field"
              data-testid="owner-password"
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-xl bg-[#041c25] border border-amber-300/65 px-3 py-2.5 text-sm font-bold text-amber-50 focus:outline-none focus:ring-2 focus:ring-yellow-300"
            />
          </div>

          {errorMsg && (
            <p
              role="alert"
              data-testid="owner-login-error"
              className="rounded-xl bg-rose-950/80 border border-rose-400/70 px-3 py-2 text-[11.5px] font-bold text-rose-100 text-center"
            >
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            data-testid="owner-login-submit"
            disabled={submitting}
            className="btn-emerald w-full py-3 rounded-2xl text-white font-display text-[1.4rem] leading-none cursor-pointer mt-1 disabled:opacity-60"
          >
            {submitting ? 'در حال بررسی...' : 'ورود'}
          </button>
        </form>
      </div>
    </div>
  );
};

const ArtifactRow: React.FC<{
  label: string;
  badge: string;
  artifact: ReleaseArtifactInfo;
}> = ({ label, badge, artifact }) => (
  <div className="rounded-2xl bg-[#041f29]/80 border border-amber-300/35 p-3 flex flex-col gap-2">
    <div className="flex items-center justify-between">
      <span className="font-extrabold text-[13px] text-amber-100">{label}</span>
      <span
        dir="ltr"
        className="px-2 py-0.5 rounded-full bg-cyan-900/80 border border-cyan-300/45 text-[10px] font-black text-cyan-100"
      >
        {badge}
      </span>
    </div>

    <div className="flex items-center justify-between text-[11.5px] font-bold">
      <span className="text-cyan-100/80">نام فایل:</span>
      <span className="text-amber-50 truncate max-w-[62%]" dir={artifact.fileName ? 'ltr' : 'rtl'}>
        {artifact.fileName ?? 'تولید نشده'}
      </span>
    </div>

    <div className="flex items-center justify-between text-[11.5px] font-bold">
      <span className="text-cyan-100/80">حجم واقعی:</span>
      <span className="text-amber-50">{formatArtifactSize(artifact.sizeBytes)}</span>
    </div>

    {artifact.available && artifact.downloadUrl && artifact.fileName ? (
      <a
        href={artifact.downloadUrl}
        download={artifact.fileName}
        className="btn-emerald w-full py-2 rounded-xl text-white font-extrabold text-xs flex items-center justify-center gap-1.5 no-underline"
      >
        <Download className="w-4 h-4" />
        <span>دانلود مستقیم {badge}</span>
      </a>
    ) : (
      <button
        type="button"
        disabled
        className="w-full py-2 rounded-xl bg-slate-800/85 border border-slate-500/70 text-slate-300 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-not-allowed"
      >
        <Download className="w-3.5 h-3.5" />
        <span>فایل {badge} هنوز ساخته نشده است</span>
      </button>
    )}
  </div>
);

interface OwnerPanelScreenProps {
  onExit: () => void;
}

export const OwnerPanelScreen: React.FC<OwnerPanelScreenProps> = ({ onExit }) => {
  const [manifest, setManifest] = useState<ReleaseManifest>(DEFAULT_RELEASE_MANIFEST);
  const [checking, setChecking] = useState(false);

  const checkRelease = useCallback(async () => {
    setChecking(true);
    try {
      const next = await fetchReleaseManifest();
      setManifest(next);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void checkRelease();
  }, [checkRelease]);

  return (
    <div
      data-testid="owner-panel-screen"
      className="relative w-full h-full flex flex-col justify-between overflow-hidden px-4 py-4"
      style={{
        background: 'radial-gradient(circle at 50% 0%, #0d5361 0%, #062c38 58%, #041b23 100%)',
      }}
    >
      <div className="relative z-20 flex items-center justify-between mb-2 shrink-0">
        <button
          type="button"
          onClick={onExit}
          aria-label="خروج"
          className="w-11 h-11 rounded-full btn-gold flex items-center justify-center text-[#3b1905] cursor-pointer"
        >
          <ArrowRight className="w-6 h-6 stroke-[2.5]" />
        </button>
        <h1 className="font-display text-[1.75rem] text-amber-200 drop-shadow">پنل مالک</h1>
        <div className="w-11" />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto py-1">
        <div className="panel-turquoise relative rounded-[26px] p-4 flex flex-col gap-3">
          <CornerFiligree className="absolute top-1.5 right-1.5 opacity-60" />
          <CornerFiligree className="absolute bottom-1.5 left-1.5 -scale-100 opacity-60" />

          <div className="flex items-center gap-2.5 border-b border-amber-300/25 pb-2.5">
            <span className="w-10 h-10 rounded-2xl bg-[#042029]/85 border border-amber-300/70 flex items-center justify-center text-emerald-300 shrink-0">
              <Package className="w-5 h-5" />
            </span>
            <div className="text-right min-w-0">
              <h2 className="font-extrabold text-[15px] text-amber-50 truncate">
                {manifest.appName}
              </h2>
              <p className="text-[10.5px] font-bold text-cyan-100/85 truncate" dir="ltr">
                {manifest.packageId}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-[12px] font-bold">
            <div className="flex items-center justify-between rounded-xl bg-[#041f29]/70 px-3 py-1.5 border border-amber-300/20">
              <span className="text-cyan-100/85">نام نسخه:</span>
              <span className="text-amber-100 tabular-nums flex items-center gap-1.5">
                <span dir="ltr">{manifest.versionName}</span>
                <span className="text-cyan-100/80 text-[10.5px]">
                  ({toPersianDigits(manifest.totalLevels)} مرحله)
                </span>
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#041f29]/70 px-3 py-1.5 border border-amber-300/20">
              <span className="text-cyan-100/85">شماره نسخه (Build):</span>
              <span className="text-amber-100 tabular-nums" dir="ltr">
                {manifest.versionCode}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#041f29]/70 px-3 py-1.5 border border-amber-300/20">
              <span className="text-cyan-100/85">تاریخ ساخت:</span>
              <span className="text-amber-100" dir={manifest.buildDate ? 'ltr' : 'rtl'}>
                {manifest.buildDate ?? 'ثبت نشده (پیش از Build اندروید)'}
              </span>
            </div>
          </div>

          <ArtifactRow
            label="بسته پروژه آفلاین (آماده Build اندروید)"
            badge="ZIP"
            artifact={manifest.sourceBundle}
          />
          <ArtifactRow label="بسته نصب اندروید" badge="APK" artifact={manifest.apk} />
          <ArtifactRow label="بسته انتشار فروشگاه" badge="AAB" artifact={manifest.aab} />

          <div className="rounded-2xl p-2.5 border bg-amber-950/55 border-amber-300/45 text-amber-100 text-[11px] font-bold leading-relaxed flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{manifest.statusNote}</span>
          </div>

          <p className="rounded-xl bg-[#041b23]/80 border border-cyan-300/20 px-3 py-2 text-[10.5px] font-bold text-cyan-100/80 leading-relaxed">
            توجه امنیتی: این پنل کاملاً آفلاین است و با هش نمک‌دار PBKDF2-SHA256 محافظت می‌شود؛ اما هیچ پنل آفلاین داخل APK در برابر مهندسی معکوس مصونیت کامل ندارد و جایگزین احراز هویت سروری نیست.
          </p>

          <button
            type="button"
            onClick={() => void checkRelease()}
            disabled={checking}
            className="btn-royal w-full py-2.5 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{checking ? 'در حال بررسی...' : 'بررسی نسخه جدید'}</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onExit}
        className="btn-gold w-full py-3 rounded-2xl text-[#3b1905] font-display text-[1.4rem] leading-none cursor-pointer mt-3 shrink-0"
      >
        خروج از پنل
      </button>
    </div>
  );
};
