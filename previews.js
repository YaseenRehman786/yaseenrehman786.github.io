// Start previews only near the viewport; respect reduced motion and keep stills without JavaScript.
(() => {
  const images = [...document.querySelectorAll('img[data-animated-src]')];
  const videos = [...document.querySelectorAll('video[data-preview-video]')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();

  const update = () => {
    images.forEach((image) => {
      const source = !reducedMotion.matches && visible.has(image)
        ? image.dataset.animatedSrc : image.dataset.stillSrc;
      if (image.getAttribute('src') !== source) image.src = source;
    });
    videos.forEach((video) => {
      if (!reducedMotion.matches && visible.has(video)) {
        if (video.paused) video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  };

  if (!(images.length + videos.length) || !('IntersectionObserver' in window)) return;
  reducedMotion.addEventListener('change', update);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    });
    update();
  }, { rootMargin: '120px' });
  [...images, ...videos].forEach((preview) => observer.observe(preview));
  update();
})();
