import type { ReactNode } from "react";

// Shared layout for the guidelines page, after brand.base.org:
// - a subsection has a small grey eyebrow (its section's name), a subheading and body text;
// - "split": from 1280px the text takes the left third and the visuals the right two-thirds;
//   below that the text (half width from tablets up) sits above full-width visuals;
// - "full": the text sits above visuals that span the whole content width (specimens, tables).

// The text column: half the width (minus half the 32px gap) from tablets up, and the left third
// of the three-column grid from 1280px. Subsection text and section intros share it.
export const textColumn = "md:w-[calc(50%_-_16px)] xl:w-[calc((100%_-_64px)/3)]";

export const bodyText = "font-['Rethink_Sans',sans-serif] font-normal text-[15px] tracking-[-0.15px] text-[#575757] leading-[1.3]";
const eyebrowText = "font-['Rethink_Sans',sans-serif] font-normal text-[15px] tracking-[-0.15px] leading-[1.2] text-[#737373]";
export const subheading = "font-['Rethink_Sans',sans-serif] font-semibold text-[22px] tracking-[-0.22px] leading-[1.2] text-[#070b16]";

export function Sub({
  eyebrow,
  title,
  text,
  layout = "split",
  level = 3,
  children,
}: {
  eyebrow?: string;
  title?: ReactNode;
  text?: ReactNode;
  layout?: "split" | "full";
  level?: 3 | 4;
  children: ReactNode;
}) {
  const Heading = level === 4 ? "h4" : "h3";
  const split = layout === "split";
  const textBlock = (
    <div className={`flex flex-col gap-5 ${split ? "md:w-[calc(50%_-_16px)] xl:w-auto" : textColumn}`}>
      {(eyebrow || title) && (
        <div className="flex flex-col gap-2">
          {eyebrow && <p className={eyebrowText}>{eyebrow}</p>}
          {title && <Heading className={subheading}>{title}</Heading>}
        </div>
      )}
      {text && <div className={`flex flex-col gap-4 ${bodyText}`}>{typeof text === "string" ? <p>{text}</p> : text}</div>}
    </div>
  );

  if (!split) {
    return (
      <div className="flex flex-col gap-10">
        {textBlock}
        {children}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-10 xl:grid xl:grid-cols-3 xl:items-start xl:gap-8">
      {textBlock}
      <div className="min-w-0 xl:col-span-2">{children}</div>
    </div>
  );
}

// The subsections of a section, with generous space between them.
export function Subs({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-16 lg:gap-24">{children}</div>;
}
