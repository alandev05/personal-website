"use client";

import type { Role } from "@/data/site";
import Pane from "./Pane";

export default function RolePane({ role: r }: { role: Role }) {
  return (
    <Pane label="Experience" closeHref="/experience" splashKey={r.slug}>
      <p className="kicker">{r.dates}</p>
      <h2 className="title">{r.org}</h2>
      <p className="sub">
        {r.role} · {r.place}
      </p>
      {r.bullets.length > 0 && (
        <ul className="bullets">
          {r.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
      {r.terms && r.terms.length > 0 && (
        <section className="terms">
          <p className="row-label">Coursework</p>
          {r.terms.map((t) => (
            <div key={t.term} className="term">
              <p className="term-name">{t.term}</p>
              <ul>
                {t.courses.map((c) => (
                  <li key={c.code}>
                    <span className="code">{c.code}</span>
                    <span>{c.title}</span>
                    {c.instructors && <span className="instructors">{c.instructors.join(" &\n")}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </Pane>
  );
}
