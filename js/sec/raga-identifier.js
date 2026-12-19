(() => {
  const motion = document.querySelector('[data-raga-motion]');
  const replay = motion.querySelector('[data-raga-replay]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function playFlow() {
    motion.classList.remove('is-flowing');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!reducedMotion.matches) motion.classList.add('is-flowing');
      });
    });
  }

  function updateMotionPreference() {
    replay.hidden = reducedMotion.matches;
    if (reducedMotion.matches) motion.classList.remove('is-flowing');
  }

  updateMotionPreference();
  reducedMotion.addEventListener('change', updateMotionPreference);
  replay.addEventListener('click', playFlow);

  const flowObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    playFlow();
    flowObserver.disconnect();
  }, { threshold: 0.25 });
  flowObserver.observe(motion);

  const slider = document.querySelector('#raga-shift');
  const dial = document.querySelector('.raga-dial');
  const shiftValue = document.querySelector('#raga-shift-value');

  function transpose() {
    const shift = slider.valueAsNumber;
    dial.style.setProperty('--shift', `${shift * 30}deg`);
    shiftValue.value = `${shift} ${shift === 1 ? 'semitone' : 'semitones'}`;
  }

  slider.closest('label').hidden = false;
  slider.addEventListener('input', transpose);
  transpose();

  const demos = document.querySelectorAll('.raga-clip video');
  demos.forEach((video) => {
    video.addEventListener('play', () => {
      demos.forEach((other) => {
        if (other !== video) other.pause();
      });
    });
    video.addEventListener('error', () => {
      video.closest('.raga-clip').classList.add('has-media-error');
    });
  });
})();
