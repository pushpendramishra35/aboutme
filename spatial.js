// Progressive motion: the content and links work without this script.
(() => {
  "use strict";
  const root = document.documentElement;
  const button = document.getElementById("motion-toggle");
  const stage = document.querySelector(".spatial-stage");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let paused = false;
  let frame = 0;

  function resetTilt() {
    if (!stage) return;
    stage.style.removeProperty("--tilt-x");
    stage.style.removeProperty("--tilt-y");
  }

  function applyMotion() {
    const stopped = reduced.matches || paused;
    root.dataset.motion = stopped ? "off" : "on";
    if (button) {
      button.disabled = reduced.matches;
      button.setAttribute("aria-pressed", String(stopped));
      const label = reduced.matches
        ? "Animations paused by system preference"
        : stopped
          ? "Resume animations"
          : "Pause animations";
      button.setAttribute("aria-label", label);
      button.title = label;
      button.textContent = stopped ? "▷" : "Ⅱ";
    }
    if (stopped) {
      cancelAnimationFrame(frame);
      resetTilt();
    }
  }

  button?.addEventListener("click", () => {
    paused = !paused;
    applyMotion();
  });
  reduced.addEventListener("change", applyMotion);
  finePointer.addEventListener("change", resetTilt);
  stage?.addEventListener("pointermove", (event) => {
    if (root.dataset.motion !== "on" || !finePointer.matches) return;
    const rect = stage.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 5;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -4;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      stage.style.setProperty("--tilt-x", `${y.toFixed(2)}deg`);
      stage.style.setProperty("--tilt-y", `${x.toFixed(2)}deg`);
    });
  });
  stage?.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    resetTilt();
  });
  applyMotion();
})();
