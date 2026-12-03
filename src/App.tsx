import { useEffect, useRef, useState, type ReactNode } from "react";
import ShaderBackground from "./components/ShaderBackground";
import PixelButton from "./components/PixelButton";

/* -------------------------------------------------------------------------- */
/*  SITE CONFIG — replace every external URL / image / review in this object.  */
/* -------------------------------------------------------------------------- */
const CONFIG = {
  // Book cover / photograph shown in the hero frame (portrait 3:4 works best).
  // Placeholder below — drop in your real image URL.
  bookCoverImage: "/images/book.avif",
  // Ricardo Zea's portrait (square, face centred). Leave "" for the RZ monogram.
  authorImage: "/images/ricardo-zea.avif",
  links: {
    // Packt Publishing purchase page — swap for the exact product URL.
    purchase: "https://www.packtpub.com/en-us/product/mastering-responsive-web-design-9781783550234",
    // NET Magazine post on X.com.
    pressPost: "https://x.com/ricardozea/status/703233533582712832",
  },
  book: {
    title: "Mastering Responsive Web Design",
    subtitle: "with HTML5 and CSS3",
    author: "Ricardo Zea",
    publisher: "Packt Publishing",
  },
  press: {
    source: "NET Magazine",
    quote:
      "Ricardo Zea pushes your HTML and CSS skills to the limit with this book for seasoned site designers and devs.",
  },
  // Placeholder reviews — replace with verified Packt reader reviews.
  reviews: [
    {
      name: "Alex Sears",
      role: "Front-end Developer",
      rating: 5,
      title: "This is huge!",
      body: "This book is a great resource for people new to front-end development or seasoned veterans. He starts out slow and gives you a primer on Sass and RWD and then gets right into the meat of it. You build a couple different designs from scratch. So you really get to be a part of the whole process. Every little bit is explained. So you aren't left wondering. […]",
    },
    {
      name: "Hugo",
      role: "Web Designer",
      rating: 5,
      title: "I feel like I have superpowers too",
      body: "This book makes me jump from a totally beginner with zero knowledge about the topic, to a developer with sufficient knowledge to start every project my boss ask me, […] it covers all I need to make desktop and mobile responsible designs, […] I easily could understand all the book content.",
    },
    {
      name: "Carles",
      role: "UI/UX Designer",
      rating: 5,
      title: "The chapter I found most useful is the one about images and video",
      body: "This book takes responsive web design to a new level, a true professional level far away from myths and speculations. It is a complete walk through all steps you need in order to achieve true responsive design using best techniques available today. From using SASS to develop powerful CSS styles. […]",
    },
  ],
};

/* ------------------------------ Small helpers ------------------------------ */

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function LogoMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <img src="/images/logo-masteringrwd.svg" alt="" width={128} height={128} className={className} />
  );
}

function Star({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="currentColor" aria-hidden="true">
      <path d="M10 1.6l2.5 5.3 5.8.8-4.2 4.1 1 5.8L10 14.8 4.9 17.6l1-5.8L1.7 7.7l5.8-.8L10 1.6z" />
    </svg>
  );
}

/** The one CTA used by the nav bar, hero and closing banner (sharp corners, pixel shader). */
function PrimaryButton() {
  return (
    <PixelButton
      href={CONFIG.links.purchase}
      label="Get Your Copy Now! ↗︎"
      ariaLabel="Get Your Copy Now! Opens the Packt Publishing purchase page in a new tab"
    />
  );
}

/* --------------------------------- Nav bar --------------------------------- */

function NavBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0B0F17]/70 backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-3" aria-label="Scroll to top">
          <LogoMark />
          <span className="hidden truncate font-display text-sm font-semibold tracking-tight text-white min-[480px]:inline sm:text-base">
            <span className="sm:hidden">Mastering RWD</span>
            <span className="hidden sm:inline">
              {CONFIG.book.title}
              <span className="ml-2 font-mono text-xs font-normal text-slate-400">
                HTML5 · CSS3 · Sass
              </span>
            </span>
          </span>
        </a>
        <PrimaryButton />
      </div>
    </header>
  );
}

/* ------------------------------ Book showcase ------------------------------ */

function WindowControls() {
  const base = "flex h-6 w-8 items-center justify-center text-slate-400";
  return (
    <div className="-mr-1 flex items-center" aria-hidden="true">
      <span className={base}>
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M2 6h8" />
        </svg>
      </span>
      <span className={base}>
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="2.5" y="2.5" width="7" height="7" />
        </svg>
      </span>
      <span className={base}>
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
        </svg>
      </span>
    </div>
  );
}

function BookShowcase() {
  const frameRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transition = "transform 80ms linear";
    el.style.transform = `perspective(1100px) rotateY(${px * 14}deg) rotateX(${-py * 12}deg) scale3d(1.02,1.02,1.02)`;
  };
  const onLeave = () => {
    const el = frameRef.current;
    if (!el) return;
    el.style.transition = "transform 600ms cubic-bezier(0.2,0.7,0.2,1)";
    el.style.transform = "perspective(1100px) rotateY(0deg) rotateX(0deg)";
  };

  return (
    <div className="relative mx-auto w-full max-w-md" onPointerMove={onMove} onPointerLeave={onLeave}>
      {/* ambient light */}
      <div className="pointer-events-none absolute -inset-10 -z-10 bg-[radial-gradient(closest-side,rgba(26,138,157,0.45),transparent_70%)] blur-2xl" />
      <div className="pointer-events-none absolute -bottom-8 -right-8 -z-10 h-56 w-56 rounded-full bg-[#D93829]/40 blur-3xl" />
      <div className="pointer-events-none absolute -left-6 -top-6 -z-10 h-40 w-40 rounded-full bg-[#F2A922]/25 blur-3xl" />

      <div className="float-slow">
        <div
          ref={frameRef}
          className="glass rounded-[28px] p-4 will-change-transform transform-3d sm:p-5"
          style={{ transform: "perspective(1100px)" }}
        >
          <div className="flex items-center justify-between pb-3 pl-1 font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
            <span>{CONFIG.book.publisher}</span>
            <WindowControls />
          </div>
          <div className="aspect-15/16 overflow-hidden rounded-xl border border-white/10 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]">
            <img
              src={CONFIG.bookCoverImage}
              alt={`Cover of ${CONFIG.book.title} ${CONFIG.book.subtitle} by ${CONFIG.book.author}`}
              width={900}
              height={960}
              className="h-full w-full object-cover"
              draggable={false}
            />
          </div>
          <div className="flex items-center justify-between px-1 pt-3 font-mono text-[11px] text-slate-400">
            <span>by {CONFIG.book.author}</span>
            <span className="text-[#F2A922]">Reference edition</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Hero ----------------------------------- */

function Hero() {
  return (
    <section id="top" className="relative">
      {/* Contrast scrim: keeps the headline column at AAA over the vibrant shader */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#0B0F17]/75 via-[#0B0F17]/40 to-transparent"
      />
      <div className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-14 px-5 pb-24 pt-32 sm:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0B0F17]/60 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F6C25C] backdrop-blur sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F2A922] shadow-[0_0_10px_#F2A922]" />
              Ricardo Zea&apos;s Book for Web Designers &amp; Developers
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[0.98] tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-[5.4rem]">
              Mastering <span className="text-gradient">Responsive</span> Web Design
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-5 text-xl text-[#7ED6E6] sm:text-2xl">
              <span className="text-slate-400">&lt;</span>
              {CONFIG.book.subtitle}
              <span className="text-slate-400"> /&gt;</span>
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <PrimaryButton />
              <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                {["HTML5", "CSS3", "Sass"].map((t) => (
                  <span key={t} className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={320}>
            <figure className="glass mt-10 max-w-xl rounded-2xl p-5">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F2A922]">
                <Star className="h-3.5 w-3.5" />
                Featured press
              </div>
              <blockquote className="mt-3 font-display text-lg leading-snug text-white">
                “{CONFIG.press.quote}”
              </blockquote>
              <figcaption className="mt-3 text-sm font-medium text-slate-200">
                — {CONFIG.press.source}
              </figcaption>
              <a
                href={CONFIG.links.pressPost}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="See photo on X.com: NET Magazine's post about the book (opens in a new tab)"
                title="Link opens a new tab"
                className="mt-3 inline-flex min-h-6 items-center gap-1 rounded-sm text-sm font-semibold text-[#8FE0EE] underline decoration-[#8FE0EE]/50 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
              >
                See photo on X.com <span aria-hidden="true">↗</span>
              </a>
            </figure>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <Reveal delay={200}>
            <BookShowcase />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- Bento ---------------------------------- */

function Author() {
  const [failed, setFailed] = useState(false);
  const showPhoto = CONFIG.authorImage !== "" && !failed;
  return (
    <div className="glass relative flex h-full flex-col overflow-hidden rounded-3xl p-7 lg:row-span-2">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#1A8A9D]/30 blur-3xl" />
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7ED6E6]">Meet the author</p>
      <div className="mt-6 flex items-center gap-5">
        <div className="relative h-28 w-28 shrink-0 rounded-full bg-linear-to-br from-[#D93829] via-[#F2A922] to-[#1A8A9D] p-0.5">
          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#10151F]">
            {showPhoto ? (
              <img
                src={CONFIG.authorImage}
                alt={`Portrait of ${CONFIG.book.author}`}
                width={112}
                height={112}
                className="h-full w-full object-cover"
                onError={() => setFailed(true)}
              />
            ) : (
              <span role="img" aria-label="Portrait placeholder" className="font-display text-3xl font-bold text-white">
                RZ
              </span>
            )}
          </div>
        </div>
        <div>
          <h3 className="font-display text-2xl font-semibold text-white">{CONFIG.book.author}</h3>
          <p className="mt-1 text-sm text-slate-300">Web &amp; UI/UX Designer</p>
        </div>
      </div>
      <p className="mt-6 leading-relaxed text-slate-300">
        An experienced Sr. Web &amp; UI/UX designer, mentor and educator, Ricardo has spent countless hours
        helping designers and developers build and design interfaces that adapt gracefully to any screen.
      </p>
      <ul className="mt-6 flex flex-wrap gap-2 lg:mt-auto lg:pt-6">
        {["Web Designer", "UI/UX Designer", "Mentor", "Educator"].map((c) => (
          <li
            key={c}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200"
          >
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CodeCard() {
  const lines: [string, string][][] = [
    [["@media", "text-[#FF8A7C]"], [" (min-width: ", "text-slate-300"], ["768px", "text-[#F2A922]"], [") {", "text-slate-300"]],
    [["  .layout", "text-[#7ED6E6]"], [" {", "text-slate-300"]],
    [["    display", "text-slate-200"], [": ", "text-slate-400"], ["flex", "text-[#F2A922]"], [";", "text-slate-400"]],
    [["    justify-content", "text-slate-200"], [": ", "text-slate-400"], ["center", "text-[#F2A922]"], [";", "text-slate-400"]],
    [["    align-items", "text-slate-200"], [": ", "text-slate-400"], ["center", "text-[#F2A922]"], [";", "text-slate-400"]],
    [["  }", "text-slate-300"]],
    [["}", "text-slate-300"]],
  ];
  return (
    <div className="glass flex h-full flex-col overflow-hidden rounded-3xl p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F6C25C]">The &ldquo;why&rdquo;, in code</p>
      <pre className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-[#070A10]/80 p-4 font-mono text-[13px] leading-relaxed">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="whitespace-pre">
              {line.map(([text, cls], j) => (
                <span key={j} className={cls}>
                  {text}
                </span>
              ))}
            </div>
          ))}
        </code>
      </pre>
      <p className="mt-5 text-sm leading-relaxed text-slate-300">
        Every snippet comes with the reasoning behind it, so you learn to make decisions, not just copy rules.
      </p>
    </div>
  );
}

function Bento() {
  return (
    <section id="about" className="relative mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#7ED6E6]">Who is this book for?</p>
        <h2 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
          Written for people who love <span className="text-gradient">HTML, CSS and Sass</span>
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-5 lg:grid-cols-6">
        <Reveal className="lg:col-span-4">
          <div className="glass relative flex h-full flex-col overflow-hidden rounded-3xl p-8 sm:p-10">
            <div className="pointer-events-none absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-[#D93829]/25 blur-3xl" />
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#FF9A8D]">Audience</p>
            <h3 className="mt-4 font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">
              For Web Designers and Developers who live in the browser.
            </h3>
            <p className="mt-5 text-lg leading-relaxed text-slate-300">
              If you love crafting layouts with HTML, styling them with CSS and organizing it all with
              Sass, this book is your field guide to building sites that look right on every viewport.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 font-mono text-sm">
              <span className="rounded-lg border border-[#D93829]/50 bg-[#D93829]/15 px-3 py-1.5 text-[#FFB3A9]">HTML5</span>
              <span className="rounded-lg border border-[#1A8A9D]/60 bg-[#1A8A9D]/20 px-3 py-1.5 text-[#9BE3F0]">CSS3</span>
              <span className="rounded-lg border border-[#F2A922]/50 bg-[#F2A922]/15 px-3 py-1.5 text-[#F8CE7A]">Sass</span>
            </div>
          </div>
        </Reveal>

        <Reveal className="lg:col-span-2 lg:row-span-2" delay={100}>
          <Author />
        </Reveal>

        <Reveal className="lg:col-span-2" delay={60}>
          <div className="glass h-full rounded-3xl p-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7ED6E6]">Teaching style</p>
            <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-white">
              Conversational. Jargon-free.
            </h3>
            <p className="mt-3 leading-relaxed text-slate-300">
              Ricardo writes the way he mentors: plainly, with humor, and always explaining the{" "}
              <em className="not-italic text-[#F2A922]">why</em> behind responsive architecture.
            </p>
          </div>
        </Reveal>

        <Reveal className="lg:col-span-2" delay={120}>
          <div className="glass h-full rounded-3xl p-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F6C25C]">Every level</p>
            <div className="mt-4 space-y-4">
              <div className="flex gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#1A8A9D] shadow-[0_0_10px_#1A8A9D]" />
                <p className="text-slate-300">
                  <strong className="font-semibold text-white">Beginners</strong> get a solid foundation and clear mental models.
                </p>
              </div>
              <div className="flex gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#D93829] shadow-[0_0_10px_#D93829]" />
                <p className="text-slate-300">
                  <strong className="font-semibold text-white">Seasoned pros</strong> pick up sharper techniques and a fresh perspective.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal className="lg:col-span-3" delay={60}>
          <CodeCard />
        </Reveal>

        <Reveal className="lg:col-span-3" delay={120}>
          <div className="glass relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-8 sm:p-10">
            <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#F2A922]/20 blur-3xl" />
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#F6C25C]">Author philosophy</p>
            <p className="mt-6 font-display text-2xl font-medium leading-snug text-white sm:text-3xl">
              "There are no dumb questions. It's just dumb not to ask."<br />— Ricardo Zea
            </p>
            <p className="mt-6 text-sm text-slate-300">
              Immediate value for beginners and veterans alike.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------- Reviews --------------------------------- */

function Reviews() {
  return (
    <section id="reviews" className="relative mx-auto max-w-7xl px-5 pb-24 sm:px-8 sm:pb-32">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F6C25C]">Verified reader reviews</p>
            <h2 className="mt-4 max-w-2xl font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              What readers say on Packt
            </h2>
          </div>
          <div className="flex items-center gap-1 text-[#F2A922]" role="img" aria-label="Five out of five stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-6 w-6" />
            ))}
          </div>
        </div>
      </Reveal>

      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {CONFIG.reviews.map((r, i) => (
          <Reveal key={i} delay={i * 90} className="h-full">
            <article className="glass flex h-full flex-col rounded-3xl p-7 transition duration-300 hover:-translate-y-1 hover:border-white/25">
              <h3 className="font-display text-xl font-semibold text-white">{r.title}</h3>
              <p className="mt-3 flex-1 leading-relaxed text-slate-200">“{r.body}”</p>
              <div className="mt-6 border-t border-white/10 pt-5">
                <div className="flex gap-0.5 text-[#F2A922]" role="img" aria-label={`${r.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className={`h-4 w-4 ${s < r.rating ? "" : "opacity-25"}`} />
                  ))}
                </div>
                <div className="mt-3 flex flex-col items-start gap-2">
                  <p className="text-sm text-white">
                    <span className="font-semibold">{r.name}</span>
                    <span className="text-slate-300"> · {r.role}</span>
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                    <svg viewBox="0 0 16 16" className="h-3 w-3 text-[#7ED6E6]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M3 8.5l3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Amazon Verified review
                  </span>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------- Final CTA + footer ---------------------------- */

function FinalCta() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 sm:pb-32">
      <Reveal>
        <div className="rounded-4xl bg-linear-to-br from-[#D93829] via-[#F2A922]/70 to-[#1A8A9D] p-px shadow-[0_0_80px_-20px_rgba(217,56,41,0.6)]">
          <div className="relative overflow-hidden rounded-[31px] bg-[#0B0F17] px-6 py-16 text-center sm:px-16 sm:py-20">
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#D93829]/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#1A8A9D]/35 blur-3xl" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-size-[40px_40px] mask-[radial-gradient(ellipse_at_center,black,transparent_75%)]" />
            <div className="relative">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#F6C25C]">Ready to build for every screen?</p>
              <h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl">
                Design once. <br /> <span className="text-gradient">Respond everywhere.</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-lg text-slate-300">
                Grab your copy of {CONFIG.book.title} {CONFIG.book.subtitle} and level up your HTML, CSS and Sass.
              </p>
              <div className="mt-10">
                <PrimaryButton />
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center sm:px-8">
        <div className="flex items-center gap-3">
          <LogoMark className="h-5 w-5" />
          <p className="text-sm text-slate-400">
            {CONFIG.book.title} {CONFIG.book.subtitle} · {CONFIG.book.author} · {CONFIG.book.publisher}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:border-[#F2A922] hover:text-[#F2A922]"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to Top
        </button>
      </div>
    </footer>
  );
}

/* ----------------------------------- App ----------------------------------- */

export default function App() {
  return (
    <div className="min-h-screen font-sans text-slate-200">
      <ShaderBackground />
      <NavBar />
      <main className="relative z-10">
        <Hero />
        <Bento />
        <Reviews />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
