/**
 * Kittu's full body, built on SVGator's "animated cat" tutorial file (cat-static.zip, from
 * svgator.com/blog/how-to-create-an-animated-cat) recoloured to Kittu's cream fur, and animated
 * the way that tutorial describes: a 0.4s body bounce, legs rotating ±20° about the hip on a
 * 0.8s cycle and lifting on the forward swing, back legs half a cycle behind in a darker shade,
 * a morphing tail, a shadow that shrinks in the air, and Outpost's Kittu head on top.
 */
import { Kittu, type KittuMood } from "./Kittu";

const C = {
  fur: "#f3d5b0",
  furDark: "#e2b88a",
  furBack: "#d9ae80",
  ink: "#33281b",
  muzzle: "#fff",
  collar: "#d24a4a",
  tag: "#ffdf45",
  ground: "rgba(0,0,0,.14)",
};

const TAIL_A = "M208,240 C208,240 172.13,238.45 162,198 C156.51,172.67 152.76,157.49 130,150";
const TAIL_B = "M208,240 C208,240 168,234 166,196 C164.5,170 176,156 152,138";
const TAIL_C = "M208,240 C208,240 176,244 160,204 C150,180 140,170 122,168";

function Legs({ cls, color }: { cls: string; color: string }) {
  return (
    <g className={`kc-legs ${cls}`}>
      <path className="kc-leg" d="M225,260v78" fill="none" stroke={color} strokeLinecap="round" strokeWidth="28" />
      <path className="kc-leg" d="M340,260v78" fill="none" stroke={color} strokeLinecap="round" strokeWidth="28" />
    </g>
  );
}

export function KittuCat({ mood, pose, facing = "right", letter, width = 190 }: { mood: KittuMood; pose: "walk" | "idle"; facing?: "left" | "right"; letter?: React.ReactNode; width?: number }) {
  const walking = pose === "walk";
  return (
    <svg
      viewBox="110 70 360 300"
      width={width}
      height={(width * 300) / 360}
      className={`kc kc-${pose}`}
      style={{ overflow: "visible", transform: facing === "left" ? "scaleX(-1)" : undefined }}
      aria-hidden
    >
      <style>{`
        .kc .kc-leg{transform-box:fill-box;transform-origin:50% 0}
        .kc .kc-shadow{transform-box:fill-box;transform-origin:50% 50%}
        .kc .kc-head{transform-box:fill-box;transform-origin:50% 85%}
        .kc .kc-lid-top,.kc .kc-lid-bot{transform-box:fill-box}
        @keyframes kc-bounce{0%,100%{transform:translateY(0);animation-timing-function:cubic-bezier(.12,0,.39,0)}50%{transform:translateY(-14px);animation-timing-function:cubic-bezier(.61,1,.88,1)}}
        @keyframes kc-shadow{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.82)}}
        @keyframes kc-swing{0%,100%{transform:rotate(20deg)}50%{transform:rotate(-20deg)}}
        @keyframes kc-lift{0%,50%,100%{transform:translateY(0)}75%{transform:translateY(-12px)}}
        @keyframes kc-head{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
        @keyframes kc-look{0%,55%,100%{transform:translateX(0)}65%,90%{transform:translateX(-14px)}}
        @keyframes kc-ears{0%,55%,100%{transform:translateY(0)}65%,90%{transform:translateY(4px)}}
        @keyframes kc-blink-t{0%,92%,100%{transform:translateY(0)}95%{transform:translateY(14px)}}
        @keyframes kc-blink-b{0%,92%,100%{transform:translateY(0)}95%{transform:translateY(-14px)}}
        @keyframes kc-tilt{0%,60%,100%{transform:rotate(0)}68%,90%{transform:rotate(-6deg)}}
        @keyframes kc-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
        .kc-walk .kc-bob{animation:kc-bounce .4s infinite}
        .kc-walk .kc-shadow{animation:kc-shadow .4s ease-in-out infinite}
        .kc-walk .kc-front .kc-leg{animation:kc-swing .8s cubic-bezier(.37,0,.63,1) infinite}
        .kc-walk .kc-back .kc-leg{animation:kc-swing .8s cubic-bezier(.37,0,.63,1) infinite;animation-delay:-.4s}
        .kc-walk .kc-front{animation:kc-lift .8s ease-in-out infinite}
        .kc-walk .kc-back{animation:kc-lift .8s ease-in-out infinite;animation-delay:-.4s}
        .kc-walk .kc-head{animation:kc-head .4s ease-in-out infinite}
        .kc-idle .kc-bob{animation:kc-breathe 2.4s ease-in-out infinite}
        .kc-idle .kc-head{animation:kc-tilt 4.5s ease-in-out infinite}
        @media (prefers-reduced-motion: reduce){.kc *{animation:none!important}}
      `}</style>

      {/* Ground shadow */}
      <line className="kc-shadow" x1="180" y1="360" x2="400" y2="360" stroke={C.ground} strokeWidth="14" strokeLinecap="round" />

      {/* Back legs: darker, half a stride behind */}
      <g transform="translate(14 0)">
        <Legs cls="kc-back" color={C.furBack} />
      </g>
      <Legs cls="kc-front" color={C.fur} />

      <g className="kc-bob">
        {/* Tail morphs between three wave shapes */}
        <path d={TAIL_A} fill="none" stroke={C.fur} strokeLinecap="round" strokeWidth="28">
          <animate
            attributeName="d"
            dur={walking ? "0.8s" : "2.4s"}
            repeatCount="indefinite"
            values={`${TAIL_A};${TAIL_B};${TAIL_A};${TAIL_C};${TAIL_A}`}
            calcMode="spline"
            keySplines=".37 0 .63 1;.37 0 .63 1;.37 0 .63 1;.37 0 .63 1"
          />
        </path>

        {/* Body with tabby stripes */}
        <rect x="190" y="201" width="200" height="118" rx="59" fill={C.fur} />
        <path d="M277,234c-8.09.8989-14.5641-27.2905-15.7905-33h20.0554C282.17,208.3027,284.674,233.1473,277,234Z" fill={C.furDark} />
        <path d="M255.2144,201c1.3944,6.6367,8.81,43.0887-1.2144,44-10.2225.9293-17.854-36.8682-18.8819-42.3576C242,201,245,201,255.2144,201Z" fill={C.furDark} />
        <path d="M209.4213,216.2441a58.948,58.948,0,0,1,20.9133-12.2306C231,208,237,241,228,243s-18.5787-26.756-18.5787-26.756Z" fill={C.furDark} />


        {/* Outpost's Kittu head, sitting where the tutorial cat's head was */}
        <g className="kc-head">
          <g transform="translate(270 66)">
            <Kittu mood={mood} size={188} title="Kittu" faceOnly />
          </g>
          {letter && <g transform="translate(334 182) rotate(-6)">{letter}</g>}
        </g>
      </g>
    </svg>
  );
}
