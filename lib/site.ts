export const site = "https://cells.bitop.dev";
export const docs = "https://docs.cells.bitop.dev";
export const docsLinks = {
  home: `${docs}/docs`,
  firstCell: `${docs}/docs/first-cell`,
  apps: `${docs}/docs/agents/apps`,
  deployment: `${docs}/docs/operators/deployment`,
  management: `${docs}/docs/operators/management`,
  quickstart: `${docs}/docs/quickstart`,
  myWork: `${docs}/docs/my-work`,
  compute: `${docs}/docs/agents/compute`,
  networking: `${docs}/docs/networking`,
  mcp: `${docs}/docs/agents/mcp`,
  limits: `${docs}/docs/reference/limits`,
} as const;
export const title = "Bitop Cells — Private microVMs for coding agents";
export const description =
  "A private cloud for coding agents. Launch a Linux microVM, test an app and its database, reconnect and manage the fleet.";
