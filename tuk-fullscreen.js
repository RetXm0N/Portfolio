(() => {
  for (const player of document.querySelectorAll('.tuk-installation-player')) {
    const video = player.querySelector('video');
    const title = player.nextElementSibling.textContent;
    const videoToggle = player.querySelector('.tuk-video-toggle');
    const updateVideoToggle = () => {
      const action = video.paused || video.ended ? '재생' : '일시정지';
      videoToggle.setAttribute('aria-label', `${title} ${action}`);
    };

    for (const event of ['play', 'pause', 'ended']) {
      video.addEventListener(event, updateVideoToggle);
    }
    videoToggle.addEventListener('click', () => {
      if (video.paused || video.ended) {
        video.play().catch(updateVideoToggle);
      } else {
        video.pause();
      }
    });
    updateVideoToggle();
    videoToggle.hidden = false;

    if (!document.fullscreenEnabled && typeof video.webkitEnterFullscreen === 'function') continue;

    const button = player.querySelector('.tuk-fullscreen-toggle');
    const isExpanded = () => player.classList.contains('is-expanded');
    const updateButton = () => {
      const fullscreen = document.fullscreenElement === player || isExpanded();
      const action = fullscreen ? '전체화면 닫기' : '전체화면';
      button.setAttribute('aria-label', `${title} ${action}`);
    };
    const setExpanded = expanded => {
      player.classList.toggle('is-expanded', expanded);
      document.documentElement.classList.toggle('tuk-player-expanded', expanded);
      updateButton();
    };

    updateButton();
    button.hidden = false;
    video.controlsList?.add('nofullscreen');
    document.addEventListener('fullscreenchange', updateButton);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isExpanded()) {
        setExpanded(false);
        button.focus({ preventScroll: true });
      }
    });
    button.addEventListener('click', async () => {
      if (isExpanded()) {
        setExpanded(false);
        return;
      }
      if (document.fullscreenElement === player) {
        await document.exitFullscreen();
        return;
      }
      if (document.fullscreenEnabled) {
        try {
          await player.requestFullscreen();
          return;
        } catch {
          // Embedded previews can restrict native fullscreen.
        }
      }
      setExpanded(true);
    });
  }
})();
