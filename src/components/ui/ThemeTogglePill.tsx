import { useState } from 'react';

type Theme = 'dark' | 'light';

export default function ThemeTogglePill() {
  const [theme, setTheme] = useState<Theme>('dark');

  const toggleTheme = () => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
  };

  return (
    <button
      type="button"
      data-sfx="none"
      aria-pressed={theme === 'light'}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      onClick={toggleTheme}
      className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-1 font-[var(--font-mono)] text-[9px] leading-none tracking-[0.1em] text-[var(--text-primary)] transition-colors duration-200 hover:border-[var(--accent-primary)] sm:px-2.5 sm:text-[10px]"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="h-3 w-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      >
        {theme === 'dark' ? (
          <>
            <circle cx="8" cy="8" r="3" />
            <path d="M8 1.5v1.4m0 10.2v1.4M1.5 8h1.4m10.2 0h1.4M3.4 3.4l1 1m7.2 7.2 1 1m0-9.2-1 1m-7.2 7.2-1 1" />
          </>
        ) : (
          <path d="M13.5 10.2A5.7 5.7 0 0 1 5.8 2.5 5.8 5.8 0 1 0 13.5 10.2Z" />
        )}
      </svg>
      <span>{theme.toUpperCase()}</span>
    </button>
  );
}
