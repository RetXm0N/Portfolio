(() => {
  const secondScreen = document.getElementById('overview');
  if (!secondScreen) return;

  const overview = secondScreen.querySelector('.project-overview');
  const descriptionLine = secondScreen.querySelector('[data-skills-anchor]');
  const skills = secondScreen.querySelector('.project-overview-skills');
  const backdrop = document.querySelector('.project-fixed-backdrop');
  const motion = backdrop?.querySelector('video');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let shouldPlay = false;

  motion?.addEventListener('playing', () => backdrop.classList.toggle('is-playing', shouldPlay));

  const positionSkills = () => {
    if (!overview || !descriptionLine || !skills) return;

    if (window.matchMedia('(max-width: 760px)').matches) {
      skills.style.removeProperty('left');
      skills.style.removeProperty('right');
      return;
    }

    const textRange = document.createRange();
    textRange.selectNodeContents(descriptionLine);
    const lineRight = textRange.getBoundingClientRect().right;
    const screenRight = window.innerWidth - 3;
    const targetCenter = lineRight + ((screenRight - lineRight) / 2);
    const overviewLeft = overview.getBoundingClientRect().left;

    skills.style.left = `${targetCenter - overviewLeft}px`;
    skills.style.right = 'auto';
  };

  const updateBackdrop = () => {
    if (!backdrop) return;

    const secondScreenTop = secondScreen.offsetTop;
    const secondScreenHeight = secondScreen.offsetHeight;
    const blurProgress = Math.min(Math.max(window.scrollY / Math.max(secondScreenTop, 1), 0), 1);
    const fadeStart = secondScreenTop + (secondScreenHeight * 0.72);
    const fadeLength = Math.max(secondScreenHeight * 0.28, 1);
    const fadeProgress = Math.min(Math.max((window.scrollY - fadeStart) / fadeLength, 0), 1);

    backdrop.style.setProperty('--project-backdrop-blur', `${(blurProgress * 4).toFixed(2)}px`);
    backdrop.style.setProperty('--project-backdrop-opacity', `${(1 - fadeProgress).toFixed(3)}`);

    if (!motion) return;
    const overviewActive = blurProgress >= 0.98 && window.scrollY < secondScreenTop + secondScreenHeight - 2;
    const play = overviewActive && !document.hidden && !reducedMotion.matches;
    if (play === shouldPlay) return;
    shouldPlay = play;
    if (play) {
      motion.play().catch(() => {});
    } else {
      motion.pause();
      backdrop.classList.remove('is-playing');
      if (motion.currentTime > 0) motion.currentTime = 0;
    }
  };

  positionSkills();
  updateBackdrop();
  window.addEventListener('resize', positionSkills, { passive: true });
  window.addEventListener('resize', updateBackdrop, { passive: true });
  window.addEventListener('scroll', updateBackdrop, { passive: true });
  if (motion) {
    document.addEventListener('visibilitychange', updateBackdrop);
    reducedMotion.addEventListener('change', updateBackdrop);
  }
  document.fonts?.ready.then(positionSkills);
})();
