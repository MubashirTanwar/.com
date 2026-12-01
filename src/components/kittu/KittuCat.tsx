/**
 * Kittu's full body, built on SVGator's "animated cat" tutorial file (cat-static.zip, from
 * svgator.com/blog/how-to-create-an-animated-cat) recoloured to Kittu's cream fur, and animated
 * the way that tutorial describes: a 0.4s body bounce, legs rotating ±20° about the hip on a
 * 0.8s cycle and lifting on the forward swing, back legs half a cycle behind in a darker shade,
 * a morphing tail, a shadow that shrinks in the air, and blinking eyelids.
 */
import type { KittuMood } from "./Kittu";

const C = {
  fur: "#f3c99a",
  furDark: "#dca673",
  furBack: "#d39a63",
  ink: "#33281b",
  muzzle: "#fff",
  collar: "#d24a4a",
  tag: "#ffdf45",
  ground: "rgba(0,0,0,.14)",
};

const TAIL_A = "M208,240 C208,240 172.13,238.45 162,198 C156.51,172.67 152.76,157.49 130,150";
const TAIL_B = "M208,240 C208,240 168,234 166,196 C164.5,170 176,156 152,138";
const TAIL_C = "M208,240 C208,240 176,244 160,204 C150,180 140,170 122,168";

function Mouth({ mood }: { mood: KittuMood }) {
  const s = { fill: "none", stroke: C.ink, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, strokeWidth: 3.4 };
  if (mood === "sad") return <path d="M352,194 Q364,184 376,194" {...s} />;
  if (mood === "party") return <path d="M348,184 Q364,202 380,184 Z" fill="#d8676b" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />;
  if (mood === "unimpressed") return <path d="M354,189 L374,189" {...s} />;
  // the tutorial's "w" mouth
  return <path d="M348.0026,183A8.0013,8.0013,0,0,0,364,183a8.0013,8.0013,0,0,0,16.0026,0" {...s} />;
}

function Eye({ x, mood }: { x: number; mood: KittuMood }) {
  if (mood === "party" || mood === "happy") {
    return <path d={`M${x},158 q13,-14 26,0`} fill="none" stroke={C.ink} strokeWidth="4.5" strokeLinecap="round" />;
  }
  return (
    <g>
      <circle cx={x + 13} cy="156" r="13" fill={C.ink} />
      <circle cx={x + 9} cy="151" r="3.6" fill="#fff" />
      {/* Eyelids in fur colour, closing for a blink (the tutorial's rectangles) */}
      <rect className="kc-lid-top" x={x - 2} y="127" width="30" height="16" fill={C.fur} />
      <rect className="kc-lid-bot" x={x - 2} y="169" width="30" height="16" fill={C.fur} />
      {mood === "unimpressed" && <rect x={x - 2} y="140" width="30" height="10" fill={C.fur} />}
      {mood === "sad" && <path d={`M${x + 4},176 q-3,8 0,12 q3,-4 0,-12Z`} fill="#9fd3f7" />}
    </g>
  );
}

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
        .kc .kc-head{transform-box:fill-box;transform-origin:50% 90%}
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
        @keyframes kc-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
        .kc-walk .kc-bob{animation:kc-bounce .4s infinite}
        .kc-walk .kc-shadow{animation:kc-shadow .4s ease-in-out infinite}
        .kc-walk .kc-front .kc-leg{animation:kc-swing .8s cubic-bezier(.37,0,.63,1) infinite}
        .kc-walk .kc-back .kc-leg{animation:kc-swing .8s cubic-bezier(.37,0,.63,1) infinite;animation-delay:-.4s}
        .kc-walk .kc-front{animation:kc-lift .8s ease-in-out infinite}
        .kc-walk .kc-back{animation:kc-lift .8s ease-in-out infinite;animation-delay:-.4s}
        .kc-walk .kc-head{animation:kc-head .4s ease-in-out infinite}
        .kc-idle .kc-bob{animation:kc-breathe 2.4s ease-in-out infinite}
        .kc-idle .kc-face{animation:kc-look 5s ease-in-out infinite}
        .kc-idle .kc-ears{animation:kc-ears 5s ease-in-out infinite}
        .kc .kc-lid-top{animation:kc-blink-t 3.6s steps(1,start) infinite}
        .kc .kc-lid-bot{animation:kc-blink-b 3.6s steps(1,start) infinite}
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

        {/* Collar and tag */}
        <path d="M282,199s11.57,23.2994,44.647,31.9507c13.5562,2.9386,26.3219,6.4642,54.353-2.1871" fill="none" stroke={C.collar} strokeLinecap="round" strokeWidth="12" />
        <circle cx="362" cy="253" r="11" fill={C.tag} />

        <g className="kc-head">
          <g className="kc-ears">
            <path d="M330.99,121.98c5.478,16.8814-1.0848,34.1494-14.66,38.5741s-29.0272-5.6826-34.4857-22.5639c-8.1218-25.0308,1.1923-49.3569,10.2133-52.2936,8.2976-2.7115,30.7571,11.0911,38.9326,36.2835Z" fill={C.fur} />
            <path d="M325.1129,122.783c4.2608,13.33-.84,26.9652-11.3975,30.4548s-22.5683-4.486-26.8291-17.8164c-6.3164-19.76.9265-38.9655,7.9378-41.2871,6.4756-2.14,23.9337,8.7561,30.2888,28.6487Z" fill="#f2b3ae" />
            <path d="M372.01,121.98c-5.478,16.8814,1.0849,34.1494,14.66,38.5741s29.0273-5.6826,34.4857-22.5639c8.1218-25.0308-1.1923-49.3569-10.2133-52.2936C402.6447,82.9854,380.1852,96.788,372.01,121.98Z" fill={C.fur} />
            <path d="M377.8871,122.783c-4.2608,13.33.84,26.9652,11.3976,30.4548s22.5682-4.486,26.829-17.8164c6.3164-19.76-.9265-38.9655-7.9378-41.2871-6.4756-2.14-23.9337,8.7561-30.2888,28.6487Z" fill="#f2b3ae" />
          </g>
          <path d="M430,164.265C430,207.417,395.0771,231,352,231s-78-23.583-78-66.735S315.7189,89,352,89C387.439,89.02,430,121.1331,430,164.265Z" fill={C.fur} />
          {/* Kittu's grey blaze */}
          <path d="M352,92 C340,100 344,124 348,140 C350,150 351,156 352,160 C353,156 354,150 356,140 C360,124 364,100 352,92Z" fill="#cdc3bd" opacity=".55" />

          <g className="kc-face">
            <Eye x={320} mood={mood} />
            <Eye x={382} mood={mood} />
            <g stroke={C.ink} strokeLinecap="round" strokeWidth="3.4">
              <line x1="331" y1="179" x2="273" y2="170" />
              <line x1="273" y1="193" x2="331" y2="185" />
              <line x1="397" y1="179" x2="455" y2="171" />
              <line x1="455" y1="193" x2="397" y2="185" />
            </g>
            <path d="M389,184.4848C389,196.0818,377.8071,208,364,208s-25-11.9182-25-23.5152C339,176.4523,350.1929,166,364,166S389,176.3117,389,184.4848Z" fill={C.muzzle} />
            <path d="M373,176.816c0,2.3844-4.0269,6.684-9,6.684s-9-4.3-9-6.684,4.0269-4.316,9-4.316S373,174.4316,373,176.816Z" fill="#e8958f" />
            <Mouth mood={mood} />
            {letter && <g transform="translate(336 186) rotate(-6)">{letter}</g>}
          </g>
        </g>
      </g>
    </svg>
  );
}
