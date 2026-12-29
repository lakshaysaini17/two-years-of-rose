import './styles.css';
import {
  ANNIVERSARY_ISO,
  ANNIVERSARY_LETTER,
  DICTIONARY_QUIZ,
  PASSCODE,
  PLUSHIE_HUGS,
  POLAROIDS,
  REASONS_24,
} from './data.js';
import { createSongController } from './music.js';
import { mountCelebrationScene } from './celebration3d.js';

const burstLayer = document.getElementById('burst-layer');
const gateScreen = document.getElementById('gate-screen');
const gateCard = gateScreen.querySelector('.gate-card');
const pinDots = Array.from(document.querySelectorAll('.pin-dot'));
const pinFeedback = document.getElementById('pin-feedback');
const hintToggleBtn = document.getElementById('hint-toggle-btn');
const hintText = document.getElementById('hint-text');
const keyButtons = Array.from(document.querySelectorAll('[data-key]'));
const clearKeyBtn = document.getElementById('key-clear');
const backKeyBtn = document.getElementById('key-back');

const experienceShell = document.getElementById('experience-shell');
const headerSecretBadge = document.getElementById('header-secret-badge');
const headerTitle = document.querySelector('.header-title');
const musicToggleBtn = document.getElementById('music-toggle-btn');
const ytDrawerBtn = document.getElementById('yt-drawer-btn');
const ytPlayerDock = document.getElementById('yt-player-dock');
const chapterNav = document.getElementById('chapter-nav');
const chapterPills = Array.from(document.querySelectorAll('[data-chapter]'));
const actSections = Array.from(document.querySelectorAll('.act-section'));

const cntDays = document.getElementById('cnt-days');
const cntHours = document.getElementById('cnt-hours');
const cntMins = document.getElementById('cnt-mins');
const cntSecs = document.getElementById('cnt-secs');

const busterChoices = Array.from(document.querySelectorAll('[data-buster]'));
const busterReveal = document.getElementById('buster-reveal');
const postBusterWrap = document.getElementById('post-buster-wrap');
const quizContainer = document.getElementById('quiz-container');

const celebrationCanvas = document.getElementById('celebration-canvas');
const heartPhotoCaption = document.getElementById('heart-photo-caption');
const toggle3dBtn = document.getElementById('toggle-3d-motion');
const fireworksBtn = document.getElementById('fireworks-btn');
const plushieHugBtn = document.getElementById('plushie-hug-btn');
const plushieMsg = document.getElementById('plushie-msg');

const polaroidTrack = document.getElementById('polaroid-track');
const carouselMarkers = document.getElementById('carousel-markers');
const carouselStatus = document.getElementById('carousel-status');
const carouselPrevBtn = document.querySelector('[data-direction="previous"]');
const carouselNextBtn = document.querySelector('[data-direction="next"]');

const reasonNumEl = document.getElementById('reason-num');
const reasonTagEl = document.getElementById('reason-tag');
const reasonTextEl = document.getElementById('reason-text');
const prevReasonBtn = document.getElementById('prev-reason-btn');
const nextReasonBtn = document.getElementById('next-reason-btn');
const toggleAllReasonsBtn = document.getElementById('toggle-all-reasons-btn');
const allReasonsGrid = document.getElementById('all-reasons-grid');

const envelopeClosed = document.getElementById('envelope-closed');
const openLetterBtn = document.getElementById('open-letter-btn');
const letterPaper = document.getElementById('letter-paper');
const letterGreeting = document.getElementById('letter-greeting');
const letterBody = document.getElementById('letter-body');
const letterSignoff = document.getElementById('letter-signoff');
const letterSignature = document.getElementById('letter-signature');
const finaleCelebrateBtn = document.getElementById('finale-celebrate-btn');
const kissStatus = document.getElementById('kiss-status');

let scene3d = null;
let is3dAutoPlaying = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let enteredPin = '';
let hugIdx = 0;
let currentReasonIdx = 0;

function syncMusicButton(playing, buffering = false) {
  musicToggleBtn.setAttribute('aria-pressed', String(playing));
  if (buffering) {
    musicToggleBtn.textContent = '♪ Loading Song…';
  } else {
    musicToggleBtn.textContent = playing ? '♪ Teri Deewani: On' : '♪ Play Teri Deewani';
  }
}

const song = createSongController('yt-player-slot', ({ isPlaying, isBuffering }) => {
  syncMusicButton(isPlaying, isBuffering);
});

// --- Floating Heart & Bow Particle Burst ---
function spawnBurst(x, y, symbols = ['💗', '🎀', '✨', '🌸'], count = 12) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'burst-particle';
    el.textContent = symbols[i % symbols.length];
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const dist = 50 + Math.random() * 95;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    el.style.setProperty('--dy', `${Math.sin(angle) * dist - 30}px`);
    el.style.setProperty('--rot', `${Math.round((Math.random() - 0.5) * 60)}deg`);
    burstLayer.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }
}

// --- Gate / Passcode Logic (0501) ---
function syncPinDots() {
  pinDots.forEach((dot, idx) => {
    dot.classList.toggle('is-filled', idx < enteredPin.length);
  });
}

function handlePinDigit(digit) {
  if (enteredPin.length >= 4) return;
  enteredPin += digit;
  pinFeedback.textContent = '';
  syncPinDots();

  if (enteredPin.length === 4) {
    if (enteredPin === PASSCODE) {
      pinFeedback.textContent = 'Unlocked! Come see, cutie 💗';
      spawnBurst(window.innerWidth / 2, window.innerHeight / 2, ['💗', '🎀', '🧸', '✨'], 18);
      song.play();
      setTimeout(() => {
        gateScreen.hidden = true;
        experienceShell.hidden = false;
        window.scrollTo(0, 0);
        // Re-trigger play once experience shell is visible on mobile browsers
        song.play();
      }, 360);
    } else {
      pinFeedback.textContent = 'Close, cutie — try your birthday day & month (0501)!';
      gateCard.classList.remove('is-shake');
      void gateCard.offsetWidth;
      gateCard.classList.add('is-shake');
      enteredPin = '';
      setTimeout(syncPinDots, 320);
    }
  }
}

keyButtons.forEach((btn) => {
  btn.addEventListener('click', () => handlePinDigit(btn.dataset.key));
});

clearKeyBtn.addEventListener('click', () => {
  enteredPin = '';
  pinFeedback.textContent = '';
  syncPinDots();
});

backKeyBtn.addEventListener('click', () => {
  enteredPin = enteredPin.slice(0, -1);
  pinFeedback.textContent = '';
  syncPinDots();
});

hintToggleBtn.addEventListener('click', () => {
  const open = hintText.hidden;
  hintText.hidden = !open;
  hintToggleBtn.setAttribute('aria-expanded', String(open));
});

window.addEventListener('keydown', (e) => {
  if (gateScreen.hidden) return;
  if (/^[0-9]$/.test(e.key)) {
    handlePinDigit(e.key);
  } else if (e.key === 'Backspace') {
    enteredPin = enteredPin.slice(0, -1);
    syncPinDots();
  }
});

// --- Song & Mini-Player Controls ---
musicToggleBtn.addEventListener('click', () => {
  const wantsPlay = song.toggle();
  syncMusicButton(wantsPlay, wantsPlay);
});

ytDrawerBtn.addEventListener('click', () => {
  const expanded = ytPlayerDock.classList.toggle('is-expanded');
  ytPlayerDock.classList.toggle('is-compact', !expanded);
  ytDrawerBtn.setAttribute('aria-expanded', String(expanded));
  ytDrawerBtn.textContent = expanded ? 'Hide Video' : 'Video';
});

// --- Live 2-Year Counter ---
function updateCounter() {
  const startMs = new Date(ANNIVERSARY_ISO).getTime();
  const diff = Math.max(0, Date.now() - startMs);
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  cntDays.textContent = String(days);
  cntHours.textContent = String(hours).padStart(2, '0');
  cntMins.textContent = String(mins).padStart(2, '0');
  cntSecs.textContent = String(secs).padStart(2, '0');
}
updateCounter();
setInterval(updateCounter, 1000);

// --- Chapter Navigation ---
function goToChapter(chapterId) {
  actSections.forEach((sec) => {
    const active = sec.id === chapterId;
    sec.hidden = !active;
    sec.classList.toggle('is-active', active);
  });

  chapterPills.forEach((pill) => {
    pill.classList.toggle('is-active', pill.dataset.chapter === chapterId);
  });

  if (chapterId === 'act-celebration') {
    if (!scene3d) {
      scene3d = mountCelebrationScene(celebrationCanvas, POLAROIDS, (photoIdx) => {
        const photo = POLAROIDS[photoIdx];
        if (photo) {
          heartPhotoCaption.textContent = `${photo.date}: ${photo.caption}`;
          song.playSparkleChime();
        }
      });
      scene3d.setAutoPlay(is3dAutoPlaying);
      sync3dMotionBtn();
    }
    scene3d.launchGrandSalute();
    song.playSparkleChime();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

chapterPills.forEach((pill) => {
  pill.addEventListener('click', () => goToChapter(pill.dataset.chapter));
});

document.querySelectorAll('[data-next-chapter]').forEach((btn) => {
  btn.addEventListener('click', () => goToChapter(btn.dataset.nextChapter));
});

// --- Act 1: Date Buster Reveal -> Unlocks 2-Year Header, Counter & Chapters ---
busterChoices.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    busterChoices.forEach((b) => b.classList.remove('is-picked'));
    btn.classList.add('is-picked');
    busterReveal.hidden = false;
    postBusterWrap.hidden = false;
    chapterNav.hidden = false;
    headerSecretBadge.textContent = '2 Years · 30 Dec';
    headerTitle.textContent = 'For Rose 🧸💗';
    document.title = 'For Rose · 2 Years of Us';

    spawnBurst(e.clientX || window.innerWidth / 2, e.clientY || 280, ['🎉', '🎀', '💗', '😂'], 16);
    song.playSparkleChime();
  });
});

function renderDictionaryQuiz() {
  quizContainer.textContent = '';
  DICTIONARY_QUIZ.forEach((item) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'quiz-item';

    const prompt = document.createElement('p');
    prompt.className = 'quiz-prompt';
    prompt.textContent = item.prompt;

    const opts = document.createElement('div');
    opts.className = 'quiz-options';

    const reaction = document.createElement('p');
    reaction.className = 'quiz-reaction';
    reaction.hidden = true;

    item.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.textContent = opt.label;
      btn.addEventListener('click', (e) => {
        opts.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('is-picked'));
        btn.classList.add('is-picked');
        reaction.hidden = false;
        reaction.textContent = opt.isRoseWord
          ? item.reaction
          : `Haha nice try—but we both know in Rose’s heart it’s “${item.options.find((o) => o.isRoseWord).label.replace(/ .*/, '')}”! ${item.reaction}`;
        spawnBurst(e.clientX || window.innerWidth / 2, e.clientY || 320, ['🍓', '💗', '🎀'], 10);
      });
      opts.appendChild(btn);
    });

    wrapper.append(prompt, opts, reaction);
    quizContainer.appendChild(wrapper);
  });
}
renderDictionaryQuiz();

// --- Act 2: 3D Celebration & Plushie ---
function sync3dMotionBtn() {
  toggle3dBtn.textContent = is3dAutoPlaying ? 'Pause' : 'Play';
  toggle3dBtn.setAttribute(
    'aria-label',
    is3dAutoPlaying ? 'Pause 3D heart rotation' : 'Play 3D heart rotation',
  );
}

toggle3dBtn.addEventListener('click', () => {
  is3dAutoPlaying = !is3dAutoPlaying;
  sync3dMotionBtn();
  if (scene3d) scene3d.setAutoPlay(is3dAutoPlaying);
});

fireworksBtn.addEventListener('click', () => {
  if (scene3d) scene3d.launchGrandSalute();
  song.playSparkleChime();
});

plushieHugBtn.addEventListener('click', () => {
  plushieHugBtn.classList.remove('is-squished');
  void plushieHugBtn.offsetWidth;
  plushieHugBtn.classList.add('is-squished');

  plushieMsg.textContent = PLUSHIE_HUGS[hugIdx % PLUSHIE_HUGS.length];
  hugIdx++;

  const rect = plushieHugBtn.getBoundingClientRect();
  spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['🧸', '💗', '🎀', '✨'], 12);
  song.playSparkleChime();
});

// --- Act 3: Uncropped 9:16 Portrait Polaroid Carousel ---
let activeSlideIndex = 0;
let pendingSlideTarget = null;
let scrollDebounce = null;
let markerButtons = [];

function renderCarousel() {
  polaroidTrack.textContent = '';
  carouselMarkers.textContent = '';
  markerButtons = [];

  POLAROIDS.forEach((photo, idx) => {
    const slide = document.createElement('div');
    slide.className = 'polaroid-slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${idx + 1} of ${POLAROIDS.length}`);

    const frame = document.createElement('div');
    frame.className = 'polaroid-frame';

    const img = document.createElement('img');
    img.className = 'polaroid-img';
    img.src = photo.src;
    img.alt = photo.alt;
    img.loading = idx === 0 ? 'eager' : 'lazy';

    const meta = document.createElement('div');
    meta.className = 'polaroid-meta';

    const dateBadge = document.createElement('span');
    dateBadge.className = 'polaroid-date';
    dateBadge.textContent = photo.date;

    const caption = document.createElement('p');
    caption.className = 'polaroid-caption';
    caption.textContent = photo.caption;

    meta.append(dateBadge, caption);
    frame.append(img, meta);
    slide.appendChild(frame);
    polaroidTrack.appendChild(slide);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'marker-dot';
    dot.setAttribute('aria-label', `Go to photo ${idx + 1}`);
    if (idx === 0) dot.setAttribute('aria-current', 'true');
    dot.addEventListener('click', () => scrollToSlide(idx));
    carouselMarkers.appendChild(dot);
    markerButtons.push(dot);
  });
}

function getNearestSlideIndex() {
  const trackCenter = polaroidTrack.scrollLeft + polaroidTrack.clientWidth / 2;
  let closest = 0;
  let minDiff = Infinity;
  Array.from(polaroidTrack.children).forEach((slide, idx) => {
    const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
    const diff = Math.abs(slideCenter - trackCenter);
    if (diff < minDiff) {
      minDiff = diff;
      closest = idx;
    }
  });
  return closest;
}

function updateActiveMarker(idx) {
  if (idx === activeSlideIndex && markerButtons[idx]?.getAttribute('aria-current') === 'true') return;
  activeSlideIndex = idx;
  markerButtons.forEach((btn, i) => {
    if (i === idx) {
      btn.setAttribute('aria-current', 'true');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

function scrollToSlide(idx) {
  const total = POLAROIDS.length;
  const wrapped = ((idx % total) + total) % total;
  pendingSlideTarget = wrapped;
  updateActiveMarker(wrapped);
  const slide = polaroidTrack.children[wrapped];
  if (slide) {
    polaroidTrack.scrollTo({ left: slide.offsetLeft });
  }
}

carouselPrevBtn.addEventListener('click', () => {
  const base = pendingSlideTarget !== null ? pendingSlideTarget : activeSlideIndex;
  scrollToSlide(base - 1);
});

carouselNextBtn.addEventListener('click', () => {
  const base = pendingSlideTarget !== null ? pendingSlideTarget : activeSlideIndex;
  scrollToSlide(base + 1);
});

let scrollRaf = false;
polaroidTrack.addEventListener('scroll', () => {
  if (pendingSlideTarget === null && !scrollRaf) {
    scrollRaf = true;
    requestAnimationFrame(() => {
      updateActiveMarker(getNearestSlideIndex());
      scrollRaf = false;
    });
  }
  clearTimeout(scrollDebounce);
  scrollDebounce = setTimeout(() => {
    const settled = getNearestSlideIndex();
    pendingSlideTarget = null;
    updateActiveMarker(settled);
    carouselStatus.textContent = `Photo ${settled + 1} of ${POLAROIDS.length}`;
  }, 140);
});

renderCarousel();

// --- Act 4: 24 Reasons ---
function showReason(idx) {
  currentReasonIdx = ((idx % REASONS_24.length) + REASONS_24.length) % REASONS_24.length;
  const item = REASONS_24[currentReasonIdx];
  reasonNumEl.textContent = `Reason ${String(item.num).padStart(2, '0')} / 24`;
  reasonTagEl.textContent = item.tag;
  reasonTextEl.textContent = item.text;
}

function renderAllReasonsGrid() {
  allReasonsGrid.textContent = '';
  REASONS_24.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'all-reason-item';
    li.innerHTML = `<strong>#${String(item.num).padStart(2, '0')} (${item.tag}):</strong> `;
    li.append(document.createTextNode(item.text));
    allReasonsGrid.appendChild(li);
  });
}

prevReasonBtn.addEventListener('click', () => showReason(currentReasonIdx - 1));
nextReasonBtn.addEventListener('click', () => showReason(currentReasonIdx + 1));

toggleAllReasonsBtn.addEventListener('click', () => {
  const willShow = allReasonsGrid.hidden;
  allReasonsGrid.hidden = !willShow;
  toggleAllReasonsBtn.setAttribute('aria-expanded', String(willShow));
  toggleAllReasonsBtn.textContent = willShow ? 'Hide List' : 'View All 24';
});

showReason(0);
renderAllReasonsGrid();

// --- Act 5: Sealed Anniversary Letter ---
letterGreeting.textContent = ANNIVERSARY_LETTER.greeting;
ANNIVERSARY_LETTER.paragraphs.forEach((para) => {
  const p = document.createElement('p');
  p.textContent = para;
  letterBody.appendChild(p);
});
letterSignoff.textContent = ANNIVERSARY_LETTER.signOff;
letterSignature.textContent = ANNIVERSARY_LETTER.signature;

openLetterBtn.addEventListener('click', (e) => {
  envelopeClosed.hidden = true;
  letterPaper.hidden = false;
  spawnBurst(e.clientX || window.innerWidth / 2, e.clientY || 300, ['💌', '💗', '🎀', '✨'], 16);
  song.playSparkleChime();
});

finaleCelebrateBtn.addEventListener('click', (e) => {
  kissStatus.textContent = 'Received!! MAALIK says happy 2 years, cutie 😘🧸💗';
  spawnBurst(e.clientX || window.innerWidth / 2, e.clientY || 360, ['😘', '💗', '🎀', '🧸', '✨'], 20);
  song.playSparkleChime();
});
