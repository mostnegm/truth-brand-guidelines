import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";

// The hero: a field of 2px Saheeh-blue squares on a 32px grid, inside 32px margins.
// On desktop it is 374px tall, so its bottom line meets the line under the sidebar's
// contents list (logo block 127px + contents list 247px). Without the sidebar it is shorter.
//
// A Lottie animation (built here in code, at the grid's exact size) moves the whole grid
// steadily upwards, like rising rain. Riding on the grid, a "reticle scan": corner brackets flicker on
// at a grid point (40% → 20% → 100%), hold, flicker off (20% → 40% → 0%), then appear somewhere
// else. Each time, the square underneath grows into a blue square over two frames; halfway through
// the stop, reticle and square both turn verdict orange and grow to full size.
// A second, independent set of reticles flickers in at random moments and stays blue and at 0.75× size.
// The still grid below it shows until the animation loads, and for "reduce motion".

const STEP = 32; // grid spacing
const DOT = 2; // square size
const BLUE = [21 / 255, 94 / 255, 231 / 255, 1]; // #155EE7
const ORANGE = [240 / 255, 52 / 255, 35 / 255, 1]; // #F03423, primary/orange-emphasis

const FPS = 30;
const GAP = 8; // frames with nothing showing between stops (about 0.27s)
const SHOW = 36; // frames the reticle stays on (1.2s)
const GROW = 2; // frames for the square to grow in as the reticle appears
const TURN = 6; // frames for the blue reticle to grow into the orange one (0.2s), strongly eased
const STOPS = 8;
// The grid rises SPEED px per frame. Over one loop (STOPS × (GAP + SHOW) = 352 frames) it rises a
// whole number of rows (352px = 11 rows), so the loop is seamless, and whole pixels keep it crisp.
const SPEED = 1;
const BLUE_EVENTS = 7; // blue reticles per loop, at random moments

// Blue reticles: corners 7px from the square's centre, arms ending 3px from the axes, 2px stroke,
// 4px square. Orange (verdict) reticle: 1.5× that of the original 10px design: corners at 15px,
// arms ending 6px from the axes, 2px stroke, and a 10px square (1.5 × 6 = 9, rounded to an even
// size so it stays centred on the 2px grid square). Whole-pixel values keep the lines crisp.
const BIG = { reach: 15, end: 6, stroke: 2, square: 10 };
const SMALL = { reach: 7, end: 3, stroke: 2, square: 4 };

type Point = [number, number];

// The grid is centred across the width: whatever is left over after the last whole column is
// split between the left and right edges (rounded down to a whole pixel, so the squares stay crisp).
const columns = (width: number) => Math.floor((width - DOT) / STEP) + 1;
const gridLeft = (width: number) => Math.floor((width - ((columns(width) - 1) * STEP + DOT)) / 2);

// Where the reticle appears: [column, on-screen row]. The same sequence on every visit to the
// page, away from the edges so the brackets stay inside while the grid moves, and never two
// neighbouring stops in a row.
function pickStops(cols: number, rows: number): Point[] {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const stops: Point[] = [];
  let guard = 0;
  while (stops.length < STOPS && guard++ < 500) {
    const c = 1 + Math.floor(random() * Math.max(1, cols - 2));
    const r = 2 + Math.floor(random() * Math.max(1, rows - 4));
    const prev = stops[stops.length - 1];
    if (prev && Math.abs(prev[0] - c) + Math.abs(prev[1] - r) < 3) continue;
    stops.push([c, r]);
  }
  return stops;
}

const value = (k: unknown) => ({ a: 0, k });
const transform = () => ({
  ty: "tr",
  p: value([0, 0]),
  a: value([0, 0]),
  s: value([100, 100]),
  r: value(0),
  o: value(100),
});

type Size = typeof BIG;

// One corner bracket's path: three points (arm end, corner, arm end).
function cornerPath(sx: number, sy: number, size: Size) {
  const { reach: h, end: e } = size;
  return {
    c: false,
    i: [[0, 0], [0, 0], [0, 0]],
    o: [[0, 0], [0, 0], [0, 0]],
    v: [[sx * h, sy * e], [sx * h, sy * h], [sx * e, sy * h]],
  };
}

function corner(sx: number, sy: number, size: Size) {
  return { ty: "sh", ks: value(cornerPath(sx, sy, size)) };
}

// The four corner brackets in one color, at one size.
function reticle(size: Size, color: number[], visible?: object[]) {
  return {
    ty: "gr",
    it: [
      corner(-1, -1, size),
      corner(1, -1, size),
      corner(1, 1, size),
      corner(-1, 1, size),
      { ty: "st", c: value(color), o: value(100), w: value(size.stroke), lc: 1, lj: 1, ml: 4 },
      { ...transform(), ...(visible ? { o: { a: 1, k: visible } } : {}) },
    ],
  };
}

function square(size: Size, color: number[], visible?: object[]) {
  return {
    ty: "gr",
    it: [
      { ty: "rc", p: value([0, 0]), s: value([size.square, size.square]), r: value(0) },
      { ty: "fl", c: value(color), o: value(100), r: 1 },
      { ...transform(), ...(visible ? { o: { a: 1, k: visible } } : {}) },
    ],
  };
}

function layer(ind: number, nm: string, ks: object, shapes: object[], op: number) {
  return { ddd: 0, ind, ty: 4, nm, sr: 1, ks, ao: 0, shapes, ip: 0, op, st: 0, bm: 0 };
}

function buildAnimation(width: number, height: number) {
  const cols = columns(width);
  const left = gridLeft(width);
  const rows = Math.floor((height - DOT) / STEP) + 1;
  const stops = pickStops(cols, rows);
  const cycle = GAP + SHOW;
  const op = stops.length * cycle;
  const on = (k: number) => k * cycle + GAP; // the frame stop k switches on

  // The grid layer rises from 0 to -travel over the loop; it carries enough extra rows below the
  // frame to fill in from the bottom. Its position at frame t:
  const travel = SPEED * op;
  const gridY = (t: number) => -SPEED * t;
  const gridRows = rows + Math.ceil(travel / STEP) + 1;

  // Binary switches: "hold" keyframes keep a value until the next keyframe, with no in-between.
  const hold = (t: number, v: number[]) => ({ t, s: v, h: 1 });

  // Where the reticle and the orange square sit, in the grid's own coordinates (they are
  // parented to it): the grid point that is on the chosen on-screen row halfway through the stop.
  const points: Point[] = stops.map(([c, r], k) => {
    const middle = on(k) + SHOW / 2;
    const row = r + Math.round(-gridY(middle) / STEP);
    return [c * STEP + DOT / 2, row * STEP + DOT / 2];
  });
  const place: object[] = [hold(0, [...points[0], 0])];
  points.forEach((p, k) => k > 0 && place.push(hold(on(k) - 1, [...p, 0])));
  place.push({ t: op, s: [...points[0], 0] });

  // Flicker: one frame per step. On: 40% → 20% → 100%. Off: 20% → 40% → 0%, ending SHOW frames
  // after it began. The reticle and the orange square flicker together.
  const FLICKER_ON = [40, 20, 100];
  const FLICKER_OFF = [20, 40, 0];
  const flicker: object[] = [hold(0, [0])];
  stops.forEach((_, k) => {
    FLICKER_ON.forEach((v, i) => flicker.push(hold(on(k) + i, [v])));
    const off = on(k) + SHOW - FLICKER_OFF.length;
    FLICKER_OFF.forEach((v, i) => flicker.push(hold(off + i, [v])));
  });
  flicker.push({ t: op, s: [0] });

  // Orange square: grows from nothing to full size over GROW frames as the reticle appears,
  // then flickers off with it.
  const linear = { i: { x: [1, 1, 1], y: [1, 1, 1] }, o: { x: [0, 0, 0], y: [0, 0, 0] } };
  const markScale: object[] = [hold(0, [0, 0, 100])];
  stops.forEach((_, k) => {
    markScale.push({ t: on(k), s: [0, 0, 100], ...linear });
    markScale.push(hold(on(k) + GROW, [100, 100, 100]));
    markScale.push(hold(on(k) + SHOW, [0, 0, 100]));
  });
  markScale.push({ t: op, s: [0, 0, 100] });

  // Blue and 0.75× as it flickers on. Halfway through the stop it turns verdict orange and grows to
  // full size over TURN frames (strong easy ease), then stays until it is gone. While hidden it goes back
  // to small and blue, ready for the next stop. Reticle and square change together. The paths
  // themselves grow (rather than the layer being scaled), so the stroke stays 2px throughout.
  // A strong easy ease: 80% influence on both ends (After Effects' default easy ease is 33%), so
  // the growth starts and settles slowly with a quick middle.
  const easyEase = { i: { x: 0.2, y: 1 }, o: { x: 0.8, y: 0 } };
  const turnInto = (small: unknown, big: unknown) => {
    const keys: object[] = [{ t: 0, s: small, h: 1 }];
    stops.forEach((_, k) => {
      const half = on(k) + SHOW / 2;
      keys.push({ t: half, s: small, ...easyEase });
      keys.push({ t: half + TURN, s: big, h: 1 });
      keys.push({ t: on(k) + SHOW, s: small, h: 1 });
    });
    keys.push({ t: op, s: small });
    return { a: 1, k: keys };
  };
  const verdictColor: object[] = [hold(0, BLUE)];
  stops.forEach((_, k) => {
    verdictColor.push(hold(on(k) + SHOW / 2, ORANGE));
    verdictColor.push(hold(on(k) + SHOW, BLUE));
  });
  verdictColor.push({ t: op, s: BLUE });
  const turningCorner = (sx: number, sy: number) => ({
    ty: "sh",
    ks: turnInto([cornerPath(sx, sy, SMALL)], [cornerPath(sx, sy, BIG)]),
  });
  const turningReticle = {
    ty: "gr",
    it: [
      turningCorner(-1, -1),
      turningCorner(1, -1),
      turningCorner(1, 1),
      turningCorner(-1, 1),
      { ty: "st", c: { a: 1, k: verdictColor }, o: value(100), w: value(BIG.stroke), lc: 1, lj: 1, ml: 4 },
      transform(),
    ],
  };
  const turningSquare = {
    ty: "gr",
    it: [
      { ty: "rc", p: value([0, 0]), s: turnInto([SMALL.square, SMALL.square], [BIG.square, BIG.square]), r: value(0) },
      { ty: "fl", c: { a: 1, k: verdictColor }, o: value(100), r: 1 },
      transform(),
    ],
  };

  // The grid: every square as its own small rectangle, all sharing one fill, so Lottie draws them
  // as a single path. (Lottie's repeaters would be shorter to write, but nested at this size they
  // are too slow for the player.)
  const squares: object[] = [];
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < cols; c++) {
      squares.push({ ty: "rc", p: value([c * STEP + DOT / 2, r * STEP + DOT / 2]), s: value([DOT, DOT]), r: value(0) });
    }
  }
  const gridShapes = [{ ty: "gr", it: [...squares, { ty: "fl", c: value(BLUE), o: value(100), r: 1 }, transform()] }];

  // Verdict marks: once a reticle turns orange, the grid square under it stays orange and rises
  // with the grid until it leaves the frame. The loop restarts the grid 11 rows lower (invisible
  // for blue squares, which all look alike), so each mark also has a copy 11 rows higher that
  // carries it across the restart: the copy shows from the start of the loop until the mark
  // itself appears again.
  const marked = (k: number) => on(k) + SHOW / 2; // the frame stop k turns orange
  const verdictDot = (center: Point, visible: object[]) => ({
    ty: "gr",
    it: [
      { ty: "rc", p: value(center), s: value([DOT, DOT]), r: value(0) },
      { ty: "fl", c: value(ORANGE), o: value(100), r: 1 },
      { ...transform(), o: { a: 1, k: visible } },
    ],
  });
  const verdictDots = points.flatMap(([x, y], k) => [
    verdictDot([x, y], [hold(0, [0]), hold(marked(k), [100]), { t: op, s: [100] }]),
    verdictDot([x, y - travel], [hold(0, [100]), hold(marked(k), [0]), { t: op, s: [0] }]),
  ]);

  // The blue set: each event gets its own reticle and square layers, since events can overlap.
  // Moments and places are seeded-random (the same on every visit), kept off the edges, and
  // away from any reticle showing at the same time.
  let seed = 11;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  type Event = { t: number; c: number; r: number };
  const taken: Event[] = stops.map(([c, r], k) => ({ t: on(k), c, r }));
  const blue: Event[] = [];
  for (let guard = 0; blue.length < BLUE_EVENTS && guard < 2000; guard++) {
    const e = {
      t: 2 + Math.floor(random() * (op - SHOW - 3)),
      c: 1 + Math.floor(random() * Math.max(1, cols - 2)),
      r: 2 + Math.floor(random() * Math.max(1, rows - 4)),
    };
    const clash = [...taken, ...blue].some(
      (o) => Math.abs(o.t - e.t) < SHOW && Math.abs(o.c - e.c) + Math.abs(o.r - e.r) < 3,
    );
    if (!clash) blue.push(e);
  }
  const blueLayers = blue.flatMap((e, n) => {
    const row = e.r + Math.round(-gridY(e.t + SHOW / 2) / STEP);
    const at = value([e.c * STEP + DOT / 2, row * STEP + DOT / 2, 0]);
    const opacity: object[] = [hold(0, [0])];
    FLICKER_ON.forEach((v, i) => opacity.push(hold(e.t + i, [v])));
    FLICKER_OFF.forEach((v, i) => opacity.push(hold(e.t + SHOW - FLICKER_OFF.length + i, [v])));
    opacity.push({ t: op, s: [0] });
    const scale: object[] = [
      hold(0, [0, 0, 100]),
      { t: e.t, s: [0, 0, 100], ...linear },
      hold(e.t + GROW, [100, 100, 100]),
      hold(e.t + SHOW, [0, 0, 100]),
      { t: op, s: [0, 0, 100] },
    ];
    const base = 10 + n * 2;
    return [
      {
        ...layer(base, `Blue reticle ${n + 1}`, { o: { a: 1, k: opacity }, r: value(0), a: value([0, 0, 0]), p: at, s: value([100, 100, 100]) }, [
          reticle(SMALL, BLUE),
        ], op),
        parent: 3,
      },
      {
        ...layer(base + 1, `Blue square ${n + 1}`, { o: { a: 1, k: opacity }, r: value(0), a: value([0, 0, 0]), p: at, s: { a: 1, k: scale } }, [
          square(SMALL, BLUE),
        ], op),
        parent: 3,
      },
    ];
  });

  const still = { o: value(100), r: value(0), a: value([0, 0, 0]) };
  const rising = [
    { t: 0, s: [left, gridY(0), 0], i: { x: 1, y: 1 }, o: { x: 0, y: 0 } },
    { t: op, s: [left, gridY(op), 0] },
  ];
  const GRID = 3;
  return {
    v: "5.9.0",
    fr: FPS,
    ip: 0,
    op,
    w: width,
    h: height,
    nm: "Hero grid rising",
    ddd: 0,
    assets: [],
    layers: [
      {
        ...layer(
          1,
          "Reticle",
          { ...still, o: { a: 1, k: flicker }, p: { a: 1, k: place }, s: value([100, 100, 100]) },
          [turningReticle],
          op,
        ),
        parent: GRID,
      },
      {
        ...layer(
          2,
          "Verdict square",
          { ...still, o: { a: 1, k: flicker }, p: { a: 1, k: place }, s: { a: 1, k: markScale } },
          [turningSquare],
          op,
        ),
        parent: GRID,
      },
      ...blueLayers,
      { ...layer(4, "Verdict marks", { ...still, p: value([0, 0, 0]), s: value([100, 100, 100]) }, verdictDots, op), parent: GRID },
      layer(GRID, "Grid", { ...still, p: { a: 1, k: rising }, s: value([100, 100, 100]) }, gridShapes, op),
    ],
  };
}

export default function Hero() {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const stillGrid = useRef<SVGSVGElement>(null);
  const stillPattern = useRef<SVGPatternElement>(null);

  // Centre the still grid the same way as the animated one, at every width.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const centre = () => stillPattern.current?.setAttribute("x", String(gridLeft(Math.floor(el.clientWidth))));
    const resize = new ResizeObserver(centre);
    resize.observe(el);
    centre();
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current;
    const target = stage.current;
    if (!el || !target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // the still grid only

    let anim: AnimationItem | undefined;
    let gone = false;
    let visible = true;
    let size = "";
    let timer: number | undefined;

    // (Re)build the animation at the grid's current size.
    const build = () => {
      const w = Math.floor(el.clientWidth);
      const h = Math.floor(el.clientHeight);
      if (!w || !h || `${w}x${h}` === size) return;
      size = `${w}x${h}`;
      import("lottie-web/build/player/lottie_light").then(({ default: lottie }) => {
        if (gone) return;
        anim?.destroy();
        anim = lottie.loadAnimation({
          container: target,
          renderer: "svg",
          loop: true,
          autoplay: visible,
          // A deep copy: Lottie rewrites path data in place as it loads, and the builder reuses
          // the same path objects across keyframes, which would otherwise be rewritten repeatedly
          // (bending the reticle corners into loops).
          animationData: JSON.parse(JSON.stringify(buildAnimation(w, h))),
        });
        // Whole frames only (30 fps), so the switches stay binary and the grid moves in whole pixels.
        anim.setSubframe(false);
        // The animation draws its own (moving) grid; hide the still one.
        anim.addEventListener("DOMLoaded", () => {
          if (stillGrid.current) stillGrid.current.style.visibility = "hidden";
        });
      });
    };

    const resize = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(build, 150);
    });
    resize.observe(el);
    build();

    // Pause while the hero is scrolled out of view.
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) anim?.play();
      else anim?.pause();
    });
    view.observe(el);

    return () => {
      gone = true;
      window.clearTimeout(timer);
      resize.disconnect();
      view.disconnect();
      anim?.destroy();
    };
  }, []);

  return (
    <section aria-hidden="true" className="h-[240px] border-b border-[rgba(0,0,0,0.1)] p-8 md:h-[320px] lg:h-[374px]">
      <div ref={box} className="relative size-full">
        <svg ref={stillGrid} className="absolute inset-0 block size-full">
          <defs>
            <pattern ref={stillPattern} id="hero-grid" width={STEP} height={STEP} patternUnits="userSpaceOnUse">
              <rect width={DOT} height={DOT} fill="#155ee7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-grid)" />
        </svg>
        {/* The Lottie layer, exactly the grid's size, so its pixels land on the grid's */}
        <div ref={stage} className="absolute inset-0" />
      </div>
    </section>
  );
}
