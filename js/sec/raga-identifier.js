(() => {
  const flow = document.querySelector('[data-raga-motion]');
  const pause = flow.querySelector('[data-raga-pause]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;

  function updateMotionPreference() {
    pause.hidden = reducedMotion.matches;
  }

  updateMotionPreference();
  reducedMotion.addEventListener('change', updateMotionPreference);
  pause.addEventListener('click', () => {
    paused = !paused;
    flow.classList.toggle('is-paused', paused);
    pause.textContent = paused ? 'Resume animation' : 'Pause animation';
  });

  const flowObserver = new IntersectionObserver(([entry]) => {
    flow.classList.toggle('is-visible', entry.isIntersecting);
  });
  flowObserver.observe(flow);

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
