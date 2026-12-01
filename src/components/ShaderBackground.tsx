import { useEffect, useRef } from "react";

/**
 * Full-page background (fixed behind all content): a domain-warped fluid mesh gradient (crimson / teal / gold on obsidian)
 * overlaid with an architectural grid and nested "viewport frames" at the classic
 * 320 / 768 / 1280px breakpoints. The frames breathe on their own and flex with the
 * pointer position and page scroll — a visual metaphor for responsive layout.
 * The layer is fully vibrant over the hero and dims to ~18% as the page scrolls into
 * the content sections, keeping all copy above WCAG AA contrast.
 */

const BREAKPOINTS = [320, 768, 1280] as const;
const MIN_OPACITY = 0.18;
const LABEL_COLORS = ["#F2A922", "#5FCBDD", "#FF7F70"] as const;

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;     // CSS pixels
uniform float uDpr;
uniform float uTime;
uniform vec2  uMouse;   // CSS pixels, origin top-left
uniform float uScroll;  // scrollY in CSS pixels
uniform vec3  uHw;      // half widths of the three breakpoint frames

const vec3 BASE    = vec3(0.0431, 0.0588, 0.0902);   // #0B0F17
const vec3 CRIMSON = vec3(0.8510, 0.2196, 0.1608);   // #D93829
const vec3 TEAL    = vec3(0.1020, 0.5412, 0.6157);   // #1A8A9D
const vec3 GOLD    = vec3(0.9490, 0.6627, 0.1333);   // #F2A922

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.02 + vec2(7.3, 3.1);
    a *= 0.5;
  }
  return v;
}

// One dashed breakpoint frame edge (drawn on both sides of the centre line).
vec3 frameEdge(float hw, vec3 color, float dx, float y, float prox) {
  float d = abs(dx - hw);
  float core = exp(-d * d / (2.0 * 0.85 * 0.85));
  float halo = exp(-d / 16.0) * 0.10;
  float dash = 0.4 + 0.6 * step(0.5, fract((y + uScroll * 0.3) / 14.0));
  float strength = (0.34 + 0.5 * prox) * core * dash + halo * (0.6 + prox);
  return color * strength;
}

void main() {
  vec2 res = uRes;
  vec2 px = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 uv = px / res;
  float asp = res.x / res.y;
  vec2 m = uMouse / res;

  // ---- Fluid mesh gradient (domain warping) ----
  vec2 p = vec2(uv.x * asp, uv.y) * 1.25;
  float t = uTime * 0.05;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(
    fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 1.4 + (m - 0.5) * 0.7),
    fbm(p + 3.0 * q + vec2(8.3, 2.8) - t * 1.2 + uScroll * 0.0006)
  );
  float f = fbm(p + 3.0 * r);

  vec3 fluid = BASE;
  fluid = mix(fluid, TEAL,    smoothstep(0.25, 0.80, q.x) * 0.95);
  fluid = mix(fluid, CRIMSON, smoothstep(0.40, 0.88, r.y) * 0.90);
  fluid = mix(fluid, GOLD,    smoothstep(0.60, 1.00, f * r.x * 1.7) * 0.75);

  // Keep it unobtrusive: lift only a fraction above the obsidian base.
  vec3 col = BASE + (fluid - BASE) * 0.30;

  // Soft pointer light.
  float md = distance(px, uMouse);
  float prox = exp(-md * md / (2.0 * 240.0 * 240.0));
  col += vec3(0.10, 0.07, 0.04) * prox * 0.55;

  // Calmer on the left, where the headline sits.
  col = mix(BASE, col, mix(0.45, 1.0, smoothstep(0.05, 0.75, uv.x)));

  // ---- Architectural grid ----
  vec2 gp = vec2(px.x - res.x * 0.5, px.y + uScroll * 0.2);
  vec2 gd = abs(fract(gp / 32.0 + 0.5) - 0.5) * 32.0;
  float minor = 1.0 - smoothstep(0.0, 1.1, min(gd.x, gd.y));
  vec2 gm = abs(fract(gp / 128.0 + 0.5) - 0.5) * 128.0;
  float major = 1.0 - smoothstep(0.0, 1.3, min(gm.x, gm.y));
  vec3 gridCol = vec3(0.62, 0.80, 0.90);
  col += gridCol * (minor * (0.018 + 0.05 * prox) + major * (0.03 + 0.08 * prox));

  // ---- Breakpoint frames ----
  float dx = abs(px.x - res.x * 0.5);
  float vf = smoothstep(0.0, 0.12, uv.y);
  vec3 lines = vec3(0.0);
  lines += frameEdge(uHw.x, GOLD,                        dx, px.y, prox);
  lines += frameEdge(uHw.y, vec3(0.30, 0.78, 0.86),      dx, px.y, prox);
  lines += frameEdge(uHw.z, vec3(1.00, 0.45, 0.38),      dx, px.y, prox);
  col += lines * vf;

  // Dither to avoid banding.
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("Shader compile failed:", gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function halfWidths(t: number, mxN: number, scrollN: number): [number, number, number] {
  const hw = BREAKPOINTS.map((bp, i) => {
    const breathe = 0.03 * Math.sin(t * 0.5 + i * 1.9);
    // Small frame narrows while the large frames widen (and vice-versa) with the pointer.
    const pointer = (mxN - 0.5) * 0.14 * (i - 0.6);
    const scroll = scrollN * 0.05 * (i + 1);
    return (bp / 2) * (1 + breathe + pointer + scroll);
  });
  return [hw[0], hw[1], hw[2]];
}

export default function ShaderBackground() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
    });
    if (!gl) return; // CSS fallback gradient on the wrapper remains visible.

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Shader link failed:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = {
      res: gl.getUniformLocation(program, "uRes"),
      dpr: gl.getUniformLocation(program, "uDpr"),
      time: gl.getUniformLocation(program, "uTime"),
      mouse: gl.getUniformLocation(program, "uMouse"),
      scroll: gl.getUniformLocation(program, "uScroll"),
      hw: gl.getUniformLocation(program, "uHw"),
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;

    let w = 1;
    let h = 1;
    let dpr = 1;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0;
    let inView = true;
    const t0 = performance.now();

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (pointer.tx === 0 && pointer.ty === 0) {
        pointer.x = pointer.tx = w * 0.68;
        pointer.y = pointer.ty = h * 0.42;
      }
    };

    // Dim the whole layer as the user scrolls out of the hero.
    const updateFade = () => {
      const s = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85)));
      const eased = s * s * (3 - 2 * s);
      wrap.style.opacity = String(1 - (1 - MIN_OPACITY) * eased);
    };

    const draw = (now: number) => {
      const t = reduceMotion ? 14 : (now - t0) / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      const scrollY = Math.max(0, window.scrollY);
      const scrollN = Math.min(scrollY / h, 1.5);
      const hw = halfWidths(t, pointer.x / w, scrollN);

      gl.uniform2f(u.res, w, h);
      gl.uniform1f(u.dpr, dpr);
      gl.uniform1f(u.time, t);
      gl.uniform2f(u.mouse, pointer.x, pointer.y);
      gl.uniform1f(u.scroll, scrollY);
      gl.uniform3f(u.hw, hw[0], hw[1], hw[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      updateFade();

      // Live breakpoint labels: show each frame's current width and follow its left edge.
      labelRefs.current.forEach((el, i) => {
        if (!el) return;
        const left = w / 2 - hw[i];
        const visible = left > 8 && left < w - 90;
        const text = `${Math.round(hw[i] * 2)}px`;
        if (el.textContent !== text) el.textContent = text;
        el.style.opacity = visible ? "1" : "0";
        el.style.transform = `translate3d(${left + 8}px, 0, 0)`;
      });
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reduceMotion || raf || !inView || document.hidden) return;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const onPointer = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    // Reduced motion: freeze the animation (one static frame); only the scroll fade keeps working.
    const onScroll = () => {
      if (reduceMotion) updateFade();
    };
    const onMotionChange = () => {
      reduceMotion = motionQuery.matches;
      if (reduceMotion) {
        stop();
        draw(performance.now());
      } else {
        start();
      }
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduceMotion) draw(performance.now());
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(wrap);

    resize();
    draw(performance.now());
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[radial-gradient(60%_50%_at_75%_30%,rgba(26,138,157,0.22),transparent),radial-gradient(50%_45%_at_90%_70%,rgba(217,56,41,0.18),transparent)]"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {BREAKPOINTS.map((bp, i) => (
        <span
          key={bp}
          ref={(el) => {
            labelRefs.current[i] = el;
          }}
          className="absolute bottom-6 left-0 hidden min-w-14 select-none font-mono text-[11px] tabular-nums tracking-wider opacity-0 transition-opacity duration-300 sm:block"
          style={{ color: LABEL_COLORS[i] }}
        >
          {bp}px
        </span>
      ))}
    </div>
  );
}
