"use client";
import { useEffect, useRef } from "react";
import { PORTRAIT } from "@/data/site";

/* On narrow screens the floor has no room beside the letter, so the portrait comes into it:
   the same photo, pixelated into cells about the pond's size, under the same faint grid. */
const CELL = 9;

export default function Portrait() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const img = new Image();
    const { crop } = PORTRAIT;
    const draw = () => {
      if (!img.naturalWidth || !cv.clientWidth) return;
      const w = cv.clientWidth, cols = Math.max(8, Math.round(w / CELL));
      const cell = w / cols, aspect = (img.naturalWidth * crop.w) / (img.naturalHeight * crop.h);
      const rows = Math.round(w / aspect / cell), dpr = window.devicePixelRatio || 1;
      cv.style.height = `${rows * cell}px`;
      cv.width = Math.round(w * dpr); cv.height = Math.round(rows * cell * dpr);
      const small = document.createElement("canvas");
      small.width = cols; small.height = rows;
      small.getContext("2d")!.drawImage(img, img.naturalWidth * crop.x, img.naturalHeight * crop.y, img.naturalWidth * crop.w, img.naturalHeight * crop.h, 0, 0, cols, rows);
      const g = cv.getContext("2d")!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.imageSmoothingEnabled = false;
      g.globalAlpha = 0.92; g.drawImage(small, 0, 0, cols * cell, rows * cell);
      g.globalAlpha = 1; g.fillStyle = "rgba(7,38,36,.18)";
      for (let c = 1; c < cols; c++) g.fillRect(Math.round(c * cell) - 1, 0, 1, rows * cell);
      for (let r = 1; r < rows; r++) g.fillRect(0, Math.round(r * cell) - 1, cols * cell, 1);
    };
    img.onload = draw;
    img.src = PORTRAIT.src;
    const ro = new ResizeObserver(draw);
    ro.observe(cv);
    return () => ro.disconnect();
  }, []);
  return <canvas ref={ref} className="portrait" role="img" aria-label={PORTRAIT.alt} />;
}
