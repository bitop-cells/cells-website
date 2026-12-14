export const site = "https://cells.bitop.dev";
export const docs = "https://docs.cells.bitop.dev";
export const docsLinks = {
  home: `${docs}/docs`,
  quickstart: `${docs}/docs/quickstart`,
  myWork: `${docs}/docs/my-work`,
  compute: `${docs}/docs/agents/compute`,
  networking: `${docs}/docs/networking`,
  mcp: `${docs}/docs/agents/mcp`,
  limits: `${docs}/docs/reference/limits`,
} as const;
export const title = "Bitop Cells — Private microVMs for coding agents";
export const description =
  "Give a local coding agent an on-demand microVM in an opt-in pilot, isolated by default with optional public HTTPS on approved runners, or run a pinned project as a supported task.";
