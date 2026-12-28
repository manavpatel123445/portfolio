import { cn } from "@/lib/utils";
import { LINES } from "./screens";
import type { Kind, Layout, Place, Scene } from "./scenes";

/* Each part is drawn at its own size and then scaled to the width in scenes.ts. */
const UNIT = 84;
const width: Record<Kind, number> = { phone: 465, monitor: 940, server: 300, data: 200 };
const height = (kind: Kind, units = 0) => ({ phone: 1040, monitor: 776, server: units * UNIT + 34, data: 224 })[kind];

function Phone({ id, real }: { id: string; real: boolean }) {
  const Lines = LINES[`${id}-phone`];
  return (
    <>
      <path className="frame" d="M-7 250v90M-7 370v90M472 290v130" />
      <rect className="frame" width={465} height={1040} rx={86} />
      <g transform="translate(20 20)">
        <svg width={425} height={1000}><Lines /></svg>
        <rect className="ln" width={425} height={1000} rx={66} />
        {real && <image className="real" href={`/assets/v2/${id}-phone.webp`} width={425} height={1000} preserveAspectRatio="none" style={{ "--r": "66px" } as React.CSSProperties} />}
      </g>
    </>
  );
}

function Monitor({ id, real }: { id: string; real: boolean }) {
  const Lines = LINES[`${id}-web`];
  return (
    <>
      <path className="frame" d="M392 660L372 752H568L548 660Z" />
      <rect className="frame" x={290} y={750} width={360} height={26} rx={13} />
      <rect className="frame" width={940} height={660} rx={30} />
      <g transform="translate(20 20)">
        <svg width={900} height={620}><Lines /></svg>
        <rect className="ln" width={900} height={620} rx={12} />
        {real && <image className="real" href={`/assets/v2/${id}-web.webp`} width={900} height={620} preserveAspectRatio="none" style={{ "--r": "12px" } as React.CSSProperties} />}
      </g>
    </>
  );
}

function Server({ units }: { units: string[] }) {
  const h = units.length * UNIT + 16;
  return (
    <>
      <path className="frame" d={`M24 ${h}v18h34v-18M242 ${h}v18h34v-18`} />
      <path className="frame" d={`M0 0L44 -30H344V${h - 30}L300 ${h}V0Z`} />
      <path className="ln" d={`M300 0L344 -30M312 40v${h - 84}M322 33v${h - 84}M332 26v${h - 84}`} />
      <rect className="frame" width={300} height={h} rx={10} />
      {units.map((unit, i) => (
        <g key={unit} transform={`translate(12 ${12 + i * UNIT})`}>
          <rect className="ln" width={276} height={UNIT - 8} rx={8} />
          <text x={18} y={46} fontSize={26} fontWeight={600}>{unit}</text>
          <circle className="lamp" cx={254} cy={38} r={8} style={{ animationDelay: `${i * 0.35}s` }} />
        </g>
      ))}
    </>
  );
}

const Data = () => (
  <>
    <path className="frame" d="M0 34V190C0 209 45 224 100 224S200 209 200 190V34" />
    <path className="ln" d="M0 86C0 105 45 120 100 120S200 105 200 86M0 138C0 157 45 172 100 172S200 157 200 138" />
    <ellipse className="frame" cx={100} cy={34} rx={100} ry={34} />
    <circle className="lamp" cx={164} cy={148} r={6} /><circle className="lamp" cx={164} cy={96} r={6} />
  </>
);

type Props = { id: string; scene: Scene; layout: Layout; real: boolean; step: number; className?: string };

function Drawing({ id, scene, layout, real, step, className }: Props) {
  const now = scene.steps?.[step];
  const tables = [...new Set(Object.values(layout.places).map(({ y }) => y))];
  const small = layout.size[0] < 500;
  const { top = 0 } = layout;
  return (
    <svg viewBox={`0 ${top} ${layout.size[0]} ${layout.size[1] - top}`} className={cn("block h-auto w-full overflow-visible", className)} aria-hidden="true">
      {!small && tables.map((y) => <path key={y} className="table" d={`M0 ${y}H${layout.size[0]}`} />)}
      {Object.entries(layout.cables).map(([name, d]) => <path key={name} className="cable" d={d} />)}
      {now?.via?.map((name, i) => {
        const back = name.startsWith("-");
        return <path key={`${step}${name}`} className={cn("pulse", back && "back")} d={layout.cables[name.replace("-", "")]} pathLength={100} style={{ animationDelay: `${i * 0.3}s` }} />;
      })}
      {Object.entries(scene.parts).map(([key, { kind, label, units = [] }]) => {
        const { x, y, w }: Place = layout.places[key];
        const scale = w / width[kind];
        return (
          <g key={key} className={cn("part", now?.at === key && "on")}>
            <g transform={`translate(${x} ${y - height(kind, units.length) * scale}) scale(${scale})`}>
              {kind === "phone" && <Phone id={id} real={real} />}
              {kind === "monitor" && <Monitor id={id} real={real} />}
              {kind === "server" && <Server units={units} />}
              {kind === "data" && <Data />}
            </g>
            <text className="name" x={x + w / 2} y={y + (small ? 21 : 34)} fontSize={small ? 14 : 20} textAnchor="middle">{label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Two arrangements of the same drawing: side by side on a computer, stacked on a phone. */
export default function Drawings(props: Omit<Props, "layout" | "className">) {
  return (
    <>
      <Drawing {...props} layout={props.scene.wide} className="hidden md:block" />
      <Drawing {...props} layout={props.scene.narrow} className="md:hidden" />
    </>
  );
}
