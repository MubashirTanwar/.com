/**
 * Full-body Kittu in a chunky, flat cartoon style: Outpost's Kittu head on a round body with
 * stubby rounded legs that swing in pairs, a bouncing walk, a wavy tail, a collar with a fish
 * tag, and a shadow that squashes with each bounce.
 */
import { Kittu, type KittuMood } from "./Kittu";

const C = {
  fur: "#f3d5b0",
  furShade: "#e2b88a",
  furDeep: "#cf9f6e",
  furLight: "#fbe9d3",
  collar: "#d24a4a",
  tag: "#f5c542",
};

const STEP = 0.8; // seconds per full leg swing (two bounces)

export function KittuCat({ mood, pose, facing = "right", letter, width = 176 }: { mood: KittuMood; pose: "walk" | "idle"; facing?: "left" | "right"; letter?: React.ReactNode; width?: number }) {
  const flip = facing === "left";
  const tailA = "M74,112 C56,108 44,96 40,82 C37,72 30,66 22,66";
  const tailB = "M74,112 C58,114 44,104 40,90 C36,78 40,66 30,60";
  return (
    <svg
      viewBox="0 0 240 190"
      width={width}
      height={(width * 190) / 240}
      className={`kc kc-${pose}`}
      style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}
      aria-hidden
    >
      <style>{`
        .kc .kc-leg{transform-box:fill-box;transform-origin:50% 0}
        @keyframes kc-swing-a{0%,100%{transform:rotate(22deg)}50%{transform:rotate(-22deg)}}
        @keyframes kc-swing-b{0%,100%{transform:rotate(-22deg)}50%{transform:rotate(22deg)}}
        @keyframes kc-bounce{0%,50%,100%{transform:translateY(0)}25%,75%{transform:translateY(-7px)}}
        @keyframes kc-shadow{0%,50%,100%{transform:scaleX(1)}25%,75%{transform:scaleX(.86)}}
        @keyframes kc-head{0%,50%,100%{transform:rotate(-2deg)}25%,75%{transform:rotate(2deg)}}
        @keyframes kc-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}
        @keyframes kc-tilt{0%,62%,100%{transform:rotate(0)}70%,90%{transform:rotate(-7deg)}}
        .kc-walk .kc-pair-a{animation:kc-swing-a ${STEP}s cubic-bezier(.37,0,.63,1) infinite}
        .kc-walk .kc-pair-b{animation:kc-swing-b ${STEP}s cubic-bezier(.37,0,.63,1) infinite}
        .kc-walk .kc-bob{animation:kc-bounce ${STEP}s cubic-bezier(.37,0,.63,1) infinite}
        .kc-walk .kc-shadow{animation:kc-shadow ${STEP}s cubic-bezier(.37,0,.63,1) infinite}
        .kc-walk .kc-headg{animation:kc-head ${STEP}s cubic-bezier(.37,0,.63,1) infinite}
        .kc-idle .kc-bob{animation:kc-breathe 2.4s ease-in-out infinite}
        .kc-idle .kc-headg{animation:kc-tilt 4s ease-in-out infinite}
        .kc-shadow{transform-box:fill-box;transform-origin:50% 50%}
        .kc-headg{transform-box:fill-box;transform-origin:40% 85%}
        @media (prefers-reduced-motion: reduce){.kc *{animation:none!important}}
      `}</style>

      {/* Shadow */}
      <line className="kc-shadow" x1="58" y1="180" x2="196" y2="180" stroke="#000" strokeOpacity=".14" strokeWidth="9" strokeLinecap="round" />

      {/* Far legs (darker), behind everything */}
      <g stroke={C.furDeep} strokeWidth="19" strokeLinecap="round">
        <line className="kc-leg kc-pair-b" x1="88" y1="128" x2="88" y2="170" />
        <line className="kc-leg kc-pair-a" x1="150" y1="128" x2="150" y2="170" />
      </g>

      <g className="kc-bob">
        {/* Tail, waving */}
        <path d={tailA} fill="none" stroke={C.furShade} strokeWidth="20" strokeLinecap="round">
          <animate attributeName="d" dur={pose === "walk" ? `${STEP}s` : "2.2s"} repeatCount="indefinite" values={`${tailA};${tailB};${tailA}`} calcMode="spline" keySplines=".37 0 .63 1;.37 0 .63 1" />
        </path>
        <path d={tailA} fill="none" stroke={C.fur} strokeWidth="13" strokeLinecap="round">
          <animate attributeName="d" dur={pose === "walk" ? `${STEP}s` : "2.2s"} repeatCount="indefinite" values={`${tailA};${tailB};${tailA}`} calcMode="spline" keySplines=".37 0 .63 1;.37 0 .63 1" />
        </path>

        {/* Body */}
        <ellipse cx="120" cy="120" rx="54" ry="36" fill={C.fur} />
        <ellipse cx="128" cy="132" rx="38" ry="16" fill={C.furLight} />
        <g stroke={C.furShade} strokeWidth="7" strokeLinecap="round">
          <line x1="92" y1="86" x2="96" y2="104" />
          <line x1="108" y1="82" x2="111" y2="102" />
          <line x1="124" y1="81" x2="126" y2="99" />
        </g>
      </g>

      {/* Near legs, in front of the body */}
      <g stroke={C.furShade} strokeWidth="19" strokeLinecap="round">
        <line className="kc-leg kc-pair-a" x1="100" y1="132" x2="100" y2="172" />
        <line className="kc-leg kc-pair-b" x1="162" y1="132" x2="162" y2="172" />
      </g>
      <g stroke={C.fur} strokeWidth="13" strokeLinecap="round">
        <line className="kc-leg kc-pair-a" x1="100" y1="132" x2="100" y2="172" />
        <line className="kc-leg kc-pair-b" x1="162" y1="132" x2="162" y2="172" />
      </g>

      {/* Head, collar and the letter ride the same bounce */}
      <g className="kc-bob">
        <g className="kc-headg">
          <g transform={flip ? "translate(252 -32) scale(-1 1)" : "translate(116 -32)"}>
            <Kittu mood={mood} size={136} title="Kittu" />
          </g>
          {/* Collar with a fish tag */}
          <path d="M148,100 Q184,118 220,98" fill="none" stroke={C.collar} strokeWidth="7" strokeLinecap="round" />
          <g transform="translate(183 113)">
            <circle r="7.5" fill={C.tag} stroke="#d9a21e" strokeWidth="1.5" />
            <path d="M-4,0 q3,-3.5 6,0 l2,-2.2 v4.4 l-2,-2.2 q-3,3.5 -6,0Z" fill="#b97f12" />
          </g>
          {letter && <g transform={flip ? "translate(207 56) scale(-1 1)" : "translate(161 56)"}>{letter}</g>}
        </g>
      </g>
    </svg>
  );
}
