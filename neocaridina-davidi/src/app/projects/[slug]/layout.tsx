import { notFound } from "next/navigation";
import { PROJECTS, projectBySlug } from "@/data/site";
import ProjectPane from "@/pond/ProjectPane";

export const dynamicParams = false;
export const generateStaticParams = () => PROJECTS.map((p) => ({ slug: p.slug }));

/* the pane lives in the layout, so opening FULL DETAILS widens the same pane instead of replacing it */
export default async function ProjectLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  return (
    <>
      <ProjectPane project={p} />
      {children}
    </>
  );
}
