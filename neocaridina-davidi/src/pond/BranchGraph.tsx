"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useState } from "react";
import { EXPERIENCE, type Role } from "@/data/site";

/*
 * Experience as a git history, newest first. Life is the trunk (main). Each role branches off the line it
 * grew out of (school off main; what I built or interned at while a student, off school) and merges back
 * into it when it ended. While a summer internship runs, school is on hold: its line goes dashed.
 * You open a role from its branch tag; the lines only show.
 */

const TRUNK = "main";
/* a role still under way (no end, or an end still to come) is an open branch */
const TODAY = (() => { const d = new Date(); return d.getFullYear() + (d.getMonth() + (d.getDate() - 1) / 31) / 12; })();
const isOpen = (r: Role) => r.to == null || r.to > TODAY;
const parentOf = (r: Role) => r.parent ?? TRUNK;
const COLORS = ["#f2c27a", "#ec7a48", "#8fd6bc", "#e59ab0", "#9fb4ff"];
const LANE = 22, X0 = 8, NODE = 9, BEND = 14;
const H_TIP = 50, H_EVENT = 22, H_ROOT = 32;

type Row =
  | { kind: "tip"; role: Role; lane: number; color: string }
  | { kind: "fork" | "merge"; role: Role; lane: number; color: string }
  | { kind: "head" | "root" };

function layout() {
  const branches = EXPERIENCE;
  const depth = (r: Role): number => (parentOf(r) === TRUNK ? 1 : 1 + depth(EXPERIENCE.find((p) => p.slug === parentOf(r))!));

  /* events, newest first: open branches end at the top; a finished one shows its merge, then its tip.
     At the same moment, a new branch sits above one that just merged: it is the newer event. */
  type Ev = { t: number; rank: number; kind: "tip" | "fork" | "merge"; role: Role };
  const evs: Ev[] = [];
  branches.forEach((r, i) => {
    if (isOpen(r)) evs.push({ t: Infinity, rank: i, kind: "tip", role: r });
    else {
      evs.push({ t: r.to!, rank: 1, kind: "merge", role: r });
      evs.push({ t: r.to! - 1e-6, rank: 1, kind: "tip", role: r });
    }
    evs.push({ t: r.from, rank: 0, kind: "fork", role: r });
  });
  evs.sort((a, b) => b.t - a.t || a.rank - b.rank);

  /* lanes: a branch sits right of the line it grew from, in the lowest lane free for all the rows it spans */
  const span = new Map<string, [number, number]>();
  evs.forEach((e, i) => {
    const s = span.get(e.role.slug) ?? [i, i];
    span.set(e.role.slug, [Math.min(s[0], i), Math.max(s[1], i)]);
  });
  const lanes = new Map<string, number>([[TRUNK, 0]]), used: [number, number, number][] = [];
  const colors = new Map<string, string>();
  branches.forEach((r, i) => colors.set(r.slug, COLORS[i % COLORS.length]));
  [...branches].sort((a, b) => depth(a) - depth(b) || a.from - b.from).forEach((r) => {
    const [a, b] = span.get(r.slug)!;
    let lane = lanes.get(parentOf(r))! + 1;
    while (used.some(([l, ua, ub]) => l === lane && !(b < ua || a > ub))) lane++;
    used.push([lane, a, b]);
    lanes.set(r.slug, lane);
  });

  /* a fork or merge is a node on the parent's line, in the branch's colour */
  const rows: Row[] = [
    ...evs.map((e) => ({ kind: e.kind, role: e.role, lane: lanes.get(e.kind === "tip" ? e.role.slug : parentOf(e.role))!, color: colors.get(e.role.slug)! })),
    { kind: "root" },
  ];
  /* main's head goes after the open branches' tips, so it reads as the line they grew from */
  rows.splice(rows.filter((r) => r.kind === "tip" && isOpen(r.role)).length, 0, { kind: "head" });

  const ys: number[] = [];
  let y = 0;
  rows.forEach((r) => {
    const h = r.kind === "tip" || r.kind === "head" ? H_TIP : r.kind === "root" ? H_ROOT : H_EVENT;
    ys.push(y + h / 2);
    y += h;
  });
  return { rows, ys, height: y, laneCount: Math.max(...lanes.values()) + 1, lanes, colors };
}

const L = layout();
const lx = (lane: number) => X0 + lane * LANE;

export default function BranchGraph() {
  const open = useSelectedLayoutSegment();
  const [hot, setHot] = useState<string | null>(null);
  const { rows, ys, height, laneCount } = L;
  const width = lx(laneCount - 1) + X0 + 4;
  const rowOf = (slug: string, kind: Row["kind"]) => rows.findIndex((r) => r.kind === kind && ("role" in r ? r.role.slug === slug : slug === TRUNK));

  /* each branch's line: out of its parent at the fork, up its own lane, and back into the parent at the merge.
     Its own stretch of lane is split where a child it waits on runs (dashed: on hold). */
  const paths = EXPERIENCE.map((r) => {
    const x = lx(L.lanes.get(r.slug)!), px = lx(L.lanes.get(parentOf(r))!);
    const fork = ys[rowOf(r.slug, "fork")], m = rowOf(r.slug, "merge");
    const top = m >= 0 ? ys[m] + BEND : ys[rowOf(r.slug, "tip")], bottom = fork - BEND;
    const bends = `M ${px} ${fork} L ${x} ${bottom}` + (m >= 0 ? ` M ${x} ${top} L ${px} ${ys[m]}` : "");
    /* stretches of this lane that are on hold, as [top, bottom] in y */
    const holds = EXPERIENCE.filter((c) => c.away && parentOf(c) === r.slug).map((c) => [ys[rowOf(c.slug, "merge")], ys[rowOf(c.slug, "fork")]] as const);
    const cuts = [top, ...holds.flat(), bottom].sort((a, b) => a - b);
    const segs: { y1: number; y2: number; dashed: boolean }[] = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const y1 = cuts[i], y2 = cuts[i + 1];
      if (y2 > y1) segs.push({ y1, y2, dashed: holds.some(([a, b]) => y1 >= a && y2 <= b) });
    }
    return { slug: r.slug, bends, x, segs, color: L.colors.get(r.slug)! };
  });
  const lit = (slug: string) => hot === slug || open === slug;

  return (
    <section className="branches" aria-label="Experience">
      <h2 className="heading">Experience</h2>
      <div className="graph" style={{ height, ["--lanes" as string]: width + "px" }}>
        <svg width={width} height={height} aria-hidden="true">
          <line x1={lx(0)} x2={lx(0)} y1={ys[rowOf(TRUNK, "head")]} y2={ys[rowOf(TRUNK, "root")]} stroke="#f3ece0" strokeOpacity={0.55} strokeWidth={2} />
          {paths.map((p) => {
            const w = lit(p.slug) ? 3 : 2, o = lit(p.slug) || !(hot || open) ? 1 : 0.4;
            return (
              <g key={p.slug} stroke={p.color} strokeWidth={w} strokeOpacity={o} fill="none" strokeLinejoin="round">
                <path d={p.bends} />
                {p.segs.map((g, i) => (
                  <line key={i} x1={p.x} x2={p.x} y1={g.y1} y2={g.y2} strokeDasharray={g.dashed ? "2 5" : undefined} strokeOpacity={g.dashed ? o * 0.7 : o} />
                ))}
              </g>
            );
          })}
          {rows.map((r, i) => {
            const x = "lane" in r ? lx(r.lane) : lx(0);
            const c = "color" in r ? r.color : "#f3ece0";
            const big = r.kind === "tip" || r.kind === "head";
            return <rect key={i} x={x - (big ? NODE : 7) / 2} y={ys[i] - (big ? NODE : 7) / 2} width={big ? NODE : 7} height={big ? NODE : 7} fill={big ? c : "#0f3533"} stroke={c} strokeWidth={big ? 0 : 2} />;
          })}
        </svg>
        <ol>
          {rows.map((r, i) => {
            const style = { top: ys[i] };
            if (r.kind === "tip") {
              const on = open === r.role.slug;
              return (
                <li key={i} className={`tip${on ? " on" : ""}`} style={{ ...style, ["--c" as string]: r.color }}>
                  <Link
                    href={on ? "/experience" : `/experience/${r.role.slug}`}
                    scroll={false}
                    aria-current={on ? "page" : undefined}
                    onMouseEnter={() => setHot(r.role.slug)}
                    onMouseLeave={() => setHot(null)}
                    onFocus={() => setHot(r.role.slug)}
                    onBlur={() => setHot(null)}
                  >
                    <span className="tag">{r.role.slug}</span>
                    <span className="msg">
                      <span className="org">{r.role.org}</span>
                      <span className="when">
                        {r.role.role} · {r.role.dates}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            }
            if (r.kind === "head") {
              return (
                <li key={i} className="tip head" style={{ ...style, ["--c" as string]: "#f3ece0" }}>
                  <span className="tag">main</span>
                  <span className="msg">
                    <span className="org">Alan</span>
                    <span className="when">Boston, MA · now</span>
                  </span>
                </li>
              );
            }
            /* forks and merges are just nodes on the line; only the very first commit is captioned */
            if (r.kind !== "root") return null;
            return (
              <li key={i} className="event" style={style}>
                initial commit · Jul 2005
              </li>
            );
          })}
        </ol>
        <p className="legend" style={{ top: height + 6 }}>
          <svg width="16" height="10" aria-hidden="true"><line x1="8" x2="8" y1="0" y2="10" stroke="currentColor" strokeWidth="2" strokeDasharray="2 3" /></svg>
          school on hold: away for a summer internship
        </p>
      </div>
    </section>
  );
}
