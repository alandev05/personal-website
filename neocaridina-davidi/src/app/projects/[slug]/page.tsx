import type { Metadata } from "next";
import { projectBySlug } from "@/data/site";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  return p ? { title: p.name, description: `${p.tagline}. ${p.summary}` } : {};
}

export default function Project() {
  return null;
}
