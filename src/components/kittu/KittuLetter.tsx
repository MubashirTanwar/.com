import localFont from "next/font/local";
import { FileText, Mail, X } from "lucide-react";
import { forwardRef } from "react";
import { Kittu } from "./Kittu";

// Both fonts are SIL Open Font License (Google Fonts), bundled locally.
const hand = localFont({
  src: [
    { path: "../../app/fonts/Caveat-400.woff2", weight: "400" },
    { path: "../../app/fonts/Caveat-700.woff2", weight: "700" },
  ],
  display: "swap",
});
const typewriter = localFont({ src: "../../app/fonts/SpecialElite-400.woff2", display: "swap" });

const INK = "#2a2a35";
const BLUE = "#1c3d8f";
const BROWN = "#5a3a1e";

/** A red ink paw print with roughened edges, like a rubber stamp. */
function PawStamp({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        <filter id="kittu-ink">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="5" />
          <feComponentTransfer>
            <feFuncA type="discrete" tableValues="0 .85 1 1" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g filter="url(#kittu-ink)" fill="currentColor">
        <ellipse cx="60" cy="78" rx="26" ry="22" />
        <ellipse cx="30" cy="48" rx="10" ry="13" transform="rotate(-20 30 48)" />
        <ellipse cx="50" cy="32" rx="10" ry="13" />
        <ellipse cx="72" cy="32" rx="10" ry="13" />
        <ellipse cx="91" cy="48" rx="10" ry="13" transform="rotate(20 91 48)" />
      </g>
    </svg>
  );
}

/** A round "Purr Mail" postmark with cancellation waves. */
function Postmark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden>
      <defs>
        <path id="kittu-arc" d="M30,60 a30,30 0 1,1 60,0 a30,30 0 1,1 -60,0" />
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="2.2">
        <circle cx="60" cy="60" r="44" />
        <circle cx="60" cy="60" r="36" />
        <path d="M110 40 q12 -8 24 0 t24 0 t24 0 t24 0 M110 60 q12 -8 24 0 t24 0 t24 0 t24 0 M110 80 q12 -8 24 0 t24 0 t24 0 t24 0" />
      </g>
      <text fontSize="10.5" fill="currentColor" letterSpacing="1.5" className={typewriter.className}>
        <textPath href="#kittu-arc">PURR MAIL · BENGALURU · PURR MAIL ·</textPath>
      </text>
      <text x="60" y="64" textAnchor="middle" fontSize="12" fill="currentColor" className={typewriter.className}>
        FIRST CLASS
      </text>
    </svg>
  );
}

/**
 * Kittu's letter: an airmail envelope border around lined notepad paper, a postage stamp with
 * Kittu on it, a handwritten pitch and a paw-print stamp.
 */
export const KittuLetter = forwardRef<
  HTMLButtonElement,
  { email: string; resume: string; onEmail: () => void; onResume: () => void; onNotHiring: () => void; onClose: () => void }
>(function KittuLetter({ email, resume, onEmail, onResume, onNotHiring, onClose }, closeRef) {
  return (
    <div className="relative max-h-[88vh] w-full max-w-[600px] overflow-y-auto rounded-md bg-[#fffdf6] p-2 shadow-2xl md:p-3.5">
      {/* Airmail border */}
      <div
        className="relative overflow-hidden"
        style={{
          border: "10px solid transparent",
          borderImage: "repeating-linear-gradient(45deg,#c9302c 0 18px,#fffdf6 18px 28px,#2b4c8c 28px 46px,#fffdf6 46px 56px) 10",
        }}
      >
        {/* Notepad paper: red margin and blue ruled lines */}
        <div
          className="relative px-4 pb-5 pt-4 pl-[50px] md:px-8 md:pb-6 md:pt-5 md:pl-[74px]"
          style={{
            backgroundColor: "#fffdf6",
            backgroundImage:
              "linear-gradient(90deg,transparent 38px,#f0a3a3 38px,#f0a3a3 40px,transparent 40px),repeating-linear-gradient(transparent 0 37px,#cfe0f2 37px 38px)",
            backgroundPosition: "0 0, 0 14px",
          }}
        >
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close the letter"
            className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#e2b88a] bg-[#fffdf6] text-[#7a4f2a] hover:bg-[#f3d5b0]/40"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-start justify-between gap-4 pr-8">
            <p className={`${typewriter.className} text-[12px] uppercase leading-[1.75] tracking-[.06em] md:text-[15px] md:tracking-[.08em]`} style={{ color: BROWN }}>
              Par avion · Purr mail
              <br />
              <span id="kittu-letter-title">To: whoever&apos;s hiring</span>
              <br />
              From: Kittu, Bengaluru
            </p>
            {/* Postage stamp */}
            <div className="relative mt-1 hidden shrink-0 rotate-[4deg] flex-col items-center justify-center border-2 border-dashed border-[#c9a46a] bg-[#fdf3df] px-2 pb-1 pt-2 shadow-[0_2px_0_#e7d3b0] outline outline-[5px] outline-[#fffdf6] sm:flex">
              <Kittu mood="smug" size={66} title="Kittu on a postage stamp" />
              <span className={`${typewriter.className} text-[11px]`} style={{ color: BROWN }}>
                ₹ 1 fish
              </span>
              <Postmark className="pointer-events-none absolute -left-[64px] top-[30px] w-[150px] -rotate-[8deg] text-[#2b4c8c] opacity-60" />
            </div>
          </div>

          <div className={`${hand.className} mt-5 text-[20px] leading-[38px] md:text-[28px] [&_p]:m-0`} style={{ color: INK }}>
            <p>Psst. I&apos;ve got a human you should meet.</p>
            <p>
              He built <b style={{ color: BLUE }}>Prana&apos;s real-time chat &amp; calls</b>, replaced a{" "}
              <b style={{ color: BLUE }}>$1,000/mo Salesforce</b> setup with his own CRM, and made me a{" "}
              <b style={{ color: BLUE }}>chess app with two AI agents</b>.
            </p>
            <p>I checked his work. It&apos;s purr-fect.</p>
            <p className="flex items-center justify-end gap-2 pr-2">— Kittu<PawStamp className="h-[40px] w-[40px] -rotate-[14deg] text-[#c9302c] opacity-80 sm:hidden" /></p>
          </div>

          <div className="relative mt-3 flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${email}?subject=${encodeURIComponent("Kittu sent me")}`}
              onClick={onEmail}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-semibold text-[#fff8ec] transition-colors hover:bg-[#3e2814]"
              style={{ background: BROWN }}
            >
              <Mail className="h-4 w-4" /> Email him
            </a>
            <a
              href={resume}
              download
              onClick={onResume}
              className="inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-[15px] font-semibold transition-colors hover:bg-[#f3d5b0]/40"
              style={{ borderColor: BROWN, color: BROWN }}
            >
              <FileText className="h-4 w-4" /> Resume
            </a>
            <button onClick={onNotHiring} className={`${hand.className} px-2 text-[21px] text-[#a0724a] underline underline-offset-4`}>
              not hiring
            </button>
            <PawStamp className="pointer-events-none absolute -bottom-3 right-0 hidden h-[92px] w-[92px] -rotate-[14deg] text-[#c9302c] opacity-80 sm:block" />
          </div>
        </div>
      </div>
    </div>
  );
});
