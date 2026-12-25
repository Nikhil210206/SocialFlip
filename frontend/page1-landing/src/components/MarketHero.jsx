import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { bunting, cloud, cobbles, houses, pigeon, plate, stall, sun, tram } from "../market/square";
import createStage from "../market/stage";
import Script from "./Script";

const colors = { ink: "#ffffff", ground: "#4632e0", accent: "#ff9f43" };

function place(canvas, x, y, width, height, draw) {
  Object.assign(canvas.style, { left: x + "px", top: y + "px", width: width + "px", height: height + "px" });
  plate(canvas, draw);
}

function drawSquare(root) {
  const stage = createStage(root);
  const layer = Object.fromEntries([...root.querySelectorAll("canvas")].map((canvas) => [canvas.dataset.layer, canvas]));
  const { ink, ground, accent } = colors;
  let W = 0, tramLength = 0;

  function pose(time) {
    const scrolled = Math.max(0, window.scrollY);
    const x = stage.still ? W * 0.4 : ((W * 0.42 + tramLength + time * 28) % (W + tramLength + 80)) - tramLength;
    layer.tram.style.transform = `translateX(${x.toFixed(1)}px)`;
    // The sun sets behind the houses as you scroll.
    layer.sun.style.transform = `translateY(${(scrolled * 0.3).toFixed(1)}px) rotate(${(time * 1.4).toFixed(2)}deg)`;
    layer.cloudLeft.style.transform = `translateX(${(Math.sin(time / 9) * 12).toFixed(1)}px)`;
    layer.cloudRight.style.transform = `translateX(${(Math.sin(time / 12 + 1) * 12).toFixed(1)}px)`;
  }

  stage.measure((width, H) => {
    W = width;
    const small = W < 700, base = H * 0.81;

    const r = small ? W * 0.2 : Math.min(H * 0.17, W * 0.12), box = r * 3.3;
    place(layer.sun, W * (small ? 0.32 : 0.22) - box / 2, H * (small ? 0.69 : 0.6) - box / 2, box, box,
      (c) => sun(c, { x: box / 2, y: box / 2, r, ink: accent }));

    const clouds = small
      ? [[layer.cloudLeft, 0.8, 0.165, 84, 3], [layer.cloudRight, 0.95, 0.62, 76, 9]]
      : [[layer.cloudLeft, 0.13, 0.33, Math.min(190, W * 0.15), 3], [layer.cloudRight, 0.88, 0.31, Math.min(170, W * 0.14), 9]];
    for (const [canvas, x, y, w, seed] of clouds) {
      place(canvas, W * x - w * 0.6, H * y - w * 0.5, w * 1.2, w * 0.6,
        (c) => cloud(c, { x: w * 0.6, y: w * 0.5, w, ink, ground, seed }));
    }

    place(layer.town, 0, 0, W, H, (c) => {
      if (!small) {
        const flags = { sag: H * 0.07, n: 11, size: 26, ink, ground, accent };
        bunting(c, { ...flags, x0: -10, y0: H * 0.14, x1: W * 0.33, y1: 72 });
        bunting(c, { ...flags, x0: W * 0.67, y0: 72, x1: W + 10, y1: H * 0.14 });
      }
      houses(c, {
        x0: 0, x1: W, base, low: H * (small ? 0.07 : 0.09), high: H * (small ? 0.13 : 0.19), wide: small ? 54 : 96,
        tower: { x: W * (small ? 0.8 : 0.79), w: small ? 34 : 62, h: H * (small ? 0.16 : 0.33) }, ink, ground,
      });
    });

    const h = small ? 30 : 46;
    tramLength = h * 3.9;
    place(layer.tram, 0, base - h * 1.68, tramLength + 8, h * 1.75, (c) => tram(c, { x: 3, y: h * 1.68, h, ink, ground, accent }));

    const near = small ? W * 0.5 : Math.min(W * 0.29, H * 0.52);
    place(layer.front, 0, 0, W, H, (c) => {
      cobbles(c, { x0: 0, x1: W, top: base, foot: H * 1.02, ink, ground, rows: 7, small: 14, big: small ? 44 : 74 });
      if (!small) for (let i = 0; i < 3; i++) stall(c, { x: W * (0.38 + i * 0.12), y: H * 0.915, w: W * 0.088, ink, ground, accent, goods: i + 1, seed: i + 4, stripes: 6 });
      const s = small ? 26 : 34;
      pigeon(c, { x: W * (small ? 0.47 : 0.29), y: H * 0.93, s, ink, ground });
      if (!small) pigeon(c, { x: W * 0.325, y: H * 0.945, s: s * 1.1, flip: -1, ink, ground });
      stall(c, { x: near * 0.2, y: H + 2, w: near, ink, ground, accent, goods: 0 });
      stall(c, { x: W - near * 0.26, y: H + 2, w: near, ink, ground, accent, goods: 2, seed: 8 });
    });
    pose(0);
  });
  stage.animate(pose);
  return stage.dispose;
}

export default function MarketHero() {
  const ref = useRef(null);
  const navigate = useNavigate();
  useEffect(() => drawSquare(ref.current), []);

  return (
    <section ref={ref} className="market-hero">
      {["sun", "cloudLeft", "cloudRight", "town", "tram", "front"].map((name) => <canvas key={name} data-layer={name} aria-hidden="true" />)}
      <div className="market-title">
        <h1 aria-label="flipearn"><span aria-hidden="true"><Script>flip</Script>EARN</span></h1>
        <p>Social media accounts for sale.</p>
        <form role="search" onSubmit={(event) => {
          event.preventDefault();
          const q = new FormData(event.currentTarget).get("q").trim();
          navigate(q ? "/marketplace?" + new URLSearchParams({ q }) : "/marketplace");
        }}>
          <label htmlFor="home-search" className="sr-only">Search listings</label>
          <input id="home-search" name="q" type="search" maxLength={120} placeholder="Try a name or @handle" />
          <button>Search</button>
        </form>
      </div>
    </section>
  );
}
