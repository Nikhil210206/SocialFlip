/* Runs a canvas scene inside a React effect: redraws on resize, animates only while on screen.
   Return stage.dispose from the effect. */
export default function createStage(root) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const undo = [];
  let alive = true;

  function measure(draw) {
    let width = 0, height = 0;
    const run = () => { if (alive && root.clientWidth) draw(root.clientWidth, root.clientHeight); };
    const watcher = new ResizeObserver(() => {
      // Phone address bars change the height as you scroll. Small changes are not worth a redraw.
      if (root.clientWidth === width && Math.abs(root.clientHeight - height) < 2) return;
      width = root.clientWidth;
      height = root.clientHeight;
      run();
    });
    watcher.observe(root);
    undo.push(() => watcher.disconnect());
    document.fonts.ready.then(run);
  }

  function animate(step) {
    if (still) return;
    let frame = 0;
    const loop = (time) => { step(time / 1000); frame = requestAnimationFrame(loop); };
    const watcher = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      if (entries[entries.length - 1].isIntersecting) frame = requestAnimationFrame(loop);
    });
    watcher.observe(root);
    undo.push(() => { watcher.disconnect(); cancelAnimationFrame(frame); });
  }

  return { still, measure, animate, dispose: () => { alive = false; undo.forEach((fn) => fn()); } };
}
