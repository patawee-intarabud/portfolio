import { Navbar } from './components/Navbar';
import { Hero, KpiBar } from './components/Hero';
import { Projects } from './components/Projects';
import { Research } from './components/Research';
import { Experience } from './components/Experience';
import { Contact } from './components/Contact';

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <KpiBar />
        <Projects />
        <Research />
        <Experience />
        <Contact />
      </main>
    </>
  );
}
