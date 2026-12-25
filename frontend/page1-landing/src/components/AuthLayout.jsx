import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import { cobbles, houses, plate, stall, sun } from "../market/square";
import createStage from "../market/stage";

const colors = { ink: "#ffffff", ground: "#4632e0", accent: "#ff9f43" };

function drawStall(panel) {
  const stage = createStage(panel);
  stage.measure((W, H) => {
    if (W < 200) return; // Hidden on small screens.
    plate(panel.querySelector("canvas"), (c) => {
      const base = H * 0.72, w = Math.min(W * 0.62, H * 0.56);
      sun(c, { x: W * 0.5, y: H * 0.36, r: Math.min(W * 0.2, H * 0.16), ink: colors.accent });
      houses(c, { ...colors, x0: 0, x1: W, base, low: H * 0.12, high: H * 0.24, wide: 92, tower: { x: W * 0.86, w: 60, h: H * 0.34 }, seed: 12 });
      cobbles(c, { ...colors, x0: 0, x1: W, top: base, foot: H * 1.02, rows: 7, small: 14, big: 70 });
      stall(c, { ...colors, x: W * 0.5, y: H * 0.93, w });
    });
  });
  return stage.dispose;
}

export default function AuthLayout({ title, children }) {
  const panel = useRef(null);
  useEffect(() => drawStall(panel.current), []);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-[var(--gutter)] py-6 lg:px-12">
        <Link to="/" className="self-start"><img src={logo} alt="flipearn home" className="h-10" /></Link>
        <div className="mx-auto my-auto w-full max-w-[420px] py-10">
          <h1 className="heading mb-7">{title}</h1>
          {children}
        </div>
      </div>
      <div ref={panel} className="auth-panel hidden lg:block"><canvas aria-hidden="true" /></div>
    </div>
  );
}
