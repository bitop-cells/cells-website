"use client";
import { useEffect, useState } from "react";
import { Icon } from "./icons";

const examples = {
  offline: {
    label: "Offline check",
    task: "API contracts",
    steps: [
      [
        "Submit",
        "An agent submits an approved revision and a task ID. The controller records both before the agent disconnects.",
        "Task queued",
        "commit 38ac921",
      ],
      [
        "Run",
        "A runner starts a fresh Linux microVM, copies in the project and runs its approved scripts offline.",
        "Checking API contracts",
        "2 scripts · offline",
      ],
      [
        "Collect",
        "The runner checks the file digest and saves a report with the step results for the owner.",
        "Report saved",
        "24 endpoints passed",
      ],
      [
        "Release",
        "The runner deletes the Cell. The controller records cleanup separately from the test result.",
        "Cleanup verified",
        "Cell removed",
      ],
    ],
  },
  service: {
    label: "One-use service",
    task: "Private service",
    steps: [
      [
        "Submit",
        "An agent submits a reviewed service plan with one pinned port on a private AMD64 host, with no general egress.",
        "Task queued",
        "1 pinned port · AMD64 private",
      ],
      [
        "Run",
        "The runner starts a private microVM. Once the script signals readiness, the submitting agent can request GET / once.",
        "Service active",
        "1 GET / allowed",
      ],
      [
        "Collect",
        "The controller checks the grant and returns up to 4 KiB of text to the agent. It records the request without saving the response.",
        "Single read consumed",
        "duplicates refused",
      ],
      [
        "Release",
        "Stopping or finishing revokes service access immediately. The runner deletes the Cell and records cleanup separately.",
        "Cleanup verified",
        "access revoked · Cell removed",
      ],
    ],
  },
} as const;

type Mode = keyof typeof examples;

export function Example() {
  const [mode, setMode] = useState<Mode>("offline");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const active = examples[mode];
  const steps = active.steps;
  useEffect(() => {
    if (!playing) return;
    const handle = window.setTimeout(() => {
      if (index === steps.length - 1) setPlaying(false);
      else setIndex(index + 1);
    }, 3200);
    return () => clearTimeout(handle);
  }, [index, playing, steps.length]);
  function chooseMode(next: Mode) {
    if (next === mode) return;
    setPlaying(false);
    setMode(next);
    setIndex(0);
  }
  return (
    <section
      id="workflow"
      className="container workflow"
      aria-labelledby="lifecycle"
    >
      <div className="row">
        <h2 id="lifecycle">How a task runs</h2>
        <div className="controls">
          <div className="mode" role="group" aria-label="Example task type">
            {(["offline", "service"] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={mode === key}
                onClick={() => chooseMode(key)}
              >
                {examples[key].label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              if (!playing) setIndex(0);
              setPlaying(!playing);
            }}
          >
            <Icon
              name={playing ? "close" : index === 3 ? "replay" : "play"}
              size={15}
            />
            {playing
              ? "Stop example"
              : index === 3
                ? "Replay example"
                : "Play example"}
          </button>
        </div>
      </div>
      <div className="steps">
        {steps.map(([name, copy], i) => (
          <button
            key={name}
            type="button"
            aria-pressed={index === i}
            onClick={() => {
              setPlaying(false);
              setIndex(i);
            }}
          >
            <span className="track">
              <span className="number">0{i + 1}</span>
              {name}
            </span>
            <span className="copy">{copy}</span>
          </button>
        ))}
      </div>
      <div className="example" aria-live="polite" aria-atomic="true">
        <span className="label">Example task</span>
        <span className="task">{active.task}</span>
        <Icon name="arrow" size={15} />
        <span className="state">{steps[index][2]}</span>
        <span className="value">{steps[index][3]}</span>
      </div>
    </section>
  );
}

export function Showcase() {
  const [detail, show] = useState(false);
  return (
    <div className="showcase">
      <div className="switch" role="group" aria-label="Sample screen">
        <button
          type="button"
          aria-pressed={!detail}
          onClick={() => show(false)}
        >
          All tasks
        </button>
        <button type="button" aria-pressed={detail} onClick={() => show(true)}>
          Task report
        </button>
      </div>
      <figure>
        {detail ? (
          <img
            alt="Completed API task, its timeline, two passing steps and a report for 24 endpoints."
            width="2400"
            height="1994"
            src="/work-detail.png"
          />
        ) : (
          <picture>
            <source
              media="(max-width:550px)"
              srcSet="/work-mobile.png"
              width="780"
              height="2586"
            />
            <img
              src="/work-list.png"
              width="2400"
              height="1694"
              alt="Five example tasks in My work organized by project and attention level, including a running integration test and a failed link check."
            />
          </picture>
        )}
        <figcaption>
          Sample workspace ·{" "}
          <a href={detail ? "/work-detail.png" : "/work-list.png"}>
            View full size
          </a>
        </figcaption>
      </figure>
    </div>
  );
}
