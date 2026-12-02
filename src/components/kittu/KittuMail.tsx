"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { site } from "@/data/site";
import { type KittuMood } from "./Kittu";
import { KittuLetter } from "./KittuLetter";
import { KittuCat } from "./KittuCat";

/**
 * Easter egg: after 30 seconds on the site, Kittu (Outpost's coach) walks in from the bottom-left
 * with a letter in his mouth. Opening it is Kittu pitching me to whoever's hiring.
 *
 * Shows once per session; "Not hiring" keeps him away for a week. `?kittu` in the URL, or
 * "Summon Kittu" in the ⌘K menu, brings him in straight away.
 */

const DELAY_MS = 30_000;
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

/** The letter, sized to sit in Kittu's mouth (usable inside another SVG). */
function Envelope() {
  return (
    <svg viewBox="0 0 64 44" width="58" height="40" overflow="visible" aria-hidden>
      <rect x="1.5" y="1.5" width="61" height="41" rx="4" fill="#fffaf2" stroke="#7a4f2a" strokeWidth="2.5" />
      <path d="M3 4 L32 25 L61 4" fill="none" stroke="#7a4f2a" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="32" cy="25" r="7" fill="#d24a4a" stroke="#a33434" strokeWidth="1.5" />
      <path d="M29.2 24.2 a2 2 0 0 1 2.8 -1.6 a2 2 0 0 1 2.8 1.6 q0 2 -2.8 4 q-2.8 -2 -2.8 -4Z" fill="#fff4e8" />
    </svg>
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
            className="fixed bottom-3 left-1 z-[60] origin-bottom-left scale-[.78] md:bottom-5 md:left-6 md:scale-100"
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
                  className="absolute bottom-[168px] left-[80px] w-max max-w-[220px] rounded-2xl rounded-bl-sm border border-[#e2b88a] bg-[#fffaf2] px-3 py-2 text-left text-sm font-semibold text-[#5a3a1e] shadow-lg"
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
              <KittuCat mood={mood} pose={walking && !reduce ? "walk" : "idle"} letter={phase !== "open" ? <Envelope /> : undefined} />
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
              initial={{ y: 60, rotate: -6, opacity: 0 }}
              animate={{ y: 0, rotate: -1, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              transition={{ type: "spring", damping: 22, stiffness: 260 }}
              className="w-full max-w-[600px]"
            >
              <KittuLetter
                ref={closeRef}
                email={site.email}
                resume={site.resumePdf}
                onEmail={() => {
                  track("kittu_email");
                  setTimeout(() => leave("party"), 300);
                }}
                onResume={() => track("kittu_resume")}
                onNotHiring={snooze}
                onClose={() => leave("unimpressed")}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* After the letter: Kittu reacts, then walks off */}
      <AnimatePresence>
        {phase === "leaving" && (
          <motion.div
            key="kittu-leaving"
            className="fixed bottom-3 left-1 z-[60] origin-bottom-left scale-[.78] md:bottom-5 md:left-6 md:scale-100"
            initial={{ x: 0 }}
            animate={reduce ? { opacity: 0 } : { x: -300 }}
            transition={{ delay: 1.1, duration: reduce ? 0.3 : 1.6, ease: "easeIn" }}
            onAnimationComplete={() => setPhase("away")}
          >
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-[168px] left-[80px] w-max max-w-[220px] rounded-2xl rounded-bl-sm border border-[#e2b88a] bg-[#fffaf2] px-3 py-2 text-sm font-semibold text-[#5a3a1e] shadow-lg"
            >
              {mood === "party" ? "Purr-fect. My work here is done." : mood === "sad" ? "Fine. I'll be under the desk." : "Your loss, human."}
            </motion.div>
            <motion.div initial={{ opacity: 1 }} animate={{ opacity: 1 }}>
              <KittuCat mood={mood} pose={reduce ? "idle" : "walk"} facing="left" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
