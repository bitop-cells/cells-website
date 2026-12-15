export const site = "https://cells.bitop.dev";
export const docs = "https://docs.cells.bitop.dev";
export const source = "https://github.com/bitop-cells/cells-docs";
export const docsLinks = {
  home: `${docs}/docs`,
  installation: `${docs}/docs/operators/installation`,
  hosts: `${docs}/docs/operators/hosts`,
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
export const title = "Bitop Cells — A self-hosted cloud for coding agents";
export const description =
  "Run Bitop Cells on your own Linux servers. Register a KVM host and let your coding agent launch private Firecracker microVMs through MCP.";
