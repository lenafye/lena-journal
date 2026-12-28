const photo = (id, width = 650) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;
const coffee = photo('photo-1501339847302-ac426a4a7cbb');
const food = photo('photo-1512621776951-a57141f2eefd');
const sandwich = photo('photo-1553909489-cd47e0907980');

const places = [
  { name: 'Silence Please', area: 'Bowery', category: 'Coffee', details: 'Matcha, records, and a room made for listening.', image: coffee, x: 44, y: 57, url: 'https://www.goodtimeworldwide.com/places/silence-please' },
  { name: 'Head Hi', area: 'Brooklyn Navy Yard', category: 'Coffee', details: 'Espresso and a browse through independent art and design books.', image: coffee, x: 73, y: 69, url: 'https://hayleyback.substack.com/p/ill-be-back-nycs-listening-room-scene' },
  { name: 'The Sandwich Board', area: 'Lower East Side', category: 'Food', details: 'A sandwich window on Eldridge with a mala wrap and a rotating menu.', image: sandwich, x: 53, y: 67, url: 'https://hellgatenyc.com/20-dinner-sandwich-board/' },
  { name: 'Ha’s Snack Bar', area: 'Lower East Side', category: 'Food', details: 'Vietnamese small plates and natural wine in a tiny Broome Street room.', image: food, x: 46, y: 73, url: 'https://coolstuffnyc.substack.com/p/are-you-guys-hanging-in-there' },
  { name: 'Ariari', area: 'East Village', category: 'Food', details: 'Busan-inspired Korean cooking on First Avenue.', x: 49, y: 44, url: 'https://ny.eater.com/2022/11/3/23427303/nyc-restaurant-openings-november-2022' },
  { name: 'The Four Horsemen', area: 'Williamsburg', category: 'Wine', details: 'A neighborhood dining room with small plates and a deep wine list.', x: 75, y: 51, url: 'https://blog.resy.com/2024/12/nyc-michelin-2024/' },
  { name: 'Rude Mouth', area: 'Williamsburg', category: 'Wine', details: 'A wine club turned neighborhood bar with a backyard.', x: 83, y: 57, url: 'https://www.northbrooklyndispatch.com/2024/11/09/rude-mouth-coming-to-metropolitan-ave/' },
  { name: 'Salty Lunch Lady', area: 'Ridgewood', category: 'Food', details: 'Sandwiches and layer cake at a playful neighborhood luncheonette in Queens.', image: sandwich, x: 92, y: 42, url: 'https://brooklynfoodlady.substack.com/p/the-salty-lunch-lady' },
];

const get = id => document.getElementById(id);
function route() {
  const pages = [...document.querySelectorAll('[data-page]')];
  const active = pages.find(page => '#' + page.id === location.hash) || pages[0];
  document.body.classList.toggle('on-home', active === pages[0]);
  document.body.classList.toggle('on-bucket', active.id === 'bucket-list');
  if (active === pages[0]) get('home-link').setAttribute('aria-current', 'page');
  else get('home-link').removeAttribute('aria-current');
  if (active.id === 'bucket-list') get('bucket-link').setAttribute('aria-current', 'page');
  else get('bucket-link').removeAttribute('aria-current');
  for (const page of pages) page.hidden = page !== active;
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);
get('home-link').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (location.hash) history.pushState(null, '', location.pathname + location.search);
  route();
});
route();

const viewer = get('photo-viewer');
const viewerVideo = get('viewer-video');
const mobileViewer = matchMedia('(width < 810px)');
const picks = [...document.querySelectorAll('[data-pick]')];
const photosByPost = picks.map(pick => pick.dataset.photos.split(' '));
let currentPick = 0;
let currentPhoto = 0;
let pointerOpener = null;

function showPick(index, photoIndex = 0) {
  currentPick = index;
  currentPhoto = photoIndex;
  const pick = picks[currentPick];
  const image = get('viewer-art');
  const place = pick.querySelector('.pick-place').textContent;
  const date = pick.querySelector('time');
  const photos = photosByPost[currentPick];
  const photo = photos[currentPhoto];
  const isVideo = photo.endsWith('.mp4');
  viewer.toggleAttribute('data-video', isVideo);
  image.hidden = isVideo;
  viewerVideo.hidden = !isVideo;
  if (isVideo) {
    // Preserve the song on mobile when Web Audio mixing is unavailable.
    viewerVideo.muted = mobileViewer.matches && !radio.paused && !radio.ended &&
      audioMix?.context.state !== 'running';
    viewerVideo.src = photo;
    viewerVideo.setAttribute('aria-label', 'Video from ' + place);
    viewerVideo.play().catch(error => {
      if (error.name !== 'NotAllowedError' || !viewer.open || viewerVideo.hidden || viewerVideo.getAttribute('src') !== photo) return;
      viewerVideo.muted = true;
      viewerVideo.play().catch(() => {});
    });
  } else {
    viewerVideo.pause();
    image.style.setProperty('--photo', `url("${photo}")`);
    image.setAttribute('aria-label', 'Photo of ' + place);
  }
  get('viewer-place').textContent = place;
  get('viewer-date').textContent = date.textContent;
  get('viewer-date').dateTime = date.dateTime;
  get('viewer-prev').disabled = currentPick === 0 && currentPhoto === 0;
  get('viewer-next').disabled = currentPick === picks.length - 1 && currentPhoto === photos.length - 1;
  const position = photos.length > 1 ? ` ${isVideo ? 'Video' : 'Photo'} ${currentPhoto + 1} of ${photos.length} in this post.` : '';
  get('viewer-status').textContent = `${place}, ${date.textContent}.${position}`;
}

function stepPhoto(direction) {
  const next = currentPhoto + direction;
  const count = photosByPost[currentPick].length;
  if (next >= 0 && next < count) {
    showPick(currentPick, next);
    return;
  }
  const post = currentPick + direction;
  if (post < 0 || post >= picks.length) return;
  const lastPhoto = photosByPost[post].length - 1;
  showPick(post, direction < 0 ? lastPhoto : 0);
}

picks.forEach((pick, index) => {
  pick.addEventListener('click', event => {
    if (audioMix && audioMix.context.state !== 'running') {
      audioMix.context.resume().catch(() => {});
    }
    pointerOpener = event.detail > 0 ? pick : null;
    viewer.showModal();
    showPick(index);
    updateGridPreviews();
  });
});
get('viewer-prev').addEventListener('click', () => stepPhoto(-1));
get('viewer-next').addEventListener('click', () => stepPhoto(1));
viewer.addEventListener('close', () => {
  viewerVideo.pause();
  // Closing with Escape can make the restored pointer opener match :focus-visible.
  if (pointerOpener && document.activeElement === pointerOpener) pointerOpener.blur();
  pointerOpener = null;
});
viewer.addEventListener('keydown', event => {
  if (event.target === viewerVideo) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

const viewerSpread = viewer.querySelector('.viewer-spread');
let swipeStart = null;

viewerSpread.addEventListener('touchstart', event => {
  swipeStart = null;
  if (!viewer.open || event.touches.length !== 1) return;
  const touch = event.touches[0];
  if (event.target === viewerVideo && touch.clientY > viewerVideo.getBoundingClientRect().bottom - 52) return;
  swipeStart = touch;
}, { passive: true });

viewerSpread.addEventListener('touchend', event => {
  const start = swipeStart;
  swipeStart = null;
  if (!start || event.touches.length !== 0) return;
  const end = Array.from(event.changedTouches).find(touch => touch.identifier === start.identifier);
  if (!end) return;
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.5) stepPhoto(dx < 0 ? 1 : -1);
}, { passive: true });

viewerSpread.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });

const gridPreviews = [...document.querySelectorAll('.pick-preview')];
const previewMotion = matchMedia('(prefers-reduced-motion: reduce)');
const visiblePreviews = new Set();

function updateGridPreviews() {
  for (const preview of gridPreviews) {
    if (visiblePreviews.has(preview) && !previewMotion.matches && !viewer.open) {
      if (preview.paused) preview.play().catch(() => {});
    } else {
      preview.pause();
    }
  }
}

const previewObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visiblePreviews.add(entry.target);
    else visiblePreviews.delete(entry.target);
  }
  updateGridPreviews();
});
for (const preview of gridPreviews) previewObserver.observe(preview);
previewMotion.addEventListener('change', updateGridPreviews);
viewer.addEventListener('close', updateGridPreviews);

function card(item, id) {
  return `<article class="card" id="${id}" tabindex="-1">
    ${item.image ? `<img src="${item.image}" alt="" loading="lazy">` : ''}
    <div class="card-copy">
      <p class="stamp">${item.category.toUpperCase()} / ${item.area}</p>
      <h3>${item.name}</h3>
      <p>${item.details}</p>
      <a href="${item.url}" target="_blank" rel="noopener">Source</a>
    </div>
  </article>`;
}

function pressOnly(container, active) {
  for (const button of container.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === active));
  }
}
let category = 'All';
let mapOpen = false;
for (const label of ['All', 'Coffee', 'Food', 'Wine']) {
  const button = document.createElement('button');
  button.textContent = label;
  button.setAttribute('aria-pressed', String(label === category));
  button.addEventListener('click', () => {
    category = label;
    pressOnly(get('place-filters'), button);
    renderPlaces();
  });
  get('place-filters').append(button);
}
function renderPlaces() {
  const visible = places.filter(place => category === 'All' || place.category === category);
  get('place-cards').innerHTML = visible.map((place, index) => card(place, 'place-' + index)).join('');
  get('place-map').hidden = !mapOpen;
  get('places-layout').classList.toggle('map-layout', mapOpen);
  get('map-pins').replaceChildren();
  if (!mapOpen) return;
  visible.forEach((place, index) => {
    const pin = document.createElement('button');
    pin.className = 'pin';
    pin.textContent = index + 1;
    pin.setAttribute('aria-label', place.name);
    pin.style.left = place.x + '%';
    pin.style.top = place.y + '%';
    pin.addEventListener('click', () => {
      get('place-cards').querySelector('.selected')?.classList.remove('selected');
      const current = get('place-' + index);
      current.classList.add('selected');
      current.focus({ preventScroll: true });
      current.scrollIntoView({ block: 'nearest' });
    });
    get('map-pins').append(pin);
  });
}
for (const id of ['list-view', 'map-view']) {
  get(id).addEventListener('click', () => {
    mapOpen = id === 'map-view';
    get('list-view').setAttribute('aria-pressed', String(!mapOpen));
    get('map-view').setAttribute('aria-pressed', String(mapOpen));
    renderPlaces();
  });
}
renderPlaces();

const options = {
  coffee: [
    ['Silence Please', 'Bowery', 'Start slowly with matcha and records.'],
    ['Head Hi', 'Brooklyn Navy Yard', 'Espresso and a browse through the art books.'],
    ['SEMM', 'NoHo', 'Order a Korean tea set and see what’s on the walls.'],
  ],
  activity: [
    ['Yoshitomo Nara at David Zwirner', 'Chelsea', 'Visit the two gallery spaces. Verify gallery hours before heading out.'],
    ['James Turrell at Almine Rech', 'Tribeca', 'Leave time to let your eyes adjust. Check gallery hours.'],
    ['Browse an independent bookshop', 'Lower East Side', 'Leave this stretch open for a spontaneous stop.'],
    ['Browse the shops on Grand Street', 'Williamsburg', 'Leave this stretch open for a spontaneous stop.'],
  ],
  lunch: [
    ['The Sandwich Board', 'Lower East Side', 'Grab a sandwich. Eat at Elizabeth Street Garden if it’s open.'],
    ['Ops East Village', 'East Village', 'Italian option. Check the service hours and walk-in policy.'],
    ['Ops Bushwick', 'Bushwick', 'Italian option. Check the service hours and walk-in policy.'],
    ['Salty Lunch Lady', 'Ridgewood', 'Sandwiches and cake. Check the current hours and bring a backup.'],
    ['Find a walk-in lunch near Grand Street', 'Williamsburg', 'Keep lunch flexible and leave time for a wait.'],
  ],
  wander: [
    ['Window shop on Orchard Street', 'Lower East Side', 'Leave time to wander between small shops and galleries.'],
    ['Explore Williamsburg', 'Williamsburg', 'Browse the shops around Grand Street and leave the route flexible.'],
  ],
  dinner: [
    ['Ariari', 'East Village', 'Check bookings or ask about walk-in seating.'],
    ['The Four Horsemen', 'Williamsburg', 'Check bookings and walk-in availability.'],
    ['Ha’s Snack Bar', 'Lower East Side', 'Check opening hours and seating before committing.'],
    ['Ops Bushwick', 'Bushwick', 'Sourdough pizza and wine. Check seating.'],
    ['Ops East Village', 'East Village', 'Sourdough pizza and wine. Check seating.'],
  ],
};
const stages = [
  ['coffee', '11:00', 'Coffee'], ['activity', '12:00', 'Activity'], ['lunch', '13:30', 'Lunch'],
  ['wander', '15:00', 'Wander'], ['dinner', '19:30', 'Dinner'],
];
const exhibitions = {
  'Yoshitomo Nara at David Zwirner': ['2026-11-05', '2026-12-12'],
  'James Turrell at Almine Rech': ['2026-11-12', '2027-01-30'],
};
let plan = [];
let planMessages = [];
const snapshot = '2026-11-30';
const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });
const timeLabel = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
const addDays = (date, days) => {
  const value = new Date(date + 'T00:00:00Z');
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
function candidates(type, region, date) {
  const brooklynAreas = ['Brooklyn Navy Yard', 'Williamsburg', 'Bushwick', 'Ridgewood'];
  return options[type].filter(([name, area]) => {
    const dates = exhibitions[name];
    const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
    const holidayBreak = name.startsWith('James Turrell') && date >= '2026-12-20' && date < '2027-01-05';
    const inSeason = !dates || (date >= dates[0] && date <= dates[1] && weekday >= 2 && !holidayBreak);
    return inSeason && (brooklynAreas.includes(area) === (region === 'Brooklyn'));
  });
}
function inputAnchor(idea, days) {
  const name = get('anchor-name').value.trim();
  const time = get('anchor-time').value;
  const day = Number(get('anchor-day').value);
  if (name || time) return name && time && day < days ? { name, time, day } : null;
  const match = idea.match(/(?:reservation|dinner)\s+at\s+(.+?)\s+at\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
  if (!match) return undefined;
  const [, venue, hour, minute = '00', meridiem] = match;
  let hours = Number(hour);
  if (Number(minute) > 59 || hours > 23 || (meridiem && (hours < 1 || hours > 12))) return null;
  if (meridiem) hours = hours % 12 + (meridiem.toLowerCase() === 'pm' ? 12 : 0);
  else if (hours >= 1 && hours <= 11) hours += 12;
  return { name: venue, time: String(hours).padStart(2, '0') + ':' + minute, day: 0 };
}

function renderPlan() {
  const container = get('itinerary');
  container.replaceChildren();
  const heading = document.createElement('h2');
  heading.textContent = 'Your itinerary';
  container.append(heading);
  if (!plan.length) {
    const placeholder = document.createElement('p');
    placeholder.textContent = 'Your stops will show up here. Lock the ones you want to keep, then swap the rest.';
    container.append(placeholder);
  }
  for (const message of planMessages) {
    const warning = document.createElement('p');
    warning.textContent = message;
    container.append(warning);
  }
  for (const day of plan) {
    const title = document.createElement('h3');
    title.textContent = dateLabel.format(new Date(day.date + 'T00:00:00Z'));
    const list = document.createElement('ol');
    for (const stop of day.stops) {
      const [name, area, details] = stop.picks[stop.index];
      const row = document.createElement('li');
      row.className = 'stop';
      const time = document.createElement('time');
      time.dateTime = stop.time;
      time.textContent = timeLabel.format(new Date('2000-01-01T' + stop.time + ':00Z'));
      const copy = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = name;
      const note = document.createElement('p');
      note.textContent = [stop.label, area, details].filter(Boolean).join(' · ');
      copy.append(title, note);
      if (!stop.fixed) {
        const lock = document.createElement('button');
        lock.type = 'button';
        lock.textContent = stop.locked ? 'Unlock' : 'Lock';
        lock.setAttribute('aria-pressed', String(stop.locked));
        lock.setAttribute('aria-label', `${lock.textContent} ${name}`);
        const swap = document.createElement('button');
        swap.type = 'button';
        swap.textContent = 'Swap';
        swap.setAttribute('aria-label', 'Swap ' + name);
        swap.disabled = stop.locked || stop.picks.length < 2;
        lock.addEventListener('click', () => {
          stop.locked = !stop.locked;
          renderPlan();
          get(lock.id).focus();
        });
        swap.addEventListener('click', () => {
          stop.index = (stop.index + 1) % stop.picks.length;
          renderPlan();
          get(swap.id).focus();
        });
        lock.id = `lock-${day.date}-${stop.label}`;
        swap.id = `swap-${day.date}-${stop.label}`;
        copy.append(lock, swap);
      }
      row.append(time, copy);
      list.append(row);
    }
    container.append(title, list);
  }
}

get('plan-form').addEventListener('submit', event => {
  event.preventDefault();
  const idea = get('idea').value.trim();
  const days = get('length').value === 'Weekend' ? 2 : 1;
  const first = get('plan-date').value;
  const anchor = inputAnchor(idea, days);
  if (anchor === null) {
    planMessages = ['Choose a name, time, and a day within your plan for the fixed stop.'];
    renderPlan();
    return;
  }
  const area = get('area').value || (/brooklyn|williamsburg|bushwick|ridgewood/i.test(idea) && !/downtown|nara|turrell|chelsea|tribeca/i.test(idea) ? 'Brooklyn' : 'Downtown Manhattan');
  const italian = /\bitalian\b/i.test(idea);
  const art = /\bnara\b/i.test(idea) ? 'Nara' : /\bturrell\b/i.test(idea) ? 'Turrell' : '';
  planMessages = ['Hours, route times, and walk-in availability are unverified in this preview.'];
  plan = Array.from({ length: days }, (_, day) => {
    const date = addDays(first, day);
    const fixed = anchor?.day === day ? anchor : null;
    const dinner = fixed && (minutes(fixed.time) >= 17 * 60 || /dinner/i.test(fixed.name));
    const stops = stages.flatMap(([type, time, label]) => {
      if (dinner && type === 'dinner') return [];
      if (fixed && Math.abs(minutes(fixed.time) - minutes(time)) < 75) return [];
      let picks = candidates(type, area, date);
      if (italian && type === 'lunch') picks = picks.filter(([name]) => name.startsWith('Ops'));
      if (art && type === 'activity' && day === 0) {
        const requested = candidates(type, 'Downtown Manhattan', date).find(([name]) => name.includes(art));
        if (requested) picks = [requested, ...picks.filter(option => option !== requested)];
        else planMessages.push('The sample catalog has no available ' + art + ' exhibition on that date.');
      }
      if (!picks.length) return [];
      const existing = plan.find(entry => entry.date === date)?.stops.find(stop => stop.label === label && stop.locked);
      const match = existing ? picks.findIndex(([name]) => name === existing.picks[existing.index][0]) : -1;
      return [{ time, label, picks, index: match >= 0 ? match : day % picks.length, locked: match >= 0 }];
    });
    if (fixed) stops.push({ time: fixed.time, label: 'Fixed stop', fixed: true, picks: [[fixed.name, '', 'Keep this time and leave room for travel.']], index: 0 });
    return { date, stops: stops.sort((a, b) => a.time.localeCompare(b.time)) };
  });
  renderPlan();
});

function minutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}
function syncLength() {
  const second = get('anchor-day').options[1];
  second.disabled = get('length').value === 'Day';
  if (second.disabled) get('anchor-day').value = '0';
}
get('length').addEventListener('change', syncLength);
syncLength();
get('example').addEventListener('click', () => {
  get('idea').value = 'Coffee downtown, see Nara, a sandwich in Elizabeth Street Garden, then dinner at The Four Horsemen.';
  get('plan-date').value = addDays(snapshot, 5);
  get('length').value = 'Day';
  get('area').value = 'Downtown Manhattan';
  get('anchor-fields').open = true;
  get('anchor-name').value = 'Dinner at The Four Horsemen';
  get('anchor-time').value = '19:30';
  syncLength();
  get('plan-form').requestSubmit();
});
renderPlan();

for (const checklist of document.querySelectorAll('.bucketlist')) {
  const items = [...checklist.querySelectorAll('input[type="checkbox"]')];
  const progress = checklist.querySelector('[role="status"]');
  const storageKey = `out-there:bucketlist:${checklist.dataset.month}`;
  let saved = true;

  try {
    const completed = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(completed)) {
      for (const item of items) {
        if (!item.disabled) item.checked = completed.includes(item.id);
      }
    }
  } catch {
    // Keep the checklist usable even if stored progress cannot be read.
  }

  function showProgress() {
    const count = items.filter(item => item.checked).length;
    progress.textContent = `${count} of ${items.length} done`;
    const equivalents = items.filter(item => item.disabled && item.checked).length;
    if (equivalents) progress.textContent += ` · ${equivalents} by substitution`;
    if (!saved) progress.textContent += ' · Progress could not be saved in this browser.';
  }

  checklist.addEventListener('change', () => {
    try {
      const completed = items.filter(item => !item.disabled && item.checked).map(item => item.id);
      localStorage.setItem(storageKey, JSON.stringify(completed));
      saved = true;
    } catch {
      saved = false;
    }
    showProgress();
  });
  showProgress();
}

const radio = get('radio-audio');
const radioToggle = get('radio-toggle');
const radioProgress = get('radio-progress');
const radioStatus = get('radio-status');
const radioStart = 14;
let audioMix;

function startAudioMix() {
  if (!mobileViewer.matches && !audioMix) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  if (!audioMix) {
    // Request the media playback audio route on browsers that expose it.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    const context = new AudioContext();
    const musicGain = context.createGain();
    musicGain.connect(context.destination);
    context.createMediaElementSource(radio).connect(musicGain);
    context.createMediaElementSource(viewerVideo).connect(context.destination);
    audioMix = { context, musicGain };
  }
  audioMix.context.resume().catch(() => {});
}

function updateMusicGain() {
  if (!audioMix) return;
  const { context, musicGain } = audioMix;
  const clipAudible = viewer.open && !viewerVideo.hidden && !viewerVideo.muted &&
    !viewerVideo.paused && !viewerVideo.ended;
  musicGain.gain.setTargetAtTime(clipAudible ? 0.25 : 1, context.currentTime, 0.06);
}

for (const event of ['playing', 'pause', 'ended', 'emptied', 'volumechange']) {
  viewerVideo.addEventListener(event, updateMusicGain);
}
viewer.addEventListener('close', updateMusicGain);

async function playRadio() {
  if (radio.ended || radio.currentTime < radioStart) radio.currentTime = radioStart;
  await radio.play();
}

radioToggle.addEventListener('click', async () => {
  if (!radio.paused) {
    radio.pause();
    return;
  }
  try {
    radioStatus.textContent = '';
    startAudioMix();
    await playRadio();
  } catch {
    radioStatus.textContent = 'Could not play Green Spore Valley.';
  }
});

for (const event of ['play', 'pause', 'ended']) {
  radio.addEventListener(event, () => {
    const playing = !radio.paused && !radio.ended;
    radioToggle.toggleAttribute('data-playing', playing);
    radioToggle.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' Green Spore Valley by 2hollis');
  });
}
radio.addEventListener('timeupdate', () => {
  const duration = radio.duration - radioStart;
  radioProgress.value = duration > 0 ? Math.max(0, radio.currentTime - radioStart) / duration : 0;
});
