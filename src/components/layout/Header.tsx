import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

export function Header() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Play' },
    { path: '/stats', label: 'Stats' },
    { path: '/heatmap', label: 'Activity' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-paper/90 backdrop-blur-sm border-b border-mist">
      <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="font-display font-bold text-2xl text-ink hover:text-gold transition-colors">
          Lexica
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-1">
          {navItems.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`
                px-3 py-1.5 rounded-lg font-body text-sm font-medium transition-colors
                ${location.pathname === path
                  ? 'bg-ink text-paper'
                  : 'text-ink/60 hover:text-ink hover:bg-mist'
                }
              `}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* User menu */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full border-2 border-gold"
              />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-10 bg-paper border border-mist rounded-xl shadow-lg py-1 min-w-[160px]">
                <div className="px-4 py-2 border-b border-mist">
                  <p className="font-body font-semibold text-sm text-ink truncate">{user.name}</p>
                  <p className="font-body text-xs text-ink/50 truncate">{user.email}</p>
                </div>
                <button
                  onClick={() => { signOut(); setMenuOpen(false); }}
                  className="w-full text-left px-4 py-2 font-body text-sm text-crimson hover:bg-mist transition-colors"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
