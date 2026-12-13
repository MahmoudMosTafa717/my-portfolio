import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

const MICRO_BADGES = [
  {
    label: 'React · Angular',
    positionClass: 'top-[58%] -left-6 lg:-left-10',
  },
  {
    label: 'Node · AI',
    positionClass: 'top-[38%] -right-6 lg:-right-9',
  },
];

const QUAD_VERT_SRC = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

/**
 * Pure hover color-reveal overlay shader:
 * - At idle (uHover == 0), outputs 100% transparent pixels and sleeps at 0% CPU/GPU.
 * - Base monochrome portrait (<picture>) stays permanently mounted underneath,
 *   guaranteeing ZERO reload flash, ZERO brightness/contrast jump, and instant LCP.
 * - On hover, draws only the organic multi-frequency wave portal revealing Mahmoud's
 *   natural warm skin tones & photo colors with premultiplied alpha blending.
 */
const COLOR_PORTAL_FRAG_SRC = `
  precision mediump float;

  uniform sampler2D uTexture;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uTexResolution;

  varying vec2 vUv;

  vec2 getPortraitUV(vec2 uv, vec2 res, vec2 texRes) {
    float canvasAspect = res.x / max(res.y, 1.0);
    float texAspect = texRes.x / max(texRes.y, 1.0);
    vec2 scale = vec2(1.0);
    if (canvasAspect > texAspect) {
      scale.y = texAspect / canvasAspect;
    } else {
      scale.x = canvasAspect / texAspect;
    }
    // Anchor bottom-center to match CSS object-cover object-bottom 1:1
    return vec2((uv.x - 0.5) * scale.x + 0.5, uv.y * scale.y);
  }

  void main() {
    if (uHover <= 0.002) {
      discard;
    }

    float aspectRatio = uResolution.x / max(uResolution.y, 1.0);
    vec2 delta = vec2((vUv.x - uMouse.x) * aspectRatio, vUv.y - uMouse.y);
    float dist = length(delta);

    float radius = 0.36 * uHover;
    // Early-out pixels well outside the wave portal radius
    if (dist > radius + 0.11) {
      discard;
    }

    vec2 uv = getPortraitUV(vUv, uResolution, uTexResolution);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      discard;
    }

    vec4 tex = texture2D(uTexture, uv);
    if (tex.a < 0.01) {
      discard;
    }

    float angle = dist > 0.0001 ? atan(delta.y, delta.x) : 0.0;
    float wave =
      sin(angle * 3.0 + uTime * 2.2) * 0.024 +
      cos(angle * 5.0 - uTime * 1.7) * 0.015 +
      sin(dist * 22.0 - uTime * 3.1) * 0.009;

    float revealMask =
      smoothstep(radius + 0.055, radius - 0.045, dist + wave) *
      smoothstep(0.0, 0.07, uHover);

    float waveRim =
      smoothstep(0.04, 0.0, abs((dist + wave) - radius)) *
      uHover *
      0.22;

    float portalAlpha = clamp(revealMask + waveRim * 0.65, 0.0, 1.0) * tex.a;
    if (portalAlpha <= 0.003) {
      discard;
    }

    float softbox = smoothstep(0.55, 0.0, dist);
    vec3 naturalRgb = clamp(
      tex.rgb * (1.0 + softbox * 0.05 * uHover) + vec3(waveRim * 0.75),
      0.0,
      1.0
    );

    // Premultiplied alpha output for clean compositing over the monochrome <picture>
    gl_FragColor = vec4(naturalRgb * portalAlpha, portalAlpha);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vert || !frag) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);

  gl.deleteShader(vert);
  gl.deleteShader(frag);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function canUseDesktopWebGL() {
  if (typeof window === 'undefined') return false;
  if (prefersReducedMotion()) return false;
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
  return !coarse && window.innerWidth >= 1024;
}

export function WebGLPortrait({
  imageSrc = '/images/Me/portrait-cutout.webp',
  fallbackSrc = '/images/Me/portrait-cutout.png',
  className = '',
}) {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const cachedRectRef = useRef(null);
  const wakeRef = useRef(null);

  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());
  const [webglReady, setWebglReady] = useState(() => canUseDesktopWebGL());

  const isVisibleRef = useRef(true);
  const targetMouseRef = useRef({ x: 0.5, y: 0.62 });
  const mouseRef = useRef({ x: 0.5, y: 0.62 });
  const targetHoverRef = useRef(0);
  const hoverRef = useRef(0);

  const tiltToRef = useRef({ rotateX: null, rotateY: null });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e) => setReducedMotion(e.matches);
    mqMotion.addEventListener('change', onMotionChange);
    return () => mqMotion.removeEventListener('change', onMotionChange);
  }, []);

  // Gentle 3D card tilt on pointer hover only (0% CPU at idle — no infinite float loop)
  useGSAP(
    () => {
      if (reducedMotion || !stageRef.current || !rootRef.current || !canUseDesktopWebGL()) {
        tiltToRef.current = { rotateX: null, rotateY: null };
        return;
      }

      gsap.set(stageRef.current, {
        transformPerspective: 950,
      });

      tiltToRef.current = {
        rotateX: gsap.quickTo(stageRef.current, 'rotateX', {
          duration: 0.55,
          ease: 'power3.out',
        }),
        rotateY: gsap.quickTo(stageRef.current, 'rotateY', {
          duration: 0.55,
          ease: 'power3.out',
        }),
      };
    },
    { scope: rootRef, dependencies: [reducedMotion], revertOnUpdate: true }
  );

  // Lazy hover-driven WebGL color-portal overlay
  useEffect(() => {
    if (reducedMotion || !canUseDesktopWebGL()) {
      setWebglReady(false);
      return undefined;
    }

    const canvas = canvasRef.current;
    const container = rootRef.current;
    if (!canvas || !container) return undefined;

    let cancelled = false;
    let teardownWebGL = null;
    let timerId = null;
    let idleId = null;

    const initWebGL = () => {
      if (cancelled) return;
      const gl = canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: 'default',
      });

      if (!gl) {
        setWebglReady(false);
        return;
      }

      const program = createProgram(gl, QUAD_VERT_SRC, COLOR_PORTAL_FRAG_SRC);
      if (!program) {
        setWebglReady(false);
        return;
      }

      const quadVertices = new Float32Array([
        -1, -1,
        1, -1,
        -1, 1,
        -1, 1,
        1, -1,
        1, 1,
      ]);
      const quadBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, quadVertices, gl.STATIC_DRAW);

      const uniforms = {
        uTexture: gl.getUniformLocation(program, 'uTexture'),
        uMouse: gl.getUniformLocation(program, 'uMouse'),
        uHover: gl.getUniformLocation(program, 'uHover'),
        uTime: gl.getUniformLocation(program, 'uTime'),
        uResolution: gl.getUniformLocation(program, 'uResolution'),
        uTexResolution: gl.getUniformLocation(program, 'uTexResolution'),
      };
      const posAttr = gl.getAttribLocation(program, 'aPosition');

      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      gl.clearColor(0, 0, 0, 0);

      let disposed = false;
      let hasTexture = false;
      const texResolution = { width: 800, height: 1000 };
      const canvasResolution = { width: 1, height: 1 };

      const updateCanvasSize = () => {
        const rect = container.getBoundingClientRect();
        cachedRectRef.current = rect;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = Math.max(1, Math.round(rect.width * dpr));
        const height = Math.max(1, Math.round(rect.height * dpr));

        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        canvasResolution.width = width;
        canvasResolution.height = height;
        gl.viewport(0, 0, width, height);
        gl.clear(gl.COLOR_BUFFER_BIT);
      };

      updateCanvasSize();

      const invalidateRect = () => {
        cachedRectRef.current = null;
      };
      window.addEventListener('scroll', invalidateRect, { passive: true });

      const resizeObserver =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => updateCanvasSize())
          : null;
      if (resizeObserver) {
        resizeObserver.observe(container);
      }

      let triedFallback = false;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        texResolution.width = img.naturalWidth || 800;
        texResolution.height = img.naturalHeight || 1000;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        hasTexture = true;
        if (targetHoverRef.current > 0 && wakeRef.current) {
          wakeRef.current();
        }
      };
      img.onerror = () => {
        if (disposed) return;
        if (!triedFallback && fallbackSrc && imageSrc !== fallbackSrc) {
          triedFallback = true;
          img.src = fallbackSrc;
        } else {
          setWebglReady(false);
        }
      };
      img.src = imageSrc;

      let rafId = 0;
      let lastTime = performance.now();
      const startTime = lastTime;

      const render = (now) => {
        if (disposed) return;
        if (!isVisibleRef.current || !hasTexture) {
          rafId = 0;
          return;
        }

        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const elapsed = (now - startTime) / 1000;

        const mouseLerp = 1 - Math.pow(1 - 0.14, dt * 60);
        const hoverLerp = 1 - Math.pow(1 - 0.085, dt * 60);

        mouseRef.current.x += (targetMouseRef.current.x - mouseRef.current.x) * mouseLerp;
        mouseRef.current.y += (targetMouseRef.current.y - mouseRef.current.y) * mouseLerp;
        hoverRef.current += (targetHoverRef.current - hoverRef.current) * hoverLerp;

        gl.clear(gl.COLOR_BUFFER_BIT);

        if (targetHoverRef.current === 0 && hoverRef.current < 0.004) {
          hoverRef.current = 0;
          rafId = 0;
          return;
        }

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);

        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
        gl.enableVertexAttribArray(posAttr);
        gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);

        gl.uniform1i(uniforms.uTexture, 0);
        gl.uniform2f(uniforms.uMouse, mouseRef.current.x, mouseRef.current.y);
        gl.uniform1f(uniforms.uHover, hoverRef.current);
        gl.uniform1f(uniforms.uTime, elapsed);
        gl.uniform2f(uniforms.uResolution, canvasResolution.width, canvasResolution.height);
        gl.uniform2f(uniforms.uTexResolution, texResolution.width, texResolution.height);

        gl.drawArrays(gl.TRIANGLES, 0, 6);

        rafId = requestAnimationFrame(render);
      };

      const startLoop = () => {
        if (!disposed && !rafId && isVisibleRef.current && hasTexture) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(render);
        }
      };

      const intersectionObserver =
        typeof IntersectionObserver !== 'undefined'
          ? new IntersectionObserver(
              (entries) => {
                const visible = Boolean(entries[0]?.isIntersecting);
                isVisibleRef.current = visible;
                if (!visible && rafId) {
                  cancelAnimationFrame(rafId);
                  rafId = 0;
                } else if (visible && targetHoverRef.current > 0) {
                  startLoop();
                }
              },
              { threshold: 0.05 }
            )
          : null;

      if (intersectionObserver) {
        intersectionObserver.observe(container);
      }

      wakeRef.current = startLoop;
      if (targetHoverRef.current > 0) {
        startLoop();
      }

      teardownWebGL = () => {
        disposed = true;
        wakeRef.current = null;
        window.removeEventListener('scroll', invalidateRect);
        if (rafId) cancelAnimationFrame(rafId);
        if (resizeObserver) resizeObserver.disconnect();
        if (intersectionObserver) intersectionObserver.disconnect();
        img.onload = null;
        img.onerror = null;
        gl.deleteTexture(texture);
        gl.deleteBuffer(quadBuffer);
        gl.deleteProgram(program);
      };
    };

    const scheduleInit = () => {
      if (cancelled || teardownWebGL || idleId !== null || timerId !== null) return;
      if ('requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(initWebGL, { timeout: 400 });
      } else {
        timerId = window.setTimeout(initWebGL, 60);
      }
    };

    // Warm up WebGL on first pointer movement so page reload never stalls on shader compile
    window.addEventListener('pointermove', scheduleInit, { once: true, passive: true });
    container.addEventListener('pointerenter', scheduleInit, { once: true, passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener('pointermove', scheduleInit);
      container.removeEventListener('pointerenter', scheduleInit);
      if (idleId !== null && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      teardownWebGL?.();
    };
  }, [imageSrc, fallbackSrc, reducedMotion]);

  const handlePointerEnter = (e) => {
    if (rootRef.current) {
      cachedRectRef.current = rootRef.current.getBoundingClientRect();
    }
    updatePointer(e.clientX, e.clientY, true);
  };

  const updatePointer = (clientX, clientY, snap = false) => {
    const el = rootRef.current;
    if (!el) return;
    const rect = cachedRectRef.current || (cachedRectRef.current = el.getBoundingClientRect());
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, 1 - (clientY - rect.top) / rect.height));
    targetMouseRef.current.x = nx;
    targetMouseRef.current.y = ny;
    if (snap && hoverRef.current < 0.02) {
      mouseRef.current.x = nx;
      mouseRef.current.y = ny;
    }
    targetHoverRef.current = 1;
    if (wakeRef.current) wakeRef.current();

    if (!reducedMotion && tiltToRef.current.rotateX && tiltToRef.current.rotateY) {
      const tiltX = (ny - 0.5) * 4.4;
      const tiltY = (nx - 0.5) * 4.4;
      tiltToRef.current.rotateX(tiltX);
      tiltToRef.current.rotateY(tiltY);
    }
  };

  const handlePointerMove = (e) => {
    updatePointer(e.clientX, e.clientY, false);
  };

  const handlePointerDown = (e) => {
    updatePointer(e.clientX, e.clientY, true);
  };

  const handlePointerLeave = () => {
    targetHoverRef.current = 0;
    cachedRectRef.current = null;
    if (wakeRef.current) wakeRef.current();
    if (tiltToRef.current.rotateX && tiltToRef.current.rotateY) {
      tiltToRef.current.rotateX(0);
      tiltToRef.current.rotateY(0);
    }
  };

  return (
    <div
      ref={rootRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className={`relative mx-auto w-full max-w-[260px] sm:max-w-[300px] lg:max-w-[330px] aspect-[4/5] select-none overflow-visible touch-pan-y ${className}`}
    >
      {/* Floating Studio Stage (pedestal + pop-out portrait locked seamlessly at bottom edge) */}
      <div ref={stageRef} className="relative h-full w-full overflow-visible">
        {/* Lower Pedestal Backdrop (head & upper shoulders pop out above top-[24%]) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[24%] bottom-0 inset-x-0 z-0 rounded-[1.75rem] border border-zinc-200/90 bg-gradient-to-b from-zinc-100 via-zinc-200/75 to-zinc-300/60 shadow-xl dark:border-white/10 dark:from-zinc-900 dark:via-zinc-900/90 dark:to-zinc-950 overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.9),transparent_70%)] dark:bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.14),transparent_72%)]" />

          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(113, 113, 122, 0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(113, 113, 122, 0.28) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          <span className="absolute bottom-3 left-3.5 font-mono text-[10px] tracking-[0.18em] text-zinc-500/80 dark:text-zinc-400/70">
            CAI // 30°N
          </span>
          <span className="absolute top-3.5 right-3.5 h-1.5 w-1.5 rounded-full bg-zinc-900/45 dark:bg-white/55" />
        </div>

        {/* Portrait Layer — monochrome <picture> is permanently mounted (zero reload glitch); WebGL color wave overlays on hover */}
        <div className="absolute inset-0 z-10 rounded-b-[1.75rem] overflow-hidden">
          <picture className="relative z-10 block h-full w-full">
            <source
              media="(max-width: 1023px)"
              srcSet="/images/Me/portrait-cutout-mobile.webp"
              type="image/webp"
            />
            <source srcSet={imageSrc} type="image/webp" />
            <img
              src={fallbackSrc}
              alt="Developer monochrome studio portrait"
              width="640"
              height="800"
              loading="eager"
              decoding="async"
              className="h-full w-full object-cover object-bottom grayscale contrast-[1.06] select-none"
              draggable={false}
            />
          </picture>

          {!reducedMotion && webglReady && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 block h-full w-full"
            />
          )}
        </div>
      </div>

      {/* Sleek Monochrome Pedestal Edge Micro-Badges */}
      {MICRO_BADGES.map((badge) => (
        <div
          key={badge.label}
          aria-hidden="true"
          className={`portrait-micro-badge pointer-events-none hidden sm:flex absolute ${badge.positionClass} z-20 items-center gap-2 rounded-full border border-zinc-200/90 bg-white/95 px-3 py-1.5 text-[11px] font-medium tracking-wide text-zinc-800 shadow-lg dark:border-white/15 dark:bg-zinc-900/95 dark:text-zinc-100`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-white" />
          <span className="whitespace-nowrap">{badge.label}</span>
        </div>
      ))}
    </div>
  );
}

export default WebGLPortrait;
