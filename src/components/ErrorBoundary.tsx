import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Intentionally suppress raw internal error details from user-facing UI/logs
  }

  handleReload = (): void => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <div
        dir="rtl"
        className="w-full h-dvh flex items-center justify-center p-5 text-center"
        style={{
          background: 'radial-gradient(circle at 50% 0%, #0d5361 0%, #062c38 58%, #041b23 100%)',
        }}
      >
        <div className="panel-turquoise w-full max-w-[340px] rounded-[26px] p-6 flex flex-col items-center gap-4">
          <h1 className="font-display text-[1.8rem] text-amber-200 leading-tight">
            خطای موقت در نمایش
          </h1>
          <p className="text-sm font-bold text-amber-50/90 leading-relaxed">
            اطلاعات و پیشرفت شما روی دستگاه محفوظ است. با لمس دکمه زیر بازی دوباره اجرا می‌شود.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="btn-emerald w-full py-3 rounded-2xl text-white font-display text-[1.35rem] leading-none cursor-pointer"
          >
            اجرای مجدد بازی
          </button>
        </div>
      </div>
    );
  }
}
