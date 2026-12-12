import { useEffect, useState } from 'react';
import { soundEngine } from '../../lib/soundEngine';

export default function SfxTogglePill() {
  const [enabled, setEnabled] = useState<boolean>(() => soundEngine.isEnabled());

  useEffect(() => {
    return soundEngine.subscribe(setEnabled);
  }, []);

  return (
    <button
      type="button"
      data-sfx="none"
      data-testid="sfx-toggle-pill"
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute mechanical interface sounds' : 'Unmute mechanical interface sounds'}
      onClick={() => soundEngine.toggle()}
      className={`pointer-events-auto inline-flex cursor-pointer items-center gap-2 rounded-[3px] border px-2 py-1 transition-colors duration-200 sm:px-2.5 ${
        enabled
          ? 'border-[var(--border-hairline)] bg-[var(--bg-elevated)]/80 text-[var(--text-primary)]/90 hover:border-[var(--accent-primary)]/65'
          : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)]/70 text-[var(--text-muted)] hover:border-[var(--border-hairline)] hover:text-[var(--text-secondary)]'
      }`}
    >
      {/* Animated 3-bar Micro-Waveform Icon */}
      <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
        <span
          className={`h-3 w-[2px] rounded-full transition-transform duration-300 ${
            enabled ? 'sfx-wave-bar sfx-wave-1 bg-[var(--accent-primary)]' : 'bg-[var(--text-muted)]'
          }`}
          style={!enabled ? { transform: 'scaleY(0.25)' } : undefined}
        />
        <span
          className={`h-3 w-[2px] rounded-full transition-transform duration-300 ${
            enabled ? 'sfx-wave-bar sfx-wave-2 bg-[var(--accent-primary)]' : 'bg-[var(--text-muted)]'
          }`}
          style={!enabled ? { transform: 'scaleY(0.25)' } : undefined}
        />
        <span
          className={`h-3 w-[2px] rounded-full transition-transform duration-300 ${
            enabled ? 'sfx-wave-bar sfx-wave-3 bg-[var(--accent-primary)]' : 'bg-[var(--text-muted)]'
          }`}
          style={!enabled ? { transform: 'scaleY(0.25)' } : undefined}
        />
      </span>

      <span className="font-[var(--font-mono)] text-[10px] leading-none tracking-[0.12em] uppercase sm:text-[10.5px]">
        SFX: {enabled ? 'ON' : 'OFF'}
      </span>
    </button>
  );
}
