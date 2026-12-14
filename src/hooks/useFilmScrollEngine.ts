import { useEffect, useRef } from 'react';
import { ASSETS } from '../data/products';

declare global {
  interface Window {
    Lenis?: new (options?: {
      duration?: number;
      easing?: (t: number) => number;
      smoothWheel?: boolean;
      autoRaf?: boolean;
    }) => LenisInstance;
    __lenis?: LenisInstance | null;
    __s?: () => {
      sy: number;
      nFrames: number;
      tPour: number;
      shopIn: boolean;
      dF: number;
    };
  }
}

export interface LenisInstance {
  scroll: number;
  raf: (time: number) => void;
  scrollTo: (target: string | number | HTMLElement, options?: { duration?: number; offset?: number }) => void;
  stop: () => void;
  start: () => void;
  destroy: () => void;
}

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const WORKER_SOURCE = `
self.onmessage = async (e) => {
  const { url } = e.data;
  try {
    importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');
  } catch (err) {
    self.postMessage({ error: 'mp4box load failed' });
    return;
  }
  if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    self.postMessage({ error: 'WebCodecs unsupported' });
    return;
  }

  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const buf = await res.arrayBuffer();
    buf.fileStart = 0;

    const mp4 = MP4Box.createFile();
    const oc = new OffscreenCanvas(1600, 900);
    const ctx = oc.getContext('2d');
    let pending = 0;
    let decoder = null;
    let flushed = false;

    const maybeDone = () => {
      if (flushed && pending === 0) {
        self.postMessage({ done: true });
      }
    };

    mp4.onReady = (info) => {
      const track = info.videoTracks[0];
      if (!track) {
        self.postMessage({ error: 'No video track' });
        return;
      }

      let description;
      try {
        const trak = mp4.getTrackById(track.id);
        const entry = trak && trak.mdia && trak.mdia.minf && trak.mdia.minf.stbl && trak.mdia.minf.stbl.stsd.entries[0];
        const box = entry && (entry.avcC || entry.hvcC || entry.vpcC || entry.av1C);
        if (box) {
          const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
          box.write(stream);
          description = new Uint8Array(stream.buffer, 8);
        }
      } catch (_) {}

      decoder = new VideoDecoder({
        output: (frame) => {
          const i = Math.round((frame.timestamp / 1e6) * 25);
          ctx.drawImage(frame, 0, 0, 1600, 900);
          frame.close();
          pending++;
          oc.convertToBlob({ type: 'image/jpeg', quality: 0.88 })
            .then((blob) => {
              self.postMessage({ i, blob });
            })
            .catch(() => {})
            .finally(() => {
              pending--;
              maybeDone();
            });
        },
        error: () => {},
      });

      const cfg = {
        codec: track.codec,
        codedWidth: track.video.width,
        codedHeight: track.video.height,
      };
      if (description) cfg.description = description;
      decoder.configure(cfg);

      mp4.setExtractionOptions(track.id, null, { nbSamples: 100000 });
      mp4.start();
    };

    mp4.onSamples = (_id, _user, samples) => {
      if (!decoder) return;
      for (const s of samples) {
        try {
          decoder.decode(
            new EncodedVideoChunk({
              type: s.is_sync ? 'key' : 'delta',
              timestamp: (1e6 * s.cts) / s.timescale,
              duration: (1e6 * s.duration) / s.timescale,
              data: s.data,
            })
          );
        } catch (_) {}
      }
      decoder
        .flush()
        .then(() => {
          flushed = true;
          maybeDone();
        })
        .catch(() => {
          flushed = true;
          maybeDone();
        });
    };

    mp4.appendBuffer(buf);
    mp4.flush();
  } catch (err) {
    self.postMessage({ error: String(err) });
  }
};
`;

interface UseFilmScrollEngineOptions {
  paused: boolean;
  onCatalogScrollChange?: (inCatalog: boolean) => void;
}

export function useFilmScrollEngine({ paused, onCatalogScrollChange }: UseFilmScrollEngineOptions) {
  const lenisRef = useRef<LenisInstance | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const l = lenisRef.current;
    if (!l) return;
    if (paused) {
      l.stop();
    } else {
      l.start();
    }
  }, [paused]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const html = document.documentElement;

    const filmEl = document.getElementById('film');
    const canvas = document.getElementById('cf') as HTMLCanvasElement | null;
    const fdf = document.getElementById('fdf');

    const still1 = document.getElementById('still1') as HTMLImageElement | null;
    const loop1 = document.getElementById('loop1') as HTMLVideoElement | null;
    const fd1 = document.getElementById('fd1');
    const wordEl = document.getElementById('word');
    const w1El = wordEl?.querySelector('.w1') as HTMLElement | null;
    const w2El = wordEl?.querySelector('.w2') as HTMLElement | null;

    const still2 = document.getElementById('still2') as HTMLImageElement | null;

    const sipwrap = document.getElementById('sipwrap');
    const still3 = document.getElementById('still3') as HTMLImageElement | null;
    const loop3 = document.getElementById('loop3') as HTMLVideoElement | null;
    const fd3 = document.getElementById('fd3');

    const shopEl = document.getElementById('shop');
    const shopImg = document.getElementById('shopimg') as HTMLImageElement | null;

    const f1 = document.getElementById('f1');
    const f2 = document.getElementById('f2');
    const f3 = document.getElementById('f3');

    const ctx = canvas?.getContext('2d', { willReadFrequently: true }) || null;

    // Load entrance stagger for #f1 .rv
    if (reducedMotion) {
      html.classList.add('go');
    } else {
      const rvItems = f1 ? Array.from(f1.querySelectorAll<HTMLElement>('.rv')) : [];
      rvItems.forEach((el, i) => {
        el.style.transitionDelay = `${0.15 + i * 0.08}s`;
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          html.classList.add('go');
        });
      });
    }
    const failsafeTimer = window.setTimeout(() => {
      html.classList.add('go');
    }, 2500);

    // Geometry state
    let W = window.innerWidth;
    let H = window.innerHeight;
    let MOB = W <= 820 || W / H < 1;
    let E = H * 0.45;
    let S = H * 0.55;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const FOCUS: Record<'s1' | 's2' | 's3' | 's4', number> = {
      s1: 0.5,
      s2: 0.64,
      s3: 0.5,
      s4: 0.5,
    };

    const computeRect = (key: 's1' | 's2' | 's3' | 's4'): Rect => {
      let x: number;
      let y: number;
      let w: number;
      let h: number;

      if (!MOB) {
        let s = Math.max(W / 1920, H / 1080);
        if (key === 's4') {
          s *= 1.12;
        }
        w = 1920 * s;
        h = 1080 * s;
        if (key === 's4') {
          x = clamp(W * 0.5 - 0.5 * w, W - w, 0);
        } else {
          x = (W - w) / 2;
        }
        y = (H - h) / 2;
      } else {
        h = Math.max(H * 0.58, (W * 1.2 * 9) / 16);
        w = (h * 16) / 9;
        y = H - h;
        const focus = FOCUS[key];
        x = clamp(W * 0.5 - focus * w, W - w, 0);
      }

      // 1.4% bleed on every side
      x -= w * 0.014;
      y -= h * 0.014;
      w *= 1.028;
      h *= 1.028;

      return { x, y, w, h };
    };

    const applyRect = (el: HTMLElement | null, r: Rect) => {
      if (!el) return;
      el.style.left = `${r.x}px`;
      el.style.top = `${r.y}px`;
      el.style.width = `${r.w}px`;
      el.style.height = `${r.h}px`;
    };

    const applyFade = (el: HTMLElement | null, r: Rect, wallHex: string) => {
      if (!el) return;
      el.style.top = `${r.y - 2}px`;
      el.style.height = `${r.h * 0.3}px`;
      el.style.background = `linear-gradient(${wallHex}, ${wallHex}00)`;
    };

    let rects = {
      s1: computeRect('s1'),
      s2: computeRect('s2'),
      s3: computeRect('s3'),
      s4: computeRect('s4'),
      f: computeRect('s1'),
    };

    let needsRedraw = true;

    const layout = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      MOB = W <= 820 || W / H < 1;
      E = H * 0.45;
      S = H * 0.55;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      rects = {
        s1: computeRect('s1'),
        s2: computeRect('s2'),
        s3: computeRect('s3'),
        s4: computeRect('s4'),
        f: computeRect('s1'),
      };

      if (canvas) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }

      applyRect(still1, rects.s1);
      applyRect(loop1, rects.s1);
      applyRect(still2, rects.s2);
      applyRect(still3, rects.s3);
      applyRect(loop3, rects.s3);
      applyRect(shopImg, rects.s4);

      if (wordEl) {
        applyRect(wordEl, rects.s1);
        if (w1El) {
          w1El.style.fontSize = `${rects.s1.w * 0.148}px`;
          w1El.style.top = `${rects.s1.h * 0.28}px`;
        }
        if (w2El) {
          w2El.style.fontSize = `${rects.s1.w * 0.122}px`;
          w2El.style.top = `${rects.s1.h * 0.5}px`;
        }
      }

      if (MOB) {
        applyFade(fd1, rects.s1, '#ECE1D5');
        applyFade(fd3, rects.s3, '#E2D2BF');
        if (still1?.parentElement) still1.parentElement.style.background = '#ECE1D5';
        if (shopEl) shopEl.style.background = '#F1E7DD';
        if (fdf) {
          fdf.style.top = `${rects.f.y - 2}px`;
          fdf.style.height = `${rects.f.h * 0.3}px`;
        }
      } else {
        if (still1?.parentElement) still1.parentElement.style.background = 'transparent';
        if (shopEl) shopEl.style.background = 'transparent';
      }

      needsRedraw = true;
    };

    layout();
    window.addEventListener('resize', layout);

    // WebCodecs Frame Cache
    const FA = 50;
    const FB = 104;
    const FP = 178;

    const frames: Array<Blob | undefined> = [];
    let nFrames = 0;
    const bitmapCache = new Map<number, ImageBitmap>();
    const inflight = new Set<number>();
    const LRU_MAX = 40;
    let worker: Worker | null = null;
    let workerUrl: string | null = null;
    let workerFailed = false;

    const touchLru = (idx: number, bmp: ImageBitmap) => {
      if (bitmapCache.has(idx)) {
        bitmapCache.delete(idx);
      }
      bitmapCache.set(idx, bmp);
      while (bitmapCache.size > LRU_MAX) {
        const oldestKey = bitmapCache.keys().next().value;
        if (oldestKey !== undefined) {
          const old = bitmapCache.get(oldestKey);
          bitmapCache.delete(oldestKey);
          try {
            old?.close();
          } catch (_) {}
        }
      }
    };

    const requestBitmap = (idx: number) => {
      if (idx < 0 || idx >= frames.length) return;
      if (bitmapCache.has(idx) || inflight.has(idx)) return;
      const blob = frames[idx];
      if (!blob) return;
      inflight.add(idx);
      createImageBitmap(blob)
        .then((bmp) => {
          inflight.delete(idx);
          touchLru(idx, bmp);
          needsRedraw = true;
        })
        .catch(() => {
          inflight.delete(idx);
        });
    };

    const getFrameBitmap = (idx: number, dir: number): ImageBitmap | null => {
      const clamped = Math.max(0, Math.min(idx, Math.max(0, frames.length - 1)));
      // Prefetch 6 frames ahead in scroll direction
      const step = dir >= 0 ? 1 : -1;
      for (let k = 0; k <= 6; k++) {
        requestBitmap(clamped + k * step);
      }

      // Return nearest decoded bitmap at or before clamped (looking back up to 30 frames)
      for (let back = 0; back <= 30; back++) {
        const candidate = clamped - back;
        if (candidate < 0) break;
        const bmp = bitmapCache.get(candidate);
        if (bmp) {
          touchLru(candidate, bmp);
          return bmp;
        }
      }
      return null;
    };

    if (!reducedMotion && typeof Worker !== 'undefined') {
      try {
        const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
        workerUrl = URL.createObjectURL(blob);
        worker = new Worker(workerUrl);
        worker.onmessage = (ev) => {
          const data = ev.data;
          if (data.error) {
            workerFailed = true;
            return;
          }
          if (typeof data.i === 'number' && data.blob) {
            frames[data.i] = data.blob;
            if (data.i + 1 > nFrames) nFrames = data.i + 1;
            if (data.i <= 12) requestBitmap(data.i);
            needsRedraw = true;
          }
        };
        worker.onerror = () => {
          workerFailed = true;
        };
        worker.postMessage({ url: ASSETS.film });
      } catch (_) {
        workerFailed = true;
      }
    }

    // Lenis setup (if loaded and motion allowed)
    let lenis: LenisInstance | null = null;
    const initLenis = () => {
      if (reducedMotion || lenis || !window.Lenis) return;
      lenis = new window.Lenis({
        duration: 1.25,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        autoRaf: false,
      });
      lenisRef.current = lenis;
      window.__lenis = lenis;
      if (pausedRef.current) lenis.stop();
    };
    initLenis();

    // Smooth anchor links
    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href || href.length < 2) return;
      const dest = document.querySelector(href) as HTMLElement | null;
      if (!dest) return;
      e.preventDefault();
      // Special offset for #s3 when clicking "Shop now" to land at Shop (dissolved)
      const wantShop = target.dataset.toShop === '1';
      if (lenis && !reducedMotion) {
        lenis.scrollTo(dest, { duration: 1.6, offset: wantShop ? S * 0.92 : 0 });
      } else {
        const y = dest.getBoundingClientRect().top + window.scrollY + (wantShop ? S * 0.92 : 0);
        window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    };
    document.addEventListener('click', onAnchorClick);

    // Sample wall color on mobile
    const sampleWallColor = () => {
      if (!MOB || !ctx || !canvas || !filmEl || !fdf) return;
      try {
        const yPx = Math.max(0, Math.min(canvas.height - 2, Math.round((rects.f.y + rects.f.h * 0.07) * dpr)));
        const bandW = Math.max(4, Math.round(canvas.width * 0.1));
        const leftData = ctx.getImageData(0, yPx, bandW, 2).data;
        const rightData = ctx.getImageData(Math.max(0, canvas.width - bandW), yPx, bandW, 2).data;

        let r = 0;
        let g = 0;
        let b = 0;
        let count = 0;

        for (let i = 0; i < leftData.length; i += 8) {
          r += leftData[i];
          g += leftData[i + 1];
          b += leftData[i + 2];
          count++;
        }
        for (let i = 0; i < rightData.length; i += 8) {
          r += rightData[i];
          g += rightData[i + 1];
          b += rightData[i + 2];
          count++;
        }
        if (count > 0) {
          const R = Math.round(r / count);
          const G = Math.round(g / count);
          const B = Math.round(b / count);
          const rgb = `rgb(${R},${G},${B})`;
          filmEl.style.background = rgb;
          fdf.style.background = `linear-gradient(${rgb}, rgba(${R},${G},${B},0))`;
        }
      } catch (_) {}
    };

    // Main animation loop state
    let rafId = 0;
    let lastNow = performance.now();
    const mountTime = lastNow;
    let lastSy = 0;
    let scrollDir = 1;
    let tPour = 0;
    let dF = -1;
    let shopIn = false;
    let sipLoopPlaying = false;
    let heroLoopPlaying = !reducedMotion;
    let lastInCatalog = false;

    const blurTargets: HTMLElement[] = [];
    [f1, f2, f3].forEach((frameEl) => {
      if (!frameEl) return;
      Array.from(frameEl.children).forEach((child) => {
        if (child instanceof HTMLElement) blurTargets.push(child);
      });
    });

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      if (!lenis && !reducedMotion && window.Lenis) {
        initLenis();
      }
      if (lenis) {
        lenis.raf(now);
      }

      const dt = Math.min(0.1, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const sy = lenis ? lenis.scroll : window.scrollY;
      if (Math.abs(sy - lastSy) > 0.2) {
        scrollDir = sy >= lastSy ? 1 : -1;
        lastSy = sy;
      }

      const p1 = clamp(sy / E);
      const s2Top = H + E - sy;
      const arrive = clamp(1 - s2Top / H);
      const s3Top = 2 * H + E - sy;
      const q = clamp(1 - s3Top / H);
      const p3 = clamp(-s3Top / S);

      // Detect if user scrolled into the expanded catalog below #s3
      const pastStory = sy > 3 * H + E + S - 80;
      if (pastStory !== lastInCatalog) {
        lastInCatalog = pastStory;
        onCatalogScrollChange?.(pastStory);
      }

      // Pour clock
      if (arrive > 0.985 && q < 0.02) {
        tPour = clamp(tPour + dt / 2.4);
      } else if (arrive < 0.96) {
        tPour = clamp(tPour - dt / 0.9);
      }

      const live = !reducedMotion && !workerFailed && nFrames > FB + 10;
      const last = Math.max(249, nFrames - 1);

      const fPour = arrive < 0.985 && tPour === 0 ? lerp(FA, FB, easeInOutCubic(arrive)) : FB + tPour * (FP - FB);
      const rawFrame = arrive <= 0 ? p1 * FA : q > 0 ? lerp(fPour, last, easeInOutCubic(q)) : fPour;
      const targetFrame = Math.round(clamp(rawFrame, 0, last));

      const idle = p1 < 0.004 || !live;
      const docked3 = (live && q > 0.995 && nFrames > 245) || (!live && q > 0.5);

      // Show fallback still2 if film cannot play
      if (still2) {
        still2.style.opacity = !live ? '1' : '0';
      }

      // Hero idle state (still1, loop1, fd1)
      if (still1) still1.style.opacity = idle ? '1' : '0';
      if (loop1) {
        loop1.style.opacity = idle && !reducedMotion ? '1' : '0';
        if (idle && !reducedMotion) {
          if (!heroLoopPlaying) {
            loop1.play().catch(() => {});
            heroLoopPlaying = true;
          }
        } else if (heroLoopPlaying) {
          loop1.pause();
          heroLoopPlaying = false;
        }
      }
      if (fd1) fd1.style.opacity = idle ? '1' : '0';

      // Film canvas visibility & drawing
      const showFilm = !idle && !docked3 && !pastStory;
      if (filmEl) {
        filmEl.classList.toggle('on', showFilm);
      }
      if (showFilm && ctx && canvas && (targetFrame !== dF || needsRedraw)) {
        const bmp = getFrameBitmap(targetFrame, scrollDir);
        if (bmp) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(
            bmp,
            rects.f.x * dpr,
            rects.f.y * dpr,
            rects.f.w * dpr,
            rects.f.h * dpr
          );
          if (MOB) sampleWallColor();
          dF = targetFrame;
          needsRedraw = false;
        }
      }

      // Beat 1 rising word "مطحون / بالحجر"
      if (wordEl) {
        const ew = easeOutCubic(seg(p1, 0.3, 1));
        const wo = seg(p1, 0.3, 0.62);
        wordEl.style.opacity = String(wo);
        wordEl.style.transform = `translateY(${(1 - ew) * H * 0.55}px)`;
      }

      // Beat 3 Sip dock handoff & loop3
      if (still3) still3.style.opacity = docked3 ? '1' : '0';
      if (loop3) loop3.style.opacity = docked3 && !reducedMotion ? '1' : '0';
      if (fd3) fd3.style.opacity = docked3 ? '1' : '0';

      if (sipwrap && MOB) {
        sipwrap.style.background = docked3 ? '#E2D2BF' : 'transparent';
      }

      const shouldPlaySip = docked3 && !reducedMotion && p3 < 0.98 && !pastStory;
      if (loop3) {
        if (shouldPlaySip) {
          if (!sipLoopPlaying) {
            try {
              loop3.currentTime = 0;
            } catch (_) {}
            loop3.play().catch(() => {});
            sipLoopPlaying = true;
          }
        } else if (sipLoopPlaying) {
          loop3.pause();
          sipLoopPlaying = false;
        }
      }

      // Beat 3 SIP text drift up as dissolve starts
      if (f3) {
        f3.style.marginTop = `${-seg(p3, 0, 0.6) * H * 0.3}px`;
      }

      // Beat 4 Dissolve (Sip -> Shop)
      const dz = easeInOutCubic(seg(p3, 0.12, 0.78));
      if (sipwrap) {
        sipwrap.style.opacity = String(1 - dz * 0.999);
        sipwrap.style.filter = dz > 0.005 ? `blur(${(dz * 9).toFixed(2)}px)` : 'none';
      }
      if (shopEl) {
        shopEl.style.opacity = String(dz);
      }
      if (shopImg) {
        const blurPx = (1 - dz) * 10;
        const scaleVal = 1 + (1 - dz) * 0.04;
        shopImg.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        shopImg.style.transform = `scale(${scaleVal.toFixed(4)})`;
      }

      // Beat 4 Entrance hysteresis toggle
      if (p3 > 0.55 && !shopIn) {
        shopIn = true;
        shopEl?.classList.add('in', 'live');
      } else if (p3 < 0.35 && shopIn) {
        shopIn = false;
        shopEl?.classList.remove('in', 'live');
      }

      // Text blur-out under the nav (after 2.3s entrance)
      if (!reducedMotion && now - mountTime > 2300) {
        const a = MOB ? 22 : (H * 80) / 900 * 0.9 - Math.max(70, H * 0.13) * 0.35;
        const b = MOB ? 74 : (H * 80) / 900 * 0.9 + Math.max(70, H * 0.13);
        for (let i = 0; i < blurTargets.length; i++) {
          const el = blurTargets[i];
          const top = el.getBoundingClientRect().top;
          const o = seg(top, a, b);
          if (o >= 0.999) {
            if (el.style.opacity !== '') el.style.opacity = '';
            if (el.style.filter !== '') el.style.filter = '';
          } else {
            el.style.opacity = o.toFixed(3);
            el.style.filter = `blur(${((1 - o) * 9).toFixed(2)}px)`;
          }
        }
      }
    };

    window.__s = () => ({
      sy: lenis ? lenis.scroll : window.scrollY,
      nFrames,
      tPour,
      shopIn,
      dF,
    });

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(failsafeTimer);
      window.removeEventListener('resize', layout);
      document.removeEventListener('click', onAnchorClick);
      if (worker) worker.terminate();
      if (workerUrl) URL.revokeObjectURL(workerUrl);
      bitmapCache.forEach((bmp) => {
        try {
          bmp.close();
        } catch (_) {}
      });
      bitmapCache.clear();
      if (lenis) {
        lenis.destroy();
        window.__lenis = null;
      }
    };
  }, [onCatalogScrollChange]);

  const scrollToTarget = (selector: string, offset = 0) => {
    const el = document.querySelector(selector) as HTMLElement | null;
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.5, offset });
    } else {
      const y = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return { scrollToTarget };
}
