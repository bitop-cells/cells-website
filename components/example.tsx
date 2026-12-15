"use client";
import { useEffect, useRef, useState } from "react";
import { FlowScene, beats } from "./flow-scene";
import { Icon } from "./icons";

const stages = [
  {
    name: "Launch",
    title: "Launch two Cells",
    copy: "The agent asks for two Ubuntu Cells with project networking and a 30-minute lease. Your controller checks the runner’s quota and places both on one worker.",
    why: "Each Cell is a Firecracker microVM with its own kernel. Your controller decides placement and enforces the quota and lease limits you set.",
    tools: ["create_cell"],
    result: "2 Cells running",
  },
  {
    name: "Run",
    title: "Start the services",
    copy: "The agent names the Cells web and api in the store project, uploads the app and starts a service in each. They still can’t reach each other.",
    why: "Grouping Cells grants no network access. Nothing is open between them until the agent asks for a rule.",
    tools: ["set_project", "upload_chunk", "start_process", "check_port"],
    result: "Web and API ready",
  },
  {
    name: "Connect",
    title: "Connect the services",
    copy: "The agent asks for one rule that lets web reach api on TCP port 8000 for five minutes. Only that path opens, and requests start to flow.",
    why: "The rule works in one direction on one port and expires automatically. Both services stay off the public internet.",
    tools: ["connect_project", "exec_cell"],
    result: "web → api · TCP 8000",
  },
  {
    name: "Resume",
    title: "Return in a new chat",
    copy: "The chat closes. Both services keep running and the leases keep counting down. A minute later a new chat on the same runner finds both Cells by ID and confirms the same boot.",
    why: "Cells belong to the runner, so the work outlives any one chat. They run until they are deleted or the lease ends.",
    tools: ["list_cells", "sandbox_status"],
    result: "2 existing Cells found",
  },
  {
    name: "Release",
    title: "Save files and release",
    copy: "The agent downloads the results, closes the connection and deletes both Cells. The runner checks that each machine and its scratch disk are gone.",
    why: "Only the files you downloaded remain. A quota slot returns once its cleanup is verified.",
    tools: ["download_chunk", "disconnect_project", "delete_cell"],
    result: "2 slots released",
  },
] as const;

const legend = [
  ["call", "Tool call"],
  ["service", "Private service traffic"],
  ["file", "Files"],
] as const;

type Mode = "auto" | "play" | "paused" | "selected" | "ended";

export function Example() {
  const [index, select] = useState(0);
  const [mode, setMode] = useState<Mode>("auto");
  const [once, setOnce] = useState(false);
  const [run, setRun] = useState(0);
  const [visible, setVisible] = useState(false);
  const [compact, setCompact] = useState(false);
  const [reduced, setReduced] = useState(true);
  const canvas = useRef<HTMLDivElement>(null);
  const stage = stages[index];
  const last = stages.length - 1;
  const ended = mode === "ended";
  const playing = mode === "play" || (mode === "auto" && !reduced);
  const running = playing && visible;
  const motion = !reduced && (playing || mode === "paused");
  const replay = ended || (mode === "selected" && index === last);

  useEffect(() => {
    const frame = canvas.current!;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const size = window.matchMedia("(max-width: 1080px)");
    const layout = () => setCompact(size.matches);
    const preferenceChanged = () => {
      setReduced(preference.matches);
      if (preference.matches) setMode("selected");
    };
    layout();
    setReduced(preference.matches);
    preference.addEventListener("change", preferenceChanged);
    size.addEventListener("change", layout);
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.35;
        update();
      },
      { threshold: [0, 0.35] },
    );
    const watch = document.querySelector<HTMLAnchorElement>(
      ".intro a[href='#workflow']",
    );
    const restart = () => {
      select(0);
      setOnce(false);
      setRun((count) => count + 1);
      setMode(preference.matches ? "selected" : "play");
    };
    watch?.addEventListener("click", restart);
    observer.observe(frame);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      watch?.removeEventListener("click", restart);
      document.removeEventListener("visibilitychange", update);
      preference.removeEventListener("change", preferenceChanged);
      size.removeEventListener("change", layout);
    };
  }, []);

  // The main button plays through to the end. Choosing a step plays that step
  // once and rests on its finished picture.
  function toggle() {
    if (playing) {
      setMode("paused");
      return;
    }
    if (mode !== "paused") {
      if (replay) select(0);
      setOnce(false);
      setRun(run + 1);
    }
    setMode("play");
  }

  function choose(step: number) {
    select(step);
    setRun(run + 1);
    setOnce(!reduced);
    setMode(reduced ? "selected" : "play");
  }

  function advance() {
    if (!playing) return;
    if (once) {
      setOnce(false);
      setMode("selected");
    } else if (index < last) select(index + 1);
    else setMode("ended");
  }

  return (
    <section
      className="container walkthrough"
      id="workflow"
      aria-labelledby="walkthrough-title"
    >
      <div className="walk-head">
        <div>
          <span className="label">Agent walkthrough</span>
          <h2 id="walkthrough-title">One agent. Two private Cells.</h2>
        </div>
        <p>
          Follow a coding agent as it brings a web app online on machines your
          team hosts. This example uses a runner approved for project
          networking.
        </p>
      </div>
      <div
        className="flow"
        data-step={index}
        data-running={running}
        data-motion={motion}
      >
        <div
          id="flow-frame"
          className="flow-frame"
          role="group"
          aria-label="Animated example of a private project"
        >
          <div className="flow-bar">
            <div
              className="chapters"
              role="group"
              aria-label="Walkthrough steps"
            >
              {stages.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={i === index}
                  aria-label={item.title}
                  onClick={() => choose(i)}
                >
                  <span
                    className="chapter-track"
                    data-complete={i < index || ended}
                  >
                    {i === index && (playing || mode === "paused") && (
                      <span
                        key={run}
                        className="flow-clock"
                        style={{ animationDuration: beats[i] + "s" }}
                        onAnimationEnd={advance}
                      />
                    )}
                  </span>
                  <span className="chapter-number">
                    {i < index || ended ? (
                      <Icon name="check" size={13} />
                    ) : (
                      "0" + (i + 1)
                    )}
                  </span>
                  <span className="chapter-name">{item.name}</span>
                </button>
              ))}
            </div>
            <div className="flow-controls" role="group" aria-label="Playback">
              <button
                type="button"
                className="flow-skip flow-back"
                aria-label="Previous step"
                disabled={index === 0}
                onClick={() => choose(index - 1)}
              >
                <Icon name="arrow" size={16} />
              </button>
              <button
                type="button"
                className="flow-toggle"
                onClick={toggle}
                aria-label={
                  playing
                    ? "Pause walkthrough"
                    : replay
                      ? "Replay walkthrough"
                      : "Play walkthrough"
                }
              >
                <Icon
                  name={playing ? "pause" : replay ? "replay" : "play"}
                  size={14}
                />
                {playing
                  ? "Pause"
                  : replay
                    ? "Replay"
                    : mode === "paused"
                      ? "Resume"
                      : "Play"}
              </button>
              <button
                type="button"
                className="flow-skip"
                aria-label="Next step"
                disabled={index === last}
                onClick={() => choose(index + 1)}
              >
                <Icon name="arrow" size={16} />
              </button>
            </div>
          </div>
          <div ref={canvas} className="flow-stage">
            <FlowScene
              compact={compact}
              stage={index}
              motion={motion}
              running={running && motion}
              run={run}
            />
            <ul className="flow-legend" aria-hidden="true">
              {legend.map(([kind, text]) => (
                <li key={kind} data-kind={kind}>
                  <span />
                  {text}
                </li>
              ))}
              <li>Sample project · store</li>
            </ul>
          </div>
          <div
            className="flow-caption"
            aria-live={playing ? "off" : "polite"}
            aria-atomic="true"
          >
            <div className="flow-what">
              <span className="label">
                Step {index + 1} of {stages.length}
              </span>
              <h3>{stage.title}</h3>
              <p>{stage.copy}</p>
            </div>
            <div className="flow-why">
              <span className="label">Why it matters</span>
              <p>{stage.why}</p>
            </div>
            <div className="flow-calls">
              <span className="label">Agent calls</span>
              <div className="flow-tools">
                {stage.tools.map((tool) => (
                  <code key={tool}>{tool}</code>
                ))}
              </div>
              <p className="flow-result">
                <Icon name="check" size={15} />
                {stage.result}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const views = [
  {
    title: "Map",
    file: "overview",
    height: 1586,
    phone: 1442,
    alt: "Ownership map showing the running Cells assigned to api-builder.",
  },
  {
    title: "Cells",
    file: "cells",
    height: 1112,
    phone: 1350,
    alt: "A list of three assigned Cells with power states and remaining lease times.",
  },
  {
    title: "Agents",
    file: "agents",
    height: 1404,
    phone: 1644,
    alt: "The api-builder agent uses two of three slots. Its store project has one established TCP stream.",
  },
] as const;

export function Showcase() {
  const [index, show] = useState(0);
  const view = views[index];
  const full = "/work-" + view.file + ".png";
  return (
    <div className="showcase">
      <div className="switch" role="group" aria-label="Sample workspace views">
        {views.map((v, i) => (
          <button
            key={v.file}
            type="button"
            aria-pressed={index === i}
            onClick={() => show(i)}
          >
            {v.title}
          </button>
        ))}
      </div>
      <figure>
        <picture>
          <source
            media="(max-width:550px)"
            srcSet={"/work-" + view.file + "-mobile.png"}
            width="780"
            height={view.phone}
          />
          <img
            src={full}
            width="2400"
            height={view.height}
            loading="lazy"
            alt={view.alt}
          />
        </picture>
        <figcaption>
          Sample workspace · <a href={full}>View full size</a>
        </figcaption>
      </figure>
    </div>
  );
}
