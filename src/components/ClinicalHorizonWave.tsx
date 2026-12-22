import React, { useEffect, useRef } from 'react';

export type HorizonWaveVariant = 'spotlight' | 'bridge' | 'ambient';

interface ClinicalHorizonWaveProps {
  /** Visual density preset:
   * - 'spotlight': 3.5px silk-ribbon horizon behind a featured card (with side glow)
   * - 'bridge': 3px full-width interactive ribbon between two stacked sections
   * - 'ambient': 1.5px subtle horizon behind page headers */
  variant?: HorizonWaveVariant;
  /** Optional center pill label (best with variant="bridge") */
  badge?: string;
  /** Override primary stroke width in px */
  thickness?: number;
  /** Enable gentle idle breathing motion when mouse is stationary */
  idleBreath?: boolean;
  /** Additional classes for the outer interactive wrapper */
  className?: string;
  children?: React.ReactNode;
}

const VARIANT_DEFAULTS: Record<
  HorizonWaveVariant,
  { thickness: number; echoWidth: number; maxDev: number; auraAlpha: number; fillAlpha: number }
> = {
  spotlight: { thickness: 3.5, echoWidth: 1.75, maxDev: 36, auraAlpha: 0.14, fillAlpha: 0.07 },
  bridge: { thickness: 3, echoWidth: 1.5, maxDev: 26, auraAlpha: 0.12, fillAlpha: 0.075 },
  ambient: { thickness: 1.5, echoWidth: 1, maxDev: 18, auraAlpha: 0.06, fillAlpha: 0.04 }
};

export function ClinicalHorizonDockNodes() {
  return (
    <>
      <span
        aria-hidden="true"
        className="hidden sm:block absolute -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#5EEAD4] ring-2 ring-[#1D5E54]/30 pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="hidden sm:block absolute -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#5EEAD4] ring-2 ring-[#1D5E54]/30 pointer-events-none"
      />
    </>
  );
}

export default function ClinicalHorizonWave({
  variant = 'spotlight',
  badge,
  thickness,
  idleBreath = true,
  className = '',
  children
}: ClinicalHorizonWaveProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pointerFine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cfg = VARIANT_DEFAULTS[variant];
    const strokeWidth = thickness ?? cfg.thickness;

    let width = 0;
    let height = 0;
    let dpr = window.devicePixelRatio || 1;
    let rafId: number | null = null;
    let isVisible = true;

    let targetX = -200;
    let targetY = -200;
    let curX = -200;
    let curY = -200;
    let dispX = -200;
    let dispY = -200;
    let echoX = -200;
    let echoY = -200;
    let lastMX: number | null = null;
    let lastMY: number | null = null;
    let smoothedSpeed = 0;
    let isInside = false;
    let lastMoveTime = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion.matches) {
        drawStatic();
      }
    };

    const eraseCenterGap = () => {
      const badgeEl = badgeRef.current;
      if (!badgeEl || !width || !height) return;
      const bWidth = badgeEl.getBoundingClientRect().width;
      if (bWidth <= 0) return;

      const cx = width / 2;
      const halfGap = bWidth / 2 + 14;
      const fade = 26;
      const x0 = Math.max(0, cx - halfGap - fade);
      const x1 = Math.max(0, cx - halfGap);
      const x2 = Math.min(width, cx + halfGap);
      const x3 = Math.min(width, cx + halfGap + fade);

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      const maskGrad = ctx.createLinearGradient(x0, 0, x3, 0);
      const span = Math.max(1, x3 - x0);
      maskGrad.addColorStop(0, 'rgba(0,0,0,0)');
      maskGrad.addColorStop(Math.min(1, (x1 - x0) / span), 'rgba(0,0,0,1)');
      maskGrad.addColorStop(Math.min(1, (x2 - x0) / span), 'rgba(0,0,0,1)');
      maskGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = maskGrad;
      ctx.fillRect(x0, 0, x3 - x0, height);
      ctx.restore();
    };

    const drawStatic = () => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      const cy = height / 2;
      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, 'rgba(29, 94, 84, 0)');
      grad.addColorStop(0.12, 'rgba(46, 125, 114, 0.75)');
      grad.addColorStop(0.5, 'rgba(29, 94, 84, 0.95)');
      grad.addColorStop(0.88, 'rgba(46, 125, 114, 0.75)');
      grad.addColorStop(1, 'rgba(29, 94, 84, 0)');
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      ctx.strokeStyle = grad;
      ctx.lineWidth = strokeWidth;
      ctx.stroke();
      eraseCenterGap();
    };

    const computePoints = (
      pts: number,
      centerY: number,
      cx: number,
      off: number,
      influence: number,
      flatten: number,
      now: number,
      phaseShift: number
    ) => {
      const result: Array<{ x: number; y: number }> = [];
      const breathOn = idleBreath && !reducedMotion.matches;
      for (let i = 0; i <= pts; i++) {
        const t = i / pts;
        const x = t * width;
        let y = centerY;
        if (breathOn) {
          y += Math.sin(t * Math.PI * 3 + now * 0.0014 + phaseShift) * 2.2;
        }
        if (pointerFine.matches) {
          const dx = Math.abs(x - cx);
          if (dx < influence) {
            const inf = 1 - dx / influence;
            const str = Math.pow(Math.sin((inf * Math.PI) / 2), 2);
            y += off * str * flatten;
          }
        }
        result.push({ x, y });
      }
      return result;
    };

    const draw = (now: number) => {
      if (!isVisible || reducedMotion.matches) {
        rafId = null;
        return;
      }

      const centerY = height / 2;
      if (isInside) {
        curX += (targetX - curX) * 0.09;
        curY += (targetY - curY) * 0.09;
      } else {
        curY += (centerY - curY) * 0.1;
      }
      dispX += (curX - dispX) * 0.09;
      dispY += (curY - dispY) * 0.09;
      echoX += (dispX - echoX) * 0.055;
      echoY += (dispY - echoY) * 0.055;

      if (Math.abs(curX - targetX) > 0.5 || Math.abs(curY - targetY) > 0.5) {
        lastMoveTime = now;
      }
      if (now - lastMoveTime > 50) {
        smoothedSpeed *= 0.9;
      }

      ctx.clearRect(0, 0, width, height);
      if (width > 0 && height > 0) {
        const flatten = Math.max(0, 1 - (now - lastMoveTime) / 400);
        const pts = 120;
        const influence = width * 0.17 + Math.min(1, smoothedSpeed / 28) * (width * 0.11);

        if (pointerFine.matches && isInside && flatten > 0.02 && cfg.auraAlpha > 0) {
          const aura = ctx.createRadialGradient(dispX, centerY, 4, dispX, centerY, 130);
          aura.addColorStop(0, `rgba(29, 94, 84, ${cfg.auraAlpha * flatten})`);
          aura.addColorStop(1, 'rgba(29, 94, 84, 0)');
          ctx.fillStyle = aura;
          ctx.fillRect(0, 0, width, height);
        }

        const mainOff = Math.max(-cfg.maxDev, Math.min(cfg.maxDev, dispY - centerY));
        const echoOff = Math.max(-cfg.maxDev, Math.min(cfg.maxDev, echoY - centerY)) * 0.68;

        const mainPts = computePoints(pts, centerY, dispX, mainOff, influence, flatten, now, 0);
        const echoPts = computePoints(pts, centerY, echoX, echoOff, influence * 1.2, flatten, now, 0.8);

        // Translucent silk-ribbon fill
        ctx.beginPath();
        mainPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        for (let i = echoPts.length - 1; i >= 0; i--) {
          ctx.lineTo(echoPts[i].x, echoPts[i].y);
        }
        ctx.closePath();
        ctx.fillStyle = `rgba(29, 94, 84, ${cfg.fillAlpha})`;
        ctx.fill();

        // Horizontal edge-fade gradient
        const strokeGrad = ctx.createLinearGradient(0, 0, width, 0);
        strokeGrad.addColorStop(0, 'rgba(29, 94, 84, 0)');
        strokeGrad.addColorStop(0.12, 'rgba(46, 125, 114, 0.85)');
        strokeGrad.addColorStop(0.5, 'rgba(29, 94, 84, 1)');
        strokeGrad.addColorStop(0.88, 'rgba(46, 125, 114, 0.85)');
        strokeGrad.addColorStop(1, 'rgba(29, 94, 84, 0)');

        // Echo ribbon
        ctx.beginPath();
        echoPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.strokeStyle = 'rgba(46, 125, 114, 0.42)';
        ctx.lineWidth = cfg.echoWidth;
        ctx.stroke();

        // Primary horizon line
        ctx.beginPath();
        mainPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.strokeStyle = strokeGrad;
        ctx.lineWidth = strokeWidth;
        ctx.lineCap = 'round';
        ctx.stroke();

        eraseCenterGap();
      }

      rafId = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (reducedMotion.matches) {
        drawStatic();
        return;
      }
      if (rafId === null && isVisible) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!pointerFine.matches) return;
      const rect = container.getBoundingClientRect();
      if (lastMX !== null && lastMY !== null) {
        const s = Math.hypot(e.clientX - lastMX, e.clientY - lastMY);
        smoothedSpeed += (s - smoothedSpeed) * 0.2;
      }
      lastMX = e.clientX;
      lastMY = e.clientY;
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      isInside = true;
      lastMoveTime = performance.now();
    };

    const onMouseEnter = () => {
      isInside = true;
    };

    const onMouseLeave = () => {
      isInside = false;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('mouseenter', onMouseEnter);
    container.addEventListener('mouseleave', onMouseLeave);
    reducedMotion.addEventListener('change', startLoop);

    startLoop();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('mouseenter', onMouseEnter);
      container.removeEventListener('mouseleave', onMouseLeave);
      reducedMotion.removeEventListener('change', startLoop);
    };
  }, [variant, thickness, idleBreath, badge]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full z-0"
      />
      {badge && (
        <div className="relative z-10 flex items-center justify-center">
          <div
            ref={badgeRef}
            className="inline-flex items-center justify-center px-4 py-1 text-xs sm:text-sm font-semibold text-[#164E43] whitespace-nowrap"
          >
            <span>{badge}</span>
          </div>
        </div>
      )}
      {children ? <div className="relative z-10">{children}</div> : null}
    </div>
  );
}
