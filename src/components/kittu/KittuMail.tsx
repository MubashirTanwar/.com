"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FileText, Mail, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { site } from "@/data/site";
import { Kittu, type KittuMood } from "./Kittu";

/**
 * Easter egg: after a minute on the site, Kittu (Outpost's coach) walks in from the bottom-left
 * with a letter in his mouth. Opening it is Kittu pitching me to whoever's hiring.
 *
 * Shows once per session; "Not hiring" keeps him away for a week. `?kittu` in the URL, or
 * "Summon Kittu" in the ⌘K menu, brings him in straight away.
 */

const DELAY_MS = 60_000;
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
const KEY_SEEN = "kittu-seen";
const KEY_SNOOZE = "kittu-snoozed-until";
export const KITTU_EVENT = "kittu:summon";

type Phase = "away" | "walking" | "waiting" | "open" | "leaving";

const safe = <T,>(fn: () => T, fallback: T) => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

function Envelope() {
  return (
    <svg viewBox="0 0 64 44" className="h-full w-full drop-shadow-md" aria-hidden>
      <rect x="1.5" y="1.5" width="61" height="41" rx="4" fill="#fffaf2" stroke="#7a4f2a" strokeWidth="2.5" />
      <path d="M3 4 L32 25 L61 4" fill="none" stroke="#7a4f2a" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="32" cy="25" r="7" fill="#d24a4a" stroke="#a33434" strokeWidth="1.5" />
      <path d="M29.2 24.2 a2 2 0 0 1 2.8 -1.6 a2 2 0 0 1 2.8 1.6 q0 2 -2.8 4 q-2.8 -2 -2.8 -4Z" fill="#fff4e8" />
    </svg>
  );
}

const FUR = "#f3d5b0";
const FUR_SHADE = "#e2b88a";
const FUR_LIGHT = "#fbe9d3";

/**
 * Kittu's whole body: Outpost's Kittu head on a fluffy body with four legs and a tail.
 * He faces right by default (walking in from the left); `facing="left"` mirrors him to walk off.
 */
function KittuBody({ mood, walking, letter, facing = "right", reduce }: { mood: KittuMood; walking: boolean; letter: boolean; facing?: "left" | "right"; reduce: boolean | null }) {
  const step = walking && !reduce;
  return (
    <div className="relative h-[112px] w-[150px]" style={{ transform: facing === "left" ? "scaleX(-1)" : undefined }}>
      {/* Legs, behind the body. Diagonal pairs swing together, like a real trot. */}
      {[
        { left: 30, phase: 0 },
        { left: 46, phase: 1 },
        { left: 82, phase: 1 },
        { left: 98, phase: 0 },
      ].map((l, i) => (
        <motion.span
          key={i}
          className="absolute bottom-0 block h-[28px] w-[12px] origin-top rounded-b-full border-2 border-t-0"
          style={{ left: l.left, background: FUR, borderColor: FUR_SHADE }}
          animate={step ? { rotate: l.phase ? [18, -18, 18] : [-18, 18, -18] } : { rotate: 0 }}
          transition={step ? { duration: 0.5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
        />
      ))}

      {/* Body and tail */}
      <motion.svg
        viewBox="0 0 120 70"
        className="absolute bottom-[14px] left-0 h-[70px] w-[120px] overflow-visible"
        aria-hidden
        animate={step ? { y: [0, -2, 0] } : { y: 0 }}
        transition={step ? { duration: 0.25, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
      >
        <motion.g
          style={{ originX: "22px", originY: "36px" }}
          animate={{ rotate: walking ? [-6, 10, -6] : [-4, -18, -4] }}
          transition={{ duration: walking ? 0.5 : 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M24 36 C 8 32, 2 16, 10 2" fill="none" stroke={FUR_SHADE} strokeWidth="13" strokeLinecap="round" />
          <path d="M24 36 C 8 32, 2 16, 10 2" fill="none" stroke={FUR} strokeWidth="9" strokeLinecap="round" />
        </motion.g>
        <ellipse cx="62" cy="40" rx="44" ry="22" fill={FUR} stroke={FUR_SHADE} strokeWidth="2.5" />
        <ellipse cx="68" cy="48" rx="28" ry="10" fill={FUR_LIGHT} />
        <path d="M40 24 q4 6 0 12 M52 20 q4 7 0 14" stroke={FUR_SHADE} strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".7" />
      </motion.svg>

      {/* Head at the front, bobbing as he walks */}
      <motion.div
        className="absolute left-[64px] top-0 h-[84px] w-[84px]"
        animate={step ? { y: [0, -3, 0], rotate: [-2, 2, -2] } : { y: 0, rotate: 0 }}
        transition={step ? { duration: 0.5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
      >
        {/* Un-mirror the face so the smirk and highlights stay the right way round */}
        <div style={{ transform: facing === "left" ? "scaleX(-1)" : undefined }}>
          <Kittu mood={mood} size={84} title="Kittu" />
        </div>
        {/* The letter, held in his mouth */}
        {letter && (
          <motion.div
            className="absolute left-[22px] top-[50px] h-[28px] w-[40px]"
            animate={!walking && !reduce ? { rotate: [-8, 6, -8] } : { rotate: -6 }}
            transition={{ duration: 1.4, repeat: walking ? 0 : Infinity, ease: "easeInOut" }}
          >
            <Envelope />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

export function KittuMail() {
  const [phase, setPhase] = useState<Phase>("away");
  const [mood, setMood] = useState<KittuMood>("neutral");
  const reduce = useReducedMotion();
  const visibleMs = useRef(0);
  const closeRef = useRef<HTMLButtonElement>(null);

  const arrive = useCallback((how: "timer" | "summoned" | "url" = "timer") => {
    track("kittu_arrived", { how });
    setMood("neutral");
    setPhase("walking");
    safe(() => sessionStorage.setItem(KEY_SEEN, "1"), undefined);
  }, []);

  // Count only time the tab is actually visible, then walk in once per session.
  useEffect(() => {
    const forced = safe(() => new URLSearchParams(location.search).has("kittu"), false);
    if (forced) {
      arrive("url");
      return;
    }
    const seen = safe(() => sessionStorage.getItem(KEY_SEEN) === "1", false);
    const snoozed = safe(() => Number(localStorage.getItem(KEY_SNOOZE) ?? 0) > Date.now(), false);
    if (seen || snoozed) return;
    const t = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      visibleMs.current += 1000;
      if (visibleMs.current >= DELAY_MS) {
        clearInterval(t);
        arrive();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [arrive]);

  useEffect(() => {
    const summon = () => arrive("summoned");
    window.addEventListener(KITTU_EVENT, summon);
    return () => window.removeEventListener(KITTU_EVENT, summon);
  }, [arrive]);

  const leave = useCallback((m: KittuMood) => {
    if (m === "unimpressed") track("kittu_letter_closed");
    setMood(m);
    setPhase("leaving");
  }, []);

  const open = () => {
    track("kittu_letter_opened");
    setMood("smug");
    setPhase("open");
  };

  const snooze = () => {
    track("kittu_not_hiring");
    safe(() => localStorage.setItem(KEY_SNOOZE, String(Date.now() + SNOOZE_MS)), undefined);
    leave("sad");
  };

  useEffect(() => {
    if (phase !== "open") return;
    requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && leave("unimpressed");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, leave]);

  const onStage = phase !== "away";
  const walking = phase === "walking" || phase === "leaving";

  return (
    <>
      <AnimatePresence>
        {onStage && phase !== "leaving" && (
          <motion.div
            key="kittu"
            className="fixed bottom-3 left-3 z-[60] md:bottom-5 md:left-6"
            initial={reduce ? { opacity: 0 } : { x: -260 }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: reduce ? 0.3 : 2.4, ease: "easeOut" }}
            onAnimationComplete={() => phase === "walking" && setPhase("waiting")}
          >
            {/* Speech bubble while he waits */}
            <AnimatePresence>
              {phase === "waiting" && (
                <motion.button
                  initial={{ opacity: 0, y: 6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={open}
                  className="absolute bottom-[118px] left-[56px] w-max max-w-[220px] rounded-2xl rounded-bl-sm border border-[#e2b88a] bg-[#fffaf2] px-3 py-2 text-left text-sm font-semibold text-[#5a3a1e] shadow-lg"
                >
                  Psst. Mail for the recruiter.
                </motion.button>
              )}
            </AnimatePresence>

            <button
              aria-label="Kittu has a letter for you. Open it."
              onClick={() => {
                if (phase === "waiting" || phase === "walking") open();
              }}
              className="relative block rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <KittuBody mood={mood} walking={walking} letter={phase !== "open"} reduce={reduce} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The letter */}
      <AnimatePresence>
        {phase === "open" && (
          <motion.div
            data-overlay-open
            className="fixed inset-0 z-[160] flex items-end justify-center bg-black/40 p-3 backdrop-blur-[2px] md:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => leave("unimpressed")}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="kittu-letter-title"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, rotate: -2, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ type: "spring", damping: 22, stiffness: 260 }}
              className="relative w-full max-w-md rounded-3xl border-2 border-[#7a4f2a] bg-[#fffaf2] p-6 text-[#3b2716] shadow-2xl md:p-7"
              style={{ backgroundImage: "repeating-linear-gradient(transparent 0 31px, rgba(122,79,42,.08) 31px 32px)" }}
            >
              <button
                ref={closeRef}
                onClick={() => leave("unimpressed")}
                aria-label="Close the letter"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#e2b88a] text-[#7a4f2a] hover:bg-[#f3d5b0]/40"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3">
                <Kittu mood="smug" size={64} title="Kittu, looking smug" />
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#a0724a]">To: whoever&apos;s hiring</p>
                  <h2 id="kittu-letter-title" className="text-xl font-bold">
                    A word from Kittu
                  </h2>
                </div>
              </div>

              <div className="mt-5 space-y-3 leading-[32px]">
                <p>I review chess games for a living. I&apos;ve reviewed this human. Verdict: <b>hire him.</b></p>
                <ul className="space-y-1">
                  <li>🐟 He built Prana&apos;s live chat and calls: 150+ chats at once, under 200ms.</li>
                  <li>🐟 He replaced a $1,000/month Salesforce bill with his own CRM.</li>
                  <li>🐟 He built me a whole chess app. Two AI agents. I&apos;m the cute one.</li>
                </ul>
                <p>He also fetches. Mostly APIs.</p>
                <p className="text-right italic">— Kittu, who takes his commission in fish</p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={`mailto:${site.email}?subject=${encodeURIComponent("Kittu sent me")}`}
                  onClick={() => {
                    track("kittu_email");
                    setTimeout(() => leave("party"), 300);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#7a4f2a] px-4 py-2 text-sm font-semibold text-[#fffaf2] hover:bg-[#5a3a1e]"
                >
                  <Mail className="h-4 w-4" /> Email him
                </a>
                <a
                  href={site.resumePdf}
                  download
                  onClick={() => track("kittu_resume")}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#7a4f2a] px-4 py-2 text-sm font-semibold text-[#7a4f2a] hover:bg-[#f3d5b0]/40"
                >
                  <FileText className="h-4 w-4" /> Resume
                </a>
                <button onClick={snooze} className="ml-auto px-2 py-2 text-sm text-[#a0724a] underline-offset-4 hover:underline">
                  Not hiring
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* After the letter: Kittu reacts, then walks off */}
      <AnimatePresence>
        {phase === "leaving" && (
          <motion.div
            key="kittu-leaving"
            className="fixed bottom-3 left-3 z-[60] md:bottom-5 md:left-6"
            initial={{ x: 0 }}
            animate={reduce ? { opacity: 0 } : { x: -300 }}
            transition={{ delay: 1.1, duration: reduce ? 0.3 : 1.6, ease: "easeIn" }}
            onAnimationComplete={() => setPhase("away")}
          >
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-[118px] left-[56px] w-max max-w-[220px] rounded-2xl rounded-bl-sm border border-[#e2b88a] bg-[#fffaf2] px-3 py-2 text-sm font-semibold text-[#5a3a1e] shadow-lg"
            >
              {mood === "party" ? "Purr-fect. My work here is done." : mood === "sad" ? "Fine. I'll be under the desk." : "Your loss, human."}
            </motion.div>
            <motion.div initial={{ opacity: 1 }} animate={{ opacity: 1 }}>
              <KittuBody mood={mood} walking={!reduce} letter={false} facing="left" reduce={reduce} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
