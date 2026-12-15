import type { Metadata } from "next";
import { ABOUT } from "@/data/site";
import Portrait from "@/pond/Portrait";

export const metadata: Metadata = { title: "About" };

/* the letter, on the water; the portrait lies in the shallows beside it (drawn by the pond), or in the letter when there is no room */
export default function About() {
  return (
    <section className="letter" aria-label="About">
      <h2 className="heading">About</h2>
      {ABOUT.paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <p className="links">
        {ABOUT.links.map((l) => (
          <a key={l.href} className="lk" href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label} ↗
          </a>
        ))}
      </p>
      <Portrait />
    </section>
  );
}
