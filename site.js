{
const $ = id => document.getElementById(id), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add(still ? 'still' : 'js');
const src = n => `images/work/${n}.webp`;
const co = Object.fromEntries(COMPANIES.map(c => [c.id, c])), of = id => PROJECTS.filter(p => p.company === id);
const logo = (c, alt = '') => `<div class="lg"><img src="images/logos/${c.logo}" alt="${alt}" decoding="async"></div>`;
const ext = (label, url) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// Big name, one letter at a time
let n = 0;
for (const l of document.querySelectorAll('[data-split]')) l.innerHTML = [...l.textContent].map(c => c === ' ' ? ' ' : `<span class="ch" style="--i:${n++}">${c}</span>`).join('');

// Headings, one word at a time
for (const h of document.querySelectorAll('[data-words]')) h.innerHTML = h.textContent.split(' ').map((w, i) => `<span class="w"><i style="--i:${i}">${w}</i></span>`).join(' ');

// Floating objects around the portrait. Each is a thick tile: dark side, lit face, highlight.
const tile = (id, a, b, side, inner) => `<svg viewBox="0 0 120 120"><defs><linearGradient id="g${id}" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect x="16" y="22" width="92" height="88" rx="24" fill="${side}"/><rect x="10" y="10" width="92" height="88" rx="24" fill="url(#g${id})"/><path d="M20 34q2-15 17-16h38" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>${inner}</svg>`;
const ICONS = [ // size, depth
  [19, 1.5, tile('a', '#fff', '#e4d8ff', '#9a7be0', '<path d="M33 42h46a7 7 0 0 1 7 7v19a7 7 0 0 1-7 7H56L43 85V75H33a7 7 0 0 1-7-7V49a7 7 0 0 1 7-7z" fill="#6b2ff0"/><circle cx="43" cy="58" r="4" fill="#fff"/><circle cx="56" cy="58" r="4" fill="#fff"/><circle cx="69" cy="58" r="4" fill="#fff"/>')],
  [17, 1.1, tile('b', '#b48cff', '#7435ee', '#3f1698', '<rect x="28" y="50" width="12" height="30" rx="4" fill="#fff"/><rect x="50" y="36" width="12" height="44" rx="4" fill="#fff"/><rect x="72" y="58" width="12" height="22" rx="4" fill="#fff"/>')],
  [21, 1.8, tile('c', '#fff', '#e4d8ff', '#9a7be0', '<rect x="25" y="34" width="17" height="42" rx="5" fill="#cbb6fb"/><rect x="48" y="34" width="17" height="42" rx="5" fill="#cbb6fb"/><rect x="71" y="34" width="17" height="42" rx="5" fill="#cbb6fb"/><rect x="28" y="38" width="11" height="12" rx="3" fill="#6b2ff0"/><rect x="28" y="54" width="11" height="9" rx="3" fill="#fff"/><rect x="51" y="38" width="11" height="18" rx="3" fill="#9a63f0"/><rect x="74" y="38" width="11" height="9" rx="3" fill="#fff"/><rect x="74" y="51" width="11" height="13" rx="3" fill="#6b2ff0"/>')],
  [17, .9, tile('d', '#9c6bff', '#5a22d2', '#2f1080', '<path d="M45 38l27 16-27 16z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>')],
  [17, 1.3, tile('e', '#b48cff', '#7435ee', '#3f1698', '<circle cx="56" cy="47" r="17" fill="#fff"/><path d="M46 60l-5 26 15-8 15 8-5-26z" fill="#fff"/><path d="M48 47l6 6 11-12" fill="none" stroke="#6b2ff0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')],
  [18, 1.6, `<svg viewBox="0 0 120 120"><defs><linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d8c8fa"/></linearGradient><linearGradient id="gq" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a478ff"/><stop offset="1" stop-color="#5a22d2"/></linearGradient></defs><g transform="rotate(-38 60 60)"><path d="M60 38h26a22 22 0 0 1 0 44H60z" fill="url(#gp)"/><path d="M60 38H34a22 22 0 0 0 0 44h26z" fill="url(#gq)"/><path d="M30 48q3-3 10-3h44" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/></g></svg>`]
];
$('icons').innerHTML = ICONS.map(([w, d, svg], i) => `<div class="ico" data-d="${d}" style="--w:${w}%;--d:${2.6 + i * .45}s;--k:${i}">${svg}</div>`).join('');

// Bio: one span per word, lit in frame()
const bio = $('bio');
if (!still) bio.innerHTML = bio.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const bioWords = [...bio.children];

// Companies and brands: every logo once. They fly in from all sides, settle in staggered rows, then keep floating.
const wall = $('wall');
wall.innerHTML = [...COMPANIES, ...CLIENTS].map((c, i) => {
  const turn = i * 2.4, far = 320 + i * 53 % 260;
  const from = `--x:${Math.round(Math.cos(turn) * far)}px;--y:${Math.round(Math.sin(turn) * far * .7)}px;--z:${i % 3 ? -900 : 420}px;--r:${i % 2 ? 50 : -50}deg`;
  return `<li style="--i:${i};${from};--t:${5 + i * 7 % 5 * .6}s;--w:${i * 1.3 % 6}s"><div class="co">${logo(c, c.name)}</div></li>`;
}).join('');
const marks = [...wall.querySelectorAll('.lg')];

// Product board. Cards travel from backlog to launched, then start again.
const LANES = ['Backlog', 'Design', 'Development', 'QA', 'Launched'], LINES = ['Learning platforms', 'WhatsApp channels', 'Dashboards', 'Web apps', 'Websites', 'Events', 'Exhibition games'];
const board = $('board');
board.innerHTML = LANES.map((l, i) => `<div class="lane${i === 4 ? ' done' : i === 1 || i === 3 ? ' mid' : ''}">${l}</div>`).join('') + LINES.map(l => `<div class="tick">${l}</div>`).join('');
const ticks = [...board.querySelectorAll('.tick')], lanes = [...board.querySelectorAll('.lane')], where = [0, 0, 1, 2, 2, 3, 4];
const shown = i => lanes[i].offsetWidth ? i : i + 1;
const layBoard = () => {
  const fill = {};
  ticks.forEach((t, k) => {
    const l = lanes[shown(where[k])], n = fill[l.offsetLeft] = (fill[l.offsetLeft] ?? -1) + 1;
    t.style.transform = `translate(${l.offsetLeft + (l.offsetWidth - t.offsetWidth) / 2}px,${56 + n * (t.offsetHeight + 10)}px)`;
  });
};
let turn = 0, boardOn = false;
const step = () => {
  if (!boardOn || document.hidden) return;
  // Always move the card that is furthest behind, unless the last lane is full
  const last = ticks.map((_, k) => k).filter(k => where[k] === 4), k = last.length > 2 ? last[0] : ticks.map((_, k) => k).filter(k => where[k] < 4).sort((a, b) => (turn % 2 ? where[b] - where[a] : where[a] - where[b]))[0];
  turn++;
  ticks.forEach(t => t.classList.remove('lift')); ticks[k].classList.add('lift');
  where[k] = where[k] === 4 ? 0 : where[k] + 1;
  layBoard();
};
layBoard(); addEventListener('resize', layBoard); document.fonts?.ready.then(layBoard);
if (!still) { new IntersectionObserver(e => { boardOn = e[0].isIntersecting; }).observe(board); setInterval(step, 1300); }

// Showcase
const shows = SHOWCASE.map(s => ({ ...s, p: PROJECTS.find(p => p.name === s.name) }));
$('steps').innerHTML = shows.map(({ p }) => `<article class="step"><div class="pic"><img src="${src(p.img[0])}" alt="" loading="lazy"></div>
  <div class="chip">${logo(co[p.company], co[p.company].name)}</div><h3>${p.name}</h3><p class="kind">${p.kind}</p><p>${p.short}</p>
  <ul>${p.points.slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul>
  <button class="btn quiet" type="button" data-i="${PROJECTS.indexOf(p)}" aria-haspopup="dialog" aria-label="Open ${p.name}">Open project</button></article>`).join('');
$('tilt').innerHTML = shows.map(s => s.film && !still ? `<video muted loop playsinline preload="none" poster="${src(s.still)}" src="video/${s.film}.mp4"></video>` : `<img src="${src(s.p.img[0])}" alt="" loading="lazy">`).join('');
const frames = [...$('tilt').children], steps = [...$('steps').children];
let now = -1;
const pick = i => {
  if (i === now) return;
  now = i;
  frames.forEach((f, k) => { f.classList.toggle('on', k === i); if (f.pause && k !== i) f.pause(); });
  steps.forEach((s, k) => s.classList.toggle('on', k === i));
  frames[i].play?.().catch(() => {});
};

// All projects: a section for each leading company (LEAD in projects.js), then one row for the rest
const card = (p, i, mark) => `<article class="card" style="--i:${Math.min(i, 5)}" id="p-${PROJECTS.indexOf(p)}"><div class="pic"><img src="${src(p.img[0])}" alt="" loading="lazy" decoding="async"></div>
  <div class="txt">${mark ? `<div class="mark">${logo(co[p.company], co[p.company].name)}</div>` : ''}<p class="kind">${p.kind}</p><h4><button type="button" data-i="${PROJECTS.indexOf(p)}" aria-haspopup="dialog">${p.name}</button></h4>
  <p class="short">${p.short}</p></div></article>`;
const arrow = d => `<button type="button" data-d="${d}" aria-label="${d < 0 ? 'Previous' : 'Next'} projects"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
const row = (id, title, text, list, chip, mark) => `<section class="group" id="${id}" aria-label="${title}"><div class="ghead rise"><div class="gname">${chip}<div><h3>${title}</h3><p>${text}</p></div></div><div class="arrows">${arrow(-1)}${arrow(1)}</div></div>
    <div class="rail" tabindex="0" role="group" aria-label="${title}, scroll sideways">${list.map((p, i) => card(p, i, mark)).join('')}</div></section>`;
// A leading company with one project gets a wide card with all its pictures
const wide = p => `<article class="card solo rise"><div class="pics">${p.img.slice(0, 3).map(n => `<div class="pic"><img src="${src(n)}" alt="" loading="lazy" decoding="async"></div>`).join('')}</div>
  <div class="txt"><p class="kind">${p.kind}</p><h4><button type="button" data-i="${PROJECTS.indexOf(p)}" aria-haspopup="dialog">${p.name}</button></h4><p class="short">${p.text}</p>
  <ul class="pts">${p.points.map(x => `<li>${x}</li>`).join('')}</ul></div></article>`;
const chip = c => `<div class="chip" aria-hidden="true">${logo(c)}</div>`;
$('groups').innerHTML = LEAD.map(id => {
  const c = co[id], list = of(id);
  return list.length > 1 ? row(id, c.name, c.text, list, chip(c))
    : `<section class="group" id="${id}" aria-label="${c.name}"><div class="ghead rise"><div class="gname">${chip(c)}<div><h3>${c.name}</h3><p>${c.text}</p></div></div></div>${wide(list[0])}</section>`;
}).join('') + row('more', 'More companies', 'Clinical apps, events, exhibition games, campaigns and websites.', COMPANIES.filter(c => !LEAD.includes(c.id)).flatMap(c => of(c.id)), '', true);
$('groups').addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  const r = b.closest('.group').querySelector('.rail');
  r.scrollBy({ left: b.dataset.d * (r.firstElementChild.offsetWidth + 20), behavior: still ? 'auto' : 'smooth' });
});

// Project window
const dlg = $('detail');
const fact = (k, v) => v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : '';
const open = p => {
  $('d-body').innerHTML = `<div class="d-top"><span class="kind">${p.kind}</span><button class="btn" type="button" id="close">Close</button></div>
    ${p.img.length ? `<div class="shots"${p.img.length > 1 ? ' tabindex="0" role="group" aria-label="Screenshots, scroll sideways"' : ''}>${p.img.map((n, i) => `<img src="${src(n)}" alt="${p.name}, screenshot ${i + 1} of ${p.img.length}">`).join('')}</div>${p.img.length > 1 ? '<p class="pager"><button class="btn quiet" type="button" data-step="-1">Previous</button><button class="btn quiet" type="button" data-step="1">Next</button></p>' : ''}` : ''}
    <div class="d-txt"><div class="chip">${logo(co[p.company], co[p.company].name)}</div><h2 id="d-name">${p.name}</h2><p>${p.text}</p>
    ${p.points.length ? `<ul class="pts">${p.points.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    <dl class="facts">${fact('Client', co[p.company].name)}${fact('My role', 'Product Owner')}${fact('Visit', p.link ? ext(...p.link) : '')}</dl></div>`;
  dlg.showModal();
  dlg.scrollTop = 0;
  root.style.overflow = 'hidden';
};
document.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) open(PROJECTS[b.dataset.i]); });
dlg.addEventListener('click', e => {
  if (e.target === dlg || e.target.id === 'close') return dlg.close();
  const b = e.target.closest('[data-step]'); if (!b) return;
  const strip = dlg.querySelector('.shots'), pics = [...strip.children], mid = strip.scrollLeft + strip.clientWidth / 2;
  const off = i => Math.abs(i.offsetLeft - strip.offsetLeft + i.offsetWidth / 2 - mid);
  const at = pics.reduce((m, i, k) => off(i) < off(pics[m]) ? k : m, 0);
  const to = pics[clamp(at + +b.dataset.step, 0, pics.length - 1)];
  strip.scrollTo({ left: to.offsetLeft - strip.offsetLeft + to.offsetWidth / 2 - strip.clientWidth / 2, behavior: still ? 'auto' : 'smooth' });
});
dlg.addEventListener('close', () => { root.style.overflow = ''; });

$('copy').addEventListener('click', async () => {
  let msg = 'Copied';
  try { await navigator.clipboard.writeText('nadazayed0@gmail.com'); } catch { msg = 'Select the address to copy'; }
  $('copy').textContent = $('status').textContent = msg;
  setTimeout(() => { $('copy').textContent = 'Copy email'; }, 2500);
});

// Rise into place, and count up
const count = b => {
  const end = +b.dataset.n, t0 = performance.now();
  const tick = t => { const k = clamp((t - t0) / 1600); b.textContent = Math.round(end * (1 - (1 - k) ** 4)).toLocaleString('en') + b.dataset.s; if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
};
if (!still) {
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target); e.target.classList.add('in');
    e.target.querySelectorAll('[data-n]').forEach(count);
  }), { rootMargin: '0px 0px -8% 0px' });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { wall.classList.add('in'); o.disconnect(); } }, { rootMargin: '0px 0px -28% 0px' }).observe(wall);
  document.querySelectorAll('.rise,[data-words],.rail').forEach(e => seen.observe(e));
}

// Buttons lean towards the pointer
if (!still && matchMedia('(hover: hover)').matches) for (const b of document.querySelectorAll('.btn')) {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .22}px ${(e.clientY - r.top - r.height / 2) * .3}px`; });
  b.addEventListener('pointerleave', () => { b.style.translate = ''; });
}

// Everything tied to scroll and pointer, once per frame
const icos = [...document.querySelectorAll('.ico')], tabs = [...document.querySelectorAll('.nav nav a')].map(a => [a, document.querySelector(a.hash)]);
const ptr = window.pointer = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; });
const stage = $('stage'), disc = $('disc'), t0 = performance.now();
// Icons ride the outer ring around the portrait
const orbit = t => {
  const R = stage.offsetWidth * .5;
  icos.forEach((el, i) => {
    const a = i / icos.length * 6.283 - 2.2 + t * .1, d = el.dataset.d;
    el.style.transform = `translate(${Math.cos(a) * R - ptr.sx * 16 * d}px,${Math.sin(a) * R - ptr.sy * 14 * d}px)`;
  });
};
orbit(0);
const frame = () => {
  const y = scrollY, H = innerHeight;
  $('bar').style.transform = `scaleX(${y / Math.max(1, root.scrollHeight - H)})`;
  const wide = innerWidth > 900;
  root.classList.toggle('wide', wide);
  const here = tabs.reduce((a, [t, s]) => s.getBoundingClientRect().top < H * .5 ? t : a, null);
  tabs.forEach(([t]) => t.classList.toggle('on', t === here));
  const s = $('show').getBoundingClientRect();
  if (wide && s.top < H && s.bottom > 0) pick(clamp(Math.floor((H * .5 - s.top) / (s.height / steps.length)), 0, steps.length - 1));
  if (still) return;
  ptr.sx += (ptr.x - ptr.sx) * .07; ptr.sy += (ptr.y - ptr.sy) * .07;
  if (y < H * 1.2) {
    orbit((performance.now() - t0) / 1000);
    disc.style.transform = `perspective(900px) rotateY(${ptr.sx * 13}deg) rotateX(${-ptr.sy * 11}deg) translate(${ptr.sx * 10}px,${ptr.sy * 8}px)`;
  }
  $('spot').style.transform = `translate(${(ptr.sx + 1) / 2 * innerWidth}px,${(ptr.sy + 1) / 2 * H}px)`;
  // Bio words light up as they climb the screen
  const bb = bio.getBoundingClientRect();
  if (!still && bb.top < H && bb.bottom > 0) {
    const p = clamp((H * .88 - bb.top) / (H * .38 + bb.height * .5)) * (bioWords.length + 5);
    bioWords.forEach((w, i) => w.style.opacity = .22 + .78 * clamp((p - i) / 5));
  }
  // Logos lean away from the pointer, and the nearest ones come forward
  const wb = wall.getBoundingClientRect();
  if (!still && wb.top < H && wb.bottom > 0) {
    const mx = (ptr.sx + 1) / 2 * innerWidth, my = (ptr.sy + 1) / 2 * H;
    const spots = marks.map(m => { const l = m.closest('li'); return [wb.left + l.offsetLeft - wall.offsetLeft + l.offsetWidth / 2 - mx, wb.top + l.offsetTop - wall.offsetTop + l.offsetHeight / 2 - my]; });
    marks.forEach((m, i) => {
      const [dx, dy] = spots[i], d = Math.hypot(dx, dy) || 1, k = clamp(1 - d / 420), push = k * (1 - k) * 70;
      m.style.transform = `translate(${dx / d * push}px,${dy / d * push}px) scale(${1 + k * k * .24})`;
    });
  }
  if (s.top < H && s.bottom > 0) {
    const k = ((H * .5 - s.top) / (s.height / steps.length) % 1 + 1) % 1 - .5;
    $('tilt').style.transform = `rotateY(${9 + ptr.sx * 7}deg) rotateX(${-ptr.sy * 5 + k * 5}deg) translateY(${-k * 16}px)`;
  }
};
if (still) { frame(); addEventListener('scroll', frame, { passive: true }); addEventListener('resize', frame); }
else { const loop = () => { frame(); requestAnimationFrame(loop); }; loop(); }
}
