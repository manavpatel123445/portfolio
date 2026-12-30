/* WHAT EACH DRAWING SHOWS. Every project has parts (phone, monitor, server, data) that stand on a table and are joined by cables. */
export type Kind = "phone" | "monitor" | "server" | "data";
export type Part = { kind: Kind; label: string; /** The jobs written on the server. */ units?: string[] };
/** x = left side, y = the table the part stands on, w = width. */
export type Place = { x: number; y: number; w: number };
export type Layout = { size: [number, number]; /** Empty space to cut off above the drawing. */ top?: number; places: Record<string, Place>; cables: Record<string, string> };
/** via = the cables this step uses. "-" in front means backwards. */
export type Step = { at: string; text: string; via?: string[] };
export type Scene = { parts: Record<string, Part>; wide: Layout; narrow: Layout; action?: string; steps?: Step[] };

export const SCENES: Record<string, Scene> = {
  gearloop: {
    parts: {
      web: { kind: "monitor", label: "GearLoop website" },
      api: { kind: "server", label: "Website’s server", units: ["Sign-in", "Search", "Listings", "Photos"] },
    },
    wide: {
      size: [1360, 584], top: 36,
      places: { web: { x: 170, y: 540, w: 600 }, api: { x: 940, y: 540, w: 250 } },
      cables: { a: "M770 250 C860 250 840 470 940 470" },
    },
    narrow: {
      size: [360, 560],
      places: { web: { x: 4, y: 300, w: 352 }, api: { x: 106, y: 526, w: 150 } },
      cables: { a: "M50 256 C50 350 40 440 106 470" },
    },
    action: "Pick the dates",
    steps: [
      { at: "web", text: "A renter finds a console nearby." },
      { at: "api", text: "The server sends the price and the booked days.", via: ["a"] },
      { at: "web", text: "The calendar crosses out the days that are taken.", via: ["-a"] },
      { at: "web", text: "The total shows rent, fee and deposit." },
    ],
  },
  eventify: {
    parts: {
      api: { kind: "server", label: "Ticket API", units: ["Price", "Payment", "QR ticket", "Cache"] },
      db: { kind: "data", label: "Sales and tickets" },
      web: { kind: "monitor", label: "Event website" },
    },
    wide: {
      size: [1360, 584], top: 70,
      places: { api: { x: 60, y: 540, w: 330 }, db: { x: 520, y: 540, w: 160 }, web: { x: 800, y: 540, w: 556 } },
      cables: { a: "M438 460 C480 460 470 496 520 496", b: "M438 250 C580 250 640 170 800 260" },
    },
    narrow: {
      size: [360, 576],
      places: { api: { x: 4, y: 206, w: 164 }, db: { x: 242, y: 206, w: 96 }, web: { x: 4, y: 540, w: 352 } },
      cables: { a: "M192 160 C216 160 214 176 242 176", b: "M192 90 C236 90 212 200 212 274" },
    },
    action: "Buy a ticket",
    steps: [
      { at: "web", text: "A buyer picks a day and a ticket." },
      { at: "api", text: "The server checks the price and holds the ticket.", via: ["-b"] },
      { at: "api", text: "Stripe takes the payment and sends a signed message." },
      { at: "db", text: "The sale and the QR ticket are saved together.", via: ["a"] },
      { at: "web", text: "The ticket is on the buyer’s page.", via: ["-a", "b"] },
    ],
  },
  camera: {
    parts: {
      web: { kind: "monitor", label: "Rental shop" },
      api: { kind: "server", label: "Rental API", units: ["Stock", "Orders", "Users"] },
      db: { kind: "data", label: "Saved orders" },
    },
    wide: {
      size: [960, 540],
      places: { web: { x: 4, y: 480, w: 540 }, api: { x: 624, y: 480, w: 160 }, db: { x: 850, y: 480, w: 102 } },
      cables: { a: "M544 250 C600 250 570 420 624 420", b: "M808 430 C830 430 826 448 850 448" },
    },
    narrow: {
      size: [360, 540],
      places: { web: { x: 4, y: 300, w: 352 }, api: { x: 40, y: 506, w: 128 }, db: { x: 232, y: 506, w: 92 } },
      cables: { a: "M60 250 C60 330 80 330 90 392", b: "M187 460 C210 460 208 476 232 476" },
    },
    action: "Rent a camera",
    steps: [
      { at: "web", text: "A customer picks a camera and dates." },
      { at: "api", text: "The server checks how many are left.", via: ["a"] },
      { at: "db", text: "The order and the new count are saved together.", via: ["b"] },
      { at: "web", text: "The order is on the admin dashboard.", via: ["-b", "-a"] },
    ],
  },
};
