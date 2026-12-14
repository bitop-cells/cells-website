"use client";
import { useEffect, useRef, useState } from "react";
import { FlowScene } from "./flow-scene";
import { Icon } from "./icons";

const stages = [
  {
    name: "Launch",
    title: "Launch two Cells",
    copy: "The agent requests two Ubuntu Cells with project networking for 30 minutes. The controller checks quota and places both on a worker.",
    tool: "create_cell",
    result: "2 Cells running",
  },
  {
    name: "Run",
    title: "Start the services",
    copy: "The agent names the Cells web and api in the store project, uploads the app and starts both services. They still can’t reach each other.",
    tool: "start_process",
    result: "Web and API ready",
  },
  {
    name: "Connect",
    title: "Connect the services",
    copy: "The agent lets the web server reach the API on port 8000 for five minutes. Neither Cell gets a public URL.",
    tool: "connect_project",
    result: "web → api · TCP 8000",
  },
  {
    name: "Resume",
    title: "Return in a new chat",
    copy: "The chat closes. Both services keep running. A minute later the agent reconnects with the same runner and checks the original Cell IDs.",
    tool: "list_cells",
    result: "2 existing Cells found",
  },
  {
    name: "Release",
    title: "Save files and release",
    copy: "The agent saves the results, closes the connection and deletes both Cells. Their quota slots return once cleanup is verified.",
    tool: "delete_cell",
    result: "2 slots released",
  },
] as const;

type Mode = "auto" | "play" | "paused" | "selected" | "ended";

export function Example() {
  const [index, select] = useState(0);
  const [mode, setMode] = useState<Mode>("auto");
  const [visible, setVisible] = useState(false);
  const [compact, setCompact] = useState(false);
  const [reduced, setReduced] = useState(true);
  const canvas = useRef<HTMLDivElement>(null);
  const stage = stages[index];
  const ended = mode === "ended";
  const playing = mode === "play" || (mode === "auto" && !reduced);
  const running = playing && visible;
  const motion = !reduced && (playing || mode === "paused");

  useEffect(() => {
    const frame = canvas.current!;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const size = window.matchMedia("(max-width: 580px)");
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

  function toggle() {
    if (playing) {
      setMode("paused");
      return;
    }
    if (ended || (mode === "selected" && index === stages.length - 1))
      select(0);
    setMode("play");
  }

  function advance() {
    if (!playing) return;
    if (index < stages.length - 1) select(index + 1);
    else setMode("ended");
  }

  const replay = ended || (mode === "selected" && index === stages.length - 1);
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
          Follow a coding agent as it brings a web app online inside a private
          project. This example uses an approved network connection.
        </p>
      </div>
      <div
        className="flow"
        data-step={index}
        data-running={running}
        data-motion={motion}
      >
        <div className="chapters" role="group" aria-label="Walkthrough steps">
          {stages.map((item, i) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={i === index}
              aria-label={item.title}
              aria-controls="flow-frame"
              onClick={() => {
                select(i);
                setMode("selected");
              }}
            >
              <span className="chapter-number">
                {i < index || ended ? (
                  <Icon name="check" size={16} />
                ) : (
                  "0" + (i + 1)
                )}
              </span>
              <span>
                <strong>{item.title}</strong>
                <span className="short-title">{item.name}</span>
                <span className="chapter-copy">{item.copy}</span>
              </span>
            </button>
          ))}
        </div>
        <div
          ref={canvas}
          id="flow-frame"
          className="flow-frame"
          role="group"
          aria-label="Animated example of a private project"
        >
          <div className="flow-bar">
            <span>
              <Icon name="box" size={17} /> store{" "}
              <span className="flow-sample">Sample project</span>
            </span>
            <button
              type="button"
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
                size={15}
              />
              {playing
                ? "Pause"
                : replay
                  ? "Replay"
                  : mode === "paused"
                    ? "Resume"
                    : "Play"}
            </button>
          </div>
          <FlowScene
            compact={compact}
            stage={index}
            running={running && motion}
          />
          <div className="flow-output">
            <code>
              <span aria-hidden="true">›</span>
              {stage.tool}
            </code>
            <span className="flow-result">
              <Icon name="check" size={16} />
              {stage.result}
            </span>
          </div>
          <div className="flow-progress" aria-hidden="true">
            {stages.map((item, i) => (
              <span key={item.name} data-complete={i < index || ended}>
                {i === index && (playing || mode === "paused") && (
                  <span className="flow-clock" onAnimationEnd={advance} />
                )}
              </span>
            ))}
          </div>
        </div>
        <div className="mobile-caption">
          <strong>{stage.title}</strong>
          <p>{stage.copy}</p>
        </div>
        <div
          className="flow-transcript"
          aria-live={playing ? "off" : "polite"}
          aria-atomic="true"
        >
          Step {index + 1} of {stages.length}. {stage.title}. {stage.copy}{" "}
          {stage.tool}. {stage.result}.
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
