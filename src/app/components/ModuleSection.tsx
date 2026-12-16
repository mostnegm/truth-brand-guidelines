import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Sub, Subs, bodyText, subheading } from "./Guideline";
import {
  Arrow,
  BLUE_HEX,
  Chain,
  CorrectionCard,
  Dots,
  ORANGE_HEX,
  Portrait,
  TypeCard,
  VerdictCard,
  TYPES,
  VERDICTS,
  theme,
  type TypeKey,
  type VerdictKey,
} from "./Module";

// Every example is shown in light and dark mode: side by side from 1280px, stacked below that.
// The light panel is outlined; the dark panel is ink. Mockups carry their own page background.
// Desktop-width examples (stack) always take the full width, one above the other.
function Modes({ children, className = "", stack = false }: { children: (dark: boolean) => ReactNode; className?: string; stack?: boolean }) {
  return (
    <div className={`grid gap-4 ${stack ? "" : "xl:grid-cols-2"}`}>
      {[false, true].map((dark) => (
        <div
          key={String(dark)}
          className={`flex min-w-0 items-center justify-center ${dark ? "bg-[#070b16]" : "border border-[rgba(0,0,0,0.1)]"} ${className}`}
        >
          {children(dark)}
        </div>
      ))}
    </div>
  );
}


// One cell of a slot: outlined in light mode, ink in dark mode.
function Cell({ dark, className = "", children }: { dark: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={`flex min-w-0 items-center px-6 py-10 md:px-10 ${dark ? "bg-[#070b16]" : "border border-[rgba(0,0,0,0.1)]"} ${className}`}>
      {children}
    </div>
  );
}

const PAD = "px-6 py-10 md:py-16";

// ---------------------------------------------------------------------------------------------
// Versatility: the three-card chain set into square layouts. The type, the dots and the verdict stay
// together at their fixed spacing. On a straight row the correction follows at the same spacing;
// where the layout puts it elsewhere, only the blue arrow changes, stretching and turning at sharp right
// angles to reach it. It always enters the correction from the
// right, as in the chain itself.

// kind: placeholder (default), correction text, the claim's box, the speaker's portrait, or a
// placeholder in the verdict's fill (the quote, inside the claim box)
type Rect = { x: number; y: number; w: number; h: number; kind?: "text" | "claim" | "portrait" | "tint" };
// primary/orange-emphasis-fill: #B32116 at 10%
const ORANGE_FILL = "rgba(179,33,22,0.1)";
// What the layout measures: the tile's width, the margin, the arrow's start and end, where it turns,
// the top and bottom of the type-and-verdict cluster and of the correction
type Frame = { W: number; P: number; sx: number; ex: number; tx: number; top: number; bottom: number; cTop: number; cBottom: number; cRight: number };

type Layout = {
  name: string;
  // The type and verdict, always at the right: at the top or bottom margin, or hanging from a claim
  // box at the top, as on a statement page
  cluster: "top" | "bottom" | "claim";
  verdict?: VerdictKey; // غير دقيق unless given
  type?: TypeKey; // تصريح unless given
  // For a top chain: sits under a square image this share of the inner width wide, 24px below it
  below?: number;
  correction: "top" | "bottom"; // the correction, always at the left
  // Where the arrow turns, as x in px: between the verdict (start) and the correction (end)
  turn?: (start: number, end: number) => number;
  // Placeholder content the arrow finds its way around (image blocks and headline bars), and the
  // correction's text under its card
  content: (f: Frame) => Rect[];
};

// Lines of text, right-aligned as Arabic, the last one shorter
const lines = (x0: number, x1: number, y: number, n: number, h: number, gap: number, kind?: Rect["kind"]): Rect[] =>
  Array.from({ length: n }, (_, i) => {
    const w = i === n - 1 ? (x1 - x0) * 0.6 : x1 - x0;
    return { x: x1 - w, y: y + i * (h + gap), w, h, kind };
  });
const headline = (x0: number, x1: number, y: number) => lines(x0, x1, y, 3, 6, 14);
// The correction's text: three thin (4px) lines, 12px under the card, starting under its right edge (as
// Arabic text) and running to the margin. It takes the left quarter of the tile, so the card's right
// edge sits a quarter of the way across. Bottom-placed cards are raised by its depth to make room.
const CORRECTION_TEXT = 12 + 3 * 4 + 2 * 10;
const correctionText = (P: number, cRight: number, cBottom: number) => lines(P, cRight, cBottom + 12, 3, 4, 10, "text");
// A statement's claim box: the top half of the tile's inner height
const CLAIM = 0.5;

const LAYOUTS: Layout[] = [
  // A square image at the top right, half the inner width; the chain below it, and the
  // correction's long text running down under the card to the foot
  {
    name: "Header",
    cluster: "top",
    type: "news",
    below: 0.5,
    correction: "top",
    content: ({ W, P, cBottom, cRight }) => {
      const side = (W - 2 * P) * 0.5;
      const y = cBottom + 12;
      const n = Math.max(1, Math.floor((W - P - y + 10) / 14)); // 4px lines, 10px apart, to the foot
      return [{ x: W - P - side, y: P, w: side, h: side }, ...lines(P, cRight, y, n, 4, 10, "text")];
    },
  },
  // The arrow drops halfway to the correction at the foot, beside the claim: a box tinted with the
  // verdict, as in Statement, with the speaker's portrait at the top and the quote beneath it
  {
    name: "Drop",
    cluster: "top",
    correction: "bottom",
    turn: (a, b) => Math.round((a + b) / 2),
    content: ({ W, P, tx, bottom, cBottom, cRight }) => {
      const box = { x: tx + 24, y: bottom + 24, w: W - P - tx - 24, h: W - P - (bottom + 24) };
      const pic = 72;
      const quoteTop = box.y + 16 + pic + 16;
      const n = Math.max(1, Math.floor((box.y + box.h - 16 - quoteTop + 14) / 20)); // 6px lines, 14px apart
      return [
        { ...box, kind: "claim" },
        { x: box.x + box.w - 16 - pic, y: box.y + 16, w: pic, h: pic, kind: "portrait" },
        ...lines(box.x + 16, box.x + box.w - 16, quoteTop, n, 6, 14, "tint"),
        ...correctionText(P, cRight, cBottom),
      ];
    },
  },
  // As on a statement page: the claim in a box tinted with the verdict, the speaker's portrait in
  // reticle corners and the quote beside it; the chain hangs from a dot on the box's edge, and the
  // arrow stretches across to the correction, its text beneath
  {
    name: "Statement",
    cluster: "claim",
    verdict: "fabricated",
    correction: "top",
    content: ({ W, P, cBottom, cRight }) => {
      const box = { x: P, y: P, w: W - 2 * P, h: Math.round((W - 2 * P) * CLAIM) };
      const pic = 72;
      return [
        { ...box, kind: "claim" },
        { x: W - P - 16 - pic, y: P + 16, w: pic, h: pic, kind: "portrait" },
        ...lines(P + 16, W - P - 16 - pic - 16, P + 20, 4, 6, 14, "tint"),
        ...correctionText(P, cRight, cBottom),
      ];
    },
  },
  // The chain along the foot of an image, the headline above it, the correction's text beneath
  {
    name: "Footer",
    cluster: "bottom",
    type: "news",
    correction: "bottom",
    content: ({ W, P, top, cBottom, cRight }) => [
      // The headline (three 6px lines, 46px deep) ends 24px above the chain, the image 16px above it
      { x: P, y: P, w: W - 2 * P, h: top - 24 - 46 - 16 - P },
      ...headline(P, W - P, top - 24 - 46),
      ...correctionText(P, cRight, cBottom),
    ],
  },
];

// Each tile is drawn once at its desktop size (352px square, 32px margins: as at 1440px) and scaled
// as a whole to fit its column, so the design never changes with the screen, only its size.
const S = 352;

function VersatileTile({ layout, dark }: { layout: Layout; dark: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const tile = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  const verdict = useRef<HTMLSpanElement>(null);
  const correction = useRef<HTMLSpanElement>(null);
  const [path, setPath] = useState<string | null>(null);
  const [tip, setTip] = useState<[number, number] | null>(null);
  const [content, setContent] = useState<Rect[]>([]);

  // The scale: the frame's inner width over the design's
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const fit = () => setK(el.clientWidth / S);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Measured once the fonts are in, in design px (screen px divided by the scale)
  useLayoutEffect(() => {
    const el = tile.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const q = r.width / S || 1;
      const unscale = (b: DOMRect) => ({ left: (b.left - r.left) / q, right: (b.right - r.left) / q, top: (b.top - r.top) / q, bottom: (b.bottom - r.top) / q });
      const t = { left: 0, top: 0, width: S };
      const v = unscale(verdict.current!.getBoundingClientRect());
      const c = unscale(correction.current!.getBoundingClientRect());
      // As in the chain's own arrow: the line starts 4.5px left of the verdict, and the tip sits 5px
      // right of the correction, both on the cards' centre line (a half pixel, so it stays crisp)
      const sx = Math.round(v.left - t.left) - 4.5;
      const sy = Math.round(v.top - t.top) + 15.5;
      const ex = Math.round(c.right - t.left) + 5;
      const ey = Math.round(c.top - t.top) + 15.5;
      const tx = layout.turn ? layout.turn(sx, ex) : sx;
      // A straight row uses the chain's own arrow; only a turning arrow is drawn here
      setPath(layout.turn ? `M ${sx} ${sy} H ${tx} V ${ey} H ${ex}` : null);
      setTip([ex, ey]);
      const P = 32;
      setContent(
        layout.content({
          W: t.width,
          P,
          sx,
          ex,
          tx,
          top: Math.round(v.top - t.top),
          bottom: Math.round(v.bottom - t.top),
          cTop: Math.round(c.top - t.top),
          cBottom: Math.round(c.bottom - t.top),
          cRight: Math.round(c.right - t.left),
        }),
      );
    };
    measure();
    document.fonts?.ready.then(measure);
  }, [layout]);

  const th = theme(dark);
  // Top-placed parts sit at the margin; bottom-placed ones too, unless the correction's text has to
  // fit beneath them (the correction, and in the footer the whole row)
  const raised = layout.correction === "bottom";
  // Under a claim box, the cards' row starts 25.5px below its edge: the dot's lower half (3.5px)
  // and a column of three dots (22px)
  const claimEdge = `(var(--p) + (100% - 2 * var(--p)) * ${CLAIM})`;
  const place = (at: "top" | "bottom" | "claim", raise: boolean) =>
    at === "claim"
      ? { top: `calc(${claimEdge})` } // the dot's own -3.5px margin centres it on the edge
      : at === "top"
        ? {
            top:
              layout.cluster === "claim"
                ? `calc(${claimEdge} + 25.5px)`
                : layout.below
                  ? `calc(var(--p) + (100% - 2 * var(--p)) * ${layout.below} + 24px)`
                  : "var(--p)",
          }
        : { bottom: raise ? `calc(var(--p) + ${CORRECTION_TEXT}px)` : "var(--p)" };
  return (
    <div
      ref={frame}
      className={`relative aspect-square min-w-0 overflow-hidden ${dark ? "bg-[#070b16]" : ""}`}
      role="img"
      aria-label={`${layout.name}: ${TYPES[layout.type ?? "statement"]}، ${VERDICTS[layout.verdict ?? "inaccurate"]}، تصحيح`}
    >
      <div ref={tile} className="absolute left-0 top-0 [--p:32px]" style={{ width: S, height: S, transform: `scale(${k})`, transformOrigin: "0 0" }}>
      {content.map((r, i) => {
        const box = { left: r.x, top: r.y, width: Math.max(0, r.w), height: Math.max(0, r.h) };
        if (r.kind === "portrait")
          return (
            <div key={i} className="absolute" style={box}>
              <Portrait size={r.w} dark={dark} fill={ORANGE_FILL} />
            </div>
          );
        if (r.kind === "claim") return <div key={i} className="absolute border" style={{ ...box, borderColor: ORANGE_HEX, background: ORANGE_FILL }} />;
        return <div key={i} className="absolute" style={{ ...box, background: r.kind === "text" ? (dark ? "#f5f9ff" : BLUE_HEX) : r.kind === "tint" ? ORANGE_FILL : th.placeholder }} />;
      })}
      {path && tip && (
        <svg className="absolute inset-0 h-full w-full" aria-hidden fill="none" stroke={BLUE_HEX} strokeLinecap="round" strokeLinejoin="round">
          <path d={path} strokeLinejoin="miter" /> {/* square corners */}
          <path d={`M ${tip[0] + 3.5} ${tip[1] - 3.5} L ${tip[0]} ${tip[1]} L ${tip[0] + 3.5} ${tip[1] + 3.5}`} />
        </svg>
      )}
      <div
        dir="rtl"
        className={`absolute flex ${layout.cluster === "claim" ? "right-[calc(var(--p)+16px)] items-end" : "right-[var(--p)] items-center"}`}
        style={place(layout.cluster, raised && layout.cluster === "bottom")}
      >
        {layout.cluster === "claim" ? (
          // Hanging from a dot on the claim box's edge, as on the statement page
          <div className="flex flex-col items-center">
            <span className="-mt-[3.5px] block size-[7px] rounded-full" style={{ background: ORANGE_HEX }} />
            <Dots dir="column" count={3} />
            <TypeCard type={layout.type ?? "statement"} dark={dark} />
          </div>
        ) : (
          <TypeCard type={layout.type ?? "statement"} dark={dark} />
        )}
        {/* The dots and verdict centred on the cards' row */}
        <div dir="rtl" className="flex h-[31px] items-center">
          <Dots />
          <span ref={verdict} className="inline-flex">
            <VerdictCard verdict={layout.verdict ?? "inaccurate"} pos="mid" />
          </span>
          {/* On a straight row the three cards keep the chain's even spacing: the arrow is as
              long as the dots */}
          {!layout.turn && (
            <>
              <Arrow />
              <span ref={correction} className="inline-flex">
                <CorrectionCard />
              </span>
            </>
          )}
        </div>
      </div>
      {/* Where the arrow turns, the correction stands apart, its right edge a quarter of the way
          across the tile's inner width */}
      {layout.turn && (
        <span
          ref={correction}
          className="absolute inline-flex"
          style={{ ...place(layout.correction, raised), right: "calc(100% - var(--p) - (100% - 2 * var(--p)) / 4)" }}
        >
          <CorrectionCard />
        </span>
      )}
      </div>
      {/* The light tile's outline, on top and unscaled, so the design inside keeps its full size */}
      {!dark && <div className="pointer-events-none absolute inset-0 border border-[rgba(0,0,0,0.1)]" />}
    </div>
  );
}

export default function ModuleSection() {
  return (
    <section id="the-module" className="border-t border-[rgba(0,0,0,0.1)] px-5 py-8 md:px-8 md:py-8 lg:px-8 lg:pb-[120px]">
      <div className="flex flex-col gap-24 lg:gap-32">
        <div className="flex flex-col gap-5 xl:grid xl:grid-cols-3 xl:items-start xl:gap-8">
          <h2 className={subheading}>The Module</h2>
          <p className={`${bodyText} xl:col-span-2`}>
            Every claim Saheeh checks is shown the same way: as a chain of cards that leads from the claim to its verdict and, where
            there is one, to the correction. The chain is the same everywhere, in lists, on cards and on full pages; only its direction
            and its content change.
          </p>
          {/* The whole chain as a wireframe across the full width, then light and dark side by side */}
          <div className="mt-5 flex flex-col gap-4 xl:col-span-3 xl:mt-2">
            <div className={`flex min-w-0 items-center justify-center border border-[rgba(0,0,0,0.1)] ${PAD}`}>
              <div className="md:[zoom:1.5]">
                <Chain type="statement" verdict="misleading" wire />
              </div>
            </div>
            <Modes className={PAD}>
              {(dark) => (
                <div className="md:[zoom:1.5]">
                  <Chain type="statement" verdict="misleading" dark={dark} />
                </div>
              )}
            </Modes>
          </div>
        </div>

        <Subs>
          <Sub
            eyebrow="The Module"
            title="Direction and corners"
            text="The chain comes in two forms: horizontal, reading right to left, and vertical, reading top to bottom. In both, the first and last cards are rounded on their outer sides, and any card in between is square all round."
          >
            <div className="flex flex-col gap-4">
              {/* Slot 1: horizontal chains, light | dark, without and then with a correction. Cells
                  meet without a gap; each chain sits at the right, where it starts. */}
              <div className="grid md:grid-cols-2">
                {[false, true].map((dark) => (
                  <Cell key={String(dark)} dark={dark} className="flex-col items-end justify-center gap-5">
                    <Chain type="statement" verdict="unclear" correction={false} dark={dark} />
                    <Chain type="statement" verdict="unclear" dark={dark} />
                  </Cell>
                ))}
              </div>
              {/* Slot 2: vertical chains, light | dark, each with and without a correction */}
              <div className="grid md:grid-cols-2">
                {[false, true].map((dark) => (
                  <Cell key={String(dark)} dark={dark} className="items-start justify-center gap-10">
                    <Chain type="statement" verdict="unclear" dir="column" dark={dark} />
                    <Chain type="statement" verdict="unclear" dir="column" correction={false} dark={dark} />
                  </Cell>
                ))}
              </div>
            </div>
          </Sub>

          <Sub
            eyebrow="The Module"
            title="In use"
            text="The chain fits any layout. The type and the verdict always stay together at their fixed spacing; only the blue arrow changes, stretching and turning to reach the correction wherever the layout needs it."
          >
            <div className="grid gap-4 md:grid-cols-2">
              {LAYOUTS.map((layout, i) => (
                <VersatileTile key={layout.name} layout={layout} dark={i === 1 || i === 2} />
              ))}
            </div>
          </Sub>
        </Subs>
      </div>
    </section>
  );
}
