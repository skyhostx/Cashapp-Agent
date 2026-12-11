import React, { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], select, summary, label[for], .cursor-pointer, input[type="submit"], input[type="button"], input[type="checkbox"], input[type="radio"]';
const TEXT_INPUT_SELECTOR =
  'input:not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const rippleContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReducedMotion) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const glow = glowRef.current;
    const rippleContainer = rippleContainerRef.current;
    if (!dot || !ring || !glow || !rippleContainer) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isVisible = false;
    let rafId: number | null = null;
    let mode: 'default' | 'pointer' | 'text' = 'default';
    let isDown = false;

    const applyVisualState = () => {
      dot.dataset.mode = mode;
      dot.dataset.down = isDown ? 'true' : 'false';
      ring.dataset.mode = mode;
      ring.dataset.down = isDown ? 'true' : 'false';
      glow.dataset.mode = mode;
    };

    const tick = () => {
      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * 0.34;
      ringY += dy * 0.34;

      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      glow.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        ringX = mouseX;
        ringY = mouseY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        glow.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        rafId = null;
      }
    };

    const startRaf = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updateModeFromTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        if (mode !== 'default') {
          mode = 'default';
          applyVisualState();
        }
        return;
      }

      let nextMode: 'default' | 'pointer' | 'text' = 'default';
      if (target.closest(TEXT_INPUT_SELECTOR)) {
        nextMode = 'text';
      } else if (target.closest(INTERACTIVE_SELECTOR)) {
        nextMode = 'pointer';
      }

      if (nextMode !== mode) {
        mode = nextMode;
        applyVisualState();
      }
    };

    const showCursor = () => {
      if (!isVisible) {
        isVisible = true;
        document.documentElement.classList.add('custom-cursor-enabled');
        dot.style.opacity = '1';
        ring.style.opacity = '1';
        glow.style.opacity = '1';
      }
    };

    const hideCursor = () => {
      if (isVisible) {
        isVisible = false;
        dot.style.opacity = '0';
        ring.style.opacity = '0';
        glow.style.opacity = '0';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        ringX = mouseX;
        ringY = mouseY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        glow.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        showCursor();
      }

      // 0ms direct tracking for crisp precision clicking
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      updateModeFromTarget(e.target);
      startRaf();
    };

    const spawnClickRipple = (x: number, y: number) => {
      const ripple = document.createElement('span');
      ripple.className = 'cashapp-cursor-ripple';
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      rippleContainer.appendChild(ripple);
      window.setTimeout(() => {
        ripple.remove();
      }, 320);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      isDown = true;
      applyVisualState();
      spawnClickRipple(e.clientX, e.clientY);
    };

    const onPointerUp = () => {
      if (isDown) {
        isDown = false;
        applyVisualState();
      }
    };

    const onMouseLeave = () => {
      hideCursor();
    };

    const onWindowBlur = () => {
      isDown = false;
      applyVisualState();
      hideCursor();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave, { passive: true });
    window.addEventListener('blur', onWindowBlur, { passive: true });

    return () => {
      document.documentElement.classList.remove('custom-cursor-enabled');
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, []);

  return (
    <>
      <div
        ref={rippleContainerRef}
        aria-hidden="true"
        className="cashapp-cursor-layer"
      />
      <div
        ref={glowRef}
        aria-hidden="true"
        className="cashapp-cursor-glow"
        data-mode="default"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="cashapp-cursor-ring"
        data-mode="default"
        data-down="false"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="cashapp-cursor-dot"
        data-mode="default"
        data-down="false"
      />
    </>
  );
};
