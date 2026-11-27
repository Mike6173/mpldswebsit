"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion, AnimatePresence, MotionConfig, type MotionValue } from "framer-motion";

const ease = [0.16, 1, 0.3, 1] as const;

/** Respect the visitor's "reduce motion" setting everywhere. */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Fades and slides content up when it scrolls into view. */
export function Reveal({ children, delay = 0, className, y = 28 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Headline that rises in word by word on page load (CSS, so it starts before scripts load). */
export function RiseWords({ text, className, serifFrom }: { text: string; className?: string; serifFrom?: number }) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <span className={`anim-word ${serifFrom !== undefined && i >= serifFrom ? "serif" : ""}`} style={{ animationDelay: `${0.08 * i}s` }}>
            {w}
            {i < words.length - 1 ? "\u00a0" : ""}
          </span>
        </span>
      ))}
    </span>
  );
}

/** Endless scrolling strip of words. */
export function Marquee({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <div className={`flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] ${className}`} aria-hidden="true">
      <div className="flex shrink-0 animate-marquee items-center gap-12 pr-12 hover:[animation-play-state:paused]">
        {[...items, ...items].map((p, i) => (
          <span key={i} className="flex items-center gap-12 whitespace-nowrap text-3xl font-semibold tracking-tight text-ink/80 md:text-5xl">
            {p}
            <span className="size-2 rounded-full bg-ink/25" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function Frame({ src, alt, host, priority }: { src: string; alt: string; host: string; priority?: boolean }) {
  return (
    <div className="overflow-hidden rounded-[18px] border border-black/10 bg-white shadow-[0_40px_80px_-40px_rgba(15,17,21,0.45)]">
      <div className="flex items-center gap-1.5 border-b border-black/5 bg-[#fafaf9] px-3.5 py-2.5">
        <span className="size-2 rounded-full bg-black/15" />
        <span className="size-2 rounded-full bg-black/15" />
        <span className="size-2 rounded-full bg-black/15" />
        <span className="ml-2 truncate text-[11px] text-ink-3">{host}</span>
      </div>
      <Image src={src} alt={alt} width={1440} height={900} priority={priority} sizes="(max-width: 768px) 90vw, 45vw" className="block h-auto w-full" />
    </div>
  );
}

/** A framed screenshot that lifts on hover and opens the Work page. */
function ShotLink({ shot, priority }: { shot: { src: string; alt: string; host: string }; priority?: boolean }) {
  return (
    <Link href="/portfolio" aria-label={`See ${shot.host} and more work`} className="group block">
      <motion.div whileHover={{ y: -14, scale: 1.03 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className="relative">
        <Frame {...shot} priority={priority} />
        <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-2 whitespace-nowrap rounded-full bg-ink px-4 py-1.5 text-[13px] font-medium text-white opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          See my work
        </span>
      </motion.div>
    </Link>
  );
}

/**
 * Big rounded showcase under the home headline. Three real sites lean back in 3D
 * and straighten out as you scroll (Ramotion style).
 */
export function Showcase({ shots }: { shots: { src: string; alt: string; host: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [24, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.88, 1]);
  const spread = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, 0]);
  const left = useTransform(spread, (v) => -v);
  const [a, b, c] = shots;

  return (
    <div ref={ref} className="relative [perspective:1600px]">
      <motion.div style={{ rotateX, scale }} className="relative mx-auto origin-bottom rounded-[32px] bg-[#e9e9e6] px-4 pt-10 pb-0 sm:px-10 sm:pt-14 overflow-hidden">
        <div className="relative mx-auto grid max-w-6xl grid-cols-12 items-end gap-4">
          <motion.div style={{ x: left }} className="col-span-12 hidden sm:block sm:col-span-4 sm:translate-y-10">
            <ShotLink shot={b} />
          </motion.div>
          <div className="col-span-12 sm:col-span-4 relative z-10">
            <ShotLink shot={a} priority />
          </div>
          <motion.div style={{ x: spread }} className="col-span-12 hidden sm:block sm:col-span-4 sm:translate-y-10">
            <ShotLink shot={c} />
          </motion.div>
        </div>
        <Link href="/portfolio" className="absolute left-5 top-4 sm:left-8 sm:top-5 rounded-full bg-white/90 px-4 py-1.5 text-[13px] font-medium text-ink shadow-sm backdrop-blur hover:bg-white">
          Real sites I built
        </Link>
      </motion.div>
    </div>
  );
}

/** Image that drifts slightly as you scroll past it. */
export function ParallaxImage({ src, alt, className = "", sizes = "100vw", priority }: { src: string; alt: string; className?: string; sizes?: string; priority?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-6%", "6%"]);
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="absolute inset-[-8%]">
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover object-top" />
      </motion.div>
    </div>
  );
}

/**
 * Service list: big rows. On desktop a screenshot follows the pointer
 * while you hover a row (Lazarev / Studio Freight style).
 */
export function HoverList({ rows }: { rows: { title: string; text: string; href?: string; image?: string; soon?: boolean }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const box = useRef<HTMLUListElement>(null);

  return (
    <ul
      ref={box}
      className="relative border-t border-ink/15"
      onMouseMove={(e) => {
        const r = box.current?.getBoundingClientRect();
        if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onMouseLeave={() => setActive(null)}
    >
      {rows.map((r, i) => {
        const inner = (
          <div className="grid gap-2 py-7 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-10 md:py-9">
            <h3 className={`text-[clamp(1.9rem,4.2vw,3.4rem)] transition-transform duration-500 ${r.soon ? "text-ink-3" : "group-hover:translate-x-3"}`}>
              {r.title}
              {r.soon && <span className="ml-3 align-middle text-sm font-medium tracking-normal text-ink-3">coming soon</span>}
            </h3>
            <p className={`text-[17px] leading-relaxed ${r.soon ? "text-ink-3" : "text-ink-2"}`}>{r.text}</p>
          </div>
        );
        return (
          <li key={r.title} className="group border-b border-ink/15" onMouseEnter={() => setActive(r.image ? i : null)}>
            {r.href ? <Link href={r.href} className="block">{inner}</Link> : inner}
          </li>
        );
      })}
      <AnimatePresence>
        {active !== null && rows[active]?.image && (
          <motion.div
            key={active}
            className="pointer-events-none absolute z-20 hidden w-[340px] overflow-hidden rounded-2xl shadow-2xl lg:block"
            style={{ left: pos.x + 24, top: pos.y - 110 }}
            initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.35, ease }}
          >
            <Image src={rows[active].image!} alt="" width={680} height={425} className="block h-auto w-full" />
          </motion.div>
        )}
      </AnimatePresence>
    </ul>
  );
}

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }} className="inline">{word} </motion.span>;
}

/** Big statement whose words fill in from gray to black as you scroll (Collins style). */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
      ))}
    </p>
  );
}

/** Horizontal line that draws itself across the steps as they come into view. */
export function DrawLine() {
  return (
    <motion.div
      className="absolute left-0 right-0 top-0 h-px origin-left bg-ink"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 1.4, ease }}
    />
  );
}

/** Portfolio with filter tabs; cards slide around when you switch (animated layout). */
export function WorkFilter({ projects }: { projects: { name: string; url: string; image: string; blurb: string; kind: "service" | "store" }[] }) {
  const [tab, setTab] = useState<"all" | "service" | "store">("all");
  const tabs = [
    { id: "all" as const, label: `All (${projects.length})` },
    { id: "service" as const, label: `Service businesses (${projects.filter((p) => p.kind === "service").length})` },
    { id: "store" as const, label: `Online stores (${projects.filter((p) => p.kind === "store").length})` },
  ];
  const list = projects.filter((p) => tab === "all" || p.kind === tab);
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter work">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`relative rounded-full px-5 py-2.5 text-[15px] font-medium transition-colors ${tab === t.id ? "text-white" : "text-ink-2 hover:text-ink"}`}
          >
            {tab === t.id && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.div key={p.url} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.5, ease }}>
              <WorkCardInner project={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export function WorkCardInner({ project }: { project: { name: string; url: string; image: string; blurb: string } }) {
  return (
    <a href={project.url} target="_blank" rel="noopener" className="group block">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] bg-[#e9e9e6]">
        <Image
          src={project.image}
          alt={`${project.name} website homepage`}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <span className="absolute bottom-4 left-4 translate-y-3 rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-ink opacity-0 shadow transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          Visit site
        </span>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <p className="text-xl font-semibold tracking-tight">{project.name}</p>
        <p className="text-right text-[15px] text-ink-3">{project.blurb}</p>
      </div>
    </a>
  );
}
