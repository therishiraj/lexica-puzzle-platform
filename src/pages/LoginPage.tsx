import { useAuth } from '../lib/auth';

export default function LoginPage() {
  const { signInWithGoogle, loading } = useAuth();

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center p-6">
      {/* Decorative background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-gold/5 blur-3xl" />
        <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-crimson/5 blur-3xl" />
        {/* Letter grid decoration */}
        {['L','E','X','I','C','A'].map((ch, i) => (
          <div
            key={ch}
            className="absolute text-paper/5 font-display font-bold select-none"
            style={{
              fontSize: `${120 + i * 20}px`,
              top: `${10 + i * 12}%`,
              left: `${5 + i * 15}%`,
              transform: `rotate(${-15 + i * 6}deg)`,
            }}
          >
            {ch}
          </div>
        ))}
      </div>

      <div className="relative z-10 max-w-sm w-full text-center">
        {/* Logo */}
        <div className="mb-10">
          <div className="flex items-center justify-center gap-1 mb-4">
            {['L','E','X','I','C','A'].map((ch, i) => (
              <div
                key={i}
                className="w-10 h-10 flex items-center justify-center font-display font-bold text-lg rounded"
                style={{
                  backgroundColor: i === 0 ? '#c9a84c' : i === 2 ? '#8b1a1a' : 'rgba(245,240,232,0.1)',
                  color: i === 0 || i === 2 ? '#0a0a0f' : '#f5f0e8',
                  animationDelay: `${i * 0.1}s`,
                }}
              >
                {ch}
              </div>
            ))}
          </div>
          <h1 className="font-display text-paper text-4xl font-bold mb-2">Lexica</h1>
          <p className="text-paper/50 font-body text-sm tracking-wide">
            A daily word puzzle · Offline-first · Yours forever
          </p>
        </div>

        {/* Features */}
        <div className="mb-10 space-y-3">
          {[
            { icon: '🔤', text: 'One puzzle every day, seeded to your timezone' },
            { icon: '📴', text: 'Fully playable offline — progress never lost' },
            { icon: '🔥', text: 'Track your streak with a beautiful heatmap' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-left bg-paper/5 rounded-lg px-4 py-3">
              <span className="text-xl">{icon}</span>
              <span className="text-paper/70 font-body text-sm">{text}</span>
            </div>
          ))}
        </div>

        {/* Sign in */}
        <button
          onClick={signInWithGoogle}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-paper text-ink font-body font-semibold px-6 py-4 rounded-xl hover:bg-gold-light transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg"
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-ink/30 border-t-ink rounded-full animate-spin" />
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
          )}
          {loading ? 'Signing in…' : 'Continue with Google'}
        </button>

        <p className="mt-4 text-paper/30 font-body text-xs">
          Demo mode — no real auth required
        </p>
      </div>
    </div>
  );
}
