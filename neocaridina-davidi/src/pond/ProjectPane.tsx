"use client";

import Image from "next/image";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useState } from "react";
import type { Project } from "@/data/site";
import Pane from "./Pane";

const yt = (id: string, q: string) => `https://i.ytimg.com/vi/${id}/${q}.jpg`;

export default function ProjectPane({ project: p }: { project: Project }) {
  const deep = useSelectedLayoutSegment() === "details";
  return <ProjectPaneInner key={p.slug} project={p} deep={deep} />;
}

function ProjectPaneInner({ project: p, deep }: { project: Project; deep: boolean }) {
  const [mi, setMi] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cur = p.media[mi];
  const videos = p.media.flatMap((m) => ("video" in m ? [{ label: "Video", href: `https://www.youtube.com/watch?v=${m.video}` }] : []));
  const links = [...videos, ...p.links];
  const base = `/projects/${p.slug}`;

  const story = (
    <article className="story">
      <p className="lede">{p.story.lede ?? p.tagline}</p>
      {p.story.paragraphs.map((q, i) => (
        <p key={i} className={q.startsWith("PLACEHOLDER") ? "placeholder" : undefined}>
          {q}
        </p>
      ))}
    </article>
  );

  return (
    <Pane label="Projects" closeHref="/projects" backHref={base} deep={deep} splashKey={p.slug} story={story}>
      {p.award && <p className="kicker">{p.award}</p>}
      <h2 className="title">{p.name}</h2>
      <p className="sub">{p.tagline}</p>
      {p.event && <p className="meta event">{p.event}</p>}

      {cur && (
        <div className="media">
          {"video" in cur ? (
            playing ? (
              <iframe
                src={`https://www.youtube.com/embed/${cur.video}?autoplay=1&rel=0`}
                title={`${p.name} demo video`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button type="button" className="play" onClick={() => setPlaying(true)} aria-label={`Play the ${p.name} demo video`}>
                <Image src={yt(cur.video, "hqdefault")} alt="" fill sizes="(max-width: 760px) 100vw, 470px" />
                <span className="play-dot">▶</span>
              </button>
            )
          ) : (
            <a href={cur.image} target="_blank" rel="noopener noreferrer">
              <Image src={cur.image} alt={cur.alt} fill sizes="(max-width: 760px) 100vw, 470px" />
            </a>
          )}
        </div>
      )}
      {p.media.length > 1 && (
        <div className="thumbs">
          {p.media.map((m, i) => (
            <button
              type="button"
              key={i}
              className={i === mi ? "on" : undefined}
              onClick={() => { setMi(i); setPlaying(false); }}
              aria-label={"video" in m ? "Demo video" : m.alt}
            >
              <Image src={"video" in m ? yt(m.video, "mqdefault") : m.image} alt="" fill sizes="76px" />
              {"video" in m && <span className="play-dot sm">▶</span>}
            </button>
          ))}
        </div>
      )}

      {deep ? (
        <>
          {p.story.stack && p.story.stack.length > 0 && (
            <p className="row">
              <span className="row-label">Made with</span>
              {p.story.stack.map((k) => (
                <span key={k} className="chip">{k}</span>
              ))}
            </p>
          )}
        </>
      ) : (
        <p className="body">{p.summary}</p>
      )}

      {links.length > 0 && (
        <p className="links">
          {links.map((l) => (
            <a key={l.href} className="lk" href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label} ↗
            </a>
          ))}
        </p>
      )}
      {p.team.length > 0 && (
        <p className="row">
          <span className="row-label">Built with</span>
          {p.team.map((m) =>
            m.href ? (
              <a key={m.name} className="lk" href={m.href} target="_blank" rel="noopener noreferrer">{m.name}</a>
            ) : (
              <span key={m.name}>{m.name}</span>
            ),
          )}
        </p>
      )}
      {!deep && (
        <Link href={`${base}/details`} className="details" scroll={false}>
          Full details →
        </Link>
      )}
    </Pane>
  );
}
