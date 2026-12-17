import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import saheehRaw from "../../assets/logos/saheeh.svg?raw";
import masrRaw from "../../assets/logos/saheeh-masr.svg?raw";
import iraqRaw from "../../assets/logos/saheeh-iraq.svg?raw";
import saheehEnRaw from "../../assets/logos/saheeh-en.svg?raw";
import masrEnRaw from "../../assets/logos/saheeh-masr-en.svg?raw";
import iraqEnRaw from "../../assets/logos/saheeh-iraq-en.svg?raw";
import { Sub, Subs, bodyText, subheading } from "./Guideline";
import imgLight from "../../assets/clouds.jpg";
import imgDark from "../../assets/sunset.jpg";
import faviconLight from "../../assets/in-use/favicon-light.svg";
import faviconDark from "../../assets/in-use/favicon-dark.svg";
import profileIphone from "../../assets/in-use/profile-iphone.png";

// The section is split by element, after brand.base.org: the symbol, the country edition logos and
// the mother brand logo, each with its own subsections (color, clear space, size, misuse).

// The logo files are drawn in black with no fills of their own, so each one is placed
// inline and takes the color of its surroundings (fill="currentColor"). The English files color
// themselves through a style sheet and classes; those are removed, since inline they would override
// the page's colors (and, being global, reach other drawings on the page too).
const inner = (raw: string) =>
  raw
    .slice(raw.indexOf(">", raw.indexOf("<svg")) + 1, raw.lastIndexOf("</svg>"))
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/\sclass="[^"]*"/g, "");
const ART = {
  saheeh: inner(saheehRaw),
  masr: inner(masrRaw),
  iraq: inner(iraqRaw),
  saheehEn: inner(saheehEnRaw),
  masrEn: inner(masrEnRaw),
  iraqEn: inner(iraqEnRaw),
};

// Tight boxes around each drawing, in the files' own units.
const BOX = {
  saheeh: "30 99 2339 773",
  masr: "30 40 2340 890",
  iraq: "29 87 2465 983",
  saheehEn: "26 40 3150 889",
  masrEn: "17 40 2756 889",
  iraqEn: "19 41 2743 914",
  symbol: "1598 99 771 773", // the symbol, cut from the master logo
};

// The master logo, in its file's units: the eye, and the symbol's ring (four arcs on a circle,
// with the gaps between them on the horizontal and vertical axes).
const SAHEEH_EYE = { cx: 1981, cy: 486.9, r: 170 };
// The square highlight (the iris) inside the eye: its straight edges lie on x = 1981 and y = 487.
const IRIS = { x: 1981, y: 487 };
// The iris is a quarter of a ring centred where those edges meet: its arcs have radii 118.7 and 68.3.
const IRIS_RING = { outer: 118.7, inner: 68.3 };
const RING = { cx: 1984, cy: 485.2, outer: 400, inner: 318.5 };
// The ring's arcs end on radial cuts. Two outer corners, one at a vertical gap and one at a
// horizontal gap; mirrored on both axes they give all eight cuts, on four lines through the centre.
const RING_CUTS = [
  { x: 1878.9, y: 99.1 }, // about 15.2° off the vertical axis
  { x: 1598.6, y: 377.3 }, // about 15.6° off the horizontal axis
];

// Saheeh Masr, in its file's units: [x, y, w, h] of the symbol and the wordmark, and the eye.
const MASR_SYMBOL = [1482.7, 40.6, 887.1, 889.1];
const MASR_WORD = [30, 132, 1216, 794];
const MASR_EYE = { cx: 1923, cy: 487.2, r: 195.8 };
const MASR_GAP = MASR_SYMBOL[0] - (MASR_WORD[0] + MASR_WORD[2]);

type Art = keyof typeof ART;

// Give it a height (or a width); the other side follows the drawing's proportions.
function Logo({ art, box = BOX[art], label, className = "", stretch = false }: { art: Art; box?: string; label: string; className?: string; stretch?: boolean }) {
  return (
    <svg
      viewBox={box}
      fill="currentColor"
      role="img"
      aria-label={label}
      preserveAspectRatio={stretch ? "none" : undefined}
      className={`block shrink-0 ${className}`}
      dangerouslySetInnerHTML={{ __html: ART[art] }}
    />
  );
}

const body = "font-['Rethink_Sans',sans-serif] font-normal text-[15px] tracking-[-0.15px] text-[#575757] leading-[1.3]";
const line = "border-[rgba(0,0,0,0.1)]";


// A row of separate slots that hug their content, with gaps between them, wrapping as needed.
function Table({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-4">{children}</div>;
}
const SLOT = `border ${line}`;
const PAD = "p-6 md:p-8"; // the same on all four sides

// A slot with its content centred both ways.
function Cell({ className = "", style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className={`flex items-center justify-center ${SLOT} ${PAD} ${className}`} style={style}>
      {children}
    </div>
  );
}

// A slot filled with a photo, scaled to cover it.
const photo = (src: string): CSSProperties => ({
  backgroundImage: `url(${src})`,
  backgroundSize: "cover",
  backgroundPosition: "center",
});

// Slot content heights: full logos and profile pictures, and the smaller color and misuse examples.
// Logo tables: two editions and a profile picture fit one row beside the text (1280px and up).
const LOGO_H = "h-[72px] xl:h-[56px]";
const SMALL_H = "h-[48px] md:h-[64px]";

const ON_BLUE = "bg-[#155ee7] text-[#f5f9ff]";

// The symbol on its own, in a round profile picture. Editions: the blue symbol, with the circle
// drawn as an outline (blue backgrounds are kept for the mother brand). Mother brand: cool-white on blue.
function ProfilePicture({ edition = false, className = "" }: { edition?: boolean; className?: string }) {
  const colors = edition ? "text-[#155ee7] border border-[rgba(0,0,0,0.1)]" : "bg-[#155ee7] text-[#f5f9ff]";
  return (
    <Cell className={className}>
      <div className={`flex size-[72px] items-center justify-center rounded-full xl:size-[56px] ${colors}`}>
        <Logo art="saheeh" box={BOX.symbol} label="Saheeh symbol in a profile picture" className="h-[62%]" />
      </div>
    </Cell>
  );
}
const EDITION = "text-[#155ee7]"; // edition logos are blue by default

// Every misuse slot is as wide as the widest example: the mother brand logo (2339 × 773) at
// 48px / 64px tall, plus padding: 145 + 2 × 24 ≈ 193px, and 194 + 2 × 32 ≈ 258px from tablets up.
const MISUSE_W = "w-[193px] md:w-[258px]";

type MisuseItem = { text: string; art: ReactNode; cell?: string };

function Misuse({ items }: { items: MisuseItem[] }) {
  return (
    <Table>
      {items.map((m) => (
        <div key={m.text} className={`flex flex-col ${SLOT}`}>
          <div className={`flex ${MISUSE_W} items-center justify-center ${PAD} ${m.cell ?? EDITION}`}>{m.art}</div>
          {/* w-0 min-w-full: the caption wraps to the example's width instead of widening the slot.
              Every caption takes three lines' height, so all slots in a row match and the
              examples keep equal padding. */}
          <p className={`w-0 min-w-full min-h-[calc(3lh_+_24px)] border-t ${line} px-3 py-3 ${body}`}>{m.text}</p>
        </div>
      ))}
    </Table>
  );
}

const SHADOW = "[filter:drop-shadow(6px_8px_4px_rgba(7,11,22,0.2))]";

const MASTER_MISUSE: MisuseItem[] = [
  {
    text: "Don’t crop the blue background closer than the clear space.",
    art: (
      <div className={`${ON_BLUE} p-[3px] md:p-[4px]`}>
        <Logo art="saheeh" label="Mother brand logo on a blue background cropped too tight" className="h-[40px] md:h-[54px]" />
      </div>
    ),
    cell: "",
  },
  {
    text: "Don’t change the background color. The mother brand is always on Saheeh blue.",
    art: <Logo art="saheeh" label="Mother brand logo on orange" className={SMALL_H} />,
    cell: "bg-[#f05423] text-[#f5f9ff]",
  },
  {
    text: "Don’t add gradients, shadows or other effects to the background.",
    art: <Logo art="saheeh" label="Mother brand logo on a blue gradient" className={SMALL_H} />,
    cell: "bg-[linear-gradient(135deg,#155ee7,#0b2f74)] text-[#f5f9ff]",
  },
];

const EDITION_MISUSE: MisuseItem[] = [
  {
    text: "Don’t recolor the logo. Orange is kept for verdicts.",
    art: <Logo art="masr" label="Logo in orange" className={`${SMALL_H} text-[#f05423]`} />,
  },
  {
    text: "Don’t rearrange the symbol and the wordmark.",
    art: (
      <svg viewBox={BOX.masr} fill="currentColor" role="img" aria-label="Symbol moved to the left of the wordmark" className={`block shrink-0 ${SMALL_H} w-auto`}>
        <svg x={30} y={MASR_SYMBOL[1]} width={MASR_SYMBOL[2]} height={MASR_SYMBOL[3]} viewBox={MASR_SYMBOL.join(" ")} dangerouslySetInnerHTML={{ __html: ART.masr }} />
        <svg x={30 + MASR_SYMBOL[2] + MASR_GAP} y={MASR_WORD[1]} width={MASR_WORD[2]} height={MASR_WORD[3]} viewBox={MASR_WORD.join(" ")} dangerouslySetInnerHTML={{ __html: ART.masr }} />
      </svg>
    ),
  },
  {
    text: "Don’t add shadows, outlines or other effects.",
    art: <Logo art="masr" label="Logo with a drop shadow" className={`${SMALL_H} ${SHADOW}`} />,
  },
  {
    text: "Don’t place a logo on a background without enough contrast.",
    art: <Logo art="masr" label="Blue logo on dark blue" className={SMALL_H} />,
    cell: "bg-[#0f3d93] text-[#155ee7]",
  },
];

const guide = { fill: "none", stroke: "#a6aab1", strokeWidth: 4, strokeDasharray: "20 14" };
const outline = { fill: "none", stroke: "#070b16", strokeWidth: 4 };

// Full-width panels for a single piece of artwork, after brand.base.org: no fixed shape, just the
// artwork at a set size with 40px above and below it on phones, 160px from tablets up.
const PANEL = "flex w-full min-w-0 items-center justify-center py-10 md:py-40";

// The symbol's construction, on ink: its cool-white outline over the circles of its ring, with axes along the
// straight edges of the iris. The ring is 160px across on phones and 300px from tablets up.
// It is drawn in screen pixels (measured on resize) so every line is exactly 1px and the axes
// land on half pixels, which keeps each one to a single crisp pixel column and row.
function ConstructionDiagram() {
  const box = useRef<HTMLDivElement>(null);
  const [pw, setPw] = useState(0); // the panel's width on screen
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPw(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Past the ring, circles step out by the ring's own proportion (outer ÷ inner ≈ 1.256), so each
  // band repeats the ring's. The first of them carries the angle labels.
  const STEP = RING.outer / RING.inner;
  const RIM = 15; // the angle labels' depth past their circle
  // One fixed design, labels and all: a 150px ring (px per unit), the smallest at which the labels
  // clear the ring's arcs. Where the screen is too narrow, as on phones, the finished drawing is
  // scaled down as a whole (k), so that the panel, with its 40px above and below, is never taller
  // than it is wide. It is never cropped top or bottom, only at the sides, where the circles run on
  // for atmosphere: the design is simply drawn wider or narrower (w, in design px) to fill the panel.
  const PAD = 80; // the panel's padding above and below on phones (py-10)
  const s = 150 / RING.outer;
  const labelR = RING.outer * STEP * s; // the first circle past the ring
  const h = Math.ceil(2 * (labelR + RIM)) + 1; // room for the angles
  const k = pw ? Math.min(1, (pw - PAD) / h) : 1; // the drawing's scale on screen
  const w = pw / k; // the design's width
  const ix = Math.floor(w / 2) + 0.5;
  const iy = Math.floor(h / 2) + 0.5;
  const X = (u: number) => ix + (u - IRIS.x) * s;
  const Y = (u: number) => iy + (u - IRIS.y) * s;
  const line = { fill: "none", stroke: "#c8dafa" /* tints/800 */, strokeWidth: 1 };
  const far = Math.hypot(w / 2, h / 2 + 160) + 20; // past the panel's farthest corner
  // A grid angle (degrees from the top, clockwise) as drawn, in radians from the right (y down). The
  // 15° and 75° steps in each quarter are moved onto the arcs' cuts, 15.2° off the vertical axis and
  // 15.6° off the horizontal, so the lines run exactly along them.
  const offV = Math.atan2(Math.abs(RING_CUTS[0].x - RING.cx), Math.abs(RING_CUTS[0].y - RING.cy)) * (180 / Math.PI);
  const offH = Math.atan2(Math.abs(RING_CUTS[1].y - RING.cy), Math.abs(RING_CUTS[1].x - RING.cx)) * (180 / Math.PI);
  const rad = (a: number) => {
    const q = a % 90;
    const fromVertical = Math.floor(a / 90) % 2 === 0; // the quarters starting at the top and bottom
    const exact = q === 15 ? (fromVertical ? offV : offH) : q === 75 ? 90 - (fromVertical ? offH : offV) : q;
    return ((a - q + exact - 90) * Math.PI) / 180;
  };
  const LABEL = "#c8dafa"; // tints/800

  return (
    <div className={`${PANEL} overflow-hidden bg-[#f5f9ff]`}>
      {/* The measured box takes the panel's width but never sets it, so the page can always shrink.
          The drawing spills out of it across the panel's padding, and the panel clips it. */}
      <div ref={box} className="relative w-full min-w-0" style={{ height: h * k }}>
        {pw > 0 && (
          <svg
            width={pw}
            height={h * k}
            viewBox={`0 0 ${w} ${h}`}
            role="img"
            aria-label="The Saheeh symbol as a wireframe, over the circles of its ring, with axes along the edges of the iris. The inner ring is 80%, the eye 40%, and the iris’s outer and inner circles 30% and 15% of the outer ring’s diameter."
            overflow="visible"
            className="absolute inset-0 block"
          >
            {/* The polar grid, under everything else. Lines every 15° run from the eye circle out across the
                whole panel, each pair on one straight line through the centre. The axes, in the same tint,
                run unbroken edge to edge through the iris's corner. The 15° and 75° lines lie on the arcs' exact cuts
                (15.2° and 15.6° off the axes). Circles: past the ring, each 1.256 times the last (the
                ring's own proportion), on across the panel for atmosphere only. */}
            {(() => {
              const cx = X(RING.cx);
              const cy = Y(RING.cy);
              const radii: number[] = [];
              for (let r = labelR; r < far; r *= STEP) radii.push(r);
              return (
                <g>
                  {radii.map((r) => (
                    <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="#dfebff" /* tints/900 */ strokeWidth={1} />
                  ))}
                  {Array.from({ length: 12 }, (_, i) => i * 15)
                    .filter((a) => a % 90 !== 0)
                    .flatMap((a) => [a, a + 180])
                    .map((a) => {
                      // From the eye circle out to past the panel's edge
                      const t = rad(a);
                      const r0 = SAHEEH_EYE.r * s;
                      return (
                        <line
                          key={a}
                          x1={cx + r0 * Math.cos(t)}
                          y1={cy + r0 * Math.sin(t)}
                          x2={cx + far * Math.cos(t)}
                          y2={cy + far * Math.sin(t)}
                          stroke="#dfebff" // tints/900
                          strokeWidth={1}
                        />
                      );
                    })}
                  <line x1={ix - far} y1={iy} x2={ix + far} y2={iy} {...line} stroke="#dfebff" /* tints/900 */ />
                  <line x1={ix} y1={iy - far} x2={ix} y2={iy + far} {...line} stroke="#dfebff" /* tints/900 */ />
                </g>
              );
            })()}
            {/* The iris's ring, completed as two circles */}
            <circle cx={ix} cy={iy} r={IRIS_RING.outer * s} {...line} />
            <circle cx={ix} cy={iy} r={IRIS_RING.inner * s} {...line} />
            <circle cx={X(RING.cx)} cy={Y(RING.cy)} r={RING.outer * s} {...line} />
            <circle cx={X(RING.cx)} cy={Y(RING.cy)} r={RING.inner * s} {...line} />
            {/* Each circle's diameter as a share of the outer ring's, rounded to simple steps on purpose
                (the drawing's own shares are 79.6%, 42.5%, 29.7% and 17.1%). Each label runs along its
                circle, 4px outside it: the ring's two centred on the vertical axis, in the gap between
                its arcs, and the eye's and iris's starting 3px right of it. */}
            {[
              { label: "Ø 100%", cx: X(RING.cx), cy: Y(RING.cy), r: RING.outer * s, centre: true },
              { label: "Ø 80%", cx: X(RING.cx), cy: Y(RING.cy), r: RING.inner * s, centre: true },
              { label: "Ø 40%", cx: X(SAHEEH_EYE.cx), cy: Y(SAHEEH_EYE.cy), r: SAHEEH_EYE.r * s },
              { label: "Ø 30%", cx: ix, cy: iy, r: IRIS_RING.outer * s },
              { label: "Ø 15%", cx: ix, cy: iy, r: IRIS_RING.inner * s },
            ].map(({ label, cx, cy, r, centre = false }, i) => {
              const R = r + 4; // the text's baseline
              const id = `construction-arc-${i}`;
              return (
                <g key={label}>
                  {/* The upper half of the circle, left to right, so the text reads upright */}
                  <path id={id} d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`} fill="none" />
                  {/* A cool-white halo clears the lines behind each label. It is its own layer underneath:
                      on a text path the browser paints each letter's stroke and fill in turn, so a stroke
                      on the label itself would cut into the letter before it. */}
                  {[true, false].map((halo) => (
                    <text
                      key={String(halo)}
                      fill={halo ? "none" : LABEL}
                      stroke={halo ? "#f5f9ff" : undefined}
                      strokeWidth={halo ? 4 : undefined}
                      strokeLinejoin="round"
                      fontFamily="'Rethink Sans', sans-serif"
                      fontSize={10}
                      fontWeight={500}
                      textAnchor={centre ? "middle" : "start"}
                    >
                      {/* The axis crosses the circle halfway along the path */}
                      <textPath href={`#${id}`} startOffset={(Math.PI * R) / 2 + (ix - cx) + (centre ? 0 : 3)}>
                        {label}
                      </textPath>
                    </text>
                  ))}
                </g>
              );
            })}
            {/* The radial grid's angles, every 15° from the top, clockwise, curved just outside the first
                circle past the rim.
                Two circular paths keep them upright: clockwise from the bottom for the upper half (the
                letters stand on the outside of the curve), anticlockwise from the top for the lower half. */}
            {(() => {
              const cx = X(RING.cx);
              const cy = Y(RING.cy);
              const R1 = labelR + 5; // upper labels' baseline
              const R2 = labelR + 12; // lower labels' baseline (their tops face the centre)
              const P = (r: number, deg: number) => `${cx + r * Math.cos((deg * Math.PI) / 180)} ${cy + r * Math.sin((deg * Math.PI) / 180)}`;
              const font = { fill: "#c8dafa" /* tints/800 */, fontFamily: "'Rethink Sans', sans-serif", fontSize: 10, fontWeight: 500, textAnchor: "middle" as const };
              return (
                <g>
                  <path id="construction-deg-up" d={`M ${P(R1, 90)} A ${R1} ${R1} 0 0 1 ${P(R1, 270)} A ${R1} ${R1} 0 0 1 ${P(R1, 90)}`} fill="none" />
                  <path id="construction-deg-down" d={`M ${P(R2, -90)} A ${R2} ${R2} 0 0 0 ${P(R2, 90)} A ${R2} ${R2} 0 0 0 ${P(R2, -90)}`} fill="none" />
                  {Array.from({ length: 24 }, (_, i) => i * 15).map((a) => {
                    const t = (rad(a) * 180) / Math.PI; // as drawn: from the right, clockwise (y down)
                    const up = a <= 90 || a >= 270;
                    const offset = up
                      ? ((((t - 90) % 360) + 360) % 360) * (Math.PI / 180) * R1
                      : ((((-90 - t) % 360) + 360) % 360) * (Math.PI / 180) * R2;
                    return (
                      <g key={a}>
                        {/* A cool-white halo underneath, as on the diameter labels */}
                        {[true, false].map((halo) => (
                          <text
                            key={String(halo)}
                            {...font}
                            fill={halo ? "none" : font.fill}
                            stroke={halo ? "#f5f9ff" : undefined}
                            strokeWidth={halo ? 4 : undefined}
                            strokeLinejoin="round"
                          >
                            <textPath href={up ? "#construction-deg-up" : "#construction-deg-down"} startOffset={offset}>
                              {a}°
                            </textPath>
                          </text>
                        ))}
                      </g>
                    );
                  })}
                </g>
              );
            })()}
            {/* The symbol last, so it sits on top of every other layer, labels and their halos included */}
            {/* The symbol is cut from the mother brand logo by its box, which also keeps the wordmark
                out. The box is widened by 2px all round, so the outline's outer half isn't clipped
                where the arcs' corners touch it. */}
            {(() => {
              const m = 2 / s; // 2px, in the file's units
              return (
                <svg
                  x={X(1598 - m)}
                  y={Y(99 - m)}
                  width={(771 + 2 * m) * s}
                  height={(773 + 2 * m) * s}
                  viewBox={`${1598 - m} ${99 - m} ${771 + 2 * m} ${773 + 2 * m}`}
                  fill="none"
                  stroke="#155ee7"
                  strokeWidth={1.5 / s} // 1.5px on screen
                  dangerouslySetInnerHTML={{ __html: ART.saheeh }}
                />
              );
            })()}
          </svg>
        )}
      </div>
    </div>
  );
}

// The clear space diagram: a logo as a wireframe. The clear space equals the width of the eye,
// so the eye itself is drawn in the space on each side to show it.
function ClearSpaceDiagram({ art, eye, label }: { art: Art; eye: { cx: number; cy: number; r: number }; label: string }) {
  const [bx, by, bw, bh] = BOX[art].split(" ").map(Number);
  const { cx: ex, cy: ey, r } = eye;
  const space = 2 * r;
  const pad = 40;
  const eyes = [
    [bx + bw / 2, by - r],
    [bx + bw / 2, by + bh + r],
    [bx - r, by + bh / 2],
    [bx + bw + r, by + bh / 2],
  ];

  return (
    <svg
      viewBox={`${bx - space - pad} ${by - space - pad} ${bw + 2 * space + 2 * pad} ${bh + 2 * space + 2 * pad}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full max-w-[560px]"
    >
      {/* Clear space boundary and the logo's own box */}
      <rect x={bx - space} y={by - space} width={bw + 2 * space} height={bh + 2 * space} {...guide} />
      <rect x={bx} y={by} width={bw} height={bh} {...guide} />
      {/* The logo, outlines only */}
      <g {...outline} dangerouslySetInnerHTML={{ __html: ART[art] }} />
      {/* The eye, cut from the logo, filling the clear space on each side */}
      {eyes.map(([cx, cy]) => (
        <svg
          key={`${cx}-${cy}`}
          x={cx - r}
          y={cy - r}
          width={space}
          height={space}
          viewBox={`${ex - r - 4} ${ey - r - 4} ${space + 8} ${space + 8}`}
          {...outline}
          dangerouslySetInnerHTML={{ __html: ART[art] }}
        />
      ))}
    </svg>
  );
}

// One element of the logo system: its name and intro, then its subsections.
function Group({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-5 xl:grid xl:grid-cols-3 xl:items-start xl:gap-8">
        <h3 className={subheading}>{title}</h3>
        <p className={`${bodyText} xl:col-span-2`}>{text}</p>
      </div>
      <Subs>{children}</Subs>
    </div>
  );
}

// Arabic and English logos in pairs, one pair per row: Arabic on the right, English on the left, as
// each reads from its own side. Every logo is the same height: 32px on phones, 56px from tablets up.
function LanguagePairs({ rows, className }: { rows: { ar: Art; en: Art; name: string }[]; className: string }) {
  return (
    <div dir="rtl" className="grid grid-cols-2 gap-4">
      {rows.flatMap(({ ar, en, name }) => [
        <div key={ar} className={`flex min-w-0 items-center justify-center px-6 py-10 md:px-8 md:py-14 ${className === ON_BLUE ? "" : SLOT} ${className}`}>
          <Logo art={ar} label={`${name} logo in Arabic`} className="h-[32px] w-auto md:h-[56px]" />
        </div>,
        <div key={en} className={`flex min-w-0 items-center justify-center px-6 py-10 md:px-8 md:py-14 ${className === ON_BLUE ? "" : SLOT} ${className}`}>
          <Logo art={en} label={`${name} logo in English`} className="h-[32px] w-auto md:h-[56px]" />
        </div>,
      ])}
    </div>
  );
}

export default function LogoSection() {
  return (
    <section id="logo" className="border-t border-[rgba(0,0,0,0.1)] px-5 py-8 md:px-8 md:py-8 lg:px-8 lg:pb-[120px]">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-24 lg:gap-32">
          {/* Symbol */}
          <Group
            title="Symbol"
            text="The symbol is the eye at the centre of every Saheeh logo. It appears in the mother brand logo and in every country edition logo, and stands on its own where a full logo doesn’t fit."
          >
            {/* Construction: the wireframe alone, across the full width */}
            <ConstructionDiagram />
            <Sub
              level={4}
              eyebrow="Symbol"
              title="Profile picture"
              text="In a round profile picture the symbol sits at the centre. For a country edition, the blue symbol sits in an outlined circle. For the mother brand, the symbol is cool-white on a blue circle."
            >
              {/* From tablets up: the two profile pictures stacked in a column beside the phone, cropped
                  square. Two square tiles and the gap between them are as tall as the square image
                  when each tile is a third of the width less the two gaps. */}
              <div className="flex flex-col gap-4 md:grid md:grid-cols-[calc((100%-32px)/3)_1fr]">
                <div className="flex gap-4 md:flex-col">
                  <ProfilePicture edition className="md:flex-1" />
                  <ProfilePicture className="md:flex-1" />
                </div>
                <img
                  src={profileIphone}
                  alt="The Saheeh Masr profile on a phone, with the blue symbol in an outlined circle as the profile picture"
                  className="block aspect-square w-full object-cover"
                />
              </div>
            </Sub>
            <Sub
              level={4}
              eyebrow="Symbol"
              title="Favicon"
              text="Use the blue symbol as the favicon. It stays visible on browser tabs in both light and dark modes."
            >
              <div className="flex flex-col gap-4">
                <img src={faviconLight} alt="The Saheeh symbol as a favicon in a light-mode browser tab" className="block h-auto w-full" />
                <img src={faviconDark} alt="The Saheeh symbol as a favicon in a dark-mode browser tab" className="block h-auto w-full" />
              </div>
            </Sub>
          </Group>

          {/* Country edition logos */}
          <Group
            title="Saheeh country editions"
            text="Saheeh reaches its audience through country editions, and their logos are the ones readers see most."
          >
            {/* The two editions, each in its own panel: stacked, then side by side from 1280px.
                Logos are 96px tall on phones, 176px from tablets up, and 140px side by side
                (Saheeh Masr is then 368px wide, inside a panel of about 460px). */}
            <div className="grid gap-4 xl:grid-cols-2">
              {/* Egypt always on the right, Iraq on the left; stacked, Egypt comes first */}
              <div className={`${PANEL} ${SLOT} ${EDITION} xl:order-2`}>
                <Logo art="masr" label="Saheeh Masr logo" className="h-[96px] w-auto md:h-[176px] xl:h-[140px]" />
              </div>
              <div className={`${PANEL} ${SLOT} ${EDITION}`}>
                <Logo art="iraq" label="Saheeh Iraq logo" className="h-[96px] w-auto md:h-[176px] xl:h-[140px]" />
              </div>
            </div>
            <Sub
              level={4}
              eyebrow="Saheeh country editions"
              title="In English"
              text="Each country edition logo also comes in English. The symbol stays the same, and moves to the left of the wordmark, where English text starts. The English logos follow the same rules for color, clear space and misuse."
            >
              <LanguagePairs
                className={EDITION}
                rows={[
                  { ar: "masr", en: "masrEn", name: "Saheeh Masr" },
                  { ar: "iraq", en: "iraqEn", name: "Saheeh Iraq" },
                ]}
              />
            </Sub>
            <Sub
              level={4}
              eyebrow="Saheeh country editions"
              title="Color"
              text="Country edition logos are blue by default. Over dark imagery they are cool-white, and over light imagery they are ink."
            >
              <Table>
                <Cell className={EDITION}>
                  <Logo art="masr" label="Saheeh Masr logo in blue" className={LOGO_H} />
                </Cell>
                <Cell className="text-[#f5f9ff]" style={photo(imgDark)}>
                  <Logo art="masr" label="Saheeh Masr logo in cool-white over a dark image" className={LOGO_H} />
                </Cell>
                <Cell className="text-[#070b16]" style={photo(imgLight)}>
                  <Logo art="masr" label="Saheeh Masr logo in ink over a light image" className={LOGO_H} />
                </Cell>
              </Table>
            </Sub>
            <Sub
              level={4}
              eyebrow="Saheeh country editions"
              title="Clear space"
              text="Keep an empty area around the logo, at least as wide as the eye at the centre of the symbol, on every side. No text, image edge or other graphic should enter this area."
            >
              <ClearSpaceDiagram
                art="masr"
                eye={MASR_EYE}
                label="The Saheeh Masr logo as a wireframe, with clear space on every side as wide as the eye in its symbol"
              />
            </Sub>
            <Sub level={4} eyebrow="Saheeh country editions" title="Misuse" text="A country edition logo only works when it is reproduced exactly. Never change its shape, color, arrangement or surroundings in the following ways.">
              <Misuse items={EDITION_MISUSE} />
            </Sub>
          </Group>

          {/* Mother brand logo */}
          <Group
            title="Saheeh mother brand"
            text="The mother brand logo stands for Saheeh as an organization, the entity behind the country editions, rather than for any one audience."
          >
            {/* The logo alone, across the full width, on its blue */}
            <div className={`${PANEL} ${ON_BLUE}`}>
              {/* 96px tall on phones (291px wide), 176px from tablets up (533px wide) */}
              <Logo art="saheeh" label="Saheeh mother brand logo" className="h-[96px] w-auto md:h-[176px]" />
            </div>
            <Sub
              level={4}
              eyebrow="Saheeh mother brand"
              title="In English"
              text="The mother brand logo also comes in English, with the symbol to the left of the wordmark, where English text starts. Like the Arabic logo, it is always cool-white on Saheeh blue."
            >
              <LanguagePairs className={ON_BLUE} rows={[{ ar: "saheeh", en: "saheehEn", name: "Saheeh mother brand" }]} />
            </Sub>
            <Sub
              level={4}
              eyebrow="Saheeh mother brand"
              title="Color"
              text="The mother brand logo is always cool-white on Saheeh blue. Over imagery it keeps its blue background, as a block around the logo."
            >
              <Table>
                <Cell className={ON_BLUE}>
                  <Logo art="saheeh" label="Saheeh mother brand logo" className={LOGO_H} />
                </Cell>
                <Cell style={photo(imgLight)}>
                  {/* The blue block is as tall as the other logos, so the slot keeps the same size; inside it,
                      the clear space (0.44 of the logo height) surrounds the logo.
                      38 + 2 × 17 = 72px, and 30 + 2 × 13 = 56px from 1280px. */}
                  <div className={`${ON_BLUE} p-[17px] xl:p-[13px]`}>
                    <Logo art="saheeh" label="Saheeh mother brand logo over an image, on its blue background" className="h-[38px] xl:h-[30px]" />
                  </div>
                </Cell>
              </Table>
            </Sub>
            <Sub
              level={4}
              eyebrow="Saheeh mother brand"
              title="Clear space"
              text="The blue background extends at least as far as the eye is wide beyond the logo, on every side. Nothing else should enter this area."
            >
              <ClearSpaceDiagram
                art="saheeh"
                eye={SAHEEH_EYE}
                label="The Saheeh mother brand logo as a wireframe, with clear space on every side as wide as the eye in its symbol"
              />
            </Sub>
            <Sub level={4} eyebrow="Saheeh mother brand" title="Misuse" text="The mother brand logo only works with its blue background. Never change it in the following ways.">
              <Misuse items={MASTER_MISUSE} />
            </Sub>
          </Group>
        </div>
      </div>
    </section>
  );
}
