import SmoothScroll from "@/components/SmoothScroll";
import Backdrop from "@/components/Backdrop";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Experience from "@/components/Experience";
import Series from "@/components/Series";
import Writing from "@/components/Writing";
import { About, Contact } from "@/components/Rest";
import TourBar from "@/components/TourBar";
import AnmolChat from "@/components/AnmolChat";
import AnmolBot from "@/components/AnmolBot";

// Lets scheduled posts appear without a new deploy.
export const revalidate = 300;

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Backdrop />
      <Nav />
      <main>
        <Hero />
        <Work />
        <Experience />
        <Series />
        <Writing />
        <About />
        <Contact />
      </main>
      <TourBar />
      <AnmolBot />
      <AnmolChat />
    </>
  );
}
