(() => {
  const panels = [...document.querySelectorAll('.screen-list > .screen > .screen-comparison')]
    .map((details) => ({
      details,
      screen: details.parentElement,
      summary: details.querySelector('summary'),
    }));
  const revealed = new WeakSet();
  let frame;
  panels.forEach(({ details, summary }) => {
    summary.addEventListener('click', () => revealed.add(details));
  });

  function openPanel(panel, keepPosition) {
    if (panel.details.open) return;
    if (!keepPosition) {
      panel.details.open = true;
      return;
    }

    // Change the height and offset the viewport before the next paint.
    const { details } = panel;
    const root = document.documentElement;
    const previousHeight = details.getBoundingClientRect().height;
    root.classList.add('comparison-scroll-compensating');
    details.classList.add('comparison-snap');
    details.open = true;
    const delta = details.getBoundingClientRect().height - previousHeight;
    if (delta) window.scrollBy({ top: delta, behavior: 'instant' });
    window.requestAnimationFrame(() => {
      details.classList.remove('comparison-snap');
      root.classList.remove('comparison-scroll-compensating');
    });
  }

  function update() {
    frame = undefined;
    const height = window.innerHeight;
    const next = panels.find(({ screen, summary }, index) => {
      const following = panels[index + 1];
      return summary.getBoundingClientRect().top <= height * .7
        && screen.getBoundingClientRect().bottom > height * .35
        && (!following || following.screen.getBoundingClientRect().top > height * .5);
    }) ?? null;

    if (!next || revealed.has(next.details)) return;
    revealed.add(next.details);
    openPanel(next, next.summary.getBoundingClientRect().bottom <= 0);
  }

  function scheduleUpdate() {
    if (frame === undefined) frame = window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate, { once: true });
  scheduleUpdate();
})();
