import { useEffect, useRef, useState } from 'react';

const TITLE = Array.from('JINSON JAMES');

type SlateStage = 'intro' | 'frame' | 'exit' | 'open';

export default function OpeningSlate() {
  const [stage, setStage] = useState<SlateStage>('intro');
  const [unmounted, setUnmounted] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const playheadRef = useRef<HTMLSpanElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let timecodeFrame: number | null = null;
    const progressFrame = window.requestAnimationFrame(() => {
      if (progressRef.current) {
        progressRef.current.style.transform = 'scaleX(1)';
      }
      if (playheadRef.current) {
        playheadRef.current.style.transform = 'translate3d(160px, 0, 0)';
      }

      const startedAt = performance.now();
      let displayedFrame = -1;
      const updateTimecode = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / 750);
        const frame = Math.min(24, Math.round(progress * 24));
        if (frame !== displayedFrame && timecodeRef.current) {
          displayedFrame = frame;
          const seconds = Math.floor(frame / 24);
          const frameNumber = frame % 24;
          timecodeRef.current.textContent =
            `TC 00:00:${String(seconds).padStart(2, '0')}:${String(frameNumber).padStart(2, '0')}`;
        }
        if (progress < 1) {
          timecodeFrame = window.requestAnimationFrame(updateTimecode);
        }
      };
      timecodeFrame = window.requestAnimationFrame(updateTimecode);
    });

    const frameTimer = window.setTimeout(() => setStage('frame'), 50);
    const exitTimer = window.setTimeout(() => setStage('exit'), 850);
    const openTimer = window.setTimeout(() => setStage('open'), 900);
    const unmountTimer = window.setTimeout(() => setUnmounted(true), 1650);

    return () => {
      window.cancelAnimationFrame(progressFrame);
      if (timecodeFrame !== null) window.cancelAnimationFrame(timecodeFrame);
      window.clearTimeout(frameTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(openTimer);
      window.clearTimeout(unmountTimer);
    };
  }, []);

  if (unmounted) return null;

  const frameVisible = stage !== 'intro';
  const frameExiting = stage === 'exit' || stage === 'open';
  const panelsOpen = stage === 'open';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 select-none overflow-hidden"
    >
      <div
        className="absolute inset-x-0 top-0 h-1/2 border-b border-[#FAF8F5]/10 bg-[#121010] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform"
        style={{
          transform: panelsOpen ? 'translate3d(0, -104%, 0)' : 'translate3d(0, 0%, 0)',
          backgroundImage: 'radial-gradient(rgba(250,248,245,0.07) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 border-t border-[#FAF8F5]/10 bg-[#121010] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform"
        style={{
          transform: panelsOpen ? 'translate3d(0, 104%, 0)' : 'translate3d(0, 0%, 0)',
          backgroundImage: 'radial-gradient(rgba(250,248,245,0.07) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="absolute inset-0 z-10 flex items-center justify-center px-5">
        <div
          className={`relative border border-[#E85A2A]/70 px-6 py-5 sm:px-10 sm:py-7 transition-[transform,opacity] ease-out will-change-transform ${
            frameExiting
              ? 'opacity-0 duration-[250ms]'
              : frameVisible
                ? 'opacity-100 duration-500'
                : 'opacity-0 duration-500'
          }`}
          style={{
            transform: frameExiting
              ? 'scale(0.95)'
              : frameVisible
                ? 'scale(1)'
                : 'scale(0.92)',
          }}
        >
          <span className="absolute -top-2.5 left-5 bg-[#121010] px-1.5 font-mono text-[10px] text-[#E85A2A]">
            Frame 01 · Portfolio '26
          </span>
          <span className="absolute -top-[3px] -left-[3px] h-[6px] w-[6px] border-[1.5px] border-[#E85A2A] bg-[#121010]" />
          <span className="absolute -top-[3px] -right-[3px] h-[6px] w-[6px] border-[1.5px] border-[#E85A2A] bg-[#121010]" />
          <span className="absolute -bottom-[3px] -left-[3px] h-[6px] w-[6px] border-[1.5px] border-[#E85A2A] bg-[#121010]" />
          <span className="absolute -right-[3px] -bottom-[3px] h-[6px] w-[6px] border-[1.5px] border-[#E85A2A] bg-[#121010]" />

          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center justify-center whitespace-nowrap text-2xl font-bold tracking-[0.14em] text-[#FAF8F5] sm:text-4xl">
              {TITLE.map((character, index) => (
                <span key={`${character}-${index}`} className="inline-block overflow-hidden leading-[1.2]">
                  <span
                    className="inline-block transition-[transform,opacity] duration-500 ease-out"
                    style={{
                      transform: frameVisible
                        ? 'translate3d(0, 0, 0)'
                        : 'translate3d(0, 100%, 0)',
                      opacity: frameVisible ? 1 : 0,
                      transitionDelay: `${index * 25}ms`,
                    }}
                  >
                    {character === ' ' ? '\u00a0' : character}
                  </span>
                </span>
              ))}
            </div>

            <div className="flex w-[160px] flex-col gap-1">
              <div className="flex h-2 items-end justify-between px-px">
                {Array.from({ length: 11 }, (_, index) => (
                  <span key={index} className="h-2 w-px bg-[#FAF8F5]/20" />
                ))}
              </div>
              <div className="relative h-[2px] overflow-visible rounded-full bg-[#FAF8F5]/15">
                <span
                  ref={progressRef}
                  className="block h-full w-full origin-left rounded-full bg-[#E85A2A] transition-transform duration-750 ease-out"
                  style={{ transform: 'scaleX(0)' }}
                />
                <span
                  ref={playheadRef}
                  className="absolute -top-[5px] left-0 h-3 w-px bg-[#E85A2A] shadow-[0_0_6px_#E85A2A] transition-transform duration-[750ms] ease-out"
                  style={{ transform: 'translate3d(0, 0, 0)' }}
                />
              </div>
              <span
                ref={timecodeRef}
                className="mt-1 text-center font-mono text-[10px] tracking-[0.12em] text-[#A39E99] tabular-nums"
              >
                TC 00:00:00:00
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
