import { useEffect } from "react";
import Sidebar from "./components/Sidebar";
import svgPaths from "../imports/Desktop/svg-zu55n1rr92";
import imgImage1 from "../imports/Desktop/5b5894cc32643b9135aefbb77817117174c69bac.png";
import imgImage2 from "../imports/Desktop/869fe559c7ca2d58d17aac5d43beeefe9dea87c8.png";
import imgImage3 from "../imports/Desktop/52148539d95e27c315e4049bab7e73ee3e8ff33a.png";
import imgImage4 from "../imports/Desktop/df0aea08b0be93546606f6cddf194c4bdac76ce8.png";
import imgImage5 from "../imports/Desktop/41d58d5457ef271003d933020b8c5dbe05f66fc3.png";
import imgImage6 from "../imports/Desktop/5b7b2b0f1035fdb2e2eb52074d79850214f4aec8.png";
import imgImage7 from "../imports/Desktop/d1cb64319fcaa2019811287862fbb275617182f7.png";
import imgImage8 from "../imports/Desktop/c4f5b8835ef888af539d9a8a165ede41a9b7a105.png";
import LogoSection from "./components/LogoSection";
import ModuleSection from "./components/ModuleSection";
import Hero from "./components/Hero";
import LottiePlayer from "./components/LottiePlayer";
// ?url: the animation file is served on its own and fetched when it comes into view, not bundled into the page script.
import gridLottie from "../imports/grid_lottie.json?url";
import { Sub, Subs, subheading, textColumn } from "./components/Guideline";

// Temporarily shown as "[to be updated]". Remove an id to bring its section back.
const HIDDEN_SECTIONS = new Set<string>(["imagery", "illustrations"]);

function PlaceholderSection({ id, num, title }: { id: string; num: string; title: string }) {
  return (
    <section id={id} className="border-t border-[rgba(0,0,0,0.1)] px-5 py-8 md:px-8 md:py-8 lg:px-8 lg:pb-[120px]">
      <div className="flex flex-col gap-3 md:flex-row md:gap-8">
        <div className="md:flex-1">
          <h2 className={subheading}>{title}</h2>
        </div>
        <div className="md:flex-1">
          <p className="font-['Rethink_Sans',sans-serif] font-normal text-[15px] tracking-[-0.15px] text-[#575757] leading-[1.3]">
            [to be updated]
          </p>
        </div>
      </div>
    </section>
  );
}

export default function App() {

  // Arriving from another page with a section in the URL (e.g. /#color).
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);


  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar page="guidelines" />

      {/* Main Content */}
      <main className="flex-1 lg:ml-[280px]">
        <Hero />

        {/* Introduction: an opening statement, without a section title */}
        <section id="introduction" className="px-5 py-8 md:px-8 md:py-8 lg:px-8 lg:pb-[120px]">
          {/* Larger ink text across the full content width, like an opening statement */}
          <div className="flex flex-col gap-6 font-['Rethink_Sans',sans-serif] font-normal text-[20px] leading-[1.3] tracking-[-0.2px] text-[#070b16] md:text-[24px] md:tracking-[-0.24px] xl:text-[30px] xl:tracking-[-0.3px]">
            <p>
              Saheeh is an Arabic newsroom built on verification. We check the claims and statements that circulate in public life and publish clear verdicts with our sources. We also report the news, publish reports and videos, and run investigations.
            </p>
            <p>
              These guidelines set out the parts that make Saheeh recognizable: the logo, typography, color, the Module and the Grid. They show how each one works and how to use it.
            </p>
          </div>
        </section>

        {/* Logo */}
        <LogoSection />

        {/* Typography */}
        <section id="typography" className="border-t border-[rgba(0,0,0,0.1)] px-5 py-8 md:px-8 md:py-8 lg:px-8 lg:pb-[120px]">
          <div className="flex flex-col gap-8">
            <Subs>
            {/* Each typeface, followed by its text styles */}
            {(() => {
              const faces = [
                {
                  role: "Primary typeface",
                  name: "Alyamama",
                  desc: "Alyamama carries the journalism and editorial voice. It is used for titles, headlines, quotes, body text and excerpts.",
                  // Sized to the column so the widest line (the punctuation, 13.16 × the font size) always
                  // fits on one line, up to the 60px design size. Gaps scale with the type.
                  specimen: "font-['Alyamama',sans-serif] font-normal text-[min(60px,7.3cqw)] gap-[0.4em]",
                },
                {
                  role: "Secondary typeface",
                  name: "Alexandria",
                  desc: "Alexandria carries the interface and the metadata. It is used for navigation, tags, buttons, dates, bylines and credits.",
                  // Widest line 14.27 × the font size; up to the 55px design size.
                  specimen: "font-['Alexandria',sans-serif] font-light text-[min(55px,6.8cqw)] gap-[0.62em]",
                },
              ].map((face) => (
                <Sub
                  key={face.name}
                  layout="full"
                  eyebrow="Typography"
                  title={
                    <>
                      {face.role} (
                      <a href={`https://fonts.google.com/specimen/${face.name}`} target="_blank" rel="noreferrer" className="text-[#155ee7] underline">
                        {face.name}
                      </a>
                      )
                    </>
                  }
                  text={face.desc}
                >
                  {/* Fixed line breaks at every width: the alphabet in two lines (ص | ض), then digits,
                      then punctuation. Lines never wrap; the type scales with the column instead. */}
                  <div className="@container">
                    <div className={`flex flex-col ${face.specimen} tracking-[-0.02em] leading-[1.3] text-right text-[#070b16] whitespace-nowrap`}>
                      <p dir="auto">
                        أ ب ت ث ج ح خ د ذ ر ز س ش ص
                        <br />
                        ض ط ظ ع غ ف ق ك ل م ن ه و ي
                      </p>
                      <p dir="auto">0 1 2 3 4 5 6 7 8 9</p>
                      <p dir="auto">{`. , : ; ! ? ' " ( ) [ ] / - * & @ # % + = $ €`}</p>
                    </div>
                  </div>
                </Sub>
              ));

            const styles = [
              {
                name: "Alyamama",
                font: "font-['Alyamama',sans-serif]",
                desc: "Alyamama sets everything a reader reads as journalism, through six text styles. Medium carries every title, headline and quote; Regular carries long-form reading; Light carries the excerpts under headlines.",
                styles: [
                  {
                    name: "Primary/Heading 1",
                    spec: "36 px / 120% / Medium",
                    uses: ["Desktop only: page titles, featured and hero headlines, the Statement article quote, the Article pull quote and the special announcements."],
                    sample: "من صمم لوجو القاهرة المشبوه؟",
                    sampleClass: "font-medium text-[36px] leading-[1.2] text-[#070b16]",
                  },
                  {
                    name: "Primary/Heading 2",
                    spec: "22 px / 130% / Medium",
                    uses: [
                      "Desktop: default story headlines, statement cards, video cards, and in-article subheadings.",
                      "Mobile: page titles, article headlines and quotes.",
                    ],
                    sample: "من صمم لوجو القاهرة المشبوه؟",
                    sampleClass: "font-medium text-[22px] leading-[1.3] text-[#070b16]",
                  },
                  {
                    name: "Primary/Body 1",
                    spec: "20 px / 140% / Regular",
                    uses: [
                      "Desktop: all articles body text, About paragraphs and team bios.",
                      "Mobile: all in-article subheadings.",
                    ],
                    sample: "ويُفسّر مسؤوليْن بوزارة الزراعة على صلة بملف الثروة الحيوانية، أحدهما مسؤول سابق، إن انتشار مرض الحُمى القلاعية كان له دور في انخفاض أعداد رؤوس الماشية خلال تلك الفترة.",
                    sampleClass: "font-normal text-[20px] leading-[1.4] text-[#070b16]",
                  },
                  {
                    name: "Primary/Body 2",
                    spec: "16 px / 140% / Regular",
                    uses: [
                      "Desktop: video descriptions.",
                      "Mobile: all articles body text, About paragraphs and team bios, video descriptions.",
                    ],
                    sample: "ويُفسّر مسؤوليْن بوزارة الزراعة على صلة بملف الثروة الحيوانية، أحدهما مسؤول سابق، إن انتشار مرض الحُمى القلاعية كان له دور في انخفاض أعداد رؤوس الماشية خلال تلك الفترة.",
                    sampleClass: "font-normal text-[16px] leading-[1.4] text-[#070b16]",
                  },
                  {
                    name: "Primary/Subtitle 1",
                    spec: "16 px / 140% / Light",
                    uses: ["Desktop only: descriptions under featured headlines."],
                    sample: "لم تنص أي من اتفاقيتي القرضين على منح حق الانتفاع أو إدارة المتحف المصري الكبير لليابان",
                    sampleClass: "font-light text-[16px] leading-[1.4] text-[#565a63]",
                  },
                  {
                    name: "Primary/Subtitle 2",
                    spec: "14 px / 140% / Light",
                    uses: ["Desktop and Mobile: descriptions under default headlines."],
                    sample: "لم تنص أي من اتفاقيتي القرضين على منح حق الانتفاع أو إدارة المتحف المصري الكبير لليابان",
                    sampleClass: "font-light text-[14px] leading-[1.4] text-[#565a63]",
                  },
                ],
              },
              {
                name: "Alexandria",
                font: "font-['Alexandria',sans-serif]",
                desc: "Alexandria sets the interface around the content, through four text styles organized by size. Each style has a default weight; where text at the same size uses another weight, it is listed under that style.",
                styles: [
                  {
                    name: "Secondary/Subheader",
                    spec: "18 px / 140% / Regular",
                    uses: ["Desktop: section headers.", "Desktop and Mobile: team role titles and large buttons."],
                    sample: "رئيس التحرير",
                    sampleClass: "font-normal text-[18px] leading-[1.4] text-[#070b16]",
                  },
                  {
                    name: "Secondary/Label",
                    spec: "14 px / 140% / Regular",
                    uses: [
                      "Desktop: Topics, verdict tags, the speaker name and title on Statement cards, and footer links.",
                      "Mobile: Sidebar links and section headers.",
                    ],
                    sample: "حقوق إنسان · تصريح · مضلل",
                    sampleClass: "font-normal text-[14px] leading-[1.4] text-[#070b16]",
                  },
                  {
                    name: "Secondary/Label · Medium",
                    spec: "14 px / 140% / Medium",
                    uses: ["Desktop and Mobile: article authors and speaker names."],
                    sample: "مصطفى بكري",
                    sampleClass: "font-medium text-[14px] leading-[1.4] text-[#070b16]",
                    variant: true,
                  },
                  {
                    name: "Secondary/Label · Light",
                    spec: "14 px / 140% / Light",
                    uses: ["Desktop only: speaker title in a Statement article."],
                    sample: "عضو مجلس النواب",
                    sampleClass: "font-light text-[14px] leading-[1.4] text-[#070b16]",
                    variant: true,
                  },
                  {
                    name: "Secondary/Button",
                    spec: "12 px / 140% / Regular",
                    uses: ["The second navbar, filter dropdowns, the header and mobile submit-a-claim buttons, the search placeholder and the mobile Sources accordion title."],
                    sample: "الوظيفة · الموضوع",
                    sampleClass: "font-normal text-[12px] leading-[1.4] text-[#070b16]",
                  },
                  {
                    name: "Secondary/Credits",
                    spec: "12 px / 140% / Light",
                    uses: [
                      "Desktop and Mobile: Dates, mobile footer links, copyrights, image credits and small section labels.",
                      "Mobile: speaker title in a Statement article.",
                    ],
                    sample: "مايو 2025",
                    sampleClass: "font-light text-[12px] leading-[1.4] text-[#070b16]",
                  },
                ],
              },
            ].map((group) => (
              <Sub key={`${group.name}-styles`} layout="full" eyebrow="Typography" title={`${group.name} text styles`} text={group.desc}>
                <div className="flex flex-col">
                  {group.styles.map((style) => (
                    <div
                      key={style.name}
                      className={`flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8 ${
                        style.variant ? "pt-[10px] pb-5" : "py-5 border-t border-[#e6e6e8]"
                      }`}
                    >
                      <div className="flex flex-col gap-[6px] font-['Rethink_Sans',sans-serif] font-medium leading-[1.2] lg:w-[220px] lg:shrink-0 2xl:w-[260px]">
                        <p className="text-[15px] tracking-[-0.3px] text-[#070b16]">{style.name}</p>
                        <p className="text-[13px] tracking-[-0.13px] text-[#575757]">{style.spec}</p>
                      </div>
                      <div className="flex-1 min-w-0 font-['Rethink_Sans',sans-serif] font-normal text-[15px] tracking-[-0.15px] text-[#575757] leading-[1.3]">
                        {style.uses.map((use) => (
                          <p key={use}>{use}</p>
                        ))}
                      </div>
                      <p dir="rtl" className={`${group.font} ${style.sampleClass} text-right lg:w-2/5 lg:max-w-[520px] lg:shrink-0`}>
                        {style.sample}
                      </p>
                    </div>
                  ))}
                </div>
              </Sub>
            ));

            return [faces[0], styles[0], faces[1], styles[1]];
            })()}
            </Subs>
          </div>
        </section>

        {/* Color */}
        <section id="color" className="border-t border-[rgba(0,0,0,0.1)] px-5 py-8 md:px-8 md:py-8 lg:px-8 lg:pb-[120px]">
          <div className="flex flex-col gap-8">
            {/* Color palettes: one subsection each, swatches beside the text from 1024px */}
            <Subs>
              {[
                {
                  title: "Primary",
                  colors: [
                    { token: "primary/blue", hex: "#155EE7", bg: "bg-[#155ee7]", use: "Brand color: accent text, buttons, footer and dividers." },
                    { token: "primary/cool-white", hex: "#F5F9FF", bg: "bg-[#f5f9ff] border border-[#9bbbf5]", use: "Page and navbar background; text and icons on blue." },
                    { token: "primary/ink", hex: "#070B16", bg: "bg-[#070b16]", use: "Headlines, body text, navigation and section titles; the video player background." },
                    { token: "primary/orange-emphasis", hex: "#F03423", bg: "bg-[#f03423]", use: "Verdict text, the verdict tag border." },
                    { token: "primary/orange-emphasis-fill", hex: "#B32116 at 10%", bg: "bg-[#f5f9ff] bg-[linear-gradient(rgba(179,33,22,0.1),rgba(179,33,22,0.1))]", use: "Background for the verdict tag and the Statement page quote block." },
                  ],
                },
                {
                  title: "Neutrals",
                  colors: [
                    { token: "neutrals/white", hex: "#FFFFFF", bg: "bg-white border border-[#a6aab1]", use: "Background for special cards like statements and infographics." },
                    { token: "neutrals/300", hex: "#565A63", bg: "bg-[#565a63]", use: "Subtitle text, type tag text and type tag borders." },
                    { token: "neutrals/600", hex: "#A6AAB1", bg: "bg-[#a6aab1]", use: "Utility icons (e.g. search, language)." },
                    { token: "neutrals/800", hex: "#E0E4E9", bg: "bg-[#e0e4e9]", use: "Type tag background." },
                  ],
                },
              ].map((palette) => (
                <Sub key={palette.title} eyebrow="Color" title={palette.title}>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {palette.colors.map((color) => (
                      <div key={color.token} className="flex items-start gap-4">
                        <div className={`${color.bg} size-16 shrink-0 rounded-full`} />
                        <div className="flex flex-col gap-[6px] min-w-0 font-['Rethink_Sans',sans-serif] leading-[1.2]">
                          <p className="font-medium text-[13px] tracking-[-0.13px] text-[#070b16]">
                            {color.token} · {color.hex}
                          </p>
                          <p className="font-normal text-[15px] tracking-[-0.15px] text-[#575757] leading-[1.3]">{color.use}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Sub>
              ))}

              {/* Tints and Shadows */}
              <Sub
                eyebrow="Color"
                title="Tints and Shadows"
                text="Tints and shadows are a complete scale of lighter and darker steps of our primary blue. They hold up the structure around the content."
              >
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {[
                    [
                      { token: "tints/900", hex: "#DFEBFF", bg: "bg-[#dfebff]" },
                      { token: "tints/800", hex: "#C8DAFA", bg: "bg-[#c8dafa]" },
                      { token: "tints/700", hex: "#9BBBF5", bg: "bg-[#9bbbf5]" },
                      { token: "tints/600", hex: "#6F9CF1", bg: "bg-[#6f9cf1]" },
                    ],
                    [
                      { token: "shadows/400", hex: "#124DBD", bg: "bg-[#124dbd]" },
                      { token: "shadows/300", hex: "#0F3D93", bg: "bg-[#0f3d93]" },
                      { token: "shadows/200", hex: "#0D2C6A", bg: "bg-[#0d2c6a]" },
                      { token: "shadows/100", hex: "#0A1C40", bg: "bg-[#0a1c40]" },
                    ],
                  ].map((column, i) => (
                    <div key={i} className="flex flex-col gap-6">
                      {column.map((color) => (
                        <div key={color.token} className="flex items-center gap-4">
                          <div className={`${color.bg} size-16 shrink-0 rounded-full`} />
                          <p className="font-['Rethink_Sans',sans-serif] font-medium text-[13px] tracking-[-0.13px] leading-[1.2] text-[#070b16]">
                            {color.token} · {color.hex}
                          </p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </Sub>
            </Subs>
          </div>
        </section>

        {/* The Module */}
        <ModuleSection />

        {/* The Grid */}
        {HIDDEN_SECTIONS.has("the-grid") ? (
          <PlaceholderSection id="the-grid" num="05" title="The Grid" />
        ) : (
        <section id="the-grid" className="border-t border-[rgba(0,0,0,0.1)] px-5 py-8 md:px-8 md:py-8 lg:px-8 lg:pb-[120px]">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-3 md:flex-row md:gap-8">
              <div className="md:flex-1">
                <h2 className={subheading}>The Grid</h2>
              </div>
              <div className="md:flex-1">
                <p className="font-['Rethink_Sans',sans-serif] font-normal text-[15px] tracking-[-0.15px] text-[#575757] leading-[1.3]">
                  When the Grid becomes visible, it becomes a coordinate system, and that lets designers build new graphic devices as new functions emerge. It’s one of the core brand elements that make Saheeh look distinctive.
                </p>
              </div>
            </div>

            {/* The grid, animated (16:9) */}
            <LottiePlayer src={gridLottie} label="Animation of the Saheeh grid" className="w-full aspect-video" />
          </div>
        </section>
        )}

        {/* Imagery */}
        {HIDDEN_SECTIONS.has("imagery") ? (
          <PlaceholderSection id="imagery" num="06" title="Imagery" />
        ) : (
        <section id="imagery" className="border-t border-[rgba(0,0,0,0.1)] px-5 py-8 md:px-8 md:py-8 lg:px-8 lg:pb-[120px]">
          <div className="flex flex-col gap-8">
            {/* Text on the left, four images in a 2 × 2 grid on the right (from 1280px) */}
            <Subs>
              <Sub title="Imagery" text="Saheeh uses documentary-style photography — real situations, real people in context. Images are always in color, high resolution, and directly relevant to the content they accompany. Preferred images are high contrast, neither too bright nor too dark. Do not use stock imagery, staged photography, or black and white photography.">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { img: imgImage1, title: "Lorem ipsum dolor", desc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua." },
                    { img: imgImage2, title: "Consectetur adipiscing", desc: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat." },
                    { img: imgImage3, title: "Sed do eiusmod", desc: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur." },
                    { img: imgImage4, title: "Tempor incididunt", desc: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum." },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col gap-[10px]">
                      {/* Cropped to one shape so the four line up */}
                      <img alt={item.title} className="w-full aspect-[3/2] object-cover object-center" src={item.img} />
                      <div className="flex flex-col gap-2 font-['Rethink_Sans',sans-serif] font-medium text-[13px] tracking-[-0.13px] leading-[1.2]">
                        <p className="text-[#070b16]">{item.title}</p>
                        <p className="text-[#575757]">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Sub>
            </Subs>
          </div>
        </section>
        )}

        {/* Illustrations */}
        {HIDDEN_SECTIONS.has("illustrations") ? (
          <PlaceholderSection id="illustrations" num="07" title="Illustrations" />
        ) : (
        <section id="illustrations" className="border-t border-[rgba(0,0,0,0.1)] px-5 py-8 pb-20 md:px-8 md:py-8 md:pb-20 lg:px-8 lg:pb-20">
          <div className="flex flex-col gap-8">
            {/* Text on the left, four images in a 2 × 2 grid on the right (from 1280px) */}
            <Subs>
              <Sub title="Illustrations" text="Illustrations are used sparingly and purposefully to explain complex concepts or add visual interest where photography would not be appropriate. The style is clean, modern, and directly supportive of the content.">
                <div className="grid grid-cols-2 gap-4">
                  {/* Cropped to one shape (3:2, like the photos) so the four line up */}
                  {[
                    { img: imgImage5, position: "object-center" },
                    { img: imgImage6, position: "object-top" }, // tall poster: keep its title at the top
                    { img: imgImage7, position: "object-center" },
                    { img: imgImage8, position: "object-center" },
                  ].map(({ img, position }, i) => (
                    <img key={i} alt={`Illustration ${i + 1}`} className={`w-full aspect-[3/2] object-cover ${position}`} src={img} />
                  ))}
                </div>
              </Sub>
            </Subs>
          </div>
        </section>
        )}
      </main>
    </div>
  );
}
