const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const preloader = document.getElementById('preloader');
const loaderFill = document.getElementById('loaderFill');
const loaderPercent = document.getElementById('loaderPercent');
const loaderStatus = document.getElementById('loaderStatus');
const loaderMode = document.getElementById('loaderMode');
const loaderBottomStatus = document.getElementById('loaderBottomStatus');
const startLoading = document.getElementById('startLoading');
const loaderVideo = document.getElementById('heroVideo');
const siteSong = document.getElementById('siteSong');
const songStartTime = 64;

let loaderStarted = false;
let audioPlaybackFailed = false;

function startSongAtIntro() {
  if (!siteSong) return false;
  if (siteSong.readyState >= 1 && Number.isFinite(siteSong.duration)) {
    siteSong.currentTime = siteSong.duration > songStartTime ? songStartTime : 0;
  }
  siteSong.muted = false;
  siteSong.volume = 1;
  const playRequest = siteSong.play();
  if (playRequest && typeof playRequest.then === 'function') {
    playRequest.catch(() => {
      audioPlaybackFailed = true;
      const retry = document.createElement('button');
      retry.textContent = 'Play music';
      retry.className = 'preloader__start';
      retry.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:101;min-width:0;margin:0';
      document.body.appendChild(retry);
      retry.addEventListener('click', () => {
        siteSong.muted = false;
        siteSong.play().then(() => { audioPlaybackFailed = false; retry.remove(); }).catch(() => { retry.textContent = 'Retry music'; });
      });
    });
  }
  return true;
}

if (siteSong) {
  siteSong.addEventListener('ended', () => {
    siteSong.currentTime = siteSong.duration > songStartTime ? songStartTime : 0;
    const restartRequest = siteSong.play();
    if (restartRequest && typeof restartRequest.catch === 'function') {
      restartRequest.catch(() => { audioPlaybackFailed = true; });
    }
  });
}

if (preloader) {
  let loaderReady = document.readyState === 'complete';
  const setReady = () => { loaderReady = true; };
  window.addEventListener('load', setReady, { once: true });
  if (loaderVideo) loaderVideo.addEventListener('canplay', setReady, { once: true });

  const setStartReady = () => {
    if (startLoading) startLoading.disabled = false;
    if (loaderStatus) loaderStatus.textContent = 'Ready when you are.';
  };

  const setAudioUnavailable = () => {
    if (startLoading) startLoading.disabled = false;
    if (loaderStatus) loaderStatus.textContent = 'Song unavailable — loading still works.';
  };

  if (siteSong) {
    siteSong.addEventListener('loadedmetadata', setStartReady, { once: true });
    siteSong.addEventListener('error', setAudioUnavailable, { once: true });
    siteSong.querySelector('source')?.addEventListener('error', setAudioUnavailable, { once: true });
    if (siteSong.readyState >= 1 && Number.isFinite(siteSong.duration)) setStartReady();
    else siteSong.load();
  } else {
    setStartReady();
  }

  const beginLoading = () => {
    if (loaderStarted) return;
    loaderStarted = true;
    if (startLoading) startLoading.disabled = true;
    preloader.classList.add('is-started');
    if (loaderMode) loaderMode.textContent = 'INITIALIZING';
    if (loaderBottomStatus) loaderBottomStatus.textContent = 'Loading ideas into motion  ✳';

    // The click both grants audio permission and starts the visual loading sequence.
    if (!startSongAtIntro()) audioPlaybackFailed = true;
    const loaderStart = performance.now();
    let displayedProgress = 0;
    let loaderFinished = false;

    const loaderTimer = window.setInterval(() => {
      const elapsed = performance.now() - loaderStart;
      const target = loaderReady && elapsed > 1250 ? 100 : Math.min(94, Math.floor(elapsed / 22));
      displayedProgress = Math.max(displayedProgress, target);
      if (elapsed > 3800) displayedProgress = 100;

      loaderFill.style.width = displayedProgress + '%';
      loaderPercent.textContent = String(displayedProgress).padStart(2, '0') + '%';

      if (audioPlaybackFailed) loaderStatus.textContent = 'Continuing without music…';
      else if (displayedProgress < 28) loaderStatus.textContent = 'Booting the environment…';
      else if (displayedProgress < 58) loaderStatus.textContent = 'Mapping ideas to code…';
      else if (displayedProgress < 88) loaderStatus.textContent = 'Bringing the film into focus…';
      else loaderStatus.textContent = 'Opening the next frame…';

      if (displayedProgress >= 100 && elapsed > 1350 && !loaderFinished) {
        loaderFinished = true;
        window.clearInterval(loaderTimer);
        loaderStatus.textContent = 'Ready';
        preloader.classList.add('is-leaving');
        document.body.classList.remove('is-loading');
        window.setTimeout(() => preloader.remove(), 1200);
      }
    }, 35);
  };

  if (startLoading) startLoading.addEventListener('click', beginLoading);
}

const revealItems = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const aboutSection = document.querySelector('.about');
const typeParagraph = document.querySelector('[data-type-scroll]');
let typeChars = [];
let typedCount = 0;

if (typeParagraph) {
  const fullText = typeParagraph.textContent.trim();
  typeParagraph.setAttribute('aria-label', fullText);
  const visual = document.createElement('span');
  visual.className = 'type-visual';
  visual.setAttribute('aria-hidden', 'true');
  const fragment = document.createDocumentFragment();

  Array.from(fullText).forEach((character) => {
    if (character === ' ') {
      fragment.appendChild(document.createTextNode(' '));
      return;
    }
    const letter = document.createElement('span');
    letter.className = 'type-char';
    letter.textContent = character;
    typeChars.push(letter);
    fragment.appendChild(letter);
  });

  visual.appendChild(fragment);
  typeParagraph.textContent = '';
  typeParagraph.appendChild(visual);
}

const hero = document.querySelector('.hero');
const heroMedia = document.getElementById('heroMedia');
const heroVideo = document.getElementById('heroVideo');
const motionToggle = document.getElementById('motionToggle');
const motionLabel = document.getElementById('motionLabel');
const motionIcon = document.querySelector('.motion-control__icon');
const progressBar = document.getElementById('scrollProgress');
const spiralSection = document.querySelector('.spiral-section');
const spiralStage = document.querySelector('.spiral-stage');
const spiralHeading = document.querySelector('.spiral-stage__head');
const spiralPhotos = Array.from(document.querySelectorAll('[data-spiral-photo]'));

let motionPlaying = false;
let backgroundVisible = false;

if (heroVideo) {
  heroVideo.muted = true;
  heroVideo.defaultMuted = true;
  heroVideo.volume = 0;
}

function updateMotionControl() {
  if (!motionToggle) return;
  const label = motionPlaying ? 'Pause video' : 'Play video';
  motionLabel.textContent = label;
  motionToggle.setAttribute('aria-label', label + ' in the background');
  motionToggle.setAttribute('aria-pressed', String(motionPlaying));
  motionIcon.textContent = motionPlaying ? 'Ⅱ' : '▶';
}

function playBackgroundVideo() {
  if (!heroVideo) return;
  motionPlaying = true;
  updateMotionControl();
  if (!backgroundVisible) return;
  heroVideo.muted = true;
  heroVideo.volume = 0;
  heroVideo.play().catch(() => {
    motionPlaying = false;
    updateMotionControl();
  });
}

function pauseBackgroundVideo() {
  motionPlaying = false;
  if (heroVideo) heroVideo.pause();
  updateMotionControl();
}

if (hero && heroVideo && heroMedia) {
  const backgroundAreas = [hero, aboutSection, spiralSection].filter(Boolean);
  const visibleBackgroundAreas = new Set();

  const backdropObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleBackgroundAreas.add(entry.target);
      else visibleBackgroundAreas.delete(entry.target);
    });

    backgroundVisible = visibleBackgroundAreas.size > 0;
    heroMedia.classList.toggle('is-visible', backgroundVisible);
    if (backgroundVisible && motionPlaying) {
      heroVideo.muted = true;
      heroVideo.volume = 0;
      heroVideo.play().catch(() => {});
    } else {
      heroVideo.pause();
    }
  }, { threshold: 0.01 });

  backgroundAreas.forEach((area) => backdropObserver.observe(area));
  heroVideo.addEventListener('loadeddata', () => {
    if (motionPlaying && backgroundVisible) heroVideo.play().catch(() => {});
  }, { once: true });

  playBackgroundVideo();
  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      if (motionPlaying) pauseBackgroundVideo();
      else playBackgroundVideo();
    });
  }
}

const spiralDestinations = [
  [-0.34, -0.13], [-0.18, -0.27], [0.02, -0.24],
  [0.21, -0.25], [0.36, -0.06], [0.06, 0.25]
];

function mixColor(start, end, amount) {
  const from = start.match(/[a-f\d]{2}/gi).map((value) => parseInt(value, 16));
  const to = end.match(/[a-f\d]{2}/gi).map((value) => parseInt(value, 16));
  const mixed = from.map((value, index) => Math.round(value + (to[index] - value) * amount));
  return 'rgb(' + mixed.join(', ') + ')';
}

function updateSpiral(scrollPosition = window.scrollY) {
  if (!spiralSection || !spiralStage || spiralPhotos.length === 0) return;
  const bounds = spiralSection.getBoundingClientRect();
  const total = Math.max(1, spiralSection.offsetHeight - window.innerHeight);
  const sectionTop = bounds.top + window.scrollY - scrollPosition;
  const progress = clamp(-sectionTop / total, 0, 1);

  const paperProgress = clamp(progress / 0.2, 0, 1);
  const photoProgress = clamp((progress - 0.22) / 0.78, 0, 1);
  const photoReveal = clamp((progress - 0.2) / 0.07, 0, 1);
  spiralStage.style.setProperty('--spiral-paper-progress', paperProgress.toFixed(3));
  spiralStage.style.color = mixColor('#eeeae1', '#20201f', paperProgress);

  const headingReveal = clamp(progress / 0.1, 0, 1);
  if (spiralHeading) {
    spiralHeading.style.opacity = String(headingReveal);
    spiralHeading.style.transform = 'translateY(' + ((1 - headingReveal) * 16).toFixed(1) + 'px)';
  }

  const stageBounds = spiralStage.getBoundingClientRect();
  const width = stageBounds.width;
  const height = stageBounds.height;
  const compact = window.innerWidth < 520;
  const travel = clamp(photoProgress / 0.76, 0, 1);
  const orbit = photoProgress * Math.PI * 3.4;

  spiralPhotos.forEach((photo, index) => {
    const angle = orbit + (index / spiralPhotos.length) * Math.PI * 2 - Math.PI / 2;
    const startX = Math.cos(angle) * width * (compact ? 0.39 : 0.41);
    const startY = Math.sin(angle) * height * (compact ? 0.32 : 0.36);
    const radiusEase = 1 - travel * 0.46;
    const spiralX = startX * radiusEase;
    const spiralY = startY * radiusEase;
    let destinationX = spiralDestinations[index][0];
    let destinationY = spiralDestinations[index][1];

    if (compact) {
      const column = index % 3;
      const row = Math.floor(index / 3);
      destinationX = (column - 1) * 0.29;
      destinationY = row === 0 ? -0.12 : 0.18;
    }

    const settle = clamp((photoProgress - 0.63) / 0.37, 0, 1);
    const eased = settle * settle * (3 - 2 * settle);
    const x = spiralX + (destinationX * width - spiralX) * eased;
    const y = spiralY + (destinationY * height - spiralY) * eased;
    const startRotation = Math.sin(angle * 1.3) * 18 + (index % 2 ? 10 : -10);
    const endRotation = (index % 2 ? 2.5 : -2.5) + (index - 2.5) * 0.45;
    const rotation = startRotation * (1 - eased) + endRotation * eased;
    const scale = (0.72 + photoProgress * 0.28) * (compact ? 0.95 : 1);
    const opacity = photoReveal * (0.68 + photoProgress * 0.32);

    photo.style.transform = 'translate3d(calc(-50% + ' + x.toFixed(1) + 'px), calc(-50% + ' + y.toFixed(1) + 'px), 0) rotate(' + rotation.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
    photo.style.opacity = String(opacity);
    photo.style.zIndex = String(10 + Math.round(Math.sin(angle) * 4) + index);
  });
}

let scrollFrame = 0;
let visualScrollY = window.scrollY;
let wheelTargetY = window.scrollY;
let wheelFrame = 0;

function updateScrollEffects() {
  scrollFrame = 0;
  const targetVisualScrollY = window.scrollY;
  visualScrollY += (targetVisualScrollY - visualScrollY) * 0.22;
  if (Math.abs(targetVisualScrollY - visualScrollY) < 0.6) visualScrollY = targetVisualScrollY;

  const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pageProgress = totalScroll > 0 ? visualScrollY / totalScroll : 0;
  if (progressBar) progressBar.style.width = (pageProgress * 100).toFixed(2) + '%';

  if (hero) {
    const heroBounds = hero.getBoundingClientRect();
    const heroTop = heroBounds.top + window.scrollY - visualScrollY;
    const progress = clamp(-heroTop / Math.max(1, hero.offsetHeight), 0, 1);
    hero.style.setProperty('--hero-shift', (progress * 35).toFixed(1) + 'px');
    hero.style.setProperty('--hero-opacity', String(1 - progress * 0.8));
  }

  updateSpiral(visualScrollY);

  if (typeParagraph && aboutSection && typeChars.length) {
    const bounds = aboutSection.getBoundingClientRect();
    const aboutTop = bounds.top + window.scrollY - visualScrollY;
    const start = window.innerHeight * 0.76;
    const end = -aboutSection.offsetHeight + window.innerHeight * 0.28;
    const progress = clamp((start - aboutTop) / (start - end), 0, 1);
    const nextCount = Math.floor(progress * typeChars.length);

    if (nextCount !== typedCount) {
      const low = Math.min(typedCount, nextCount);
      const high = Math.max(typedCount, nextCount);
      for (let index = low; index < high; index += 1) {
        typeChars[index].classList.toggle('is-typed', nextCount > typedCount);
      }
      if (typedCount > 0) typeChars[typedCount - 1].classList.remove('is-cursor');
      typedCount = nextCount;
      if (typedCount > 0) typeChars[typedCount - 1].classList.add('is-cursor');
    }
  }

  if (Math.abs(targetVisualScrollY - visualScrollY) >= 0.6 && !scrollFrame) {
    scrollFrame = requestAnimationFrame(updateScrollEffects);
  }
}

function requestScrollUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollEffects);
}

function animateWheelScroll() {
  const root = document.documentElement;
  const maximum = Math.max(0, root.scrollHeight - window.innerHeight);
  wheelTargetY = clamp(wheelTargetY, 0, maximum);
  const current = window.scrollY;
  const difference = wheelTargetY - current;

  if (Math.abs(difference) < 0.75) {
    root.scrollTop = wheelTargetY;
    wheelFrame = 0;
    requestScrollUpdate();
    return;
  }

  root.scrollTop = current + difference * 0.105;
  wheelFrame = requestAnimationFrame(animateWheelScroll);
}

function startSmoothScroll(destination) {
  const maximum = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  if (!wheelFrame) wheelTargetY = window.scrollY;
  wheelTargetY = clamp(destination, 0, maximum);
  if (!wheelFrame) wheelFrame = requestAnimationFrame(animateWheelScroll);
}

function cancelSmoothScroll() {
  if (wheelFrame) cancelAnimationFrame(wheelFrame);
  wheelFrame = 0;
  wheelTargetY = window.scrollY;
}

function onWheel(event) {
  if (reduceMotion || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const target = event.target instanceof Element ? event.target : null;
  if (target && target.closest('input, textarea, select, [contenteditable="true"], .interest-list')) return;

  event.preventDefault();
  let delta = event.deltaY;
  if (event.deltaMode === 1) delta *= 16;
  else if (event.deltaMode === 2) delta *= window.innerHeight;

  const maximum = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  if (!wheelFrame) wheelTargetY = window.scrollY;
  wheelTargetY = clamp(wheelTargetY + delta, 0, maximum);
  if (!wheelFrame) wheelFrame = requestAnimationFrame(animateWheelScroll);
}

document.addEventListener('wheel', onWheel, { passive: false });
window.addEventListener('pointerdown', cancelSmoothScroll, { passive: true });
window.addEventListener('touchstart', cancelSmoothScroll, { passive: true });
document.addEventListener('keydown', (event) => {
  if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) {
    cancelSmoothScroll();
  }
});

document.addEventListener('click', (event) => {
  const origin = event.target instanceof Element ? event.target : null;
  const link = origin && origin.closest('a[href^="#"]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
  if (!target) return;
  event.preventDefault();
  if (window.location.hash !== link.hash) {
    try { window.history.pushState(null, '', link.hash); } catch (_) {}
  }
  if (reduceMotion) target.scrollIntoView();
  else startSmoothScroll(window.scrollY + target.getBoundingClientRect().top);
});

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate, { passive: true });
window.addEventListener('load', requestScrollUpdate, { once: true });
requestScrollUpdate();