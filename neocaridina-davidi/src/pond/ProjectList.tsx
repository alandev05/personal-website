"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { PROJECTS } from "@/data/site";

/* the project names, on the water in the nav's type; the open one turns amber */
export default function ProjectList() {
  const open = useSelectedLayoutSegment();
  return (
    <section className="list" aria-label="Projects">
      <h2 className="heading">Projects</h2>
      <ul>
        {PROJECTS.map((p) => {
          const on = p.slug === open;
          return (
            <li key={p.slug} className={on ? "on" : undefined}>
              <Link href={on ? "/projects" : `/projects/${p.slug}`} scroll={false} aria-current={on ? "page" : undefined}>
                {p.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
