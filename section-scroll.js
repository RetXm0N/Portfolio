(() => {
  const sections = [...document.querySelectorAll('.section-scroll #main > section')];
  if (sections.length < 2) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const edgeTolerance = 2;
  const wheelQuietTime = 180;
  const transitionTimeout = 1000;
  let destination = null;
  let startedAt = 0;
  let lastWheelAt = 0;

  window.addEventListener('wheel', event => {
    if (
      event.defaultPrevented || event.ctrlKey || event.shiftKey ||
      Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
      document.fullscreenElement || document.documentElement.classList.contains('tuk-player-expanded') ||
      document.body.classList.contains('nav-open') ||
      document.body.classList.contains('project-transitioning')
    ) return;

    const now = performance.now();
    const scrollY = window.scrollY;
    if (destination !== null) {
      const moving = Math.abs(scrollY - destination) > edgeTolerance && now - startedAt < transitionTimeout;
      const sameGesture = now - lastWheelAt < wheelQuietTime;
      lastWheelAt = now;
      if (moving || sameGesture) {
        event.preventDefault();
        return;
      }
      destination = null;
    }

    const direction = Math.sign(event.deltaY);
    const viewportHeight = document.documentElement.clientHeight;
    const bounds = sections.map(section => section.getBoundingClientRect());
    const currentIndex = bounds.findLastIndex(section => section.top <= edgeTolerance);
    const current = bounds[currentIndex];
    const next = bounds[currentIndex + direction];
    if (!current || !next) return;

    const currentSection = sections[currentIndex];
    if (currentSection.contains(event.target) && getComputedStyle(currentSection).overflowY === 'auto') {
      const maxInnerScroll = currentSection.scrollHeight - currentSection.clientHeight;
      const innerScrollRemaining = direction > 0
        ? maxInnerScroll - currentSection.scrollTop
        : currentSection.scrollTop;
      if (innerScrollRemaining > edgeTolerance) return;
    }

    // Let longer sections scroll naturally until their content has passed through the viewport.
    if (direction > 0 && current.bottom > viewportHeight + edgeTolerance) return;
    if (direction < 0 && current.top < -edgeTolerance) return;

    event.preventDefault();
    const nextEdge = direction < 0 ? Math.max(next.top, next.bottom - viewportHeight) : next.top;
    const maxScroll = document.documentElement.scrollHeight - viewportHeight;
    destination = Math.round(Math.min(maxScroll, Math.max(0, scrollY + nextEdge)));
    startedAt = lastWheelAt = now;
    window.scrollTo({ top: destination, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }, { passive: false });
})();
