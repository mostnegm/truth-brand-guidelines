import type { CSSProperties, ReactNode } from "react";

// The module: how Saheeh shows a checked claim. A chain of cards reads from the claim to its
// verdict and, where there is one, to the correction:
//   type (input) → verdict → correction (output)
// The input card is rounded on its outer side, the output card on its outer side, and any card
// in between is square all round. Horizontal chains (desktop) read right to left; vertical chains
// (mobile) read top to bottom. Specs follow the design files: cards 31px tall, 1px outline,
// 5px radius, Alexandria 14px Regular labels.

export const TYPES = { statement: "تصريح", news: "خبر" } as const;
export const VERDICTS = { fabricated: "مفبرك", inaccurate: "غير دقيق", misleading: "مضلل", unclear: "غير موضح" } as const;
export type TypeKey = keyof typeof TYPES;
export type VerdictKey = keyof typeof VERDICTS;
export type Dir = "row" | "column";

const ORANGE = "#F03423";
const VERDICT_FILL = "rgba(179,33,22,0.1)"; // #B32116 at 10%
const BLUE = "#155EE7";
const COOL_WHITE = "#F5F9FF";

// Light and dark mode differ only in their neutrals: the type cards and secondary text move from
// neutrals/300 to neutrals/800. Verdict orange and correction blue are the same in both.
export function theme(dark: boolean) {
  return dark
    ? { bg: "#070B16", text: COOL_WHITE, sub: "#E0E4E9", grey: "#E0E4E9", greyFill: "rgba(224,228,233,0.1)", placeholder: "#0A1C40", rule: "#565A63" }
    : { bg: COOL_WHITE, text: "#070B16", sub: "#565A63", grey: "#565A63", greyFill: "rgba(33,37,47,0.1)", placeholder: "#C8DAFA", rule: "#A6AAB1" };
}

// Wireframe: every part drawn as an outline in neutrals/300, with no fills or labels. Each card
// instead carries its role above its centre, in Saheeh blue.
const WIRE = "#565A63";
// The label is kept (it sets the card's width) but not drawn.
const wireCard: CSSProperties = { color: "transparent", borderColor: WIRE, background: "transparent" };

const label = "font-['Alexandria',sans-serif] font-normal text-[14px] leading-none whitespace-nowrap";

type Pos = "in" | "mid" | "out";

function corners(pos: Pos, dir: Dir) {
  if (pos === "mid") return "";
  if (dir === "row") return pos === "in" ? "rounded-r-[5px]" : "rounded-l-[5px]";
  return pos === "in" ? "rounded-t-[5px]" : "rounded-b-[5px]";
}

function Card({ text, pos, dir, style, role }: { text: string; pos: Pos; dir: Dir; style: CSSProperties; role?: string }) {
  return (
    <span className={`relative inline-flex h-[31px] shrink-0 items-center justify-center border px-[10px] pb-[2px] ${label} ${corners(pos, dir)}`} style={style}>
      {text}
      {role && (
        <span dir="ltr" className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 font-['Rethink_Sans',sans-serif] text-[10px] font-medium leading-none text-[#155ee7]">
          {role}
        </span>
      )}
    </span>
  );
}

export function TypeCard({ type, pos = "in", dir = "row", dark = false, wire = false }: { type: TypeKey; pos?: Pos; dir?: Dir; dark?: boolean; wire?: boolean }) {
  const t = theme(dark);
  return <Card text={TYPES[type]} pos={pos} dir={dir} style={wire ? wireCard : { color: t.grey, borderColor: t.grey, background: t.greyFill }} role={wire ? "input" : undefined} />;
}

export function VerdictCard({ verdict, pos = "out", dir = "row", wire = false }: { verdict: VerdictKey; pos?: Pos; dir?: Dir; wire?: boolean }) {
  return <Card text={VERDICTS[verdict]} pos={pos} dir={dir} style={wire ? wireCard : { color: ORANGE, borderColor: ORANGE, background: VERDICT_FILL }} role={wire ? (pos === "mid" ? "verdict" : "output") : undefined} />;
}

export function CorrectionCard({ dir = "row", wire = false }: { dir?: Dir; wire?: boolean }) {
  return <Card text="تصحيح" pos="out" dir={dir} style={wire ? wireCard : { color: COOL_WHITE, borderColor: BLUE, background: BLUE }} role={wire ? "output" : undefined} />;
}

// In the wireframe, the connector and the arrow carry their role under their centre, in verdict orange.
function Below({ text }: { text?: string }) {
  if (!text) return null;
  return (
    // 8px below the cards' bottom edge (half a card, 15.5px, below the connector's centre), mirroring
    // the captions above the cards.
    <span dir="ltr" className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-['Rethink_Sans',sans-serif] text-[10px] font-medium leading-none" style={{ color: ORANGE, top: "calc(50% + 23.5px)" }}>
      {text}
    </span>
  );
}

// Four orange 2px square dots between the type and the verdict, like the grid's dots.
// In the wireframe they are filled in neutrals/300.
export function Dots({ dir = "row", count = 4, wire = false }: { dir?: Dir; count?: number; wire?: boolean }) {
  const len = count * 6 - 4;
  const fill = wire ? WIRE : ORANGE;
  const dots = Array.from({ length: count }, (_, i) => 1 + i * 6);
  return dir === "row" ? (
    <span className="relative mx-1 block shrink-0">
      <svg width={len} height={2} className="block" aria-hidden>
        {dots.map((x) => <rect key={x} x={x - 1} y={0} width={2} height={2} fill={fill} />)}
      </svg>
      <Below text={wire ? "processing" : undefined} />
    </span>
  ) : (
    <svg width={2} height={len} className="my-1 block shrink-0" aria-hidden>
      {dots.map((y) => <rect key={y} x={0} y={y - 1} width={2} height={2} fill={fill} />)}
    </svg>
  );
}

// The arrow into the correction. Horizontally it spans the same 28px as the dots (20px plus 4px
// on each side), so the verdict sits evenly between the type and the correction. 15px from above on mobile.
export function Arrow({ dir = "row", wire = false }: { dir?: Dir; wire?: boolean }) {
  const stroke = wire ? WIRE : BLUE;
  return dir === "row" ? (
    <span className="relative mx-1 block shrink-0">
      <svg width={20} height={9} viewBox="0 0 20 9" className="block" aria-hidden fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
        <path d="M19.5 4.5H1M4.5 1L1 4.5L4.5 8" />
      </svg>
      <Below text={wire ? "guidance" : undefined} />
    </span>
  ) : (
    <svg width={9} height={16} viewBox="0 0 9 16" className="my-1 block shrink-0" aria-hidden fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 0.5V15M1 11.5L4.5 15L8 11.5" />
    </svg>
  );
}

// A whole chain. With a correction the verdict sits in between (square); without one it is the output.
export function Chain({
  type,
  verdict,
  correction = true,
  dir = "row",
  dark = false,
  wire = false,
  zoom,
}: {
  type: TypeKey;
  verdict: VerdictKey;
  correction?: boolean;
  dir?: Dir;
  dark?: boolean;
  wire?: boolean;
  zoom?: number;
}) {
  return (
    <div
      dir="rtl"
      className={`flex ${dir === "row" ? "flex-row items-center" : "flex-col items-center"}`}
      style={zoom ? { zoom } : undefined}
      role="img"
      aria-label={`${TYPES[type]}، ${VERDICTS[verdict]}${correction ? "، تصحيح" : ""}`}
    >
      <TypeCard type={type} dir={dir} dark={dark} wire={wire} />
      <Dots dir={dir} wire={wire} />
      <VerdictCard verdict={verdict} pos={correction ? "mid" : "out"} dir={dir} wire={wire} />
      {correction && (
        <>
          <Arrow dir={dir} wire={wire} />
          <CorrectionCard dir={dir} wire={wire} />
        </>
      )}
    </div>
  );
}

// Reticle corners around a speaker's portrait, as in the symbol.
export function Portrait({ size, dark = false, color = ORANGE, fill }: { size: number; dark?: boolean; color?: string; fill?: string }) {
  const t = theme(dark);
  const c = 8;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div className="absolute inset-[5px]" style={{ background: fill ?? t.placeholder }} />
      <svg width={size} height={size} className="absolute inset-0" aria-hidden fill="none" stroke={color}>
        <path d={`M0.5 ${c}V0.5H${c} M${size - c} 0.5H${size - 0.5}V${c} M${size - 0.5} ${size - c}V${size - 0.5}H${size - c} M${c} ${size - 0.5}H0.5V${size - c}`} />
      </svg>
    </div>
  );
}

export const ORANGE_HEX = ORANGE;
export const BLUE_HEX = BLUE;

export function Quote({ children }: { children: ReactNode }) {
  return (
    <>
      <span style={{ color: BLUE }}>”</span>
      {children}
      <span style={{ color: BLUE }}>“</span>
    </>
  );
}
