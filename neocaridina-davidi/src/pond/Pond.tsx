"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { createScene } from "./engine";
import { PORTRAIT } from "@/data/site";

type Scene = {
  W: number;
  H: number;
  floorDraw: ((g: CanvasRenderingContext2D, o: { vw: number; vh: number }) => void) | null;
  onFrame: ((now: number) => void) | null;
  drop: (x: number, y: number, amt: number, rad: number) => void;
  feed: (x: number, y: number) => void;
  rebuildTitle: () => void;
  destroy: () => void;
};

/* a pane registers itself so the pond can cast its shadow on the floor and ripple out from it when it lands */
const PaneContext = createContext<{ setPane: (el: HTMLElement | null) => void; splash: (el: HTMLElement) => void }>({
  setPane: () => {},
  splash: () => {},
});
export const usePondPane = () => useContext(PaneContext);

const NAV = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
];

export default function Pond({ children, nameFamily, monoFamily }: { children: React.ReactNode; nameFamily: string; monoFamily: string }) {
  const pathname = usePathname() || "/";
  const mainRef = useRef<HTMLElement>(null);
  const pondRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const paneRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef(pathname);
  const lastM = useRef<{ x: number; y: number } | null>(null);
  pathRef.current = pathname;

  useEffect(() => {
    const scene = createScene({
      pondCanvas: pondRef.current,
      glCanvas: glRef.current,
      titleCanvas: titleRef.current,
      nameFamily,
      monoFamily,
    }) as unknown as Scene;
    sceneRef.current = scene;
    if (document.fonts) document.fonts.load(`italic 800 170px ${nameFamily}`).then(() => scene.rebuildTitle()).catch(() => {});

    /* the portrait, pixelated into the pond's own cells, lies in the shallows while About is open */
    const me = new Image();
    let mePix: HTMLCanvasElement | null = null;
    me.src = PORTRAIT.src;
    me.onload = () => { mePix = null; };
    const CROP = PORTRAIT.crop;
    const cropAspect = () => (me.naturalWidth * CROP.w) / (me.naturalHeight * CROP.h);
    const pixMe = (cols: number, rows: number) => {
      const c = document.createElement("canvas");
      c.width = cols; c.height = rows;
      const x = c.getContext("2d")!;
      const iw = me.naturalWidth, ih = me.naturalHeight;
      x.drawImage(me, iw * CROP.x, ih * CROP.y, iw * CROP.w, ih * CROP.h, 0, 0, cols, rows);
      return c;
    };

    scene.floorDraw = (g, o) => {
      const W = o.vw, H = o.vh, cw = Math.max(7, Math.min(10, Math.round(W / 150))), ch = cw + 3;
      const P = paneRef.current, M = mainRef.current;
      if (P && M && W >= 760) {
        const r = P.getBoundingClientRect(), m = M.getBoundingClientRect();
        if (r.width) {
          const x = r.left - m.left + 30, y = r.top - m.top + 50;
          g.save();
          g.fillStyle = "rgba(2,14,14,.28)"; g.fillRect(x, y, r.width, r.height);
          g.fillStyle = "rgba(2,14,14,.14)"; g.fillRect(x - 8, y - 8, r.width + 16, r.height + 16);
          g.restore();
        }
      }
      /* beside the letter, as big as fits right of where it actually ends, at the crop's shape;
         on phones (under 760px) the letter takes the width and the portrait sits inside it instead */
      const letter = W >= 760 && pathRef.current === "/about" ? document.querySelector(".letter") : null;
      const room = letter ? W - (letter.getBoundingClientRect().right - mainRef.current!.getBoundingClientRect().left) - 40 - Math.max(24, W * 0.05) : 0;
      if (letter && room >= 220 && me.complete && me.naturalWidth) {
        const aspect = cropAspect();
        const hpx = Math.min(H - 240, 540, room / aspect);
        const ph = Math.round(hpx / ch), pw = Math.round((ph * ch * aspect) / cw);
        const px = Math.round((W - Math.max(24, W * 0.05) - pw * cw) / cw) * cw, py = Math.round((H * 0.5 - (ph * ch) / 2) / ch) * ch;
        if (!mePix || mePix.width !== pw || mePix.height !== ph) mePix = pixMe(pw, ph);
        g.save();
        g.imageSmoothingEnabled = false; g.globalAlpha = 0.92;
        g.drawImage(mePix, px, py, pw * cw, ph * ch);
        g.globalAlpha = 1; g.fillStyle = "rgba(7,38,36,.18)";
        for (let c = 0; c <= pw; c++) g.fillRect(px + c * cw - 1, py, 1, ph * ch);
        for (let r = 0; r <= ph; r++) g.fillRect(px, py + r * ch - 1, pw * cw, 1);
        g.restore();
      }
    };

    return () => scene.destroy();
  }, [nameFamily, monoFamily]);

  /* only open water ripples: over a word, a button or a pane, the cursor leaves the pond alone */
  const overWater = (e: React.PointerEvent) => e.target === mainRef.current || (e.target as HTMLElement).tagName === "CANVAS";
  const at = (e: React.PointerEvent) => {
    const r = mainRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!overWater(e)) { lastM.current = null; return; }
    const p = at(e), q = lastM.current;
    lastM.current = p;
    if (sceneRef.current && q) sceneRef.current.drop(p.x, p.y, Math.min(0.5, 0.08 + Math.hypot(p.x - q.x, p.y - q.y) * 0.015), 3);
  };
  /* a click or tap on open water feeds the koi; on anything else it leaves the water alone */
  const fedAt = useRef(0);
  const onDown = (e: React.PointerEvent) => {
    const s = sceneRef.current;
    if (!s || e.button !== 0) return;
    if (!overWater(e)) return;
    const p = at(e);
    lastM.current = p; /* a new touch starts its trail here, not from where the last one lifted */
    const now = performance.now();
    if (now - fedAt.current < 400) return;
    fedAt.current = now;
    s.feed(p.x, p.y);
    s.drop(p.x, p.y, 1.6, 5);
  };

  const setPane = useCallback((el: HTMLElement | null) => { paneRef.current = el; }, []);
  /* a card dropped flat onto the water: a faint ripple starts all along its edges, with about a playing card's weight */
  const splash = useCallback((el: HTMLElement) => {
    const s = sceneRef.current, M = mainRef.current;
    if (!s || !M) return;
    const r = el.getBoundingClientRect(), m = M.getBoundingClientRect();
    const x0 = r.left - m.left, y0 = r.top - m.top, x1 = x0 + r.width, y1 = y0 + r.height, step = 14, amt = 0.1;
    for (let x = x0; x <= x1; x += step) { s.drop(x, y0, amt, 1.5); s.drop(x, y1, amt, 1.5); }
    for (let y = y0 + step; y < y1; y += step) { s.drop(x0, y, amt, 1.5); s.drop(x1, y, amt, 1.5); }
  }, []);

  const section = pathname.split("/")[1] || "";
  const heroHidden = pathname.endsWith("/details");

  return (
    <PaneContext.Provider value={{ setPane, splash }}>
      <main ref={mainRef} className={`pond on-${section || "home"}`} onPointerDown={onDown} onPointerMove={onMove} onPointerLeave={() => { lastM.current = null; }}>
        <canvas ref={pondRef} className="layer" aria-hidden="true" />
        <canvas ref={glRef} className="layer gl" aria-hidden="true" />
        <div className={`hero${heroHidden ? " away" : ""}`}>
          <h1 className="sr-only">Alan Nguyen</h1>
          <canvas ref={titleRef} className="name" aria-hidden="true" />
        </div>
        {children}
        <nav aria-label="Primary" className="nav">
          {NAV.map((n) => {
            const on = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <Link key={n.href} href={on ? "/" : n.href} className={on ? "on" : undefined} aria-current={on ? "page" : undefined}>
                {n.label}
              </Link>
            );
          })}
        </nav>
      </main>
    </PaneContext.Provider>
  );
}
