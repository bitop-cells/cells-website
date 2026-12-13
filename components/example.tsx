"use client";
import { useEffect, useState } from "react";
import { Icon } from "./icons";

const steps = [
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
    "2 scripts",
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
] as const;

export function Example() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const handle = window.setTimeout(() => {
      if (index === steps.length - 1) setPlaying(false);
      else setIndex(index + 1);
    }, 3200);
    return () => clearTimeout(handle);
  }, [index, playing]);
  return (
    <section
      id="workflow"
      className="container workflow"
      aria-labelledby="lifecycle"
    >
      <div className="row">
        <h2 id="lifecycle">How a task runs</h2>
        <button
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
      <div className="steps">
        {steps.map(([name, copy], i) => (
          <button
            key={name}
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
        <span className="task">API contracts</span>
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
        <button aria-pressed={!detail} onClick={() => show(false)}>
          All tasks
        </button>
        <button aria-pressed={detail} onClick={() => show(true)}>
          Task report
        </button>
      </div>
      <figure>
        {detail ? (
          <img
            loading="lazy"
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
              height="2216"
            />
            <img
              loading="lazy"
              src="/work-list.png"
              width="2400"
              height="1886"
              alt="Five example tasks in My work, including a running integration test and a failed link check."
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
