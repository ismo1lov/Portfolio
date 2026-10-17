import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type RGB = [number, number, number];

// Trail colors matched to the site palette:
// - light (paper) and acid-green sections -> ink (black) dots
// - dark sections -> acid green dots
const INK: RGB = [32, 34, 31];
const ACID: RGB = [184, 242, 48];

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  size: number;
  color: RGB;
};

type Zone = {
  el: HTMLElement;
  dark: boolean;
};

type ZoneRect = {
  dark: boolean;
  left: number;
  right: number;
  top: number;
  bottom: number;
};

const MAX_PARTICLES = 140;
const STEP_PX = 7;

function isDarkBackdrop(color: string) {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!match) return false;
  const [, r = "0", g = "0", b = "0", a = "1"] = match;
  if (Number(a) === 0) return false;
  const luminance = 0.299 * Number(r) + 0.587 * Number(g) + 0.114 * Number(b);
  return luminance < 140;
}

function collectZones(): Zone[] {
  return Array.from(document.querySelectorAll<HTMLElement>("section, .ticker, .site-footer")).map((el) => ({
    el,
    dark: isDarkBackdrop(getComputedStyle(el).backgroundColor),
  }));
}

function measureZones(zones: Zone[]): ZoneRect[] {
  return zones.map((zone) => {
    const rect = zone.el.getBoundingClientRect();
    return { dark: zone.dark, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
  });
}

function colorAt(x: number, y: number, rects: ZoneRect[], fallback: RGB): RGB {
  let color: RGB | null = null;
  for (const rect of rects) {
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      color = rect.dark ? ACID : INK;
    }
  }
  return color ?? fallback;
}

export function CursorTrail({ className, ...props }: React.ComponentProps<"canvas">) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let zones = collectZones();
    const particles: Particle[] = [];
    let lastX = Number.NaN;
    let lastY = Number.NaN;
    let lastSpawnTime = 0;
    let trailColor: RGB = INK;
    let rafId = 0;
    let prevTime = 0;

    const update = (now: number) => {
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const rects = measureZones(zones);
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];

        // Each dot follows the background color of the section it is over.
        const target = colorAt(p.x, p.y, rects, p.color);
        const blend = Math.min(1, dt * 12);
        p.color[0] += (target[0] - p.color[0]) * blend;
        p.color[1] += (target[1] - p.color[1]) * blend;
        p.color[2] += (target[2] - p.color[2]) * blend;

        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.life -= p.decay * dt;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const alpha = Math.min(1, p.life) * 0.85;
        const radius = Math.max(0.4, p.size * (0.35 + 0.65 * p.life));
        ctx.beginPath();
        ctx.fillStyle = `rgba(${p.color[0] | 0}, ${p.color[1] | 0}, ${p.color[2] | 0}, ${alpha.toFixed(3)})`;
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (particles.length > 0) {
        rafId = requestAnimationFrame(update);
      } else {
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const startLoop = () => {
      if (rafId) return;
      prevTime = performance.now();
      rafId = requestAnimationFrame(update);
    };

    const spawn = (x: number, y: number, color: RGB) => {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6 + 0.22,
        life: 1,
        decay: 1.5 + Math.random() * 1.1,
        size: 1.5 + Math.random() * 2.3,
        color: [...color] as RGB,
      });
      if (particles.length > MAX_PARTICLES) {
        particles.splice(0, particles.length - MAX_PARTICLES);
      }
      startLoop();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const x = event.clientX;
      const y = event.clientY;
      const rects = measureZones(zones);
      trailColor = colorAt(x, y, rects, trailColor);

      if (Number.isNaN(lastX)) {
        lastX = x;
        lastY = y;
        lastSpawnTime = performance.now();
        spawn(x, y, trailColor);
        return;
      }

      const dx = x - lastX;
      const dy = y - lastY;
      const distance = Math.hypot(dx, dy);
      const now = performance.now();

      if (distance >= STEP_PX) {
        const steps = Math.min(Math.floor(distance / STEP_PX), 24);
        for (let i = 1; i <= steps; i += 1) {
          const t = i / steps;
          spawn(lastX + dx * t, lastY + dy * t, trailColor);
        }
        lastX = x;
        lastY = y;
        lastSpawnTime = now;
      } else if (now - lastSpawnTime > 24) {
        spawn(x, y, trailColor);
        lastX = x;
        lastY = y;
        lastSpawnTime = now;
      }
    };

    const onResize = () => {
      resize();
      zones = collectZones();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      if (rafId) cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none fixed inset-0 z-[70]", className)}
      {...props}
    />
  );
}

export default CursorTrail;
