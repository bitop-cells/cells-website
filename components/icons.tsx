const paths = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  external: "M5 19 19 5M6 5h13v13",
  clock: "M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  box: "m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10",
  report: "M5 3h10l4 4v14H5zM9 11h6M9 15h4",
  check: "m4 12 5 5L20 6",
  pause: "M7 5v14M17 5v14",
  play: "M6 3v18l14-9Z",
  replay: "M4 10a8 8 0 1 1 1 7M4 4v6h6",
  plus: "M4 12h16M12 4v16",
  menu: "M3 8h18M3 16h18",
  close: "M5 5l14 14M19 5 5 19",
};
export function Icon({
  name,
  size = 18,
}: {
  name: keyof typeof paths;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="Bitop Cells home">
      <img src="/mark.svg" alt="" width="32" height="32" />
      Bitop Cells
    </a>
  );
}
