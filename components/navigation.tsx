"use client";
import { useState, useRef } from "react";
import { Brand, Icon } from "./icons";
import { docs, login } from "@/lib/site";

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
          <a href="#workspace">My work</a>
          <a href="#questions">FAQ</a>
          <a href={docs}>
            Docs <Icon name="external" size={14} />
          </a>
        </nav>
        <a className="login" href={login}>
          Sign in <Icon name="arrow" size={16} />
        </a>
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
