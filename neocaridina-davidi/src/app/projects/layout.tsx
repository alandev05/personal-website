import ProjectList from "@/pond/ProjectList";

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ProjectList />
      {children}
    </>
  );
}
