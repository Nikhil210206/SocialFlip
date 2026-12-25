import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";
import { cobbles, dice, houses, plate, stall, tram } from "../market/square";
import createStage from "../market/stage";

const ink = "#ffffff", night = "#1a1a1a", accent = "#ff9f43";

function drawNight(root) {
  const stage = createStage(root);
  const [scene, rail] = root.querySelectorAll("canvas");
  let W = 0, length = 0;
  const pose = (time) => {
    const x = stage.still ? W * 0.4 : ((W * 0.4 + length + time * 30) % (W + length + 60)) - length;
    rail.style.transform = `translateX(${x.toFixed(1)}px)`;
  };

  stage.measure((width, H) => {
    W = width;
    const small = W < 700, base = H * 0.74, h = small ? 26 : 44;
    plate(scene, (c) => {
      const r = dice(4);
      c.fillStyle = ink;
      for (let i = 0; i < (small ? 40 : 110); i++) {
        const x = r() * W, y = r() * H * 0.4, k = 0.8 + r() * 1.5;
        c.fillRect(x - k * 1.6, y - 0.5, k * 3.2, 1);
        c.fillRect(x - 0.5, y - k * 1.6, 1, k * 3.2);
      }
      const m = small ? 24 : 42, mx = W * 0.2, my = H * 0.17;
      c.beginPath(); c.arc(mx, my, m, 0, 7); c.fillStyle = accent; c.fill();
      c.beginPath(); c.arc(mx - m * 0.42, my - m * 0.16, m * 0.86, 0, 7); c.fillStyle = night; c.fill();
      houses(c, {
        x0: 0, x1: W, base, low: H * 0.17, high: H * 0.36, wide: small ? 56 : 104,
        tower: { x: W * 0.76, w: small ? 38 : 66, h: H * 0.44 }, ink, ground: night, lit: accent,
      });
      cobbles(c, { x0: 0, x1: W, top: base, foot: H * 1.05, ink, ground: night, rows: 7, small: 14, big: small ? 40 : 70 });
      const n = small ? 3 : 7;
      for (let i = 0; i < n; i++) stall(c, { x: (W * (i + 0.5)) / n, y: H + 2, w: W * (small ? 0.26 : 0.105), ink, ground: night, goods: i, seed: i, stripes: 6 });
    });
    length = h * 3.9;
    Object.assign(rail.style, { width: length + 8 + "px", height: h * 1.75 + "px", top: base - h * 1.68 + "px" });
    plate(rail, (c) => tram(c, { x: 3, y: h * 1.68, h, ink, ground: night, accent, lit: accent }));
    pose(0);
  });
  stage.animate(pose);
  return stage.dispose;
}

// The square from the Home hero, after dark.
export default function Footer() {
  const ref = useRef(null);
  useEffect(() => drawNight(ref.current), []);

  return (
    <footer className="night-footer">
      <div className="shell flex flex-wrap items-start justify-between gap-x-12 gap-y-8 pt-14 sm:pt-20">
        <Link to="/"><img src={logo} alt="flipearn home" className="h-10 brightness-0 invert" /></Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-2 text-lg">
          <Link to="/">Home</Link>
          <Link to="/marketplace">Marketplace</Link>
          <Link to="/sell">Sell an account</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </nav>
      </div>
      <div ref={ref} className="night-square" aria-hidden="true"><canvas /><canvas /></div>
    </footer>
  );
}
