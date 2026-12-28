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

const EventifyWeb = () => (
  <>
    {[[610, 90, 26], [690, 150, 14], [822, 108, 34], [585, 420, 20], [770, 430, 40], [670, 520, 16], [850, 520, 22], [500, 160, 12], [390, 540, 18]].map(([x, y, r]) => <circle key={x} className="ln" cx={x} cy={y} r={r} />)}
    <path className="ln" d="M77 28l14 14M91 28L77 42" /><T x={105} y={40} s={14.5} b>EventifyX</T>
    <Box x={298} y={21} w={229} h={29} /><Box x={299} y={24} w={49} h={23} r={7} />{[["Home", 323], ["Events", 378], ["Create", 429], ["Contact", 485]].map(([a, x]) => <T key={a} x={Number(x)} y={39} s={10.5} b m>{a}</T>)}
    <Box x={661} y={22} w={25} h={26} /><circle className="ln" cx={673.5} cy={35} r={4} /><T x={707} y={39} s={11} b>Log In</T><Box x={755} y={22} w={70} h={26} /><T x={790} y={39} s={11} b m>Join Now</T>
    <Box x={67} y={79} w={196} h={25} r={12} /><path className="ln" d="M80 86v11M75 91.5h11" /><T x={93} y={95.5} s={9.5} b>Transforming your Event Experiences</T>
    <T x={67} y={178} s={53} b>Discover</T><T x={67} y={244} s={53} b>Extraordinary</T><T x={67} y={309} s={53} b>Experiences</T>
    <T x={67} y={356} s={13}>Join millions of people discovering events, festivals, and</T><T x={67} y={380} s={13}>workshops tailored to your soul’s calling.</T>
    <Box x={67} y={417} w={157} h={44} r={22} /><T x={145} y={443} s={13} b m>Start Exploring</T><Box x={234} y={417} w={182} h={44} r={22} /><path className="ln" d="M262 433v11l9-5.500z" /><T x={341} y={443} s={13} b m>Watch How it Works</T>
    {[80, 98, 116, 134, 152, 166].map((x) => <circle key={x} className="ln paper" cx={x} cy={505} r={12} />)}<T x={192} y={509} s={9.5} b>Trusted by event creators globally</T>
    <path className="ln" d="M570 293H710M570 306H710" />
    {[[445, 281, 125, "Connect", "12.5k Joined"], [710, 263, 148, "Secure payments", "Verified Merchant"]].map(([x, y, w, a, b]) => (
      <g key={a}><rect className="ln paper" x={x} y={y} width={w} height={61} rx={14} /><Box x={Number(x) + 17} y={Number(y) + 16} w={29} h={29} r={7} /><T x={Number(x) + 56} y={Number(y) + 27} s={8} b>{a}</T><T x={Number(x) + 56} y={Number(y) + 41} s={9.5} b>{b}</T></g>
    ))}
  </>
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
