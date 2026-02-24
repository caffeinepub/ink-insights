import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { BookOpen, Feather, Star } from 'lucide-react';

export default function WelcomePage() {
  const { login, loginStatus } = useInternetIdentity();
  const queryClient = useQueryClient();
  const isLoggingIn = loginStatus === 'logging-in';

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: unknown) {
      const err = error as Error;
      if (err?.message === 'User is already authenticated') {
        queryClient.clear();
        setTimeout(() => login(), 300);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full text-center animate-fade-in">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <img
              src="/assets/generated/ink-insights-logo.dim_400x400.png"
              alt="Ink & Insights logo"
              className="w-32 h-32 object-contain drop-shadow-lg"
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="font-script text-6xl text-primary mb-2 drop-shadow-sm">
          Ink &amp; Insights
        </h1>
        <p className="font-serif text-xl text-muted-foreground italic mb-2">
          Your literary sanctuary
        </p>

        {/* Divider */}
        <div className="flex items-center justify-center gap-3 my-6">
          <div className="h-px w-16 bg-border" />
          <img src="/assets/generated/divider-rose.dim_800x80.png" alt="" className="h-6 w-auto opacity-70" />
          <div className="h-px w-16 bg-border" />
        </div>

        {/* Description */}
        <p className="text-foreground/70 leading-relaxed mb-8 max-w-sm mx-auto">
          A beautiful space to write book reviews, keep reading journals, save favourite quotes, and share your literary journey.
        </p>

        {/* Feature highlights */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { icon: BookOpen, label: 'Book Reviews' },
            { icon: Feather, label: 'Journals' },
            { icon: Star, label: 'Quotes' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="bg-card/80 backdrop-blur-sm rounded-2xl p-4 border border-border/60 shadow-card">
              <Icon className="w-6 h-6 text-primary mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground/80">{label}</p>
            </div>
          ))}
        </div>

        {/* Sign In Button */}
        <button
          onClick={handleLogin}
          disabled={isLoggingIn}
          className="w-full max-w-xs mx-auto flex items-center justify-center gap-3 bg-primary text-primary-foreground rounded-full py-3.5 px-8 font-medium text-base shadow-rose hover:shadow-rose-lg hover:opacity-95 active:scale-95 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoggingIn ? (
            <>
              <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <Feather className="w-5 h-5" />
              Sign In to Begin
            </>
          )}
        </button>

        <p className="mt-4 text-xs text-muted-foreground">
          Powered by Internet Identity — secure &amp; private
        </p>

        {/* Footer */}
        <div className="mt-12 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Ink &amp; Insights — Built with{' '}
          <span className="text-primary">♥</span> using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'ink-insights')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </div>
      </div>
    </div>
  );
}
