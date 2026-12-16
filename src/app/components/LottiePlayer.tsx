import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";

// Plays a Lottie animation from a URL, filling its box (give the box its size with className).
// The player and the file load once the box is near the screen; the animation loops while
// visible and pauses when scrolled away. With "reduce motion" turned on, it shows the first frame only.

/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = any;

const isStatic = (prop: Json) => prop && prop.a === 0;
const at = (prop: Json, i = 0) => (Array.isArray(prop.k) ? prop.k[i] : prop.k);

// Lottie "repeaters" make copies of a shape. Nested ones get very slow in the player: the first
// time a frame shows them, it builds every copy, which froze the grid animation for 1–2s on its
// first loop (a 56 × 31 field of dots = 1,736 copies). Where a layer is just one plain square
// repeated by static repeaters, this spells the copies out as plain squares sharing one fill,
// which the player draws as a single path, at no cost. Anything else is left as it is.
function flattenRepeaters(data: Json) {
  const layers: Json[] = [...(data.layers ?? []), ...(data.assets ?? []).flatMap((a: Json) => a.layers ?? [])];
  for (const layer of layers) {
    const shapes: Json[] = layer.shapes;
    if (!Array.isArray(shapes) || shapes.length < 2) continue;
    const [group, ...repeaters] = shapes;
    if (group?.ty !== "gr" || !repeaters.every((r) => r.ty === "rp")) continue;

    // The group: one rectangle, one fill, and a transform that only moves it.
    const items: Json[] = group.it ?? [];
    const rect = items.find((i) => i.ty === "rc");
    const fill = items.find((i) => i.ty === "fl");
    const tr = items.find((i) => i.ty === "tr");
    if (items.length !== 3 || !rect || !fill || !tr) continue;
    if (![rect.p, rect.s, rect.r, tr.p, tr.a, tr.s, tr.r, tr.o].every(isStatic)) continue;
    if (at(tr.s) !== 100 || at(tr.s, 1) !== 100 || at(tr.r) !== 0 || at(tr.o) !== 100) continue;

    // The repeaters: static counts, offsets and steps that only move each copy.
    const steps: { count: number; offset: number; dx: number; dy: number }[] = [];
    let plain = true;
    for (const r of repeaters) {
      const t = r.tr ?? {};
      const props = [r.c, r.o, t.p, t.a, t.s, t.r, t.so, t.eo];
      if (!props.every((p) => !p || isStatic(p))) { plain = false; break; }
      if ((t.s && (at(t.s) !== 100 || at(t.s, 1) !== 100)) || (t.r && at(t.r) !== 0)) { plain = false; break; }
      if ((t.so && at(t.so) !== 100) || (t.eo && at(t.eo) !== 100)) { plain = false; break; }
      if (t.a && (at(t.a) !== 0 || at(t.a, 1) !== 0)) { plain = false; break; }
      steps.push({ count: at(r.c), offset: r.o ? at(r.o) : 0, dx: at(t.p), dy: at(t.p, 1) });
    }
    if (!plain) continue;

    // Every copy's offset: the first repeater copies the square, each next one copies the result
    // (in the grid animation: 56 across, then that row 31 times down, a full field of 1,736 dots).
    let offsets: [number, number][] = [[0, 0]];
    for (const { count, offset, dx, dy } of steps) {
      const next: [number, number][] = [];
      for (const [x, y] of offsets) for (let i = 0; i < count; i++) next.push([x + (i + offset) * dx, y + (i + offset) * dy]);
      offsets = next;
    }

    // All copies as plain squares in one group sharing one fill: the player draws them as a
    // single path.
    const [px, py] = rect.p.k;
    const [gx, gy] = tr.p.k;
    const [ax, ay] = tr.a.k;
    const squares = offsets.map(([x, y]) => ({ ty: "rc", d: rect.d, p: { a: 0, k: [px + gx - ax + x, py + gy - ay + y] }, s: { a: 0, k: [...rect.s.k] }, r: { a: 0, k: at(rect.r) } }));
    const identity = { ...tr, p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] } };
    layer.shapes = [{ ...group, it: [...squares, fill, identity] }];
  }
  return data;
}

export default function LottiePlayer({ src, label, className = "" }: { src: string; label: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let anim: AnimationItem | undefined;
    let loading = false;
    let visible = false;
    let gone = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !anim && !loading) {
          loading = true;
          Promise.all([
            import("lottie-web/build/player/lottie_light"),
            fetch(src).then((r) => r.json()),
          ]).then(([{ default: lottie }, data]) => {
            if (gone) return;
            anim = lottie.loadAnimation({
              container: el,
              renderer: "svg",
              loop: true,
              autoplay: !reduceMotion && visible,
              animationData: flattenRepeaters(data),
              rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
            });
            // Play at the file's own frame rate (24 fps for the grid animation): whole frames
            // only, instead of in-between frames drawn at the screen's refresh rate.
            anim.setSubframe(false);
          });
        } else if (anim && !reduceMotion) {
          if (visible) anim.play();
          else anim.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);

    return () => {
      gone = true;
      observer.disconnect();
      anim?.destroy();
    };
  }, [src]);

  return <div ref={box} role="img" aria-label={label} className={className} />;
}
