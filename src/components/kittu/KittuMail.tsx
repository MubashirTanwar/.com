"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FileText, Mail, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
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

/** Four little paws that take turns stepping while Kittu walks. */
function Paws({ walking }: { walking: boolean }) {
  return (
    <div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 gap-[14px]">
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="block h-[10px] w-[14px] rounded-full border border-[#e2b88a] bg-[#fbe9d3]"
          animate={walking ? { y: [0, -5, 0] } : { y: 0 }}
          transition={walking ? { duration: 0.36, repeat: Infinity, delay: (i % 2) * 0.18, ease: "easeInOut" } : { duration: 0.2 }}
        />
      ))}
    </div>
  );
}

export function KittuMail() {
  const [phase, setPhase] = useState<Phase>("away");
  const [mood, setMood] = useState<KittuMood>("neutral");
  const reduce = useReducedMotion();
  const visibleMs = useRef(0);
  const closeRef = useRef<HTMLButtonElement>(null);

  const arrive = useCallback(() => {
    setMood("neutral");
    setPhase("walking");
    safe(() => sessionStorage.setItem(KEY_SEEN, "1"), undefined);
  }, []);

  // Count only time the tab is actually visible, then walk in once per session.
  useEffect(() => {
    const forced = safe(() => new URLSearchParams(location.search).has("kittu"), false);
    if (forced) {
      arrive();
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
    const summon = () => arrive();
    window.addEventListener(KITTU_EVENT, summon);
    return () => window.removeEventListener(KITTU_EVENT, summon);
  }, [arrive]);

  const leave = useCallback((m: KittuMood) => {
    setMood(m);
    setPhase("leaving");
  }, []);

  const snooze = () => {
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
            initial={reduce ? { opacity: 0 } : { x: -220 }}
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
                  onClick={() => {
                    setMood("smug");
                    setPhase("open");
                  }}
                  className="absolute bottom-[104px] left-2 w-max max-w-[220px] rounded-2xl rounded-bl-sm border border-[#e2b88a] bg-[#fffaf2] px-3 py-2 text-left text-sm font-semibold text-[#5a3a1e] shadow-lg"
                >
                  Psst. Mail for the recruiter.
                </motion.button>
              )}
            </AnimatePresence>

            <button
              aria-label="Kittu has a letter for you. Open it."
              onClick={() => {
                if (phase === "waiting" || phase === "walking") {
                  setMood("smug");
                  setPhase("open");
                }
              }}
              className="relative block h-[92px] w-[92px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-full"
            >
              {/* Tail */}
              <motion.span
                className="absolute left-[2px] bottom-[14px] block h-[40px] w-[13px] origin-bottom rounded-full border border-[#e2b88a] bg-[#f3d5b0]"
                animate={{ rotate: walking ? [-30, -10, -30] : [-25, -45, -25] }}
                transition={{ duration: walking ? 0.6 : 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                className="relative"
                animate={walking && !reduce ? { y: [0, -4, 0], rotate: [-2, 2, -2] } : { y: 0, rotate: 0 }}
                transition={walking ? { duration: 0.36, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
              >
                <Kittu mood={mood} size={88} title="Kittu" />
              </motion.div>
              <Paws walking={walking && !reduce} />
              {/* The letter, held in his mouth */}
              <motion.div
                className="absolute bottom-[4px] left-1/2 h-[30px] w-[44px] -translate-x-1/2"
                animate={phase === "waiting" && !reduce ? { rotate: [-8, 6, -8] } : { rotate: -6 }}
                transition={{ duration: 1.4, repeat: phase === "waiting" ? Infinity : 0, ease: "easeInOut" }}
              >
                {phase !== "open" && <Envelope />}
              </motion.div>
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
                  onClick={() => setTimeout(() => leave("party"), 300)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#7a4f2a] px-4 py-2 text-sm font-semibold text-[#fffaf2] hover:bg-[#5a3a1e]"
                >
                  <Mail className="h-4 w-4" /> Email him
                </a>
                <a
                  href={site.resumePdf}
                  download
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
            animate={reduce ? { opacity: 0 } : { x: -260 }}
            transition={{ delay: 1.1, duration: reduce ? 0.3 : 1.6, ease: "easeIn" }}
            onAnimationComplete={() => setPhase("away")}
          >
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-[104px] left-2 w-max max-w-[220px] rounded-2xl rounded-bl-sm border border-[#e2b88a] bg-[#fffaf2] px-3 py-2 text-sm font-semibold text-[#5a3a1e] shadow-lg"
            >
              {mood === "party" ? "Purr-fect. My work here is done." : mood === "sad" ? "Fine. I'll be under the desk." : "Your loss, human."}
            </motion.div>
            <div className="relative h-[92px] w-[92px]">
              <motion.div animate={reduce ? {} : { y: [0, -4, 0] }} transition={{ duration: 0.36, repeat: Infinity, delay: 1.1 }}>
                <Kittu mood={mood} size={88} title="Kittu" />
              </motion.div>
              <Paws walking={!reduce} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
