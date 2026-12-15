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
      <ul className="bullets">
        {r.bullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
    </Pane>
  );
}
