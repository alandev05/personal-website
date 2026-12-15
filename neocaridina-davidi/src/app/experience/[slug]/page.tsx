import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EXPERIENCE, roleBySlug } from "@/data/site";
import RolePane from "@/pond/RolePane";

export const dynamicParams = false;
export const generateStaticParams = () => EXPERIENCE.map((r) => ({ slug: r.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = roleBySlug((await params).slug);
  return r ? { title: `${r.org}: ${r.role}` } : {};
}

export default async function Role({ params }: { params: Promise<{ slug: string }> }) {
  const r = roleBySlug((await params).slug);
  if (!r) notFound();
  return <RolePane role={r} />;
}
