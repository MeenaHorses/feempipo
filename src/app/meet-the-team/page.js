import Image from "next/image";
import { buildPageMetadata } from "../../lib/seo";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import RevealOnScroll from "../components/RevealOnScroll";

export const metadata = buildPageMetadata({
  title: "Meet the Team",
  description:
    "Meet the creative force behind Feempipo: the directors, writers, and producers shaping our stories.",
  pathname: "/meet-the-team",
});

const TEAM_MEMBERS = [
  {
    name: "Kassim Braimah",
    role: "Founder & CEO",
    bio: "Visionary behind Feempipo, guiding every project from idea to release.",
    image: "/images/team/Kassim.webp",
    instagram: "https://www.instagram.com/kassimbraimah/",
    x: "https://x.com/KassimBraimah",
  },
  {
    name: "Sifon Okoi",
    role: "Creative Director",
    bio: "Shapes the artistic vision and ensures our stories captivate audiences.",
    image: "/images/team/Sifon.webp",
    instagram: "https://www.instagram.com/sifonokoi/",
    x: "https://x.com/SifonOkoi",
  },
  {
    name: "Focus Idris",
    role: "Head of Content",
    bio: "Oversees all content production, ensuring quality and consistency.",
    image: "/images/team/Focus.webp",
    instagram: "https://www.instagram.com/focus_idris/",
    x: "https://x.com/Focusidris",
  },
  {
    name: "Simpa Samson",
    role: "Head of Documentary",
    bio: "Leads documentary projects, delivering compelling real-world stories.",
    image: "/images/team/Simpa.webp",
    instagram: "https://www.instagram.com/saintonios/",
    x: "https://x.com/saintonios",
  },
  {
    name: "Chino Marchie",
    role: "Head Writer",
    bio: "Crafts engaging scripts and narratives that resonate with viewers.",
    image: "/images/team/Chino.webp",
    instagram: "https://www.instagram.com/iamchino_marchie/",
    x: "https://x.com/mizmirabel",
  },
];

/** Same footprint for every card (Founder matches the team). */
const CARD_BOX =
  "h-[min(28rem,70vh)] min-h-[22rem] sm:min-h-[28rem] lg:h-[31.25rem]";

/** lg: 6 cols → row1 three × span-2; row2 two × span-2 starting at col 2 and 4 (centered under the three). */
function cardGridPlacement(index) {
  if (index < 3) return "lg:col-span-2";
  if (index === 3) return "lg:col-span-2 lg:col-start-2";
  return "lg:col-span-2 lg:col-start-4";
}

/** Same cover + hover zoom for all; Simpa’s file has extra ceiling—shift focal point only (no extra scale). */
function imageClass(member) {
  const base =
    "absolute inset-0 h-full w-full origin-top object-cover transition-transform duration-700 group-hover:scale-105";
  if (member.name === "Simpa Samson") {
    return `${base} object-[50%_42%] sm:object-[50%_40%]`;
  }
  return `${base} object-top`;
}

export default function MeetTheTeamPage() {
  return (
    <div className="min-h-screen cinematic-page font-display text-white antialiased">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 lg:px-8">
        <RevealOnScroll>
          <div>
            <p className="mb-4 text-sm font-bold tracking-widest text-brand-gold uppercase">
              Our Team
            </p>
            <h1 className="mb-4 text-4xl font-black leading-tight tracking-tight text-white md:text-5xl">
              The Creative <br />
              Force Behind <br />
              <span className="text-brand-gold">Feempipo.</span>
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-brand-text">
              At Feempipo, filmmaking is a collaborative art. From concept to
              screen, our talented team combines creativity, technical
              expertise, and passion for storytelling.
            </p>
          </div>
        </RevealOnScroll>

        {/* Whole grid reveals together (homepage-style); 3 cards top, 2 centered bottom (lg+). */}
        <RevealOnScroll>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6">
            {TEAM_MEMBERS.map((member, index) => (
              <div key={member.name} className={cardGridPlacement(index)}>
                <div
                  className={`group relative h-full overflow-hidden rounded-xl bg-charcoal-800 ${CARD_BOX}`}
                >
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    priority={index < 3}
                    className={imageClass(member)}
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-charcoal-900/70 to-transparent opacity-95"
                    aria-hidden
                  />
                  <div className="absolute bottom-0 left-0 w-full p-6 sm:p-8">
                    <span className="mb-2 block font-sans text-xs font-semibold tracking-wide text-brand-gold">
                      {member.role}
                    </span>
                    <h3 className="mb-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {member.name}
                    </h3>
                    <p className="mb-4 text-pretty font-sans text-sm leading-relaxed text-brand-muted sm:text-[0.9375rem]">
                      {member.bio}
                    </p>
                    <div className="flex space-x-4">
                      <a
                        href={member.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-gold transition-transform hover:scale-110"
                        aria-label={`${member.name} Instagram`}
                      >
                        <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden>
                          <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm9.5 2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
                        </svg>
                      </a>
                      {member.x ? (
                        <a
                          href={member.x}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-gold transition-transform hover:scale-110"
                          aria-label={`${member.name} X`}
                        >
                          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden>
                            <path d="M18.9 2H22l-6.9 7.9L23 22h-6.2l-4.9-6.6L6 22H2.9l7.4-8.5L1 2h6.3l4.4 6L18.9 2Zm-1.1 18h1.7L6.2 3.9H4.4L17.8 20Z" />
                          </svg>
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <section className="brand-cta-banner mt-32 flex flex-col items-center p-10 text-center sm:p-12">
            <h2 className="mb-4 text-3xl font-black tracking-tight text-brand-bg sm:text-4xl">
              Be Part of the Story
            </h2>
            <p className="mb-8 max-w-lg font-sans font-normal text-brand-bg/80">
              We&apos;re always looking for visionary creators and technical
              wizards to join our growing studio.
            </p>
            <a
              href="mailto:connect@feempipo.com"
              className="rounded-xl bg-brand-bg px-8 py-4 font-semibold tracking-tight text-brand-gold transition-transform hover:scale-105 active:scale-95"
            >
              Contact Us
            </a>
          </section>
        </RevealOnScroll>
      </main>
      <SiteFooter />
    </div>
  );
}
