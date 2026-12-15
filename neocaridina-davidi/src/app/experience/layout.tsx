import BranchGraph from "@/pond/BranchGraph";

export default function ExperienceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BranchGraph />
      {children}
    </>
  );
}
