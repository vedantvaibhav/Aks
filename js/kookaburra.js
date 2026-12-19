(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const watchReels = 'IntersectionObserver' in window;
  const reelObserver = watchReels ? new IntersectionObserver(entries => {
    for (const { target: card, intersectionRatio } of entries) {
      const video = card.querySelector('video');
      if (intersectionRatio >= .55) {
        if (!video.hasAttribute('src')) loadReel(video);
        else if (card.dataset.resume === 'true') video.play().catch(() => {});
      } else if (video.hasAttribute('src')) {
        card.dataset.resume = String(!video.paused || (video.autoplay && video.readyState < 2));
        video.autoplay = false;
        video.pause();
      }
    }
  }, { threshold: .55 }) : null;

  function loadReel(video) {
    video.preload = 'auto';
    video.autoplay = !motion.matches;
    video.muted = true;
    video.src = video.dataset.src;
    video.hidden = false;
    video.nextElementSibling.hidden = true;
  }

  for (const card of document.querySelectorAll('[data-kb-reel]')) {
    const video = card.querySelector('video');
    video.addEventListener('error', () => {
      video.hidden = true;
      video.nextElementSibling.hidden = false;
    });
    if (reelObserver) reelObserver.observe(card);
    else loadReel(video);
  }

  const demo = document.querySelector('[data-store-demo]');
  if (!demo || motion.matches || !('IntersectionObserver' in window)) return;
  const toggle = demo.querySelector('button');
  let userPaused = false;
  let visible = false;
  const sync = () => demo.classList.toggle('kb-tour-paused', userPaused || !visible);
  demo.classList.add('kb-awaiting');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    toggle.textContent = userPaused ? 'Play walkthrough' : 'Pause walkthrough';
    sync();
  });
  const tourObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      demo.classList.remove('kb-awaiting');
      demo.classList.add('kb-tour-ready');
    }
    sync();
  }, { threshold: .25 });
  tourObserver.observe(demo);
})();
