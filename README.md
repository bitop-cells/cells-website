# Bitop Cells website

Bitop Cells runs on your own hardware. Start with [Install Bitop Cells](https://docs.cells.bitop.dev/docs/operators/installation) and [Register a worker](https://docs.cells.bitop.dev/docs/operators/hosts). The website is optional.

The static product site for [cells.bitop.dev](https://cells.bitop.dev). The animated walkthrough follows a coding agent launching two Cells, connecting services, reconnecting and releasing the machines. The workspace captures use the released portal with fictional assignments and connection counts. The site makes no calls to a controller or signed-in workspace.

## Work locally

Use Node 22. Run `./check` to install locked dependencies, type-check, generate the static export and verify the links and script policy. Run `npm run dev` for local editing. To exercise the export offline, install Python Playwright and Chrome, then run `npm test`. Set `CAPTURES` to an output directory to save review screenshots.

- Edit the page in `app/page.tsx`, the playback controls in `components/example.tsx`, the animated diagram in `components/flow-scene.tsx` and `app/flow.css`, and the hero illustration in `public/machine.svg`.
- Configure the documentation destination in `lib/site.ts`. Keep sign-in links off the product site. The [documentation](https://github.com/bitop-cells/cells-docs/tree/main/site) and [portal](https://github.com/bitop-cells/cells-web) have separate deployments.
- The walkthrough separates the agent computer from the controller and worker. Keyboard controls and reduced motion present the same five steps. Its artwork, fonts and sample workspace images are bundled locally.

## Package

Run `docker build -t cells-website:local .`. The image serves `out/` with nginx on port 8080 as UID 101. Use a read-only root with a writable tmpfs at `/tmp`. Probe `/healthz`. The export check generates `build/security-headers.conf` from the inline script hashes for that exact build. Package both together.

CI verifies changes. Deployment is separate.
