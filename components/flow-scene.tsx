import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// The scene draws the end of each step. With motion, CSS classes replay how
// the step got there and SVG packets travel the routes. Without motion the
// same markup is the finished picture. Seconds each step plays for:
export const beats = [6.5, 8, 8, 9.5, 10] as const;

type Box = { x: number; y: number; w: number; h: number };
type Point = { x: number; y: number };

const wide = {
  compact: false,
  view: "0 0 1120 424",
  local: { x: 16, y: 40, w: 292, h: 368 },
  hosted: { x: 340, y: 40, w: 764, h: 368 },
  localLabel: { x: 28, y: 29 },
  hostedLabel: { x: 352, y: 29 },
  privateLabel: { x: 1100, y: 29 },
  agent: { x: 32, y: 56, w: 260, h: 178 },
  mcp: { x: 32, y: 262, w: 260, h: 50 },
  mcpNote: { x: 174, y: 253 },
  folder: { x: 32, y: 332, w: 260, h: 60 },
  controller: { x: 364, y: 128, w: 208, h: 216 },
  worker: { x: 612, y: 56, w: 476, h: 336 },
  workerLabel: { x: 656, y: 80 },
  project: { x: 1072, y: 80 },
  web: { x: 656, y: 98, w: 272, h: 124 },
  api: { x: 656, y: 250, w: 272, h: 124 },
  chip: { x: 1008, y: 236, w: 112, h: 46 },
  gap: { x: 324, y: 262 },
  call: "M162 234V287H314Q324 287 324 277V246Q324 236 334 236H364",
  wire: "M292 287H314Q324 287 324 277V246Q324 236 334 236H364",
  save: "M162 312V332",
  toWeb: "M572 236H622Q632 236 632 226V170Q632 160 642 160H656",
  toApi: "M572 236H622Q632 236 632 246V302Q632 312 642 312H656",
  link: "M928 160H998Q1008 160 1008 170V302Q1008 312 998 312H928",
  linkHead: "M937 306l-7 6 7 6",
  lines: 4,
};

const compact: typeof wide = {
  compact: true,
  view: "0 0 360 638",
  local: { x: 8, y: 30, w: 344, h: 218 },
  hosted: { x: 8, y: 274, w: 344, h: 340 },
  localLabel: { x: 14, y: 21 },
  hostedLabel: { x: 346, y: 266 },
  privateLabel: { x: 180, y: 631 },
  agent: { x: 18, y: 40, w: 324, h: 138 },
  mcp: { x: 18, y: 200, w: 156, h: 38 },
  mcpNote: { x: 106, y: 193 },
  folder: { x: 186, y: 200, w: 156, h: 38 },
  controller: { x: 18, y: 286, w: 324, h: 70 },
  worker: { x: 14, y: 380, w: 332, h: 226 },
  workerLabel: { x: 26, y: 593 },
  project: { x: 334, y: 593 },
  web: { x: 24, y: 394, w: 150, h: 118 },
  api: { x: 186, y: 394, w: 150, h: 118 },
  chip: { x: 180, y: 548, w: 104, h: 40 },
  gap: { x: 96, y: 261 },
  call: "M96 178V286",
  wire: "M96 238V286",
  save: "M174 219H186",
  toWeb: "M180 356V360Q180 368 172 368H107Q99 368 99 376V394",
  toApi: "M180 356V360Q180 368 188 368H253Q261 368 261 376V394",
  link: "M99 512V538Q99 548 109 548H251Q261 548 261 538V512",
  linkHead: "M255 521l6-7 6 7",
  lines: 3,
};

type Layout = typeof wide;

const calls = [
  [
    ["create_cell", "web · 30 min", 0.3, 3.4],
    ["create_cell", "api · 30 min", 0.6, 3.8],
  ],
  [
    ["set_project", "store", 0.3, 1],
    ["upload_chunk", "app.tar.gz", 1.1, 3.2],
    ["start_process", "web, api", 3.3, 4.7],
    ["check_port", "3000, 8000", 4.8, 5.5],
  ],
  [
    ["connect_project", "web → api", 0.3, 3.2],
    ["exec_cell", "web calls api", 3.4, 4.9],
  ],
  [
    ["list_cells", "2 found", 4.2, 6.3],
    ["sandbox_status", "same boot", 6.5, 8],
  ],
  [
    ["download_chunk", "results.tgz", 0.3, 2.6],
    ["disconnect_project", "store", 2.8, 4.4],
    ["delete_cell", "web, api", 4.6, 8.4],
  ],
] as const;

// What the person asked for in each step, shown above the agent's calls.
const asks = [
  "Start two Cells for the store app",
  "Upload the app and start it",
  "Let web call the API",
  "Pick up the store app again",
  "Save the results and clean up",
];
const leases = ["30:00", "27:40", "24:10", "21:35", "20:05"];
const grants = [
  "4:50 left",
  "4:50 left",
  "4:50 left",
  "3:20 left",
  "2:50 left",
];

const wait = (seconds: number): CSSProperties => ({
  animationDelay: seconds + "s",
});
const clock = (seconds: number) => +seconds.toFixed(2) + "s";

function Tick({ x, y, r = 7 }: Point & { r?: number }) {
  return (
    <g transform={"translate(" + x + " " + y + ")"}>
      <circle r={r} className="tick-disc" />
      <path
        className="tick-mark"
        d={
          "M" +
          -r * 0.45 +
          " 0l" +
          r * 0.32 +
          " " +
          r * 0.34 +
          " " +
          r * 0.6 +
          " " +
          -r * 0.7
        }
      />
    </g>
  );
}

// A value that changes during the step. The old text leaves as the new arrives.
function Value({
  x,
  y,
  cls,
  end = false,
  now,
  was,
  at = 0,
}: Point & {
  cls: string;
  end?: boolean;
  now: string;
  was?: string;
  at?: number;
}) {
  const anchor = end ? "end" : undefined;
  if (was === undefined)
    return (
      <text x={x} y={y} className={cls} textAnchor={anchor}>
        {now}
      </text>
    );
  return (
    <>
      <text
        x={x}
        y={y}
        className={cls + " a-out"}
        style={wait(at)}
        textAnchor={anchor}
      >
        {was}
      </text>
      <text
        x={x}
        y={y}
        className={cls + " a-in"}
        style={wait(at + 0.15)}
        textAnchor={anchor}
      >
        {now}
      </text>
    </>
  );
}

function Packet({
  path,
  at,
  dur,
  kind = "call",
  back = false,
  loop = false,
  stop,
  until,
}: {
  path: string;
  at: number;
  dur: number;
  kind?: "call" | "service" | "reply" | "file";
  back?: boolean;
  loop?: boolean;
  stop?: number;
  until?: number;
}) {
  const timing = {
    dur: dur + "s",
    begin: clock(at),
    end: until === undefined ? undefined : clock(until),
    repeatCount: loop ? "indefinite" : undefined,
  };
  return (
    <g className={"pkt pkt-" + kind} visibility="hidden">
      <set attributeName="visibility" to="visible" begin={clock(at)} />
      {(!loop || until !== undefined) && (
        <set
          attributeName="visibility"
          to="hidden"
          begin={clock(until ?? at + dur)}
        />
      )}
      {stop === undefined ? (
        <animateMotion
          {...timing}
          path={path}
          fill="freeze"
          keyPoints={back ? "1;0" : "0;1"}
          keyTimes="0;1"
          calcMode={loop ? "linear" : "spline"}
          keySplines={loop ? undefined : "0.4 0 0.3 1"}
        />
      ) : (
        <animateMotion
          {...timing}
          path={path}
          keyPoints={"0;" + stop + ";" + stop}
          keyTimes="0;0.5;1"
          calcMode="linear"
        />
      )}
      {loop && (
        <animate
          {...timing}
          attributeName="opacity"
          values={stop === undefined ? "0;1;1;0" : "0;1;1;0;0"}
          keyTimes={stop === undefined ? "0;0.12;0.88;1" : "0;0.1;0.5;0.72;1"}
        />
      )}
      {kind === "file" ? (
        <>
          <path className="pkt-body" d="M-5.5-7h7l4 4v11h-11z" />
          <path className="pkt-fold" d="M1.5-7v4h4" />
        </>
      ) : (
        <>
          <circle r="9" className="pkt-halo" />
          {kind === "call" ? (
            <circle r="4.2" className="pkt-body" />
          ) : (
            <rect
              className="pkt-body"
              x="-4"
              y="-4"
              width="8"
              height="8"
              rx="1.4"
              transform="rotate(45)"
            />
          )}
        </>
      )}
    </g>
  );
}

function Card({
  box,
  cls = "",
  children,
}: {
  box: Box;
  cls?: string;
  children?: ReactNode;
}) {
  return (
    <>
      <rect
        className="card-shade"
        x={box.x}
        y={box.y + 3}
        width={box.w}
        height={box.h}
        rx="12"
      />
      <rect
        className={"card " + cls}
        x={box.x}
        y={box.y}
        width={box.w}
        height={box.h}
        rx="12"
      />
      {children}
    </>
  );
}

function Agent({ l, stage }: { l: Layout; stage: number }) {
  const { x, y, w, h } = l.agent;
  const head = l.compact ? 30 : 34;
  const pitch = l.compact ? 22 : 24;
  const rows = (step: number, live: boolean) =>
    calls[step].slice(0, l.lines).map(([tool, arg, at, done], i) => {
      const base = y + head + (l.compact ? 52 : 55) + pitch * i;
      return (
        <g
          key={tool + i}
          className={live ? "a-rise" : undefined}
          style={live ? wait(at) : undefined}
        >
          <text x={x + 14} y={base} className="t-tool">
            <tspan className="t-prompt">› </tspan>
            {tool}
            <tspan className="t-arg" dx="8">
              {arg}
            </tspan>
          </text>
          {live && (
            <g className="a-out" style={wait(done)}>
              {[0, 1, 2].map((dot) => (
                <circle
                  key={dot}
                  className="pending"
                  cx={x + w - 26 + dot * 6}
                  cy={base - 4}
                  r="1.8"
                />
              ))}
            </g>
          )}
          <g className={live ? "a-in" : undefined} style={wait(done)}>
            <Tick x={x + w - 20} y={base - 4} />
          </g>
        </g>
      );
    });
  const resumed = stage > 2;
  const ask = (step: number) => (
    <>
      <rect
        className="ask"
        x={x + 10}
        y={y + head + 8}
        width={w - 20}
        height="24"
        rx="8"
      />
      <text x={x + 20} y={y + head + 24} className="t-sub t-ask">
        <tspan className="t-you">You</tspan>
        <tspan dx="8">{asks[step]}</tspan>
      </text>
    </>
  );
  const tag = (name: string, cls: string, at?: number) => (
    <text
      x={x + w - 14}
      y={y + head / 2 + 4}
      className={"t-tag " + cls}
      style={at === undefined ? undefined : wait(at)}
      textAnchor="end"
    >
      {name}
    </text>
  );
  return (
    <g className="agent">
      <Card box={l.agent} />
      <rect
        className="agent-mark"
        x={x + 12}
        y={y + head / 2 - 9}
        width="18"
        height="18"
        rx="5.5"
      />
      <path
        className="agent-glyph"
        d={
          "M" +
          (x + 17) +
          " " +
          (y + head / 2 - 3.5) +
          "l3.5 3.5-3.5 3.5m5 0h3.5"
        }
      />
      <text x={x + 38} y={y + head / 2 + 5} className="t-title">
        Coding agent
      </text>
      <path className="rule" d={"M" + x + " " + (y + head) + "h" + w} />
      {stage === 3 ? (
        <>
          {tag("CHAT 1", "a-out", 0.7)}
          <g className="a-out" style={wait(0.7)}>
            {ask(2)}
            {rows(2, false)}
          </g>
          <g className="a-in" style={wait(0.9)}>
            <g className="a-out" style={wait(3.5)}>
              <text
                x={x + w / 2}
                y={y + head + (h - head) / 2 - 2}
                className="t-title t-quiet"
                textAnchor="middle"
              >
                Chat closed
              </text>
              <text
                x={x + w / 2}
                y={y + head + (h - head) / 2 + 16}
                className="t-sub"
                textAnchor="middle"
              >
                Cells keep running
              </text>
            </g>
          </g>
          {tag("CHAT 2", "t-fresh a-in", 3.7)}
          <g className="a-in" style={wait(3.8)}>
            {ask(3)}
          </g>
          {rows(3, true)}
        </>
      ) : (
        <>
          {tag(resumed ? "CHAT 2" : "CHAT 1", resumed ? "t-fresh" : "")}
          {ask(stage)}
          {rows(stage, true)}
        </>
      )}
    </g>
  );
}

function Launcher({ l, stage }: { l: Layout; stage: number }) {
  const { x, y, h } = l.mcp;
  const f = l.folder;
  const mid = y + h / 2;
  const saved = stage === 4;
  const folder = (full: boolean) => (
    <>
      <rect
        className={full ? "folder folder-full" : "folder"}
        x={f.x}
        y={f.y}
        width={f.w}
        height={f.h}
        rx="12"
      />
      <path
        className={full ? "folder-icon folder-icon-full" : "folder-icon"}
        d={
          "M" +
          (f.x + 12) +
          " " +
          (f.y + f.h / 2 - 7) +
          "h6l2.5 2.5h7.5v11.5h-16z"
        }
      />
      <text
        x={f.x + (l.compact ? 32 : 36)}
        y={f.y + (l.compact ? f.h / 2 + 4 : 26)}
        className="t-mono"
      >
        {full ? "results.tgz" : "results/"}
      </text>
      {!l.compact && (
        <text x={f.x + 36} y={f.y + 43} className="t-sub">
          {full ? "SHA-256 checked on arrival" : "Nothing saved yet"}
        </text>
      )}
      {full && (
        <Tick
          x={f.x + f.w - (l.compact ? 13 : 16)}
          y={f.y + f.h / 2}
          r={l.compact ? 6 : 7}
        />
      )}
    </>
  );
  return (
    <g className="launcher">
      <Card box={l.mcp} cls="card-tint" />
      <g className="plug">
        <path d={"M" + (x + 13) + " " + mid + "h14"} />
        <circle cx={x + 13} cy={mid} r="3.5" />
        <circle cx={x + 27} cy={mid} r="3.5" />
      </g>
      <text
        x={x + 40}
        y={l.compact ? mid + 4.5 : y + 22}
        className="t-mono t-strong"
      >
        cells-mcp
      </text>
      {!l.compact && (
        <text x={x + 40} y={y + 38} className="t-sub">
          Local launcher · runner identity
        </text>
      )}
      <text x={l.mcpNote.x} y={l.mcpNote.y} className="t-note">
        MCP · stdio
      </text>
      {saved ? (
        <>
          <g className="a-out" style={wait(2.5)}>
            {folder(false)}
          </g>
          <g className="a-in" style={wait(2.5)}>
            {folder(true)}
          </g>
        </>
      ) : (
        folder(false)
      )}
    </g>
  );
}

function Controller({ l, stage }: { l: Layout; stage: number }) {
  const { x, y, w, h } = l.controller;
  const right = x + w - (l.compact ? 14 : 16);
  const row = (i: number) => y + 82 + 34 * i;
  const used = stage === 4 ? "0 of 3" : "2 of 3";
  const quota = l.compact ? "Quota " : "";
  const pips = l.compact
    ? { x: right - 44, y: y + 13 }
    : { x: right - 44, y: row(1) - 10 };
  const lease = l.compact
    ? { label: x + 14, value: x + 58, y: y + 55, end: false }
    : { label: x + 16, value: right, y: row(2), end: true };
  const grant = l.compact
    ? { label: x + 152, value: right, y: y + 55 }
    : { label: x + 16, value: right, y: row(3) };
  const ring = (at: number) => (
    <rect
      key={at}
      className="a-ring"
      style={wait(at)}
      x={x - 4}
      y={y - 4}
      width={w + 8}
      height={h + 8}
      rx="15"
    />
  );
  const rings = [[1.8], [1], [1.6], [5.4], [3.7, 5.5]][stage];
  return (
    <g className="controller">
      <Card box={l.controller} />
      {rings.map(ring)}
      <g
        transform={
          "translate(" +
          (x + 13) +
          " " +
          (y + (l.compact ? 10 : 15)) +
          ") scale(.64)"
        }
      >
        <path fill="#2455e6" d="M1 26 6.67 23 18 29 29.33 23 35 26 18 35Z" />
        <path fill="#548efb" d="M1 18 6.67 15 18 21 29.33 15 35 18 18 27Z" />
        <path fill="#94c4ff" d="M18 1 35 10 18 19 1 10Z" />
      </g>
      <text x={x + 44} y={y + (l.compact ? 27 : 26)} className="t-title">
        Controller
      </text>
      {!l.compact && (
        <>
          <text x={x + 44} y={y + 41} className="t-sub">
            Self-hosted control plane
          </text>
          <path className="rule" d={"M" + x + " " + (y + 54) + "h" + w} />
          <text x={x + 16} y={row(0)} className="t-label">
            Runner
          </text>
          <text x={right} y={row(0)} className="t-mono" textAnchor="end">
            api-builder
          </text>
          <text x={x + 16} y={row(1)} className="t-label">
            Quota
          </text>
        </>
      )}
      <Value
        x={pips.x - 8}
        y={pips.y + 10.5}
        cls="t-mono"
        end
        now={quota + used}
        was={
          stage === 0
            ? quota + "0 of 3"
            : stage === 4
              ? quota + "2 of 3"
              : undefined
        }
        at={stage === 0 ? 2 : 7.7}
      />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect
            className="pip"
            x={pips.x + i * 16}
            y={pips.y}
            width="12"
            height="12"
            rx="3.5"
          />
          {i < 2 && (
            <rect
              className={
                "pip pip-used" +
                (stage === 0 ? " a-in" : stage === 4 ? " a-out" : "")
              }
              style={wait(stage === 0 ? 1.9 + i * 0.2 : 7.6 + i * 0.2)}
              x={pips.x + i * 16}
              y={pips.y}
              width="12"
              height="12"
              rx="3.5"
            />
          )}
        </g>
      ))}
      <text x={lease.label} y={lease.y} className="t-label">
        Lease
      </text>
      <Value
        x={lease.value}
        y={lease.y}
        cls="t-mono"
        end={lease.end}
        now={stage === 4 ? "none" : "30 min"}
        was={stage === 0 ? "none" : stage === 4 ? "30 min" : undefined}
        at={stage === 0 ? 2 : 7.7}
      />
      <text x={grant.label} y={grant.y} className="t-label">
        Grant
      </text>
      <Value
        x={grant.value}
        y={grant.y}
        cls={"t-mono" + (stage === 2 || stage === 3 ? " t-service" : "")}
        end
        now={stage < 2 ? "none" : stage === 4 ? "closed" : "web → api :8000"}
        was={stage === 2 ? "none" : stage === 4 ? "web → api :8000" : undefined}
        at={stage === 2 ? 1.7 : 3.8}
      />
    </g>
  );
}

function Cell({
  l,
  name,
  stage,
}: {
  l: Layout;
  name: "web" | "api";
  stage: number;
}) {
  const { x, y, w, h } = l[name];
  const late = name === "api" ? 0.25 : 0;
  const pad = l.compact ? 14 : 16;
  const port = name === "web" ? ":3000" : ":8000";
  const line = l.compact ? y + 60 : y + 65;
  const pill = l.compact
    ? { x: x + pad, y: y + 72, w: 62 }
    : { x: x + w - pad - 62, y: y + 50, w: 62 };
  const bar = { y: y + h - (l.compact ? 14 : 15), w: w - pad * 2 };
  const born = 3 + late;
  const idle = l.compact ? "No process yet" : "Booted · no process yet";
  const body = stage === 0 ? "a-boot" : stage === 4 ? "a-out" : undefined;
  const removed = l.compact
    ? ["microVM removed", "disk removed"]
    : ["microVM removed", "scratch disk removed"];
  return (
    <g className={"vm vm-" + name}>
      <rect className="bay" x={x} y={y} width={w} height={h} rx="12" />
      {stage === 0 && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 4}
          className="t-sub a-out"
          style={wait(born)}
          textAnchor="middle"
        >
          Open slot for {name}
        </text>
      )}
      {stage === 4 && (
        <g className="verified">
          {removed.map((text, i) => (
            <g key={text} className="a-in" style={wait(7 + late + i * 0.25)}>
              <Tick
                x={x + w / 2 - (l.compact ? 56 : 72)}
                y={y + h / 2 - 16 + i * 24}
              />
              <text
                x={x + w / 2 - (l.compact ? 43 : 58)}
                y={y + h / 2 - 12 + i * 24}
                className="t-done"
              >
                {text}
              </text>
            </g>
          ))}
          <text
            x={x + w / 2}
            y={y + h - 14}
            className="t-sub a-in"
            style={wait(7.7 + late)}
            textAnchor="middle"
          >
            Slot returned
          </text>
        </g>
      )}
      <g className={body} style={wait(stage === 0 ? born : 6.2 + late)}>
        <Card box={l[name]} cls="card-cell" />
        {stage === 3 && (
          <rect
            className="a-ring"
            style={wait(7.8 + late)}
            x={x - 4}
            y={y - 4}
            width={w + 8}
            height={h + 8}
            rx="15"
          />
        )}
        <circle className="state-halo" cx={x + pad + 2} cy={y + 20} r="8" />
        <circle className="state" cx={x + pad + 2} cy={y + 20} r="4.2" />
        {stage === 0 && (
          <circle
            className="state state-boot a-out"
            style={wait(born + 1)}
            cx={x + pad + 2}
            cy={y + 20}
            r="4.2"
          />
        )}
        <text x={x + pad + 14} y={y + 25} className="t-name">
          {name}
        </text>
        {!l.compact && (
          <text x={x + pad + 50} y={y + 25} className="t-sub">
            Ubuntu microVM
          </text>
        )}
        <Value
          x={x + w - pad}
          y={y + 25}
          cls="t-mono t-lease"
          end
          now={(l.compact ? "" : "lease ") + leases[stage]}
          was={stage === 3 ? (l.compact ? "" : "lease ") + "22:35" : undefined}
          at={2.6}
        />
        <path className="rule" d={"M" + x + " " + (y + 38) + "h" + w} />
        {stage === 0 ? (
          <text x={x + pad} y={line} className="t-sub">
            {idle}
          </text>
        ) : (
          <>
            {stage === 1 && (
              <text
                x={x + pad}
                y={line}
                className="t-sub a-out"
                style={wait(4.6 + late)}
              >
                {idle}
              </text>
            )}
            <g
              className={stage === 1 ? "a-in" : undefined}
              style={wait(4.75 + late)}
            >
              <path
                className="run"
                d={"M" + (x + pad) + " " + (line - 9) + "v10l8-5z"}
              />
              <text x={x + pad + 14} y={line} className="t-mono t-strong">
                {name}-app
              </text>
            </g>
            <g
              className={stage === 1 ? "a-in" : undefined}
              style={wait(5 + late)}
            >
              <rect
                className="port"
                x={pill.x}
                y={pill.y}
                width={pill.w}
                height="22"
                rx="11"
              />
              <circle
                className="port-light"
                cx={pill.x + 12}
                cy={pill.y + 11}
                r="3.2"
              />
              <text x={pill.x + 21} y={pill.y + 15} className="t-mono t-port">
                {port}
              </text>
            </g>
          </>
        )}
        {!l.compact &&
          ["Own kernel", "Scratch disk"].map((text, i) => (
            <g key={text}>
              <rect
                className="trait"
                x={x + pad + i * 84}
                y={y + 78}
                width={i ? 84 : 78}
                height="20"
                rx="6"
              />
              <text
                x={x + pad + i * 84 + (i ? 42 : 39)}
                y={y + 92}
                className="t-trait"
                textAnchor="middle"
              >
                {text}
              </text>
            </g>
          ))}
        <rect
          className="lease-track"
          x={x + pad}
          y={bar.y}
          width={bar.w}
          height="4"
          rx="2"
        />
        <rect
          className="lease-left"
          x={x + pad}
          y={bar.y}
          width={(bar.w * (30 - stage * 2.6 - (stage > 2 ? 1 : 0))) / 30}
          height="4"
          rx="2"
        />
        {stage > 2 && (
          <g
            className={stage === 3 ? "a-in" : undefined}
            style={wait(7.8 + late)}
          >
            <rect
              className="match"
              x={x + w - 82}
              y={y - 10}
              width="74"
              height="20"
              rx="10"
            />
            <text
              x={x + w - 45}
              y={y + 4}
              className="t-match"
              textAnchor="middle"
            >
              Same ID ✓
            </text>
          </g>
        )}
      </g>
    </g>
  );
}

function Gate({
  l,
  open,
  note,
  current = false,
}: {
  l: Layout;
  open: boolean;
  note: string;
  current?: boolean;
}) {
  const { x, y, w, h } = l.chip;
  return (
    <>
      <rect
        className={
          open ? (current ? "gate gate-open tcp" : "gate gate-open") : "gate"
        }
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx="10"
      />
      {open ? (
        <>
          <text x={x} y={y - 3} className="t-mono t-gate" textAnchor="middle">
            TCP 8000
          </text>
          <text
            x={x}
            y={y + 13}
            className="t-trait t-service"
            textAnchor="middle"
          >
            {note}
          </text>
        </>
      ) : (
        <text x={x} y={y + 4} className="t-trait" textAnchor="middle">
          {note}
        </text>
      )}
    </>
  );
}

// The private route between the two Cells: closed, open for a grant, or gone.
function Link({
  l,
  stage,
  part,
}: {
  l: Layout;
  stage: number;
  part: "track" | "gate";
}) {
  const shell = stage === 0 ? { className: "a-in", style: wait(4.4) } : {};
  if (part === "track")
    return (
      <g {...shell}>
        <path className="route route-closed" d={l.link} />
        {stage > 1 && (
          <g className={stage === 4 ? "a-out" : undefined} style={wait(4.2)}>
            <path
              className={"route route-service" + (stage === 2 ? " a-draw" : "")}
              style={wait(2.6)}
              d={l.link}
              pathLength="1"
            />
            <path
              className={"route-head" + (stage === 2 ? " a-in" : "")}
              style={wait(3.3)}
              d={l.linkHead}
            />
          </g>
        )}
      </g>
    );
  const shut = <Gate l={l} open={false} note="No route" />;
  const live = <Gate l={l} open current note={grants[stage]} />;
  return (
    <g {...shell}>
      {stage < 2 && (
        <g className={stage === 1 ? "a-deny" : undefined}>{shut}</g>
      )}
      {stage === 2 && (
        <>
          <g className="a-out" style={wait(2.9)}>
            {shut}
          </g>
          <g className="a-in" style={wait(2.9)}>
            {live}
          </g>
        </>
      )}
      {stage === 3 && (
        <>
          <g className="a-out" style={wait(2.6)}>
            <Gate l={l} open note="4:20 left" />
          </g>
          <g className="a-in" style={wait(2.6)}>
            {live}
          </g>
        </>
      )}
      {stage === 4 && (
        <>
          <g className="a-out" style={wait(4.2)}>
            <Gate l={l} open note={grants[4]} />
          </g>
          <g className="a-in" style={wait(4.2)}>
            <Gate l={l} open={false} note="Closed" />
          </g>
        </>
      )}
    </g>
  );
}

function Packets({ l, stage }: { l: Layout; stage: number }) {
  const both = (at: number, dur: number, kind?: "file", back = false) => (
    <>
      <Packet path={l.toWeb} at={at} dur={dur} kind={kind} back={back} />
      <Packet path={l.toApi} at={at + 0.15} dur={dur} kind={kind} back={back} />
    </>
  );
  const traffic = (from: number, until?: number) => (
    <>
      {[0, 0.75].map((gap) => (
        <Packet
          key={gap}
          path={l.link}
          at={from + gap}
          dur={1.5}
          kind="service"
          loop
          until={until}
        />
      ))}
      {[0.4, 1.15].map((gap) => (
        <Packet
          key={gap}
          path={l.link}
          at={from + gap}
          dur={1.5}
          kind="reply"
          back
          loop
          until={until}
        />
      ))}
    </>
  );
  if (stage === 0)
    return (
      <>
        <Packet path={l.call} at={0.8} dur={1} />
        {both(2.2, 0.8)}
      </>
    );
  if (stage === 1)
    return (
      <>
        <Packet path={l.call} at={0.35} dur={0.65} />
        <Packet path={l.wire} at={1.3} dur={0.8} kind="file" />
        <Packet path={l.toWeb} at={2.1} dur={0.7} kind="file" />
        <Packet path={l.wire} at={1.65} dur={0.8} kind="file" />
        <Packet path={l.toApi} at={2.45} dur={0.7} kind="file" />
        <Packet path={l.call} at={3.4} dur={0.7} />
        {both(4.1, 0.5)}
        <Packet
          path={l.link}
          at={5.6}
          dur={2.2}
          kind="service"
          loop
          stop={0.4}
        />
      </>
    );
  if (stage === 2)
    return (
      <>
        <Packet path={l.call} at={0.6} dur={1} />
        {both(1.9, 0.7)}
        <Packet path={l.call} at={3.5} dur={0.8} />
        <Packet path={l.toWeb} at={4.3} dur={0.5} />
        {traffic(4.8)}
      </>
    );
  if (stage === 3)
    return (
      <>
        {traffic(0)}
        <Packet path={l.call} at={4.5} dur={0.9} />
        <Packet path={l.call} at={5.5} dur={0.8} back />
        <Packet path={l.call} at={6.6} dur={0.7} />
        {both(7.3, 0.5)}
      </>
    );
  return (
    <>
      {traffic(0, 4.2)}
      <Packet path={l.toWeb} at={0.6} dur={0.8} kind="file" back />
      <Packet path={l.wire} at={1.4} dur={0.8} kind="file" back />
      <Packet path={l.save} at={2.2} dur={0.35} kind="file" />
      <Packet path={l.call} at={2.9} dur={0.8} />
      {both(3.75, 0.45)}
      <Packet path={l.call} at={4.7} dur={0.8} />
      {both(5.6, 0.6)}
    </>
  );
}

export function FlowScene({
  stage,
  motion,
  running,
  compact: small,
  run,
}: {
  stage: number;
  motion: boolean;
  running: boolean;
  compact: boolean;
  run: number;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const l = small ? compact : wide;
  const take = [stage, motion, small, run].join("-");
  useEffect(() => {
    if (running) svg.current?.unpauseAnimations();
    else svg.current?.pauseAnimations();
  }, [running, take]);
  const box = (b: Box, cls: string, rx = 16) => (
    <rect className={cls} x={b.x} y={b.y} width={b.w} height={b.h} rx={rx} />
  );
  const away = stage === 3;
  return (
    <svg
      ref={svg}
      key={take}
      aria-hidden="true"
      className="flow-scene"
      viewBox={l.view}
      data-compact={small}
      data-motion={motion}
      data-stage={stage}
      style={{ "--beat": beats[stage] + "s" } as CSSProperties}
    >
      {box(l.local, "zone")}
      {box(l.hosted, "zone zone-private")}
      <text x={l.localLabel.x} y={l.localLabel.y} className="t-zone">
        YOUR COMPUTER
      </text>
      <text
        x={l.hostedLabel.x}
        y={l.hostedLabel.y}
        className="t-zone"
        textAnchor={small ? "end" : undefined}
      >
        YOUR INFRASTRUCTURE
      </text>
      <text
        x={l.privateLabel.x}
        y={l.privateLabel.y}
        className="t-zone t-private"
        textAnchor={small ? "middle" : "end"}
      >
        PRIVATE NETWORK · NO PUBLIC URL
      </text>
      {box(l.worker, "worker", 14)}
      <text x={l.workerLabel.x} y={l.workerLabel.y} className="t-title">
        Worker
        <tspan className="t-sub" dx="8">
          {small ? "KVM host, Firecracker" : "KVM host running Firecracker"}
        </tspan>
      </text>
      {stage > 0 && (
        <text
          x={l.project.x}
          y={l.project.y}
          className={"t-mono t-project" + (stage === 1 ? " a-in" : "")}
          style={wait(1)}
          textAnchor="end"
        >
          project store
        </text>
      )}
      <path className="route route-idle" d={l.call} />
      <path
        className={"route route-live" + (away ? " a-drop" : "")}
        d={l.call}
      />
      <path className="route route-quiet" d={l.save} />
      <path className="route route-idle" d={l.toWeb} />
      <path className="route route-idle" d={l.toApi} />
      <g
        className={stage === 0 ? "a-in" : stage === 4 ? "a-out" : undefined}
        style={wait(stage === 0 ? 2.2 : 6.4)}
      >
        <path className="route route-live" d={l.toWeb} />
        <path className="route route-live" d={l.toApi} />
      </g>
      <Link l={l} stage={stage} part="track" />
      {away && (
        <g transform={"translate(" + l.gap.x + " " + l.gap.y + ")"}>
          <g className="a-off">
            <circle r="9" className="off-disc" />
            <path className="off-mark" d="M-3.5-3.5l7 7m0-7-7 7" />
          </g>
        </g>
      )}
      {motion && <Packets l={l} stage={stage} />}
      <Agent l={l} stage={stage} />
      <Launcher l={l} stage={stage} />
      <Controller l={l} stage={stage} />
      <Cell l={l} name="web" stage={stage} />
      <Cell l={l} name="api" stage={stage} />
      <Link l={l} stage={stage} part="gate" />
    </svg>
  );
}
