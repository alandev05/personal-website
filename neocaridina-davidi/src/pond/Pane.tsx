"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePondPane } from "./Pond";

/* the frosted pane that floats on the water on the right */
export default function Pane({
  label,
  closeHref,
  backHref,
  deep = false,
  splashKey,
  children,
  story,
}: {
  label: string;
  closeHref: string;
  /** a back link in the header while the full details are open */
  backHref?: string;
  deep?: boolean;
  /** the pane lands with a splash whenever this changes */
  splashKey: string;
  children: React.ReactNode;
  /** the reading column, beside the side column, in deep mode */
  story?: React.ReactNode;
}) {
  const { setPane, splash } = usePondPane();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    setPane(ref.current);
    return () => setPane(null);
  }, [setPane]);
  useEffect(() => {
    if (ref.current) splash(ref.current);
  }, [splashKey, splash]);

  return (
    <section ref={ref} className={`pane${deep ? " deep" : ""}`} aria-label={label}>
      <div className="pane-head">
        {deep && backHref && (
          <Link href={backHref} className="back" scroll={false}>
            ← Back
          </Link>
        )}
        <Link href={closeHref} className="close" aria-label="Close" scroll={false}>
          ×
        </Link>
      </div>
      <div className="pane-body">
        <div className="side">{children}</div>
        {deep && story}
      </div>
    </section>
  );
}
