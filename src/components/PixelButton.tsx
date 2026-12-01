import { useEffect, useRef, useState } from "react";

/**
 * Pixel CTA — sharp 0px corners, crimson-black base.
 *
 * Rest:  a thin crimson→gold light beam orbits the 1px perimeter; interior stays dark with a
 *        3–5% micro-dot texture.
 * Hover: (250–300ms ease-out) a restrained crimson/gold radial bloom follows the cursor and a fine
 *        1.5px micro-dot matrix shimmers (deep crimson + muted gold, max ~35% opacity). A feathered
 *        dark DOM mask sits between the canvas and the label so the white text never loses contrast.
 *        On leave everything dissolves (350ms).
 * Reduced motion: static crimson gradient + 1.5px gold border, no canvas.
 *
 * The canvas layer is pointer-events:none and aria-hidden; the <a> remains the only control.
 */

const DOT = 1.5; // px
const DOT_PITCH = 4; // px
const FADE_IN = 0.28; // s
const FADE_OUT = 0.35; // s
const FRAME_MS = 1000 / 45;
// Orbiting beams: one full revolution takes this long. The 0.2s differential makes the
// secondary beam drift against the primary one, so the rhythm never exactly repeats.
const BEAM_PERIOD_PRIMARY = 8.0; // s
const BEAM_PERIOD_SECONDARY = 8.2; // s
const DOT_MAX_ALPHA = 0.35;

const CRIMSON = [217, 56, 41] as const;
const GOLD = [242, 169, 34] as const;

function hash(c: number, r: number) {
  const s = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function mix(a: readonly number[], b: readonly number[], f: number) {
  return `${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)}`;
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduce(q.matches);
    q.addEventListener("change", onChange);
    return () => q.removeEventListener("change", onChange);
  }, []);
  return reduce;
}

export default function PixelButton({
  href,
  label,
  ariaLabel,
}: {
  href: string;
  label: string;
  ariaLabel: string;
}) {
  const reduce = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const input = useRef({ hovered: false, focused: false, x: 0, y: 0, hasPointer: false });

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (reduce || !wrap || !canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let offX = 0;
    let offY = 0;
    let hov = 0; // linear 0..1
    let gx = 0;
    let gy = 0;
    let prev = performance.now();
    let lastFrame = 0;
    let raf = 0;
    let inView = true;
    const t0 = prev;

    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(1, Math.floor(w / DOT_PITCH));
      rows = Math.max(1, Math.floor(h / DOT_PITCH));
      offX = (w - cols * DOT_PITCH) / 2 + (DOT_PITCH - DOT) / 2;
      offY = (h - rows * DOT_PITCH) / 2 + (DOT_PITCH - DOT) / 2;
      gx = w / 2;
      gy = h / 2;
    };

    /** One orbiting beam: bright gold head, crimson tail, hugging the 1px perimeter. */
    const drawBeam = (head: number, length: number, strength: number) => {
      const P = 2 * (w + h);
      for (let s = 0; s < length; s += 1.5) {
        const d = (((head - s) % P) + P) % P;
        const f = 1 - s / length;
        const a = strength * Math.pow(f, 1.7);
        if (a < 0.015) continue;
        const col = s < 5 ? "255,236,190" : mix(CRIMSON, GOLD, Math.pow(f, 0.8));
        let x: number;
        let y: number;
        let rw: number;
        let rh: number;
        let ix = 0;
        let iy = 0;
        if (d < w) {
          x = d; y = 0; rw = 2; rh = 1; iy = 1;
        } else if (d < w + h) {
          x = w - 1; y = d - w; rw = 1; rh = 2; ix = -1;
        } else if (d < 2 * w + h) {
          x = w - (d - w - h) - 2; y = h - 1; rw = 2; rh = 1; iy = -1;
        } else {
          x = 0; y = h - (d - 2 * w - h) - 2; rw = 1; rh = 2; ix = 1;
        }
        ctx.fillStyle = `rgba(${col},${a})`;
        ctx.fillRect(x, y, rw, rh);
        ctx.fillStyle = `rgba(${col},${a * 0.3})`; // soft inner spill
        ctx.fillRect(x + ix, y + iy, rw, rh);
      }
    };

    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      const t = (now - t0) / 1000;
      const st = input.current;
      const active = st.hovered || st.focused;
      hov = active ? Math.min(1, hov + dt / FADE_IN) : Math.max(0, hov - dt / FADE_OUT);
      const e = 1 - Math.pow(1 - hov, 3); // ease-out

      const tx = st.hasPointer && st.hovered ? st.x : w / 2;
      const ty = st.hasPointer && st.hovered ? st.y : h / 2;
      gx += (tx - gx) * 0.28;
      gy += (ty - gy) * 0.28;

      ctx.clearRect(0, 0, w, h);

      // 1. Radial bloom (crimson core, warm gold highlight)
      if (e > 0.003) {
        const R = Math.max(130, w * 0.55);
        const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, R);
        g.addColorStop(0, `rgba(217,56,41,${0.4 * e})`);
        g.addColorStop(0.45, `rgba(217,56,41,${0.17 * e})`);
        g.addColorStop(1, "rgba(217,56,41,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        const g2 = ctx.createRadialGradient(gx, gy, 0, gx, gy, R * 0.42);
        g2.addColorStop(0, `rgba(242,169,34,${0.2 * e})`);
        g2.addColorStop(1, "rgba(242,169,34,0)");
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, w, h);
      }

      // 2. Micro-dot matrix: faint texture at rest, dense twinkle on hover
      const sigma = Math.max(60, w * 0.26);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offX + c * DOT_PITCH;
          const y = offY + r * DOT_PITCH;
          const hs = hash(c, r);
          const slow = 0.5 + 0.5 * Math.sin(t * 0.9 + hs * 50);
          let alpha = 0.03 + 0.02 * slow; // resting texture
          let color = "217,56,41"; // deep crimson
          if (e > 0.003) {
            const d2 = (x - gx) * (x - gx) + (y - gy) * (y - gy);
            const prox = Math.exp(-d2 / (2 * sigma * sigma));
            const tw = 0.5 + 0.5 * Math.sin(t * (7 + 11 * hs) + hs * 97);
            const sparkle = Math.pow(tw, 2.2);
            const hoverAlpha = e * (0.05 + (DOT_MAX_ALPHA - 0.05) * prox * (0.35 + 0.65 * sparkle));
            alpha = alpha * (1 - e) + hoverAlpha;
            if (hs > 0.6) {
              color = "242,169,34"; // muted warm gold
              alpha *= 0.85;
            }
          }
          if (alpha > 0.015) {
            ctx.fillStyle = `rgba(${color},${Math.min(DOT_MAX_ALPHA, alpha)})`;
            ctx.fillRect(x, y, DOT, DOT);
          }
        }
      }

      // 3. Border: brightens on hover, orbiting beam on top
      if (e > 0.003) {
        const lg = ctx.createLinearGradient(0, 0, w, 0);
        lg.addColorStop(0, `rgba(217,56,41,${0.85 * e})`);
        lg.addColorStop(1, `rgba(242,169,34,${0.85 * e})`);
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
      }
      const P = 2 * (w + h);
      const beamK = 1 - 0.45 * e;
      // Same direction, slightly different periods: the secondary beam slowly drifts against the primary.
      const head1 = ((t / BEAM_PERIOD_PRIMARY) % 1) * P;
      const head2 = P / 2 + ((t / BEAM_PERIOD_SECONDARY) % 1) * P;
      drawBeam(head1, 120, 0.95 * beamK);
      drawBeam(head2, 70, 0.55 * beamK);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;
      draw(now);
    };
    const start = () => {
      if (raf || !inView || document.hidden) return;
      prev = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const redraw = () => {
      measure();
      draw(performance.now());
    };
    const ro = new ResizeObserver(redraw);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(wrap);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    document.fonts?.ready.then(redraw).catch(() => {});

    measure();
    draw(performance.now());
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduce]);

  const track = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    input.current.x = e.clientX - rect.left;
    input.current.y = e.clientY - rect.top;
    input.current.hasPointer = true;
    input.current.hovered = true;
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      title="Button opens a new tab ↗︎"
      onPointerEnter={track}
      onPointerMove={track}
      onPointerLeave={() => {
        input.current.hovered = false;
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) input.current.focused = true;
      }}
      onBlur={() => {
        input.current.focused = false;
      }}
      className={`group relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-none border-solid px-7 py-3.5 text-[1.2rem] font-bold leading-6 text-white no-underline transition-[transform,border-color] duration-200 focus-visible:outline-white focus-visible:outline-offset-4 active:scale-[0.97] ${
        reduce
          ? "border-[1.5px] border-[#F2A922] bg-[linear-gradient(135deg,#8F2016_0%,#C42F21_55%,#D93829_100%)] hover:border-white"
          : "border border-[rgba(217,56,41,0.45)] bg-[#1A0706] hover:border-[rgba(217,56,41,0.9)]"
      }`}
    >
      {!reduce && (
        <span ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute -inset-px">
          <canvas ref={canvasRef} className="pointer-events-none block h-full w-full" />
        </span>
      )}
      <span className="relative z-10 text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.9)]">
        {/* Protective text mask: sits above the canvas (glow + dots) and below the label */}
        {!reduce && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-5 -inset-y-2.5 -z-10 rounded-full bg-[rgba(18,5,4,0.88)] blur-[6px]"
          />
        )}
        {label}
      </span>
    </a>
  );
}
