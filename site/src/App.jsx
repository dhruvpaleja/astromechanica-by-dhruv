import { AnimatePresence, animate, motion, useInView, useScroll, useTransform } from "framer-motion";
import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";

const ease = [0.22, 1, 0.36, 1];
const SITE = "https://www.astromecha.co";
const PRESS = {
  united: `${SITE}/press/astro-mechanica-announces-discussions-of-potential-engine-agreement-with-united-to-accelerate-ground-power-deployment`,
  uas: `${SITE}/press/astro-mechanica-unveils-uas-concept-for-airborne-laser-revival`,
  motortrend: `${SITE}/press/how-electric-hypercar-tech-could-bring-back-supersonic-air-travel-at-last`,
};
const WORDS = ["the grid.", "the mission.", "every speed."];
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- motion helpers ---------- */
function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.1 });
    let id = 0;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (!a || !href || href === "#") return;
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -64 }); }
    };
    document.addEventListener("click", onClick);
    return () => { cancelAnimationFrame(id); lenis.destroy(); document.removeEventListener("click", onClick); };
  }, []);
}

function Reveal({ children, delay = 0, className = "", y = 20, as = "div", ...rest }) {
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 1, delay, ease }} {...rest}>
      {children}
    </M>
  );
}

const B = "inline-flex items-center justify-center whitespace-nowrap rounded-[5px] text-[15px] font-normal transition duration-300 active:scale-[.98]";
const SZ = "h-12 px-6";
const FILL = "bg-white text-black hover:-translate-y-0.5 hover:bg-ac";
const LINE = "border border-white/40 text-white hover:-translate-y-0.5 hover:border-white hover:bg-white/5";
const MONO = "font-mono text-[12px] uppercase tracking-[.16em]";

/* ---------- nav ---------- */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}
      className={`fixed inset-x-0 top-7 z-50 border-b transition-colors duration-300 ${scrolled ? "border-white/10 bg-black/75 backdrop-blur-xl" : "border-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-8 px-5 sm:px-8">
        <a href="#top" aria-label="Astro Mechanica, top"><img src="m/logo.svg" alt="Astro Mechanica" width="180" height="14" className="h-[11px] w-auto sm:h-[13px]" /></a>
        <nav className={`ml-auto hidden items-center gap-7 text-white/60 lg:flex ${MONO}`}>
          <a href="#power" className="transition hover:text-white">Ground power</a>
          <a href="#flight" className="transition hover:text-white">Flight</a>
          <a href="#defense" className="transition hover:text-white">Defense</a>
          <a href="#news" className="transition hover:text-white">News</a>
        </nav>
        <a href={`${SITE}/contact`} className={`${B} ml-auto h-9 px-4 text-[13px] lg:ml-0 ${LINE}`}>Contact</a>
      </div>
    </motion.header>
  );
}

/* ---------- hero ---------- */
function RotatingWord({ word }) {
  return (
    <span className="relative -mb-[0.14em] inline-block h-[1.06em] overflow-hidden align-top leading-[1] text-ac">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="inline-flex" initial="hidden" animate="show" exit="exit">
          {word.split("").map((ch, k) => (
            <motion.span key={k} className="inline-block whitespace-pre"
              variants={{ hidden: { y: "105%", opacity: 0, filter: "blur(6px)" }, show: { y: 0, opacity: 1, filter: "blur(0px)" }, exit: { y: "-105%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.24, delay: k * 0.01, ease: "easeIn" } } }}
              transition={{ duration: 0.55, delay: k * 0.025, ease }}>{ch}</motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const DOORS = [
  { href: "#power", t: "Ground power", d: "Aeroderivative units for data centers. First units ship in 2027." },
  { href: "#flight", t: "Flight", d: "One jet engine, efficient from subsonic to supersonic." },
  { href: "#defense", t: "Defense", d: "A UAS concept for an airborne laser revival." },
];

function Hero() {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  useEffect(() => { if (reduced()) return; const t = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2600); return () => clearInterval(t); }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const vy = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const vs = useTransform(scrollYProgress, [0, 1], [1.04, 1.16]);
  const ty = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const line = { hidden: { opacity: 0, y: 40, filter: "blur(10px)" }, show: (k) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.1, delay: 0.25 + k * 0.12, ease } }) };
  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <motion.div style={{ y: vy, scale: vs }} className="absolute inset-0">
        <video src="v/hero.mp4" poster="v/hero.jpg" autoPlay muted loop playsInline aria-hidden="true" className="h-full w-full object-cover object-[62%_50%]" />
      </motion.div>
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#000_4%,rgba(0,0,0,.55)_42%,rgba(0,0,0,.2)_70%,rgba(0,0,0,.55))]" />
      <motion.div style={{ y: ty }} className="relative z-10 mx-auto mt-auto w-full max-w-[1320px] px-5 pb-8 pt-28 sm:px-8 sm:pb-10">
        <h1 className="font-display text-[clamp(38px,9.2vw,132px)] font-bold leading-[.94] tracking-[-0.05em]">
          <motion.span custom={0} variants={line} initial="hidden" animate="show" className="block">One engine platform.</motion.span>
          <motion.span custom={1} variants={line} initial="hidden" animate="show" className="block whitespace-nowrap">Built for <RotatingWord word={WORDS[i]} /></motion.span>
        </h1>
        <div className="mt-7 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.6, ease }}
            className="max-w-[560px] text-[18px] leading-[1.5] text-body sm:text-[20px]">
            Astro Mechanica builds on flight-certified hardware for power, mission operations and the future of flight. The first ground power units ship in 2027.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.75, ease }} className="flex flex-col gap-3 sm:flex-row">
            <a href="#power" className={`${B} ${SZ} ${FILL}`}>Talk ground power</a>
            <a href="#flight" className={`${B} ${SZ} ${LINE}`}>Fly the engine</a>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 1 }}
          className="mt-10 grid border-t border-white/15 sm:grid-cols-3">
          {DOORS.map((d, k) => (
            <a key={d.t} href={d.href} className={`group flex items-start justify-between gap-6 py-5 transition sm:px-5 ${k ? "border-t border-white/15 sm:border-l sm:border-t-0" : ""} sm:first:pl-0`}>
              <span>
                <span className="block text-[19px] font-normal">{d.t}</span>
                <span className="mt-1 block text-[14px] leading-[1.45] text-mu transition group-hover:text-body">{d.d}</span>
              </span>
              <span aria-hidden="true" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-ac opacity-60 transition group-hover:scale-150 group-hover:opacity-100" />
            </a>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ---------- marquee of their real media ---------- */
const MEDIA = [
  ["m/test1.jpg", "Engine on the test stand"], ["m/mode8.jpg", "Mode 1: fan"], ["m/united.jpg", "United: engine supply talks, Aug 2026"],
  ["m/test2.jpg", "Test cell, combustion window"], ["m/mode14.jpg", "Mode 2: jet"], ["m/avweek.jpg", "Aviation Week: UAS concept, Sep 2026"],
  ["m/clouds.jpg", "From astromecha.co"], ["m/mode20.jpg", "Mode 3: ramjet"], ["m/motortrend.jpg", "MotorTrend, Jun 2026"], ["m/planet.jpg", "From astromecha.co"],
];
function Marquee() {
  const row = [...MEDIA, ...MEDIA];
  return (
    <section aria-label="Astro Mechanica footage and press" className="relative overflow-hidden border-y border-white/10 py-10">
      <div className="flex w-max gap-4 [animation:ticker_70s_linear_infinite] hover:[animation-play-state:paused]">
        {row.map(([src, cap], k) => (
          <figure key={k} className="group w-[260px] shrink-0 sm:w-[320px]" aria-hidden={k >= MEDIA.length}>
            <div className="overflow-hidden rounded-[5px] border border-white/10 bg-p2">
              <img src={src} alt={k < MEDIA.length ? cap : ""} loading="lazy" className="block aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
            </div>
            <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[.14em] text-mu">{cap}</figcaption>
          </figure>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black sm:w-32" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black sm:w-32" />
    </section>
  );
}

/* ---------- ground power ---------- */
function Power() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const FACTS = [
    ["2027", "First aeroderivative units ship"],
    ["United", "In talks to supply engines coming off-wing (21 Aug 2026)"],
    ["Helium", "A closed Brayton cycle power system is in development"],
  ];
  return (
    <section ref={ref} id="power" className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
      <motion.div style={{ y }} className="relative mx-auto w-full max-w-[460px] lg:order-none">
        <div className="overflow-hidden rounded-[5px] border border-white/10">
          <video src="v/tall.mp4" poster="v/tall.jpg" autoPlay muted loop playsInline aria-label="Astro Mechanica engine running in the test cell" className="block aspect-[3/4] w-full object-cover" />
        </div>
        <span className={`absolute left-4 top-4 flex items-center gap-2 rounded-[4px] bg-black/60 px-2.5 py-1.5 backdrop-blur ${MONO} text-[10px]`}>
          <span className="h-1.5 w-1.5 rounded-full bg-ac" style={{ animation: "blink 1.4s infinite" }} />Test cell footage
        </span>
      </motion.div>
      <div>
        <Reveal as="h2" className="font-display text-[clamp(38px,5.4vw,76px)] font-bold leading-[.98] tracking-[-0.05em]">Flight-proven engines, rebuilt as power plants.</Reveal>
        <Reveal delay={0.1} as="p" className="mt-6 max-w-[580px] text-[18px] leading-[1.6] text-body">
          Engines maintained to airline standards their whole lives come off-wing and become compact, containerized ground power units: reliable, dispatchable, behind-the-meter power for data centers, industrial sites and critical infrastructure.
        </Reveal>
        <div className="mt-10 grid border-t border-white/15 sm:grid-cols-3">
          {FACTS.map(([b, s], k) => (
            <Reveal key={b} delay={0.15 + k * 0.08} className={`py-5 sm:px-5 sm:first:pl-0 ${k ? "border-t border-white/15 sm:border-l sm:border-t-0" : ""}`}>
              <span className="block font-display text-[34px] font-semibold tracking-[-0.04em]">{b}</span>
              <span className="mt-1 block text-[14px] leading-[1.45] text-mu">{s}</span>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.3} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a href={`${SITE}/contact`} className={`${B} ${SZ} ${FILL}`}>Talk to us about power</a>
          <a href={PRESS.united} className={`${B} ${SZ} ${LINE}`}>Read the United news</a>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- flight: scrub their own mode animation ---------- */
const T0 = 1.0, T1 = 17.8; // seconds inside modes.mp4 (their animation from 0:05 to 0:22)
const MODES = [
  { k: "Fan", n: "Mode 1", at: 0.16, until: 0.38, c: "#8df3f9", d: "At low speed the engine runs as a fan." },
  { k: "Jet", n: "Mode 2", at: 0.56, until: 0.75, c: "#b48bff", d: "Faster, the same engine runs as a jet." },
  { k: "Ramjet", n: "Mode 3", at: 0.9, until: 1.01, c: "#ff74d4", d: "At the top of the range it runs as a ramjet." },
];
const modeAt = (v) => MODES.find((m) => v < m.until) || MODES[2];

function Flight() {
  const vid = useRef(null);
  const box = useRef(null);
  const inView = useInView(box, { margin: "-20% 0px" });
  const [v, setV] = useState(0);
  const [touched, setTouched] = useState(false);
  const want = useRef(0), seeking = useRef(false);
  const [src, setSrc] = useState(null);

  // load the clip as a blob: static hosts often ignore Range, and a blob is always seekable
  useEffect(() => {
    let url = null, live = true;
    fetch("v/modes.mp4").then((r) => r.blob()).then((b) => { if (!live) return; url = URL.createObjectURL(b); setSrc(url); }).catch(() => live && setSrc("v/modes.mp4"));
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, []);

  // seek the video to the slider position, one seek at a time
  useEffect(() => {
    const el = vid.current; if (!el) return;
    want.current = T0 + v * (T1 - T0);
    const go = () => { if (seeking.current || !el.readyState) return; if (Math.abs(el.currentTime - want.current) < 0.02) return; seeking.current = true; el.currentTime = want.current; };
    const done = () => { seeking.current = false; go(); };
    el.addEventListener("seeked", done); el.addEventListener("loadedmetadata", go); el.addEventListener("loadeddata", go);
    go();
    return () => { el.removeEventListener("seeked", done); el.removeEventListener("loadedmetadata", go); el.removeEventListener("loadeddata", go); };
  }, [v, src]);

  // until someone touches it, fly through on its own while on screen
  useEffect(() => {
    if (touched || !inView || reduced()) return;
    const c = animate(0, 1, { duration: 11, ease: "linear", repeat: Infinity, repeatDelay: 1.2, onUpdate: setV });
    return () => c.stop();
  }, [touched, inView]);

  const jump = (to) => { setTouched(true); animate(v, to, { duration: 0.9, ease, onUpdate: setV }); };
  const m = modeAt(v);
  return (
    <section id="flight" className="border-t border-white/10 bg-[radial-gradient(80%_60%_at_70%_10%,rgba(141,243,249,.07),transparent)] py-24 sm:py-32">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <Reveal as="h2" className="font-display text-[clamp(40px,6.4vw,96px)] font-bold leading-[.95] tracking-[-0.05em]">Efficient at every speed.</Reveal>
          <Reveal delay={0.1} as="p" className="max-w-[460px] text-[18px] leading-[1.6] text-body">
            The world's first jet engine engineered for efficiency across subsonic and supersonic speeds. Drag the throttle and watch it change modes.
          </Reveal>
        </div>

        <Reveal delay={0.15} className="mt-12">
          <div ref={box} className="relative overflow-hidden rounded-[6px] border border-white/10 bg-[#050506]">
            <video ref={vid} src={src || undefined} poster="v/modes.jpg" muted playsInline preload="auto" aria-label="Astro Mechanica's animation of the engine and its efficiency across flight speed" className="block aspect-[16/9] w-full object-cover" />
            <div className="absolute right-3 top-3 sm:right-5 sm:top-5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={m.k} initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(6px)" }} transition={{ duration: 0.35, ease }}
                  className="rounded-[5px] border border-white/15 bg-black/70 px-2.5 py-1.5 text-right backdrop-blur sm:px-4 sm:py-3">
                  <span className={`hidden sm:block ${MONO} text-[10px] text-mu`}>{m.n}</span>
                  <span className="block font-display text-[16px] font-bold tracking-[-0.03em] sm:text-[30px]" style={{ color: m.c }}>{m.k}</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* throttle */}
          <div className="mt-6 select-none">
            <div className="relative h-11">
              <div className="absolute inset-x-0 top-1/2 flex h-[6px] -translate-y-1/2 gap-1 overflow-hidden rounded-full">
                <span className="h-full flex-[38] bg-ac/25" /><span className="h-full flex-[37] bg-jet/25" /><span className="h-full flex-[25] bg-ram/25" />
              </div>
              <div className="absolute left-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full" style={{ width: `${v * 100}%`, background: "linear-gradient(90deg,#8df3f9,#b48bff 60%,#ff74d4)" }} />
              <div className="pointer-events-none absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-white shadow-[0_0_0_6px_rgba(255,255,255,.12)]" style={{ left: `${v * 100}%` }} />
              <input type="range" min="0" max="1000" value={Math.round(v * 1000)} aria-label="Flight speed, slower to faster" aria-valuetext={`${m.n}, ${m.k}`}
                onPointerDown={() => setTouched(true)} onKeyDown={() => setTouched(true)}
                onChange={(e) => { setTouched(true); setV(+e.target.value / 1000); }}
                className="fly absolute inset-0 h-full w-full rounded-full cursor-grab active:cursor-grabbing" />
            </div>
            <div className={`mt-2 flex justify-between ${MONO} text-[10px] text-mu`}><span>Slower</span><span>Flight speed</span><span>Faster</span></div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {MODES.map((x) => {
              const on = x.k === m.k;
              return (
                <button key={x.k} type="button" onClick={() => jump(x.at)} aria-pressed={on}
                  className={`rounded-[5px] border p-4 text-left transition duration-300 ${on ? "border-white/40 bg-white/[.06]" : "border-white/10 hover:border-white/25"}`}>
                  <span className={`flex items-center gap-2 ${MONO} text-[10px] text-mu`}><span className="h-2 w-2 rounded-full" style={{ background: x.c }} />{x.n}</span>
                  <span className="mt-2 block font-display text-[22px] font-semibold tracking-[-0.03em]">{x.k}</span>
                  <span className="mt-1 block text-[14px] leading-[1.45] text-mu">{x.d}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-[13px] text-mu">Animation and mode names are Astro Mechanica's own (astromecha.co). The throttle only scrubs their video.</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- defense ---------- */
function Defense() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <section ref={ref} id="defense" className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 sm:py-20">
      <div className="relative overflow-hidden rounded-[6px] border border-white/10">
        <motion.img style={{ y, scale: 1.18 }} src="m/clouds.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-75" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.92)_25%,rgba(0,0,0,.35))]" />
        <div className="relative max-w-[680px] px-6 py-16 sm:px-12 sm:py-24">
          <Reveal as="h2" className="font-display text-[clamp(36px,5vw,68px)] font-bold leading-[.98] tracking-[-0.05em]">Power and propulsion for mission operations.</Reveal>
          <Reveal delay={0.1} as="p" className="mt-5 text-[18px] leading-[1.6] text-body">
            In September Aviation Week covered Astro Mechanica's UAS concept for an airborne laser revival: the same engineering and quality standards, applied to the mission.
          </Reveal>
          <Reveal delay={0.2} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={PRESS.uas} className={`${B} ${SZ} ${FILL}`}>See the UAS concept</a>
            <a href={`${SITE}/contact`} className={`${B} ${SZ} ${LINE}`}>Brief the team</a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- news + backers ---------- */
const NEWS = [
  ["m/avweek.jpg", "Aviation Week", "Sep 16, 2026", "Astro Mechanica unveils UAS concept for airborne laser revival", PRESS.uas],
  ["m/united.jpg", "Astro Mechanica", "Aug 21, 2026", "Discussions of a potential engine agreement with United to accelerate ground power", PRESS.united],
  ["m/motortrend.jpg", "MotorTrend", "Jun 1, 2026", "How electric hypercar tech could bring back supersonic air travel", PRESS.motortrend],
];
const BACKERS = ["Andreessen Horowitz", "United Airlines Ventures", "Giant Step Capital", "Voyager Ventures", "Y Combinator"];
function News() {
  return (
    <section id="news" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 sm:py-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Reveal as="h2" className="font-display text-[clamp(34px,4.4vw,60px)] font-bold tracking-[-0.05em]">Recent news</Reveal>
        <Reveal as="a" href={`${SITE}/news`} className="text-[15px] text-body underline decoration-white/30 underline-offset-4 transition hover:decoration-ac">All news</Reveal>
      </div>
      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {NEWS.map(([img, src, date, t, href], k) => (
          <Reveal key={t} delay={k * 0.08} as="a" href={href} className="group block">
            <div className="overflow-hidden rounded-[5px] border border-white/10"><img src={img} alt="" loading="lazy" className="block aspect-[3/2] w-full object-cover transition duration-700 group-hover:scale-[1.04]" /></div>
            <span className={`mt-4 flex justify-between ${MONO} text-[11px] text-mu`}><span>{src}</span><span>{date}</span></span>
            <span className="mt-2 block text-[20px] leading-[1.3] transition group-hover:text-ac">{t}</span>
          </Reveal>
        ))}
      </div>
      <div className="mt-20 border-t border-white/10 pt-8">
        <span className={`${MONO} text-[11px] text-mu`}>Backed by</span>
        <div className="mt-4 flex flex-wrap gap-x-10 gap-y-3 text-[20px] text-body sm:text-[24px]">
          {BACKERS.map((b) => <span key={b}>{b}</span>)}
        </div>
      </div>
    </section>
  );
}

/* ---------- the concept + me ---------- */
const CHANGES = [
  ["Ground power gets the first screen", "Your 2027 product is the first thing a data-center buyer sees, with a way to talk to you."],
  ["Three doors, one scroll", "Power, flight and defense each get a path from the hero, so nobody leaves after one line about flight."],
  ["Your animation becomes the demo", "The fan, jet and ramjet modes you already animated, scrubbed by a throttle a visitor can drag."],
  ["Fixes from the audit", "Press pages titled “astromech” get real titles and share images; the old astromechanica.com stops serving a leftover Squarespace robots.txt."],
];
function Concept() {
  return (
    <section className="border-t border-white/10 bg-p2 py-20 sm:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <Reveal as="h2" className="max-w-[900px] font-display text-[clamp(32px,4.2vw,58px)] font-bold leading-[1] tracking-[-0.05em]">Why this homepage, and what changed.</Reveal>
        <div className="mt-10 grid gap-px overflow-hidden rounded-[6px] border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {CHANGES.map(([t, d], k) => (
            <Reveal key={t} delay={k * 0.06} className="bg-p2 p-6">
              <span className="block text-[19px] font-normal leading-[1.25]">{t}</span>
              <span className="mt-2 block text-[15px] leading-[1.5] text-mu">{d}</span>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1} className="mt-12 flex flex-col gap-6 rounded-[6px] border border-white/15 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-[760px] text-[18px] leading-[1.6] text-body">
            I'm Dhruv Paleja. I've built web apps for 5 years (TypeScript, React, Next.js, Node), edit video and run SEO and paid ads. I made this page from your own footage and press. I've applied for Director of Marketing; remote, and I can join immediately.
          </p>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <a href="https://dhruvpaleja.vercel.app" className={`${B} ${SZ} ${FILL}`}>See my work</a>
            <a href="https://github.com/dhruvpaleja/astromechanica-by-dhruv" className={`${B} ${SZ} ${LINE}`}>This page's code</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ConceptStrip() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-7 items-center justify-center gap-1.5 border-b border-white/10 bg-[#0b0b0c] px-3 text-center text-[12px] leading-none text-white/80" style={{ fontFamily: "system-ui, sans-serif" }}>
      <span>Concept by <a href="https://dhruvpaleja.vercel.app" className="text-white underline underline-offset-2">Dhruv Paleja</a> &middot; not Astro Mechanica&rsquo;s official site</span>
    </div>
  );
}

export default function App() {
  useSmoothScroll();
  return (
    <>
      <ConceptStrip />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Power />
        <Flight />
        <Defense />
        <News />
        <Concept />
      </main>
      <footer className="mx-auto max-w-[1320px] px-5 py-10 text-[13px] leading-[1.6] text-mu sm:px-8">
        Unsolicited concept by <a href="https://dhruvpaleja.vercel.app" className="underline underline-offset-2">Dhruv Paleja</a>, not affiliated with Astro Mechanica. Footage, animation, logo, fonts and press images belong to Astro Mechanica Corp. and their publishers and are used only to show the concept. Every fact comes from astromecha.co and its press pages, checked 6 Dec 2026.
      </footer>
    </>
  );
}
