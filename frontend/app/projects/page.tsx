import { Metadata } from "next";
import Projects from "./components/Projects";
import ProjectBanner from "./components/ProjectBanner";

export const metadata: Metadata = {
  title: "Our Projects",
  description: "Welcome to my website",
};

const ProjectsPage = () => {
  return (
    <>
      <ProjectBanner />
      <Projects />
    </>
  );
};

export default ProjectsPage;
