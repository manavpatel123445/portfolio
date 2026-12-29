"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { FaApple, FaEnvelope, FaFileAlt, FaGithub, FaGooglePlay, FaLinkedinIn, FaPause, FaPlay } from "react-icons/fa";
import { code, developer, games, picture, speed, video, type Game } from "@/data/game-developer";
import { clamp, during, ease } from "../v8/scroll";
import Phone from "./phone";
import type { Stage } from "./stage";
import { CHANGE, CODE, END, FASTER, LENGTHS, LINES, NAMES, SCREENS, SPEED, sum, TEXT, TURNS } from "./plan";

const CALM = "(prefers-reduced-motion: reduce)";
/** On these screens the name is above the phone and the words are below it. Keep it the same as in v10.css. */
const SMALL = "(max-width: 599px), (max-width: 899px) and (orientation: portrait)";
/** Milliseconds for each game in the hello. */
const CUT = 2600;
const mail = `mailto:${developer.email}`;

/** One phone for the whole page. `children` is the text that scrolls beside it (on a small screen: without it). */
export default function Show({ children }: { children: React.ReactNode }) {
  const show = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const wants = useRef(true);
  const refresh = useRef(() => {});

  useEffect(() => {
    const element = show.current!;
    const calm = window.matchMedia(CALM), upright = window.matchMedia(SMALL);
    const all = <T extends HTMLElement>(name: string) => [...element.querySelectorAll<T>(name)];
    const [mover] = all(".v10-mover"), [phone] = all(".v10-phone"), [glass] = all(".v10-glass"), [night] = all(".v10-night"), [home] = all(".v10-apps"), [text] = all(".v10-text"), [meter] = all(".v10-meter"), [slow] = all<HTMLCanvasElement>(".v10-slow");
    const videos = all<HTMLVideoElement>(".v10-glass video"), dots = all<HTMLAnchorElement>(".v10-dots a"), lines = all(".v10-lines span");
    const halves = all(".v10-half").map((half) => [...half.querySelectorAll<HTMLElement>(".v10-word")]);
    const panels = all(".v10-panel").map((panel) => ({
      panel, scene: Number(panel.dataset.scene), turn: TURNS[panel.dataset.turn as keyof typeof TURNS],
      // The parts of a text come one after the other.
      parts: [...panel.querySelectorAll<HTMLElement>(":scope > :not(ul, dl), :scope > ul > li, :scope > dl > div")],
    }));
    const [canvas] = all<HTMLCanvasElement>(".v10-3d");
    let stage: Stage | null = null, gone = false, loop = 0, before = 0, time = 0;
    const out = games.map(() => 0);
    const look = { pose: { x: 0, turnX: 0, turnY: 0, turnZ: 0, size: 1 }, small: false, old: 0, next: 0, move: 0, few: false, out, wide: 0, time: 0 };
    /** How much the pieces are out: in the hello, and on the way to the next game. */
    let hi = 0, fly = 0, flying = 0;
    let frame = 0, now = -1, shot = 0, live: number[] = [0], few = false, painted = 0, painting = 0;

    /** Makes each name as big as its side of the phone allows. */
    const fit = () => {
      const room = halves[0][0].parentElement!.clientWidth - (upright.matches ? 26 : 70);
      const most = window.innerHeight * (upright.matches ? 0.12 : 0.27);
      NAMES.forEach(([first], index) => {
        if (!first) return;
        const words = halves.map((half) => half[index].firstElementChild as HTMLElement);
        const widest = Math.max(...words.map((word) => { word.style.fontSize = "100px"; return word.offsetWidth; }));
        words.forEach((word) => { word.style.fontSize = `${Math.min(most, (room / widest) * 100)}px`; });
      });
    };

    /** Plays only the games you can see. */
    const play = () => {
      videos.forEach((item, index) => {
        if (wants.current && live.includes(index)) { item.preload = "auto"; if (item.paused) void item.play().catch(() => {}); } else if (!item.paused) item.pause();
      });
      cancelAnimationFrame(painting);
      slow.style.visibility = few && wants.current ? "visible" : "hidden";
      if (few && wants.current) painting = requestAnimationFrame(paint);
    };
    /** Shows the game with the old number of frames each second. */
    const paint = (time: number) => {
      const source = videos[SCREENS[SPEED]];
      if (time - painted > 1000 / speed.rows[0].before - 3 && source.readyState > 1) { painted = time; slow.getContext("2d")!.drawImage(source, 0, 0, slow.width, slow.height); }
      painting = requestAnimationFrame(paint);
    };

    /** Where we are: 0 to TEXT for the scenes, then 1 more while the text comes, and 1 more while the goodbye comes. */
    const position = (view: number, small: boolean) => {
      const box = text.getBoundingClientRect();
      if (box.bottom < view) return { goal: TEXT + 2 - clamp(box.bottom / view), bottom: box.bottom };
      if (box.top < view) return { goal: TEXT + clamp(1 - box.top / view), bottom: view };
      let past = ((element.getBoundingClientRect().top * -1) / view) * 100;
      const list = small ? LENGTHS.small : LENGTHS.wide;
      for (let index = 0; index < list.length; index++) { if (past < list[index]) return { goal: index + clamp(past / list[index]), bottom: view }; past -= list[index]; }
      return { goal: TEXT, bottom: view };
    };

    const draw = () => {
      frame = 0;
      const view = window.innerHeight, wide = window.innerWidth, small = upright.matches, still = calm.matches;
      const { goal, bottom } = position(view, small);
      now = still || now < 0 || Math.abs(goal - now) < 0.0006 || Math.abs(goal - now) > 1.2 ? goal : now + (goal - now) * 0.17;
      const step = (value: number) => (still ? Math.round(value) : value);
      // The small screen moves with your finger, so it uses the exact place.
      const at = small ? Math.max(goal, TEXT) : now;
      const comes = step(clamp(at - TEXT)), ends = step(clamp(at - TEXT - 1));
      const scene = Math.min(CODE, Math.floor(now)), move = scene === CODE ? 0 : step(during(now - scene, CHANGE));
      const place = scene === CODE ? CODE + (small ? 0 : comes + ends) : scene + move;
      const away = small && scene === CODE && goal > TEXT;
      const shown = away ? (ends > 0 ? END : CODE) : place;

      mover.style.transform = away ? `translate3d(0, ${ends > 0 ? bottom : -clamp(goal - TEXT) * view}px, 0)` : "none";
      // The text goes before the phone comes back over its place.
      text.style.opacity = `${small ? 1 : 1 - during(ends, [0.3, 0.52])}`;
      night.style.transform = `translate3d(0, ${ends > 0 && still ? 0 : bottom < view && !still ? Math.max(0, bottom) : view * 1.02}px, 0)`;
      halves.forEach((words) => words.forEach((word, index) => {
        // On a wide screen the last name waits until the phone is back in the middle.
        const from = index - (away || ends === 0 ? shown : TEXT + during(ends, [0.55, 1]));
        word.style.visibility = Math.abs(from) < 1 ? "visible" : "hidden";
        // It is gone before it comes near the menu at the bottom.
        word.style.opacity = `${1 - clamp((Math.abs(from) - 0.22) / 0.3)}`;
        word.style.transform = `translate3d(0, ${small ? `${from * 100}%` : `${from * view * 0.9}px`}, 0)`;
      }));

      panels.forEach(({ panel, scene: mine, turn, parts }) => {
        const [from, to] = small ? turn.small : turn.wide, local = now - mine;
        const near = 1 - clamp((Math.abs(shown - mine) - 0.02) / (mine === CODE && shown > CODE ? 0.26 : 0.2));
        // The goodbye has no turns: its texts are there, or not there on this screen.
        const taken = mine === END ? (from < 1 ? 1 : 0) : during(local, [from, from + 0.035]) * (1 - during(local, [to - 0.035, to]));
        const value = near * step(taken);
        panel.style.opacity = `${Math.min(1, value * 3)}`;
        panel.style.visibility = value > 0.01 ? "visible" : "hidden";
        const leaves = shown > mine + 0.01 || local > (from + to) / 2, late = Math.min(0.28, 1.1 / parts.length);
        parts.forEach((part, index) => {
          const own = still ? 1 : ease(clamp(value * (1 + late * (parts.length - 1)) - late * (leaves ? parts.length - 1 - index : index)));
          part.style.opacity = `${own}`;
          part.style.transform = still ? "none" : `translate3d(0, ${(1 - own) * (leaves ? -22 : 30)}px, 0)`;
        });
      });

      // The phone: which game leaves its screen, and which one comes.
      if (place > 0 && shot === SCREENS[1]) shot = games.length - 1;
      const screen = (index: number) => (index === 0 ? shot : SCREENS[Math.min(index, END)]);
      const old = screen(scene), next = screen(scene + (move > 0 ? 1 : 0)), swipes = old !== next;
      const closing = during(ends, [0.7, 0.98]);
      videos.forEach((item, index) => {
        const on = index === old || index === next;
        item.style.visibility = on && closing < 1 ? "visible" : "hidden";
        if (on) item.style.transform = `translate3d(0, ${swipes ? (index === old ? -move : 1 - move) * 100 : 0}%, 0)`;
        item.style.clipPath = "none";
      });
      if (closing > 0 && closing < 1) {
        // The game gets small and goes into its own icon.
        const icon = home.querySelectorAll("img")[SCREENS[CODE]], game = videos[SCREENS[CODE]];
        let x = 0, y = 0;
        for (let item: HTMLElement | null = icon; item && item !== glass; item = item.offsetParent as HTMLElement | null) { x += item.offsetLeft; y += item.offsetTop; }
        const w = glass.offsetWidth, cut = (glass.offsetHeight - w) * closing, scale = 1 + (icon.offsetWidth / w - 1) * closing;
        game.style.transform = `translate3d(${x * closing}px, ${y * closing - cut * 0.58 * scale}px, 0) scale(${scale})`;
        game.style.clipPath = `inset(${cut * 0.58}px 0 ${cut * 0.42}px 0 round ${w * 0.24 * closing}px)`;
      }
      home.style.visibility = ends > 0 ? "visible" : "hidden";
      home.style.pointerEvents = ends > 0.95 ? "auto" : "none";

      const hello = still ? 0 : 1 - clamp(place), swing = !still && scene < CODE ? Math.sin(move * Math.PI) : 0, beside = small ? 0 : during(comes, [0.12, 0.4]) * (1 - during(ends, [0.46, 0.86]));
      const side = wide / 2 - phone.offsetWidth * 0.5 - wide * 0.045;
      const pose = { x: beside * side, turnX: hello * 7 + swing * 9, turnY: hello * -24 + swing * (scene % 2 ? 26 : -26) - (still ? 0 : beside * 20), turnZ: hello * 5, size: 1 - swing * 0.05 - beside * 0.12 };
      phone.style.transform = `translate3d(${pose.x}px, 0, 0) rotateX(${pose.turnX}deg) rotateY(${pose.turnY}deg) rotateZ(${pose.turnZ}deg) scale(${pose.size})`;
      // At the end the CSS phone takes over, because its apps are real links.
      phone.style.opacity = stage ? `${during(ends, [0.56, 0.7])}` : "";
      hi = 1 - during(place, [0.02, 0.52]); fly = scene > 0 && scene < CODE - 1 ? swing : 0; flying = next;
      Object.assign(look, { pose, small, old, next, move: swipes ? move : 0, wide: scene > 0 ? fly : 0 });

      // Speed: first the old number, then the new one. Code: one line after the other.
      const local = now - SPEED, fast = local > FASTER;
      meter.dataset.fast = `${fast}`;
      few = shown > SPEED - 0.02 && shown < SPEED + 0.02 && !fast;
      const [from, to] = small ? LINES.small : LINES.wide, lit = still ? lines.length : clamp((now - CODE - from) / (to - from)) * lines.length;
      lines.forEach((line, index) => { line.dataset.on = `${lit > index + 0.05}`; });

      const current = Math.round(shown);
      element.dataset.scene = `${current}`;
      element.dataset.quiet = `${shown > CODE + 0.1}`;
      element.dataset.night = `${bottom < view * 0.1}`;
      dots.forEach((dot, index) => { if (current === index + 1) dot.setAttribute("aria-current", "true"); else dot.removeAttribute("aria-current"); });
      live = closing === 1 || (away && Math.abs(ends > 0 ? bottom : comes * view) > view * 0.98) ? [] : [old, next];
      if (!still) { const soon = SCREENS[Math.min(END, scene + 1)]; if (now > scene + 0.2 && videos[soon].preload === "none") videos[soon].preload = "auto"; }
      look.few = few && wants.current;
      play();
      if (now !== goal) ask();
      turn();
    };
    /** Draws the 3D: always while the games play, and one time when something moves. */
    const render = (clock: number) => {
      loop = 0;
      if (!stage) return;
      const wait = Math.min(0.05, (clock - before) / 1000), still = calm.matches; before = clock;
      if (wants.current && !still) time += wait;
      let busy = false;
      out.forEach((value, index) => {
        const goal = Math.max(index === shot ? hi : 0, index === flying ? fly : 0);
        // The scroll moves the pieces at once. A new game in the hello comes with time.
        const next = still || Math.abs(goal - value) < 0.002 ? goal : value + (goal - value) * (1 - Math.exp(-wait * (hi > 0.98 ? 3.2 : 11)));
        out[index] = next; if (next !== goal) busy = true;
      });
      look.time = time;
      stage.draw(look);
      if (busy || (wants.current && live.length)) turn();
    };
    const turn = () => { if (!loop && stage && !gone) loop = requestAnimationFrame(render); };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const setup = () => { fit(); now = -1; stage?.resize(); ask(); };

    // The hello shows a short part of every game.
    const cuts = window.setInterval(() => {
      if (now > 0.02 || !wants.current || document.hidden) return;
      const next = (shot + 1) % games.length;
      if (videos[next].readyState > 2) { shot = next; ask(); } else videos[next].preload = "auto";
    }, CUT);

    if (calm.matches) { wants.current = false; requestAnimationFrame(() => setPlaying(false)); }
    refresh.current = play;
    setup();
    void import("./stage").then(({ createStage }) => {
      if (gone) return;
      stage = createStage(canvas, phone, games.map(({ id }) => id), videos, games.map(({ id }) => picture(id)), slow);
      stage.onChange(turn); stage.resize(); element.dataset.three = "true"; ask();
    }).catch(() => { stage = null; }); // Without WebGL the CSS phone stays.
    void document.fonts.ready.then(setup);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", setup);
    calm.addEventListener("change", setup);
    return () => {
      gone = true; cancelAnimationFrame(frame); cancelAnimationFrame(loop); cancelAnimationFrame(painting); clearInterval(cuts); stage?.stop();
      window.removeEventListener("scroll", ask); window.removeEventListener("resize", setup); calm.removeEventListener("change", setup);
    };
  }, []);

  const toggle = () => { wants.current = !wants.current; setPlaying(wants.current); refresh.current(); };

  return (
    <div ref={show} id="games" className="v10-show" style={{ "--wide": sum(LENGTHS.wide), "--small": sum(LENGTHS.small) } as React.CSSProperties}>
      <div className="v10-stay">
        <div className="v10-night" />
        <div className="v10-mover">
          {[0, 1].map((side) => (
            <div key={side} aria-hidden="true" className="v10-half">
              {NAMES.map((name, index) => <p key={index} className="v10-word"><span>{name[side]}</span></p>)}
            </div>
          ))}
          <div className="v10-left"><LeftTexts /></div>
          <div className="v10-right"><RightTexts /></div>
          <div className="v10-space">
            <Phone>
              <Apps />
              {games.map(({ id, name }, index) => <video key={id} src={video(id)} poster={picture(id)} muted loop playsInline preload={index ? "none" : "auto"} aria-label={`${name.join(" ")} being played`} />)}
              <canvas className="v10-slow" width={720} height={1560} aria-hidden="true" />
            </Phone>
          </div>
          <div className="v10-dots">
            <button type="button" onClick={toggle} aria-label={playing ? "Pause the videos" : "Play the videos"}>{playing ? <FaPause /> : <FaPlay />}</button>
            <nav aria-label="Choose a game">{games.map(({ id, name }) => <a key={id} href={`#${id}`}><span>{name.join(" ")}</span></a>)}</nav>
          </div>
          <canvas className="v10-3d" aria-hidden="true" />
        </div>
      </div>

      <div className="v10-run">
        <div className="v10-scenes">
          {[...games.map(({ id }) => id), "speed", "code"].map((id, index) => (
            <span key={id} id={id} className="v10-stop" style={{ "--wide-at": sum(LENGTHS.wide.slice(0, index + 1)), "--small-at": sum(LENGTHS.small.slice(0, index + 1)) } as React.CSSProperties} />
          ))}
        </div>
        <div className="v10-text">{children}</div>
        <div id="contact" className="v10-end" />
      </div>
    </div>
  );
}

function Panel({ scene, turn, className = "", children }: { scene: number; turn: keyof typeof TURNS; className?: string; children: React.ReactNode }) {
  return <div className={`v10-panel ${className}`} data-scene={scene} data-turn={turn}>{children}</div>;
}

function LeftTexts() {
  return (
    <>
      <Panel scene={0} turn="always">
        <h1 className="sr-only">{developer.hero.join(" ")} by {developer.name}</h1>
        <p className="v10-lead">{developer.intro}</p>
      </Panel>
      {games.map((game, index) => (
        <Panel key={game.id} scene={index + 1} turn="game">
          <h2 className="sr-only">{game.name.join(" ")}</h2>
          <p className="v10-lead">{game.summary}</p>
          <p className="v10-facts">{game.kind} game, {game.status.toLowerCase()}. {game.team}, {game.time}.</p>
          <Stores game={game} />
        </Panel>
      ))}
      <Panel scene={SPEED} turn="first" className="v10-meter">
        <h2 className="sr-only">{speed.name.join(" ")}</h2>
        <p className="v10-count"><strong><span>{speed.rows[0].before}</span><span>{speed.rows[0].after}</span></strong> <span>frames each second</span></p>
        <p className="v10-lead">{speed.text}</p>
      </Panel>
      <Panel scene={CODE} turn="first">
        <h2 className="sr-only">{code.name.join(" ")}</h2>
        <p className="v10-lead">{code.text}</p>
        {developer.github && <p className="v10-buttons"><a href={developer.github} target="_blank" rel="noopener" className="v10-button">More code on GitHub</a></p>}
      </Panel>
      <Panel scene={END} turn="wide"><p className="v10-lead">{developer.look}</p></Panel>
    </>
  );
}

function RightTexts() {
  return (
    <>
      <Panel scene={0} turn="always" className="v10-first">
        <p className="v10-lead">{developer.look}</p>
        <p className="v10-buttons"><a href={mail} className="v10-button">Email me</a><a href={`#${games[0].id}`} className="v10-button plain">See the games</a></p>
      </Panel>
      {games.map(({ id, made, story }, index) => [
        <Panel key={`${id}-made`} scene={index + 1} turn="made">
          <h3>What I made</h3>
          <ul>{made.map((work) => <li key={work}>{work}</li>)}</ul>
        </Panel>,
        <Panel key={`${id}-hard`} scene={index + 1} turn="hard" className="v10-hard">
          <h3>What was hard</h3>
          <p>{story.problem}</p>
          <p className="v10-work">{story.work}</p>
          <p><strong>{story.result}</strong></p>
          <p className="v10-next">Next time: {story.better}</p>
        </Panel>,
      ])}
      <Panel scene={SPEED} turn="second" className="v10-speed">
        <dl>
          {speed.rows.map(({ name, before, after, unit }) => {
            const most = Math.max(before, after);
            return (
              <div key={name} style={{ "--from": before / most, "--to": after / most } as React.CSSProperties}>
                <dt>{name}</dt>
                <dd><i /><span>{before}{unit} <span className="v10-soft">before</span></span></dd>
                <dd className="after"><i /><strong>{after}{unit}</strong></dd>
              </div>
            );
          })}
        </dl>
      </Panel>
      <Panel scene={CODE} turn="second" className="v10-code"><Code /></Panel>
      <Panel scene={END} turn="always">
        <a href={mail} className="v10-mail">{developer.email}</a>
        <p className="v10-buttons"><a href={mail} className="v10-button">Email me</a>{developer.resume && <a href={developer.resume} className="v10-button plain">Resume</a>}</p>
      </Panel>
    </>
  );
}

const WORDS = /\b(public|sealed|class|readonly|new|void|for|var|if|return|false|true|int)\b/;

function Code() {
  return (
    <figure>
      <pre tabIndex={0} aria-label={`Code from ${code.file}`}><code className="v10-lines">{code.lines.split("\n").map((line, index) => <span key={index} data-empty={!line || undefined}>{line.split(WORDS).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}{"\n"}</span>)}</code></pre>
      <figcaption>{code.file}</figcaption>
    </figure>
  );
}

function Stores({ game }: { game: Game }) {
  const stores = [{ name: "Google Play", href: game.play, Icon: FaGooglePlay }, { name: "App Store", href: game.apple, Icon: FaApple }];
  return (
    <p className="v10-buttons">
      {stores.map(({ name, href, Icon }) => href
        ? <a key={name} href={href} target="_blank" rel="noopener" className="v10-button"><Icon aria-hidden="true" />{name}</a>
        : <span key={name} className="v10-button waiting"><Icon aria-hidden="true" />{name}<small>link soon</small></span>)}
    </p>
  );
}

/** The home screen of the phone. The apps are the links. */
function Apps() {
  const apps = [
    { name: "Email", href: mail, Icon: FaEnvelope }, { name: "Resume", href: developer.resume, Icon: FaFileAlt },
    { name: "GitHub", href: developer.github, Icon: FaGithub }, { name: "LinkedIn", href: developer.linkedin, Icon: FaLinkedinIn },
  ];
  return (
    <ul className="v10-apps">
      {games.map(({ id, name }) => <li key={id}><a href={`#${id}`}><img src={picture(id)} alt="" width={720} height={1560} loading="lazy" />{name.join(" ")}</a></li>)}
      {apps.map(({ name, href, Icon }) => (
        <li key={name}>{href ? <a href={href}><span><Icon aria-hidden="true" /></span>{name}</a> : <p><span className="waiting"><Icon aria-hidden="true" /></span>{name}<small className="sr-only">, link soon</small></p>}</li>
      ))}
    </ul>
  );
}
