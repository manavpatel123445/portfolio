"use client";
import { useEffect, useRef, useState } from "react";
import { FaApple, FaGithub, FaGooglePlay, FaLinkedinIn, FaPause, FaPlay } from "react-icons/fa";
import { building, code, developer, games, jobs, picture, skills, speed, video, world, type Game } from "@/data/game-developer";
import { clamp, during, ease } from "../v8/scroll";
import { BLOCKS, calmPlace, COLOURS, END, JOBS, LEAVE, LENGTHS, LONG, looks, SKILLS, START, STORY, TURNS } from "./plan";
import type { World } from "./world";

const CALM = "(prefers-reduced-motion: reduce)";
/** On these screens the game is above the words. Keep it the same as in v11.css. */
const SMALL = "(max-width: 599px), (max-width: 899px) and (orientation: portrait)";
const mail = `mailto:${developer.email}`;
const years = [...jobs].reverse();

/** The games build themselves while you scroll: first a plan, then blocks, colours, and the game. */
export default function Show() {
  const show = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true), [flat, setFlat] = useState(false);
  const wants = useRef(true), refresh = useRef(() => {});

  useEffect(() => {
    const element = show.current!, calm = window.matchMedia(CALM), upright = window.matchMedia(SMALL);
    const all = <T extends HTMLElement>(name: string) => [...element.querySelectorAll<T>(name)];
    const [canvas] = all<HTMLCanvasElement>("canvas"), [meter] = all(".v11-meter"), [plot] = all(".v11-plot");
    const names = all(".v11-name"), groups = all(".v11-side"), phones = all(".v11-phone"), videos = all<HTMLVideoElement>(".v11-phone video"), dots = all<HTMLAnchorElement>(".v11-dots a"), lines = all(".v11-lines span"), work = all(".v11-years li");
    const steps = all(".v11-steps").map((list) => [...list.querySelectorAll<HTMLElement>("li")]);
    const panels = all(".v11-panel").map((panel) => ({
      panel, scene: Number(panel.dataset.scene), turn: TURNS[panel.dataset.turn!],
      // The parts of a text come one after the other.
      parts: [...panel.querySelectorAll<HTMLElement>(":scope > :not(ul), :scope > ul > li")],
    }));
    let frame = 0, now = -1, moved = 0, time = 0, before = 0, tilt = 0, aim = 0, stage: World | null = null, gone = false;

    /** Makes each name as big as its place allows. It is measured at its heaviest, so it never gets too wide. */
    const fit = () => names.forEach((name) => {
      const words = [...name.children] as HTMLElement[];
      name.style.fontSize = "100px"; name.style.setProperty("--heavy", "900");
      const widest = Math.max(...words.map((word) => word.offsetWidth)), inline = getComputedStyle(name).display === "flex";
      const total = inline ? words.reduce((sum, word) => sum + word.offsetWidth, 0) + (words.length - 1) * 26 : widest;
      name.style.fontSize = `${Math.min(window.innerHeight * (upright.matches ? 0.09 : 0.165), (name.parentElement!.clientWidth / total) * 100)}px`;
    });

    const draw = (clock: number) => {
      frame = 0;
      const w = window.innerWidth, view = window.innerHeight, small = upright.matches, still = calm.matches;
      const past = ((element.getBoundingClientRect().top * -1) / view) * 100;
      let goal: number = END;
      for (let index = 0; index < LENGTHS.length; index++) if (past < START[index] + LENGTHS[index]) { goal = index + clamp((past - START[index]) / LENGTHS[index]); break; }
      if (past >= LONG - 0.5) goal = END;
      now = still || now < 0 || Math.abs(goal - now) < 0.0004 || Math.abs(goal - now) > 1.2 ? goal : now + (goal - now) * 0.16;
      const place = still ? calmPlace(now) : now, scene = Math.min(END, Math.floor(place)), local = place - scene;
      const wait = Math.min(0.1, (clock - before) / 1000); before = clock;
      if (wants.current) time += wait;
      tilt += (aim - tilt) * 0.06;

      if (clock - moved > 0 || place !== moved) {
        // Which side of the screen the words are on, and how far each scene has come or gone.
        groups.forEach((group) => {
          const mine = Number(group.dataset.scene), inside = place - mine, long = mine === SKILLS ? 0.94 : mine === JOBS ? 0.86 : mine === 0 ? 0.42 : LEAVE + 0.02;
          const comes = mine === 0 ? 1 : during(inside, mine === END ? [-0.06, 0] : mine === 1 ? [-0.32, -0.06] : [-0.05, 0.015]), goes = mine === END ? 0 : during(inside, mine === 0 ? [0.18, 0.5] : [long, long + (mine === SKILLS ? 0.04 : 0.07)]);
          const value = comes * (1 - goes);
          group.style.visibility = value > 0.01 ? "visible" : "hidden"; group.style.opacity = `${value}`;
          group.style.transform = still ? "none" : `translate3d(0, ${(1 - comes) * 9 - goes * 14}svh, 0)`;
        });
        names.forEach((name) => { const t = place - Number(name.dataset.scene); name.style.setProperty("--heavy", `${Math.round((180 + 720 * during(t, BLOCKS)) / 12) * 12}`); });
        panels.forEach(({ panel, scene: mine, turn, parts }) => {
          const [from, to] = small ? turn.small : turn.wide, t = place - mine, soft = mine === SKILLS ? 0.04 : 0.045;
          const value = still ? Number(t >= from && t < to) : during(t, [from, from + soft]) * (1 - during(t, [to - soft, to]));
          panel.style.opacity = `${Math.min(1, value * 3)}`; panel.style.visibility = value > 0.01 ? "inherit" : "hidden";
          const leaves = t > (from + to) / 2, late = Math.min(0.28, 1.1 / parts.length);
          parts.forEach((part, index) => {
            const own = still ? 1 : ease(clamp(value * (1 + late * (parts.length - 1)) - late * (leaves ? parts.length - 1 - index : index)));
            part.style.opacity = `${own}`; part.style.transform = still ? "none" : `translate3d(0, ${(1 - own) * (leaves ? -22 : 30)}px, 0)`;
          });
        });
        steps.forEach((list, index) => {
          const t = place - index - 1, parts = [clamp((t + 0.05) / 0.13), clamp((t - BLOCKS[0]) / (STORY[1] - BLOCKS[0])), clamp((t - COLOURS[0]) / (COLOURS[1] - COLOURS[0])), clamp((t - COLOURS[1]) / 0.14)];
          const current = parts.filter((part) => part > 0).length - 1;
          list.forEach((item, k) => { item.style.setProperty("--full", `${parts[k]}`); if (k === current) item.setAttribute("aria-current", "step"); else item.removeAttribute("aria-current"); });
        });
        phones.forEach((phone, index) => {
          const t = place - index - 1, value = still ? Number(t > COLOURS[1] && t < 1) : during(t, [COLOURS[1] - 0.02, COLOURS[1] + 0.06]) * (1 - during(t, [LEAVE, 0.97]));
          phone.style.visibility = value > 0.01 ? "visible" : "hidden"; phone.style.transform = `translate3d(${small ? (1 - value) * (index % 2 ? -150 : 150) : 0}%, ${small ? 0 : (1 - value) * 115}%, 0) rotate(${(1 - value) * 14 + 5}deg)`;
          const item = videos[index];
          if (t > 0.2 && t < 1 && item.preload === "none" && !still) item.preload = "auto";
          if (value > 0.01 && wants.current) { if (item.paused) void item.play().catch(() => {}); } else if (!item.paused) item.pause();
        });
        const slowGame = games.findIndex(({ id }) => id === speed.game) + 1;
        if (meter) meter.dataset.fast = `${place - slowGame > STORY[0] + (STORY[1] - STORY[0]) * 0.55}`;
        const lit = still ? lines.length : clamp((place - SKILLS - 0.76) / 0.15) * lines.length;
        lines.forEach((line, index) => { line.dataset.on = `${lit > index + 0.05}`; });
        const year = place < JOBS ? 0 : Math.min(years.length - 1, Math.floor(clamp((local - 0) / 0.9) * years.length + (scene === END ? 9 : 0)));
        work.forEach((item, index) => { item.dataset.on = `${index <= year}`; });
        plot.style.opacity = `${during(place, [END - 0.04, END])}`;
        dots.forEach((dot, index) => { if (scene === index + 1) dot.setAttribute("aria-current", "true"); else dot.removeAttribute("aria-current"); });
        moved = place;
      }
      stage?.draw(looks(place, w, view, small), { time: still ? 1.9 : time, tilt: still ? 0 : tilt });
      if ((wants.current && !still) || now !== goal) ask();
    };
    const ask = () => { if (!frame && !gone) frame = requestAnimationFrame(draw); };
    const setup = () => { fit(); now = -1; stage?.resize(); ask(); };
    const look = (event: PointerEvent) => { if (event.pointerType === "mouse") { aim = (event.clientX / window.innerWidth - 0.5) * 0.22; ask(); } };

    if (calm.matches) { wants.current = false; requestAnimationFrame(() => setPlaying(false)); }
    refresh.current = ask;
    setup();
    void document.fonts.ready.then(setup);
    void import("./world").then(({ createWorld }) => createWorld(canvas, games.map(({ id }) => world(id)))).then((made) => {
      if (gone) return made.stop();
      stage = made; made.resize(); canvas.dataset.ready = "true"; ask();
    }).catch(() => { if (!gone) setFlat(true); });
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", setup);
    window.addEventListener("pointermove", look, { passive: true });
    calm.addEventListener("change", setup);
    return () => {
      gone = true; cancelAnimationFrame(frame); stage?.stop();
      window.removeEventListener("scroll", ask); window.removeEventListener("resize", setup); window.removeEventListener("pointermove", look); calm.removeEventListener("change", setup);
    };
  }, []);

  const toggle = () => { wants.current = !wants.current; setPlaying(wants.current); refresh.current(); };

  return (
    <div ref={show} className="v11-show" data-flat={flat} style={{ height: `calc(${LONG}svh + 100svh)` }}>
      {[...games.map(({ id }) => id), "skills", "experience"].map((id, index) => <span key={id} id={id} className="v11-stop" style={{ top: `calc(${START[index + 1]}svh + ${index < games.length ? 6 : 2}px)` }} />)}
      <span id="contact" className="v11-stop" style={{ top: `${LONG}svh` }} />
      <div className="v11-stay">
        <canvas aria-hidden="true" />
        <section className="v11-side v11-hello" data-scene={0}>
          <h1 className="v11-big">{building.hero}</h1>
          <p className="v11-lead">{developer.intro} {developer.look}</p>
          <p className="v11-buttons"><a href={mail} className="v11-button">Email me</a><a href={`#${games[0].id}`} className="v11-button plain">See the games</a></p>
        </section>
        {games.map((game, index) => <GameText key={game.id} game={game} scene={index + 1} />)}
        <section className="v11-side v11-column" data-scene={SKILLS}>
          <h2 className="v11-title v11-small">What I can do</h2>
          <div className="v11-stack">
            {skills.map(({ title, text, tools }, index) => (
              <Panel key={title} scene={SKILLS} turn={`skill${index}`}>
                <h3>{title}</h3>
                <p className="v11-lead">{text}</p>
                <p className="v11-tools">{tools}</p>
                {index === skills.length - 1 && <Code />}
              </Panel>
            ))}
          </div>
        </section>
        <section className="v11-side v11-column" data-scene={JOBS}>
          <h2 className="v11-title">{developer.numbers}</h2>
          <ol className="v11-years">
            {years.map(({ time, title, place, text }) => <li key={title}><p>{time}</p><div><h3>{title}</h3><p>{place}</p>{text && <p className="v11-more">{text}</p>}</div></li>)}
          </ol>
        </section>
        <section className="v11-side v11-hello v11-goodbye" data-scene={END}>
          <h2 className="v11-big">{building.goodbye}</h2>
          <a href={mail} className="v11-mail">{developer.email}</a>
          <p className="v11-buttons">
            <a href={mail} className="v11-button">Email me</a>
            {developer.resume && <a href={developer.resume} className="v11-button plain">Resume</a>}
            <Link name="GitHub" href={developer.github} Icon={FaGithub} /><Link name="LinkedIn" href={developer.linkedin} Icon={FaLinkedinIn} />
          </p>
        </section>
        <p className="v11-plot">{building.place}</p>
        {games.map(({ id, name }, index) => (
          <div key={id} className="v11-phone" data-side={index % 2 ? "left" : "right"}><video src={video(id)} poster={picture(id)} muted loop playsInline preload="none" aria-label={`${name.join(" ")} being played`} /></div>
        ))}
        <div className="v11-dots">
          <button type="button" onClick={toggle} aria-label={playing ? "Stop the motion" : "Start the motion"}>{playing ? <FaPause /> : <FaPlay />}</button>
          <nav aria-label="Choose a game">{games.map(({ id, name }) => <a key={id} href={`#${id}`}><span>{name.join(" ")}</span></a>)}</nav>
        </div>
      </div>
    </div>
  );
}

function Panel({ scene, turn, className = "", children }: { scene: number; turn: string; className?: string; children: React.ReactNode }) {
  return <div className={`v11-panel ${className}`} data-scene={scene} data-turn={turn}>{children}</div>;
}

function GameText({ game, scene }: { game: Game; scene: number }) {
  const measured = game.id === speed.game;
  return (
    <section className="v11-side v11-column" data-scene={scene} data-side={scene % 2 ? "left" : "right"}>
      <h2 className="v11-name" data-scene={scene} aria-label={game.name.join(" ")}>{game.name.filter(Boolean).map((word) => <span key={word}>{word}</span>)}</h2>
      <ol className="v11-steps" aria-hidden="true">{building.steps.map((step) => <li key={step}><i />{step}</li>)}</ol>
      <div className="v11-stack">
        <Panel scene={scene} turn="game">
          <p className="v11-lead">{game.summary}</p>
          <p className="v11-facts">{game.kind} game, {game.status.toLowerCase()}. {game.team}, {game.time}.</p>
        </Panel>
      </div>
      <div className="v11-stack v11-parts">
        <Panel scene={scene} turn="hard">
          <h3>What was hard</h3>
          {measured
            ? <p className="v11-meter"><strong><span>{speed.rows[0].before}</span><span>{speed.rows[0].after}</span></strong> frames each second on a cheap phone</p>
            : <p className="v11-problem">{game.story.problem}</p>}
          <p className="v11-work">{game.story.work}</p>
        </Panel>
        <Panel scene={scene} turn="made">
          <h3>What I made</h3>
          <ul>{game.made.map((work) => <li key={work}>{work}</li>)}</ul>
        </Panel>
        <Panel scene={scene} turn="result" className="v11-result">
          <h3>The result</h3>
          <p className="v11-problem">{game.story.result}</p>
          {measured && <p>{speed.rows.slice(1).map(({ name, before, after, unit }) => `${name}: ${before}${unit} before, ${after}${unit} now.`).join(" ")}</p>}
          <p className="v11-buttons"><Link name="Google Play" href={game.play} Icon={FaGooglePlay} /><Link name="App Store" href={game.apple} Icon={FaApple} /></p>
        </Panel>
      </div>
    </section>
  );
}

function Link({ name, href, Icon }: { name: string; href: string; Icon: typeof FaApple }) {
  return href
    ? <a href={href} target="_blank" rel="noopener" className="v11-button plain"><Icon aria-hidden="true" />{name}</a>
    : <span className="v11-button waiting"><Icon aria-hidden="true" />{name}<small>link soon</small></span>;
}

const WORDS = /\b(public|sealed|class|readonly|new|void|for|var|if|return|false|true|int)\b/;

function Code() {
  return (
    <figure className="v11-code">
      <pre tabIndex={0} aria-label={`Code from ${code.file}`}><code className="v11-lines">{code.lines.split("\n").map((line, index) => <span key={index} data-empty={!line || undefined}>{line.split(WORDS).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}{"\n"}</span>)}</code></pre>
      <figcaption>{code.file}: the coins in {games.find(({ id }) => id === code.game)?.name.join(" ")} are used again and again.</figcaption>
    </figure>
  );
}
