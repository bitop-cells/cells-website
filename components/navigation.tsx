"use client";
import { useState, useRef } from "react";
import { Brand, Icon } from "./icons";
import { docs, source } from "@/lib/site";

export function Navigation() {
  const [open, toggle] = useState(false);
  const control = useRef<HTMLButtonElement>(null);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          toggle(false);
          control.current?.focus();
        }
      }}
    >
      <div className="container nav">
        <Brand />
        <nav
          className={open ? "open" : ""}
          id="navigation"
          onClick={() => toggle(false)}
          aria-label="Main"
        >
          <a href="#workflow">How it works</a>
          <a href="#compute">Compute</a>
          <a href="#workspace">Workspace</a>
          <a href="#networking">Networking</a>
          <a href="#setup">Self-hosting</a>
          <a href={docs}>
            Docs
          </a>
          <a href={source}>
            GitHub <Icon name="external" size={14} />
          </a>
        </nav>
        <button
          type="button"
          ref={control}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="navigation"
          className="menu"
          onClick={() => toggle(!open)}
        >
          <Icon name={open ? "close" : "menu"} size={22} />
        </button>
      </div>
    </header>
  );
}
