import { ImageResponse } from "next/og";
import { createElement as h } from "react";

export const runtime = "edge";

export async function GET() {
  const mark = h(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      width: 64,
      height: 64,
      viewBox: "0 0 64 64",
      fill: "none",
    },
    h("rect", { width: 64, height: 64, rx: 16, fill: "#102B46" }),
    h("path", {
      d: "M12 20.5 31.8 10 52 20.5 31.8 31.2 12 20.5Z",
      fill: "#9CE5F1",
    }),
    h("path", {
      d: "M12 27 31.8 37.4 52 27V37.4L31.8 48 12 37.4V27Z",
      fill: "#FFFFFF",
    }),
    h("path", {
      d: "M12 42.2 31.8 52.5 52 42.2",
      stroke: "#9CE5F1",
      strokeWidth: 4,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    }),
  );

  return new ImageResponse(
    h("div", {
      style: {
        width: 64,
        height: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      },
      children: mark,
    }),
    { width: 64, height: 64 },
  );
}
