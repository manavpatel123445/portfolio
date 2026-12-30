/* The line drawings inside the phones and monitors. Same measurements as the real screens
   in public/assets/v2 (web 900 x 620, phone 425 x 1000), so a drawing can turn into the real one. */
const T = ({ x, y, s = 13, b, m, children }: { x: number; y: number; s?: number; b?: boolean; m?: boolean; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={s} fontWeight={b ? 700 : 450} textAnchor={m ? "middle" : undefined}>{children}</text>
);
const Box = ({ x, y, w, h, r = 8 }: { x: number; y: number; w: number; h: number; r?: number }) => <rect className="ln" x={x} y={y} width={w} height={h} rx={r} />;

const PINS: [string, number, number, number][] = [["Thaltej", 345, 490, 57], ["Navrangpura", 567, 490, 80], ["Bodakdev", 322, 544, 68], ["Vastrapur", 544, 544, 67], ["Bopal", 301, 597, 52], ["Satellite", 477, 597, 61]];
const GearLoopWeb = () => (
  <>
    <path className="ln" d="M0 45H900M369 33H404" /><Box x={61} y={15} w={15} h={15} r={4} /><T x={82} y={28} s={16} b>GearLoop</T>
    <T x={369} y={26} s={11} b>Explore</T><T x={420} y={26} s={11}>Bookings</T><T x={479} y={26} s={11}>Lend</T><T x={738} y={26} s={10.5}>Log in</T>
    <Box x={779} y={9} w={62} h={28} r={14} /><T x={810} y={27} s={11} b m>Sign up</T>
    <T x={59} y={131} s={45} b>Rent gadgets from</T><T x={59} y={188} s={45} b>people near you</T>
    <T x={59} y={223} s={11.5}>Cameras, consoles, drones and more from owners in Satellite,</T><T x={59} y={243} s={11.5}>Prahlad Nagar and more areas of Ahmedabad. Pay by the day.</T>
    <Box x={59} y={271} w={512} h={47} /><circle className="ln" cx={82} cy={293} r={5} /><path className="ln" d="M86 297l5 5M280 278V311" />
    <T x={100} y={299} s={11.5}>Try Sony A7 III camera kit</T><T x={319} y={291} s={9}>Area</T><T x={319} y={305} s={10} b>Anywhere</T><T x={411} y={291} s={9}>Dates</T><T x={411} y={305} s={10} b>Add dates</T>
    <Box x={495} y={278} w={69} h={33} r={16} /><T x={529.5} y={299} s={12} b m>Search</T>
    <Box x={59} y={335} w={405} h={82} r={1} /><path className="ln" d="M128 336V416M140 364H452M140 388H452" strokeDasharray="4 3" />
    <T x={68} y={366} s={11} b>GearLoop</T><T x={68} y={382} s={8.5}>Renter’s copy</T>
    {[["Pay", "only after the owner says yes"], ["Deposit", "back once the owner checks it"], ["Owner", "rating and ID check shown first"]].map(([a, b], i) => <g key={a}><T x={140} y={356 + i * 23.5} s={9.5} b>{a}</T><T x={194} y={356 + i * 23.5} s={9.5}>{b}</T></g>)}
    <path className="ln thick" d="M728 142C745 118 712 96 736 73" />
    <path className="ln" d="M616 144L628 134L828 127L841 138L850 417L626 425ZM634 168L824 161L829 303L639 310Z" /><circle className="ln" cx={728} cy={146} r={6} />
    <Box x={697} y={183} w={50} h={102} r={10} /><path className="ln" d="M713 183V285M729 183V285M713 222H729" />
    <path className="ln paper" d="M657 285C658 262 664 258 672 260H700C710 258 715 264 716 282C712 292 706 284 702 279H672C668 286 660 294 657 285ZM760 278C761 254 767 250 775 252H803C813 250 818 256 820 275C815 284 809 276 805 271H775C771 278 763 287 760 278Z" />
    <g transform="rotate(-2 640 345)"><T x={640} y={329} s={9.5}>Popular in Satellite</T><T x={640} y={347} s={13} b>PS5 + 2 controllers</T><path className="ln" d="M640 362H832" strokeDasharray="4 3" /><T x={641} y={391} s={21} b>₹500</T><T x={694} y={391} s={11}>a day</T></g>
    <T x={59} y={558} s={14.5} b>Gear in 8 areas of</T><T x={59} y={580} s={14.5} b>Ahmedabad</T>
    <Box x={257} y={467} w={584} h={200} r={2} /><path className="ln" d="M448 467L432 620M701 467L639 620M742 467L680 620" /><path className="ln" d="M257 576L841 572" strokeDasharray="5 4" />
    {PINS.map(([name, x, y, w]) => <g key={name}><rect className="ln paper" x={x} y={y} width={w} height={18} rx={9} /><T x={x + w / 2} y={y + 12.5} s={9} b m>{name}</T></g>)}
  </>
);

const EVENTS = [["Riverfront Live", "19:00, Ahmedabad", "Fri", "1"], ["Hands in clay", "10:30, Pune", "Sat", "2"], ["Folk in the square", "17:30, Kolkata", "Sat", "2"], ["Brass after work", "19:30, Mumbai", "Mon", "4"], ["Basement tapes", "20:30, Ahmedabad", "Tue", "5"]];
const DAYS = ["Today 30", "Thu 31", "Fri 1", "Sat 2", "Sun 3", "Mon 4", "Tue 5", "Wed 6", "Thu 7", "Fri 8", "Sat 9", "Sun 10", "Mon 11", "Tue 12"];
const EventifyWeb = () => (
  <g transform="scale(1.009)">
    <T x={30} y={30} s={19} b>EventifyX</T><Box x={130} y={7} w={399} h={33} r={3} /><circle className="ln" cx={145} cy={22.500} r={4.500} /><path className="ln" d="M148.500 26l4 4" /><T x={164} y={27.500} s={11.500}>Search events, places, cities</T>
    <T x={646} y={27.500} s={11.500} b>All cities</T><T x={755} y={27.500} s={11.500} b>Saved</T><Box x={807} y={8} w={54} h={31} r={3} /><T x={834} y={27.500} s={11} b m>Log in</T><path className="ln" d="M0 48H892M0 82.500H892M0 324.500H892" />
    {[["All events", 30], ["Music", 98], ["Festival", 145], ["Night", 202], ["Workshop", 248], ["Theatre", 316], ["My tickets", 720], ["Host an event", 791]].map(([a, x]) => <T key={a} x={Number(x)} y={68.500} s={10.500} b>{a}</T>)}
    <T x={30} y={149} s={26} b>Which day are you free?</T><T x={30} y={176} s={12}>Press a day to see its events. The price you see is the price</T><T x={30} y={195} s={12}>you pay.</T>
    <path className="ln paper" d="M568 103L753 115L749 212L564 200Z" /><path className="ln paper thick" d="M550 146L754 128L761 211L555 227Z" /><path className="ln" d="M698 133L704 215" strokeDasharray="3 3" /><T x={560} y={164} s={16} b>Riverfront</T><T x={560} y={181} s={16} b>Live</T><Box x={708} y={138} w={34} h={34} r={1} /><path className="ln" d="M713 143h8v8h-8zM729 143h8v8h-8zM713 159h8v8h-8zM727 157h5v5h-5zM733 163h4v4h-4z" /><T x={714} y={203} s={10} b>₹799</T>
    {DAYS.map((day, i) => { const [name, date] = day.split(" "), x = 30 + i * 56.9; return <g key={day}><Box x={x} y={249} w={55} h={56} r={5} /><T x={x + 27.500} y={264} s={9} m>{name}</T><T x={x + 27.500} y={284} s={16} b m>{date}</T></g>; })}
    <T x={30} y={368} s={14} b>Coming up</T><T x={842} y={367} s={11} b m>See all</T>
    {EVENTS.map(([title, place, name, date], i) => { const x = 30 + i * 169; return <g key={title}><Box x={x} y={390} w={155} h={218} r={3} /><path className="ln" d={`M${x} 545H${x + 155}`} /><circle className="ln paper" cx={x + 135} cy={410} r={13} /><path className="ln" d={`M${x + 24} 545v-32q0 -14 14 -14t14 14v32M${x + 66} 545v-46q0 -16 16 -16t16 16v46M${x + 112} 545v-28q0 -14 13 -14t13 14v28`} /><circle className="ln" cx={x + 38} cy={488} r={8} /><circle className="ln" cx={x + 82} cy={471} r={9} /><circle className="ln" cx={x + 125} cy={493} r={7} /><T x={x + 20} y={564} s={9} m>{name}</T><T x={x + 20} y={582} s={15} b m>{date}</T><T x={x + 41} y={566} s={11} b>{title}</T><T x={x + 41} y={582} s={9.500}>{place}</T></g>; })}
  </g>
);

const CameraWeb = () => (
  <>
    <circle className="ln" cx={83} cy={27} r={9} /><circle className="ln" cx={83} cy={27} r={4} /><T x={83} y={47} s={9} b m>Camera Rental</T>
    {[["Home", 271], ["Cameras", 348], ["Lenses", 429], ["Accessories", 517], ["Support", 615]].map(([a, x]) => <T key={a} x={Number(x)} y={47} s={13} m>{a}</T>)}
    <path className="ln thick" d="M757 34h5l4 12h11l3-9h-16" /><circle className="ln" cx={767} cy={51} r={2} /><circle className="ln" cx={776} cy={51} r={2} />
    <Box x={793} y={24} w={78} h={35} r={6} /><T x={832} y={46} s={12.500} b m>Login</T>
    <Box x={76} y={156} w={305} h={306} />
    <g transform="rotate(-32 215 265)"><path className="ln thick" d="M118 210Q118 198 130 198H172L184 180H246L258 198H300Q312 198 312 210V322Q312 334 300 334H130Q118 334 118 322Z" /><path className="ln" d="M118 224H156M274 224H312M130 190h22v8M276 190h20v8" /><T x={215} y={194} s={11} b m>SONY</T></g>
    {[62, 48, 30, 12].map((r) => <circle key={r} className="ln paper" cx={219} cy={277} r={r} />)}
    {[[172, 393, 42], [172, 393, 28], [172, 393, 11], [270, 393, 36], [270, 393, 24], [270, 393, 9]].map(([x, y, r]) => <circle key={`${x}${r}`} className="ln paper" cx={x} cy={y} r={r} />)}
    <path className="ln" d="M205 265q8-10 20-6M162 384q6-7 14-4M262 385q5-6 12-3" />
    <T x={471} y={182} s={39} b>Capture Your</T><T x={471} y={236} s={39} b>Vision</T><T x={471} y={290} s={39} b>with Premium Gear</T>
    <T x={471} y={348} s={14}>Rent top-tier cameras and equipment for your next</T><T x={471} y={373} s={14}>project. Unleash your creativity with our curated</T><T x={471} y={398} s={14}>selection.</T>
    <Box x={471} y={443} w={266} h={35} r={5} /><T x={604} y={466} s={14} b m>Rent the Best Cameras Today</T>
    <path className="ln" d="M0 536H900" /><T x={29} y={600} s={20} b>Featured Gear</T>
  </>
);

export const LINES: Record<string, () => React.ReactNode> = {
  "gearloop-web": GearLoopWeb, "eventify-web": EventifyWeb, "camera-web": CameraWeb,
};
