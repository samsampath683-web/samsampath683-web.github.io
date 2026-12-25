{
  // ---- Edit here: the first six films follow the order of the cuts in showreel.mp4 ----
  const CLIP = 2.5; // seconds per film in the showreel
  const EMAIL = 'sampathsam275@gmail.com';
  const drive = id => `https://drive.google.com/file/d/${id}/view`;
  const work = [
    { img: 'chess', size: 'l', name: '64 Gambit Chess Tournament', kind: 'AI promo film for the 2026 tournament', url: drive('1yOKFOm0WNknLw_CH8D7-3qGGbW7zYVPD') },
    { img: 'pongal', size: 'm', name: 'Sam Story Pongal', kind: 'AI festival film, 2026', url: drive('1Tyd4b-tq-P2aNok6bEPYQsEndDMhgD41') },
    { img: 'optilenz', name: 'Optilenz story film', kind: 'AI brand story', url: drive('1O0iDZNS-tHs1dS9FjFOot2MKRkdBDAaC') },
    { img: 'sixty', name: '6 to 60', kind: 'Event intro film', url: drive('1enEYEdSXEafCVDN6hhXp4n_sYHd8-knn') },
    { img: 'agssus', name: 'AGSSUS Online Shopping', kind: 'Product ad for a shopping site', url: drive('1_6pVaHZKV0psaIUF2cLIhTD0fCwz8ZkS') },
    { img: 'store', size: 'm', name: 'Optilenz optical store', kind: 'AI store film', url: drive('1TLxOqyPJ1kqI1h5HGVbjSwzBk-WJTO-X') },
    { img: 'resolve', size: 'l', still: true, name: 'YouTube and shorts editing', kind: 'Videos and short-form content for a client’s channel, cut to hold viewers', url: drive('1MlHE10grbgITmWeogCabvBpflSj3yWBC') },
    { img: 'l-milestone', size: 'h', still: true, name: 'Milestone Studios', kind: 'Logo animation', url: drive('1cn3naDGUkBAKWbBEM7DJM1c-pcOFbH7D') },
    { img: 'l-acham', size: 'h', still: true, name: 'Acham Thavir', kind: 'Title animation in Tamil', url: drive('1MSIzTZ34nSY3F2XNEcYII5HHOd9Oxl1G') }
  ];
  const tools = [['davinci', 'DaVinci Resolve'], ['premiere', 'Premiere Pro'], ['aftereffects', 'After Effects'], ['photoshop', 'Photoshop'], ['illustrator', 'Illustrator'], ['figma', 'Figma'], ['html', 'HTML5'], ['css', 'CSS3'], ['js', 'JavaScript']];

  const $ = id => document.getElementById(id), all = s => [...document.querySelectorAll(s)];
  const films = work.slice(0, 6);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  $('films').innerHTML = work.map(f => `<a class="card ${f.size || ''}" ${f.still ? '' : `data-loop="${f.img}"`} href="${f.url}" target="_blank" rel="noopener"><img src="img/${f.img}.webp" loading="lazy" alt="Still from ${f.name}"><div class="glass"><b>${f.name}</b><span>${f.kind}</span></div>${f.still ? '' : '<i class="ph"></i><span class="tc"></span>'}</a>`).join('');
  $('clips').innerHTML = films.map((f, i) => `<button type="button" data-i="${i}" aria-label="Jump to ${f.name}"><img src="img/${f.img}.webp" alt=""><span>${f.name}</span></button>`).join('');
  $('dock').innerHTML = tools.map(([i, n]) => `<li><img src="img/t-${i}.webp" width="176" height="176" alt="">${n}</li>`).join('');
  $('year').textContent = new Date().getFullYear();

  // ---- Menu on phones ----
  const nav = document.querySelector('.nav'), menu = $('menu');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $('links').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // ---- Showreel timeline ----
  const reel = $('reel'), scrub = $('scrub'), play = $('play'), total = CLIP * films.length;
  const clips = [...$('clips').children];
  let current = -1;
  const show = t => {
    scrub.value = t;
    $('line').style.setProperty('--p', Math.min(1, t / total));
    const i = Math.min(films.length - 1, Math.floor(t / CLIP + 0.001));
    if (i === current) return;
    current = i;
    clips.forEach((c, n) => c.setAttribute('aria-current', n === i));
    $('nowTitle').textContent = films[i].name;
    $('nowLink').href = films[i].url;
    scrub.setAttribute('aria-valuetext', films[i].name);
  };
  const seek = t => { reel.currentTime = Math.min(t, total - 0.05); show(t); };
  const tick = () => { if (!reel.paused) { show(reel.currentTime); requestAnimationFrame(tick); } };
  const start = () => reel.play().catch(() => {});
  let stopped = calm; // true when the visitor chose to pause
  reel.addEventListener('play', () => { play.textContent = 'Pause'; tick(); });
  reel.addEventListener('pause', () => { play.textContent = 'Play'; });
  play.addEventListener('click', () => { stopped = !reel.paused; stopped ? reel.pause() : start(); });
  scrub.addEventListener('input', () => { stopped = true; reel.pause(); seek(+scrub.value); });
  clips.forEach(c => c.addEventListener('click', () => { stopped = false; seek(c.dataset.i * CLIP); start(); }));
  show(0);

  // ---- Hero: colour wipe, razor cut, draggable title ----
  const hero = $('top'), root = document.documentElement, title = $('title'), razor = document.querySelector('.razor');
  all('#title > span').forEach(s => { const i = document.createElement('i'); i.textContent = s.textContent; s.replaceChildren(i); });
  title.insertAdjacentHTML('beforeend', '<div class="box" aria-hidden="true"><em>Drag me</em></div>');
  const tag = title.querySelector('em');
  const aim = { x: 0.68, y: 0.34 }, at = { ...aim };
  const pos = { x: 0, y: 0, vx: 0, vy: 0 };
  let heroOn = true, moved = false, held = null, dragged = false;
  const began = performance.now();
  const frame = now => {
    if (!heroOn) return;
    if (!moved) { // idle, and on touch screens: the wipe moves by itself
      const t = (now - began) / 1000;
      aim.x = 0.68 + 0.2 * Math.sin(t * 0.55); aim.y = innerWidth < 760 ? 0.17 : 0.34;
    }
    at.x += (aim.x - at.x) * 0.16; at.y += (aim.y - at.y) * 0.16;
    hero.style.setProperty('--w', (at.x * 100).toFixed(2) + '%');
    hero.style.setProperty('--hy', (at.y * 100).toFixed(2) + '%');
    if (!held && (pos.x || pos.y)) { // spring the title back to its place
      pos.vx = (pos.vx - pos.x * 0.09) * 0.8; pos.vy = (pos.vy - pos.y * 0.09) * 0.8;
      pos.x += pos.vx; pos.y += pos.vy;
      if (Math.hypot(pos.x, pos.y, pos.vx, pos.vy) < 0.3) { pos.x = pos.y = pos.vx = pos.vy = 0; tag.textContent = 'Drag me'; }
      title.style.transform = pos.x || pos.y ? `translate(${pos.x}px,${pos.y}px)` : '';
    }
    requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => {
    const was = heroOn; heroOn = e.isIntersecting;
    if (heroOn) { if (!stopped) start(); if (!was && !calm) requestAnimationFrame(frame); } else reel.pause();
  }).observe(hero);
  if (!calm) requestAnimationFrame(frame);

  // Click the picture: cut to the next film
  hero.addEventListener('click', e => {
    if (dragged) { dragged = false; return; }
    if (e.target.closest('a,button,input,.timeline')) return;
    const next = (current + 1) % films.length;
    seek(next * CLIP + 0.02);
    if (!stopped) start();
    if (calm) return;
    razor.style.top = e.clientY - hero.getBoundingClientRect().top + 'px';
    razor.classList.remove('go'); hero.classList.remove('cut');
    void razor.offsetWidth;
    razor.classList.add('go'); hero.classList.add('cut');
  });

  // ---- Sound wave under the hero: the bars rise around the pointer ----
  const wave = $('wave'), ink = wave.getContext('2d');
  let bars = [], waveOn = false, wx = -999, power = 0, last = 0;
  const fit = () => {
    const r = Math.min(2, devicePixelRatio || 1);
    wave.width = wave.clientWidth * r; wave.height = wave.clientHeight * r; ink.setTransform(r, 0, 0, r, 0, 0);
    bars = Array.from({ length: Math.ceil(wave.clientWidth / 7) }, (_, i) => 0.12 + 0.3 * Math.abs(Math.sin(i * 0.31) * Math.sin(i * 0.083 + 1)) + 0.12 * Math.abs(Math.sin(i * 2.7)));
    draw(0);
  };
  const draw = now => {
    const W = wave.clientWidth, H = wave.clientHeight, mid = H / 2;
    ink.clearRect(0, 0, W, H);
    bars.forEach((b, i) => {
      const x = i * 7 + 3, near = Math.exp(-((x - wx) ** 2) / 26000);
      const h = Math.min(0.96, b * (0.75 + 0.25 * Math.sin(now / 420 + i * 0.5)) + near * (0.16 + power) * (0.55 + 0.45 * Math.sin(now / 70 + i * 1.7))) * H;
      ink.fillStyle = near > 0.25 ? '#ffe3a0' : '#a8741f';
      ink.fillRect(x, mid - h / 2, 3, h);
    });
  };
  const beat = now => { if (!waveOn) return; power *= 0.94; draw(now); requestAnimationFrame(beat); };
  fit(); addEventListener('resize', fit);
  if (!calm) new IntersectionObserver(([e]) => { const was = waveOn; waveOn = e.isIntersecting; if (waveOn && !was) requestAnimationFrame(beat); }).observe(wave);

  // ---- Mouse only: glass rims, poster tilt, magnetic buttons, dock, title drag, film scrub ----
  if (mouse && !calm) {
    const dock = $('dock'), icons = [...dock.children], back = document.querySelector('.back');
    let ev = null;
    const react = () => {
      const e = ev; ev = null;
      root.style.setProperty('--x', e.clientX + 'px'); root.style.setProperty('--y', e.clientY + 'px');
      power = Math.min(0.75, power + Math.abs(e.clientX - last) / 260); wx = last = e.clientX;
      if (heroOn && !held) { const r = hero.getBoundingClientRect(); moved = true; aim.x = Math.min(0.985, Math.max(0.015, e.clientX / r.width)); aim.y = Math.min(0.92, Math.max(0.16, (e.clientY - r.top) / r.height)); }
      back.style.setProperty('--bx', (0.5 - e.clientX / innerWidth) * 36 + 'px');
      back.style.setProperty('--by', (0.5 - e.clientY / innerHeight) * 24 + 'px');
      for (const g of glass) {
        const r = g.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) continue;
        g.style.setProperty('--mx', e.clientX - r.left + 'px'); g.style.setProperty('--my', e.clientY - r.top + 'px');
      }
    };
    const glass = all('.glass');
    addEventListener('pointermove', e => { if (!ev) requestAnimationFrame(react); ev = e; }, { passive: true });

    all('[data-tilt]').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), max = r.width > 800 ? 3 : 8;
        c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * max + 'deg');
        c.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * max + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    all('.btn').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px,${(e.clientY - r.top - r.height / 2) * 0.26}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    dock.addEventListener('pointermove', e => icons.forEach(i => { const r = i.getBoundingClientRect(); i.style.setProperty('--k', Math.max(0, 1 - Math.abs(e.clientX - r.left - r.width / 2) / 190).toFixed(2)); }));
    dock.addEventListener('pointerleave', () => icons.forEach(i => i.style.setProperty('--k', 0)));

    title.addEventListener('pointerdown', e => {
      if (e.button) return;
      held = [e.clientX - pos.x, e.clientY - pos.y]; dragged = false;
      title.setPointerCapture(e.pointerId); title.classList.add('held');
    });
    title.addEventListener('pointermove', e => {
      if (!held) return;
      pos.x = e.clientX - held[0]; pos.y = e.clientY - held[1]; pos.vx = pos.vy = 0;
      if (Math.hypot(pos.x, pos.y) > 4) dragged = true;
      tag.textContent = `X ${Math.round(pos.x)}  Y ${Math.round(pos.y)}`;
      title.style.transform = `translate(${pos.x}px,${pos.y}px)`;
    });
    const drop = () => { held = null; title.classList.remove('held'); };
    title.addEventListener('pointerup', drop); title.addEventListener('pointercancel', drop);

    // Films: move across a card to scrub through it, as in a media pool
    all('[data-loop]').forEach(c => {
      const tc = c.querySelector('.tc');
      let v, want = 0;
      const go = () => { if (v && v.readyState && !v.seeking && Math.abs(v.currentTime - want) > 0.03) v.currentTime = want; };
      c.addEventListener('pointerenter', () => {
        v = Object.assign(document.createElement('video'), { src: `loop/${c.dataset.loop}.mp4`, muted: true, playsInline: true, preload: 'auto' });
        v.addEventListener('loadeddata', go); v.addEventListener('seeked', go);
        c.querySelector('img').after(v); c.classList.add('scrub');
      });
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect(), p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        want = p * (CLIP - 0.06);
        c.style.setProperty('--s', p * 100 + '%');
        tc.textContent = `00:0${Math.floor(want)}:${String(Math.floor(want % 1 * 24)).padStart(2, '0')}`;
        go();
      });
      c.addEventListener('pointerleave', () => { v?.remove(); v = null; c.classList.remove('scrub'); });
    });
  }

  // ---- Posters ----
  const rail = $('rail');
  const move = d => rail.scrollBy({ left: d * (rail.querySelector('figure').offsetWidth + 22), behavior: calm ? 'auto' : 'smooth' });
  $('prev').addEventListener('click', () => move(-1));
  $('next').addEventListener('click', () => move(1));
  rail.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
  });
  let grab = null;
  rail.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { grab = [e.clientX, rail.scrollLeft]; rail.classList.add('drag'); } });
  addEventListener('pointermove', e => { if (grab) rail.scrollLeft = grab[1] - (e.clientX - grab[0]); });
  addEventListener('pointerup', () => { grab = null; rail.classList.remove('drag'); });

  // ---- Brief ----
  const form = $('brief'), status = $('status');
  const fields = [...form.elements].filter(e => e.name);
  try { // keep an unsent draft while this tab is open
    const d = JSON.parse(sessionStorage.getItem('brief') || '{}');
    fields.forEach(e => { if (d[e.name]) e.value = d[e.name]; });
  } catch {}
  form.addEventListener('input', e => {
    e.target.removeAttribute('aria-invalid');
    try { sessionStorage.setItem('brief', JSON.stringify(Object.fromEntries(new FormData(form)))); } catch {}
  });
  const brief = () => {
    const bad = fields.filter(e => e.required && !e.value.trim());
    fields.forEach(e => bad.includes(e) ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid'));
    if (bad.length) { status.textContent = 'Add your name and a line about the project first.'; bad[0].focus(); return null; }
    const v = Object.fromEntries(new FormData(form));
    return `Hi Sampath, I have a project for Sam Story.\n\nName: ${v.name}\nService: ${v.service}\nPhone: ${v.phone || '-'}\nLocation: ${v.place || '-'}\n\n${v.about}`;
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = brief();
    if (!text) return;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Project brief')}&body=${encodeURIComponent(text)}`;
    status.textContent = 'Your email app should open with the brief ready to send. If it doesn’t, copy the brief instead.';
  });
  $('copy').addEventListener('click', async () => {
    const text = brief();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Brief copied. Paste it in a message to @_sam_story__ on Instagram.';
    } catch { status.textContent = 'Copying is blocked in this browser. Use the email button instead.'; }
  });
}
