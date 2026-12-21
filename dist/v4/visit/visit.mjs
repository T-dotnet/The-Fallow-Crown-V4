import {companions} from '/shrine/chronicle.mjs';

const sound = document.querySelector('#sound');
const music = document.querySelector('audio');
const film = document.querySelector('#film');
const video = film.querySelector('video');
const watch = document.querySelector('#watch');

music.volume = .45;
sound.hidden = false;
function setSound(on) {
  sound.setAttribute('aria-pressed', String(on));
  sound.querySelector('span').textContent = on ? 'Sound on' : 'Sound off';
}
function playMusic() {
  music.play().catch(() => setSound(false));
}
sound.addEventListener('click', () => {
  if (music.paused) playMusic();
  else music.pause();
});
music.addEventListener('play', () => setSound(true));
music.addEventListener('pause', () => setSound(false));

function enhance(link, dialog, open) {
  if (!dialog.showModal) return;
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open();
    dialog.showModal();
  });
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const {left, right, top, bottom} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
}

const signup = document.querySelector('#signup');
const form = signup.querySelector('form');
const email = form.elements.email;
const submit = form.querySelector('button');
const error = signup.querySelector('#signup-error');
const joined = signup.querySelector('#joined');
const intro = signup.querySelector('#signup-intro');
const signupTitle = signup.querySelector('h2');
const invitationTitle = signupTitle.textContent;

for (const button of document.querySelectorAll('[data-wishlist]')) {
  button.addEventListener('click', () => signup.showModal());
}
joined.querySelector('button').addEventListener('click', () => signup.close());
signup.addEventListener('close', () => {
  if (submit.disabled) return;
  form.reset();
  signupTitle.textContent = invitationTitle;
  error.hidden = joined.hidden = true;
  form.hidden = intro.hidden = false;
  email.removeAttribute('aria-invalid');
});
email.addEventListener('input', () => {
  error.hidden = true;
  email.removeAttribute('aria-invalid');
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = email.readOnly = true;
  submit.textContent = 'Joining…';
  error.hidden = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(form.action, {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email: email.value.trim()}), signal: controller.signal,
      redirect: 'error', mode: 'same-origin',
    });
    if (response.status === 400) {
      email.setAttribute('aria-invalid', 'true');
      error.textContent = 'Enter a complete email address, such as you@example.com.';
      error.hidden = false;
      email.focus();
      return;
    }
    if (!response.ok || (await response.json()).ok !== true) throw new Error();
    form.reset();
    signupTitle.textContent = 'Thank you';
    form.hidden = intro.hidden = true;
    joined.hidden = false;
    if (signup.open) joined.querySelector('p').focus();
  } catch {
    error.textContent = 'We couldn’t save your email. Please try again.';
    error.hidden = false;
  } finally {
    clearTimeout(timeout);
    submit.disabled = email.readOnly = false;
    submit.textContent = 'Join list';
  }
});

// The score yields to the film only when the visitor turned it on.
let resumeMusic = false;
enhance(watch, film, () => {
  resumeMusic = !music.paused;
  music.pause();
  if (!video.src) video.src = watch.href;
  video.play().catch(() => { /* Native playback controls remain available. */ });
});
film.addEventListener('close', () => {
  video.pause();
  video.currentTime = 0;
  if (resumeMusic) playMusic();
});

const profile = document.querySelector('#profile');
for (const portrait of document.querySelectorAll('.portraits a')) {
  const id = new URL(portrait.href).searchParams.get('hero');
  const hero = companions.find(person => person.id === id);
  enhance(portrait, profile, () => {
    profile.querySelector('img').src = portrait.querySelector('img').src;
    profile.querySelector('.label').textContent = portrait.querySelector('small').textContent;
    profile.querySelector('h2').textContent = portrait.querySelector('span').textContent;
    profile.querySelector('.bio').textContent = hero?.bio ??
      'Mara designed the spillway that flooded her own street. Six years into exile, she comes home to find out who moved the flood line.';
    profile.querySelector('#model').href = portrait.href;
  });
}

// Keep the original print order for the full-screen viewer, even as the
// strip rotates. Closing a picture returns focus to the link that opened it.
const gallery = document.querySelector('#gallery');
const strip = gallery.querySelector('.prints');
const prints = [...strip.children];
const viewer = document.querySelector('#viewer');
const picture = viewer.querySelector('img');
const clip = viewer.querySelector('video');
viewer.addEventListener('close', () => clip.pause());
const number = n => String(n).padStart(2, '0');
const counter = i => number(i + 1) + ' / ' + number(prints.length);
let current = 0;

function showPicture(index) {
  current = (index + prints.length) % prints.length;
  const print = prints[current];
  const isClip = print.hasAttribute('data-clip');
  picture.hidden = isClip;
  clip.hidden = !isClip;
  if (isClip) {
    clip.poster = print.querySelector('img').src;
    if (!clip.src) clip.src = print.href;
    clip.currentTime = 0;
    clip.play().catch(() => { /* Playback is also available through controls. */ });
  } else {
    clip.pause();
    picture.src = print.href;
    picture.alt = print.querySelector('img').alt;
  }
  viewer.querySelector('h2').textContent = print.querySelector('span').textContent;
}
prints.forEach((link, index) => enhance(link, viewer, () => showPicture(index)));

function rotate(step) {
  if (step > 0) strip.append(strip.firstElementChild);
  if (step < 0) strip.prepend(strip.lastElementChild);
  gallery.querySelector('.arrows span').textContent = counter(prints.indexOf(strip.firstElementChild));
}
if (viewer.showModal) gallery.querySelector('.arrows').hidden = false;
rotate(0);

function browse(container, surface, step) {
  container.querySelector('.prev').addEventListener('click', () => step(-1));
  container.querySelector('.next').addEventListener('click', () => step(1));
  container.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.target === clip) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const fromStrip = strip.contains(event.target);
    step(event.key === 'ArrowRight' ? 1 : -1);
    if (fromStrip) strip.firstElementChild.focus({preventScroll:true});
  });
  let start;
  surface.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' && e.isPrimary) start = e;
    else start = null;
  });
  surface.addEventListener('pointercancel', () => { start = null });
  surface.addEventListener('pointerup', e => {
    if (start?.pointerId !== e.pointerId) return;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
  });
}
browse(gallery, strip, rotate);
browse(viewer, picture, step => showPicture(current + step));
