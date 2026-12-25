import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { cobbles, pigeon, plate, stall } from "../market/square";
import createStage from "../market/stage";

const colors = { ink: "#1a1a1a", ground: "#ffffff", accent: "#ff9f43" };

function drawPitch(canvas) {
  const stage = createStage(canvas);
  stage.measure(() => plate(canvas, (c, W, H) => {
    const w = Math.min(W * 0.72, H * 0.9), foot = H * 0.9;
    cobbles(c, { ...colors, x0: 0, x1: W, top: H * 0.72, foot: H, rows: 5, small: 16, big: 54, seed: 5 });
    stall(c, { ...colors, x: W * 0.44, y: foot, w, goods: 2, seed: 6 });
    pigeon(c, { ...colors, x: W * 0.88, y: H * 0.95, s: w * 0.13, flip: -1 });
  }));
  return stage.dispose;
}

const steps = [
  ["Fill in the form", "The handle, the numbers and what you want for it. We never ask for the password."],
  ["Somebody checks it", "They look at who owns the account and whether the platform lets it change hands."],
  ["Wait for offers", "When a buyer makes one, it shows up under My listings."],
];

export default function SellingSteps() {
  const ref = useRef(null);
  useEffect(() => drawPitch(ref.current), []);

  return (
    <section aria-labelledby="selling" className="grid items-center gap-x-16 gap-y-10 pt-24 sm:pt-32 lg:grid-cols-[1.1fr_1fr]">
      <canvas ref={ref} aria-hidden="true" className="order-last aspect-[6/5] w-full lg:order-first" />
      <div>
        <h2 id="selling" className="heading">Got one to sell?</h2>
        <ol className="mt-8 space-y-6">
          {steps.map(([title, text], index) => (
            <li key={title} className="flex gap-5">
              <span aria-hidden="true" className="w-7 shrink-0 font-sign text-[52px] leading-[0.9] text-accent">{index + 1}</span>
              <div>
                <h3 className="text-xl font-medium">{title}</h3>
                <p className="max-w-[40ch] text-lg text-ink/75">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <Link to="/sell" className="cut-button mt-9 h-12">List an account</Link>
      </div>
    </section>
  );
}
