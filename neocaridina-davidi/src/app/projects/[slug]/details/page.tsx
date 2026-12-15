import type { Metadata } from "next";
import { projectBySlug } from "@/data/site";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  return p ? { title: `${p.name}: full details`, description: p.story.lede ?? p.summary } : {};
}

export default function ProjectDetails() {
  return null;
}
