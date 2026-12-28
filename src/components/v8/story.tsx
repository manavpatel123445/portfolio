/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { config } from "@/data/config";
import projects, { builtWith, type Project } from "@/data/projects";
import { STORIES } from "./work";

export default function Story({ project }: { project: Project }) {
  const { id, title, category, src, summary, problem, did, result, flow, live, github } = project;
  const { hard } = STORIES[id];
  const all = projects.filter((item) => STORIES[item.id]);
  const next = all[(all.findIndex((item) => item.id === id) + 1) % all.length];
  return (
    <main>
      <header className="v8-open v8-dark">
        <nav aria-label="Page" className="v8-nav"><Link href="/v8">{config.author}</Link><Link href="/v8#work">All work</Link></nav>
        <h1 className="v8-title">{title}</h1>
        <p className="v8-sum">{summary}</p>
        <p className="v8-buttons">
          {live && <a href={live} target="_blank" rel="noopener" className="v8-button">Open {title}</a>}
          {github && <a href={github} target="_blank" rel="noopener" className="v8-button">See the code</a>}
        </p>
        <img src={src} alt={`${title} home page`} width={1450} height={1000} className="v8-screen" />
      </header>

      <div className="v8-inner">
        <section className="v8-two">
          <h2>The problem</h2>
          <div><p className="v8-big">{problem}</p></div>
        </section>
        <section className="v8-two">
          <h2>What I did</h2>
          <div>
            <ul className="v8-list">{did.map((work) => <li key={work}>{work}</li>)}</ul>
            <dl className="v8-facts">
              {[["What it is", category], ["Built with", builtWith(project)], ["The result", result]].map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
            </dl>
          </div>
        </section>
        {flow && (
          <section className="v8-two">
            <h2>{flow.action}</h2>
            <ol className="v8-steps">{flow.steps.map(({ text }) => <li key={text}>{text}</li>)}</ol>
          </section>
        )}
      </div>

      <section className="v8-hard v8-dark">
        <div className="v8-inner">
          <h2 className="v8-title">{hard.title}</h2>
          <div className="v8-proof">
            <p className="v8-big">{hard.text}</p>
            <figure>
              <pre tabIndex={0} aria-label={`Code from ${hard.file}`}><code>{hard.code}</code></pre>
              <figcaption>The real code, made shorter. From {hard.file}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <Link href={`/v8/${next.id}`} className="v8-next">
        <span>Next project</span><strong className="v8-title">{next.title}</strong>
      </Link>
    </main>
  );
}
