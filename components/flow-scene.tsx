import { useEffect, useRef } from "react";

// Each route is shared by its visible track and its moving packets.
// The compact view rearranges the same nodes so labels remain legible.
function Route({
  path,
  active,
  delay = 0,
  service = false,
}: {
  path: string;
  active: boolean;
  delay?: number;
  service?: boolean;
}) {
  const color = service ? "#65f7ce" : "#80c9ff";
  return (
    <g fill="none">
      <path d={path} stroke="#071634" strokeWidth="7" />
      <path
        d={path}
        stroke={active ? color : "#506588"}
        strokeWidth="1.7"
        opacity={active ? 0.78 : 0.6}
        strokeDasharray={active ? undefined : "4 6"}
      />
      {active && (
        <g className="pulse" visibility="hidden">
          <set attributeName="visibility" to="visible" begin={delay + "s"} />
          <path
            d="M-35 0H0"
            stroke={color}
            strokeLinecap="round"
            strokeWidth="6"
            opacity=".18"
          />
          <path
            d="M-23 0H0"
            stroke={color}
            strokeLinecap="round"
            strokeWidth="2.4"
          />
          <circle r="8" fill={color} opacity=".17" />
          <circle r="3.8" fill="#fff" stroke={color} strokeWidth="1.6" />
          <animateMotion
            path={path}
            dur={service ? "1.55s" : "2.3s"}
            begin={delay + "s"}
            repeatCount="indefinite"
            rotate="auto"
          />
        </g>
      )}
    </g>
  );
}

function Materials() {
  return (
    <defs>
      <linearGradient id="plate-edge" x1="0" x2="1" y1="0" y2="0">
        <stop stopColor="#418aff" />
        <stop offset=".48" stopColor="#1b51e9" />
        <stop offset=".5" stopColor="#418aff" />
        <stop offset=".52" stopColor="#143dbb" />
        <stop offset="1" stopColor="#102987" />
      </linearGradient>
      <linearGradient id="plate-face" x1="0" y1="0" x2=".65" y2="1">
        <stop stopColor="#c7f4ff" />
        <stop offset=".45" stopColor="#69b4ff" />
        <stop offset="1" stopColor="#2060fb" />
      </linearGradient>
      <linearGradient id="agent-white" x2=".5" y2="1">
        <stop stopColor="#fff" />
        <stop offset="1" stopColor="#a4c8ff" />
      </linearGradient>
      <linearGradient id="core-glass" x2=".9" y2=".6">
        <stop stopColor="#dff8ff" stopOpacity=".8" />
        <stop offset=".5" stopColor="#9ddcff" stopOpacity=".55" />
        <stop offset=".51" stopColor="#5daeff" stopOpacity=".3" />
        <stop offset="1" stopColor="#3776ed" stopOpacity=".5" />
      </linearGradient>
      <radialGradient id="aura">
        <stop stopColor="#287dff" stopOpacity=".62" />
        <stop offset="1" stopColor="#1265ff" stopOpacity="0" />
      </radialGradient>
      <pattern
        id="iso-lines"
        width="34"
        height="18"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M0 0 34 18M34 0 0 18"
          fill="none"
          stroke="#75a5f5"
          strokeOpacity=".15"
          strokeWidth=".7"
        />
        <circle cx="17" cy="9" r=".9" fill="#b3d3ff" opacity=".32" />
      </pattern>
      <path
        id="tile"
        d="M-59 -3 -6 -31Q0 -34 6 -31L59 -3Q65 0 59 3L6 31Q0 34 -6 31L-59 3Q-65 0 -59 -3Z"
      />
      <g id="rack">
        <path
          d="M-62 0v10q0 2 3 4l53 28q6 3 12 0l53-28q3-2 3-4V0"
          fill="url(#plate-edge)"
          stroke="#609fff"
        />
        <use
          href="#tile"
          fill="url(#plate-face)"
          stroke="#baffff"
          strokeWidth="1.15"
        />
        <use
          href="#tile"
          transform="scale(.87)"
          fill="#1450da"
          stroke="#609eff"
        />
        <g transform="translate(-49 13) skewY(28)" fill="#c3f9ff">
          <circle r="1.55" />
          <circle cx="6" r="1.55" />
          <circle cx="12" r="1.55" />
          <path d="M21 0H39" stroke="#94e5ff" strokeWidth="1.3" />
        </g>
        <g
          transform="translate(13 32) skewY(-28)"
          stroke="#081f70"
          strokeWidth="2"
        >
          <path d="M0 -3V3M4 -3V3M8 -3V3M12 -3V3M16 -3V3M20 -3V3M24 -3V3M28 -3V3" />
          <path d="M35 0H41" stroke="#70ffdd" />
        </g>
      </g>
      <g id="pad">
        <ellipse cy="9" rx="111" ry="63" fill="url(#aura)" />
        <use
          href="#tile"
          transform="scale(1.26)"
          fill="#0c2049"
          stroke="#325395"
        />
        <use
          href="#tile"
          transform="scale(1.12)"
          fill="#143777"
          stroke="#4d93ee"
          strokeDasharray="3 4"
        />
      </g>
      <g id="cloud-logo" fill="#fff">
        <path d="M-21 -8 0 -19 21 -8 0 3Z" />
        <path d="M-21 1 -16 -2 0 7 16 -2 21 1 0 12Z" opacity=".86" />
        <path d="M-21 10 -16 7 0 16 16 7 21 10 0 21Z" opacity=".68" />
      </g>
    </defs>
  );
}

function Agent({ x, y }: { x: number; y: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <use href="#pad" />
      <use href="#rack" y="-8" />
      <g className="agent-head">
        <path d="M0 -38V-68" stroke="#cdeaff" strokeWidth="4" />
        <circle cy="-70" r="7" fill="#75d6ff" opacity=".25" />
        <circle cy="-70" r="4" fill="#c6fcff" />
        <rect
          x="-43"
          y="-38"
          width="86"
          height="23"
          rx="8"
          fill="#6193e9"
          stroke="#adceff"
        />
        <rect
          x="-35"
          y="-52"
          width="70"
          height="53"
          rx="17"
          fill="url(#agent-white)"
          stroke="white"
          strokeWidth="2"
        />
        <rect
          x="-28"
          y="-44"
          width="56"
          height="34"
          rx="12"
          fill="#092257"
          stroke="#6296e0"
          strokeWidth="2"
        />
        <g
          className="eyes"
          stroke="#78efff"
          strokeWidth="5"
          strokeLinecap="round"
        >
          <path d="M-10 -31v8M10 -31v8" />
        </g>
      </g>
      <text y="65">Your agent</text>
    </g>
  );
}

function Controller({ x, y }: { x: number; y: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <use href="#pad" />
      <use href="#rack" y="-9" />
      <use href="#rack" y="-27" />
      <use href="#cloud-logo" y="-27" />
      <text y="65">Controller</text>
    </g>
  );
}

function Cell({
  x,
  y,
  name,
  stage,
}: {
  x: number;
  y: number;
  name: "web" | "api";
  stage: number;
}) {
  const released = stage === 4;
  return (
    <g transform={"translate(" + x + " " + y + ")"} className={"vm vm-" + name}>
      <use href="#pad" opacity={released ? 0.44 : 1} />
      <g className="rack-stack" opacity={released ? 0 : 1}>
        <use href="#rack" y="-5" />
        <use href="#rack" y="-21" />
        <use href="#rack" y="-37" />
        <use
          href="#tile"
          y="-37"
          transform="translate(0 -7)"
          fill="url(#core-glass)"
          stroke="#e0ffff"
          strokeWidth="1.3"
        />
        <g
          transform="translate(0 -45) scale(1 .77)"
          stroke="white"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        >
          {name === "web" ? (
            <>
              <rect x="-17" y="-13" width="34" height="26" rx="4" />
              <path d="M-17 -5H17M-11 -9h1" />
            </>
          ) : (
            <path d="M-11 -9 -20 0 -11 9 M11 -9 20 0 11 9 M4 -13 -4 13" />
          )}
        </g>
      </g>
      {released && (
        <g className="verified">
          <circle r="20" fill="#124754" stroke="#61efc8" strokeWidth="1.5" />
          <path
            d="m-9 0 6 6 12-13"
            fill="none"
            stroke="#86ffdb"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
      <g transform="translate(0 60)">
        <circle
          cx="-41"
          cy="-5"
          r="4.3"
          fill={released ? "#90a4cb" : "#6affd1"}
        />
        <text x="5">{name} Cell</text>
      </g>
    </g>
  );
}

export function FlowScene({
  stage,
  running,
  compact,
}: {
  stage: number;
  running: boolean;
  compact: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (running) svg.current?.unpauseAnimations();
    else svg.current?.pauseAnimations();
  }, [running, stage, compact]);
  const connected = stage === 2 || stage === 3;
  return (
    <svg
      ref={svg}
      key={stage}
      aria-hidden="true"
      className="flow-scene"
      viewBox={compact ? "0 0 400 406" : "0 0 740 376"}
    >
      <Materials />
      <rect width="100%" height="100%" fill="url(#iso-lines)" />
      <g className="uplink">
        <Route active path={compact ? "M80 114H278" : "M95 198H315"} />
        <text
          className="link-note"
          x={compact ? 180 : 205}
          y={compact ? 101 : 182}
        >
          MCP
        </text>
      </g>
      <Route
        path={compact ? "M278 114 186 206 83 289" : "M315 198 454 111H542"}
        active={stage !== 4}
        delay={0.67}
      />
      <Route
        path={compact ? "M278 114 366 157V229L317 289" : "M315 198 454 278H542"}
        active={stage !== 4}
        delay={0.9}
      />
      {connected && (
        <>
          <Route
            service
            active
            path={compact ? "M83 289H317" : "M542 111 680 111V278H542"}
          />
          <path
            d={compact ? "M197 283l6 6-6 6" : "M674 227l6 6 6-6"}
            fill="none"
            stroke="#7bffdb"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform={compact ? "translate(200 248)" : "translate(680 195)"}>
            <rect
              x="-45"
              y="-15"
              width="90"
              height="30"
              rx="8"
              stroke="#3fbea6"
              fill="#0a3b4a"
            />
            <text className="link-note tcp" y="5">
              TCP 8000
            </text>
          </g>
        </>
      )}
      <Agent x={compact ? 80 : 95} y={compact ? 114 : 198} />
      <Controller x={compact ? 278 : 315} y={compact ? 114 : 198} />
      <Cell
        x={compact ? 83 : 542}
        y={compact ? 289 : 111}
        name="web"
        stage={stage}
      />
      <Cell
        x={compact ? 317 : 542}
        y={compact ? 289 : 278}
        name="api"
        stage={stage}
      />
    </svg>
  );
}
