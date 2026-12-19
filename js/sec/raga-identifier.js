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
  const listen = document.querySelector('#raga-listen');
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  let player;

  if (AudioContext) {
    listen.hidden = false;
    listen.addEventListener('click', async () => {
      listen.disabled = true;
      try {
        player ??= new AudioContext();
        await player.resume();
        demos.forEach((video) => video.pause());

        const intervals = [0, 2, 4, 7, 9, 7, 4, 2, 0];
        const start = player.currentTime + 0.03;
        const shift = slider.valueAsNumber;
        const phrase = player.createGain();
        phrase.connect(player.destination);

        intervals.forEach((interval, step) => {
          const when = start + step * 0.2;
          const oscillator = player.createOscillator();
          const envelope = player.createGain();
          oscillator.type = 'triangle';
          oscillator.frequency.value = 261.63 * 2 ** ((interval + shift) / 12);
          envelope.gain.setValueAtTime(0, when);
          envelope.gain.linearRampToValueAtTime(0.12, when + 0.018);
          envelope.gain.exponentialRampToValueAtTime(0.001, when + 0.24);
          oscillator.connect(envelope).connect(phrase);
          oscillator.start(when);
          oscillator.stop(when + 0.24);
          oscillator.onended = () => {
            if (step === intervals.length - 1) {
              phrase.disconnect();
              listen.disabled = false;
            }
          };
        });
      } catch {
        listen.textContent = 'Try audio again';
        listen.disabled = false;
      }
    });
  }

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
