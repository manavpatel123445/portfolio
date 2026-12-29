import { developer } from "@/data/game-developer";
import Show from "./show";

export default function V11Page() {
  return (
    <>
      <header className="v11-bar">
        <a href="#top" className="v11-me">{developer.name}</a>
        <nav aria-label="Page">
          <a href="#skills" className="v11-far">Skills</a><a href="#experience" className="v11-far">Experience</a>
          {developer.resume && <a href={developer.resume}>Resume</a>}
          <a href="#contact" className="v11-button small">Contact</a>
        </nav>
      </header>
      <main id="top"><Show /></main>
    </>
  );
}
