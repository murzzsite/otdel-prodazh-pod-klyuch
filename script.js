const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/QR6EY6C9YY';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Клуб директоров: бизнес, маркетинг и менеджмент"],
    ["max_2/channel", "MAX · SalesValue / Коммерческий директор на удалёнке"],
    ["max_3/channel", "MAX · B2B Маркетинг: от хаоса к системе"],
    ["max_4/channel", "MAX · Сообщество предпринимателей"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && !/motion=1/.test(location.search);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ');
  const rub = n => fmt(n) + ' ₽';

  // entrance
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));
  setTimeout(() => root.classList.add('ready'), 1200);

  // sticky bar
  safe(() => {
    const bar = $('#bar'), hero = $('#top');
    const f = () => bar.classList.toggle('show', hero.getBoundingClientRect().bottom < 60);
    addEventListener('scroll', f, { passive: true }); f();
  });

  // reveal
  safe(() => {
    const els = $$('[data-r]');
    els.forEach(el => {
      const sibs = [...el.parentElement.children].filter(x => x.hasAttribute('data-r'));
      el.style.setProperty('--d', (Math.max(0, sibs.indexOf(el)) * 0.09) + 's');
    });
    let tick = false;
    const check = () => {
      tick = false;
      els.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * 0.92) el.classList.add('in'); });
    };
    const onS = () => { if (!tick) { tick = true; requestAnimationFrame(check); } };
    addEventListener('scroll', onS, { passive: true }); addEventListener('resize', onS);
    check(); setTimeout(check, 300);
  });

  // counters
  safe(() => {
    $$('[data-count]').forEach(el => {
      const to = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
      let done = false;
      const run = () => {
        if (done) return; done = true;
        if (reduce) { el.textContent = pre + to + suf; return; }
        const t0 = performance.now();
        const step = t => {
          const p = clamp((t - t0) / 1400);
          el.textContent = pre + Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      const chk = () => { if (el.getBoundingClientRect().top < innerHeight * 0.9) { run(); removeEventListener('scroll', chk); } };
      addEventListener('scroll', chk, { passive: true }); chk();
    });
  });

  // magnetic buttons (fine pointer only)
  safe(() => {
    if (reduce || !matchMedia('(pointer:fine)').matches) return;
    $$('[data-mag]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  });

  // stamp turns with scroll
  safe(() => {
    const st = $('.stamp'); if (!st || reduce) return;
    addEventListener('scroll', () => { st.style.transform = `rotate(${12 + scrollY * 0.12}deg)`; }, { passive: true });
  });

  // ---------- funnel ----------
  const W = [440, 350, 260, 170, 100], X0 = 260, TOP = 20, SH = 110, GAP = 12;
  const colors = ['#bfdcdf', '#8cc3c9', '#4fa0aa', '#1d7a86'];
  const names = ['Заявки', 'Дошли до разговора', 'Дошли до встречи', 'Сделки'];
  const holes = [{ stage: 0, side: 1 }, { stage: 1, side: -1 }, { stage: 2, side: 1 }];
  holes.forEach(h => {
    const y0 = TOP + h.stage * (SH + GAP), a = W[h.stage], b = W[h.stage + 1];
    h.y = y0 + SH * .5; h.x = X0 + h.side * (a + b) / 4;
  });
  const widthAt = y => {
    const i = clamp(Math.floor((y - TOP) / (SH + GAP)), 0, 3), y0 = TOP + i * (SH + GAP), t = clamp((y - y0) / SH);
    return W[i] + (W[i + 1] - W[i]) * t;
  };
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };

  const funnels = [];
  $$('[data-funnel]').forEach(host => {
    const svg = mk('svg', { viewBox: '0 0 520 600', 'aria-hidden': 'true' }, host);
    W.slice(0, 4).forEach((w, i) => {
      const y = TOP + i * (SH + GAP), a = w / 2, b = W[i + 1] / 2;
      mk('polygon', { points: `${X0 - a},${y} ${X0 + a},${y} ${X0 + b},${y + SH} ${X0 - b},${y + SH}`, fill: colors[i] }, svg);
      const t = mk('text', { x: X0, y: y + SH / 2 + 6, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: i < 2 ? '#11222b' : '#fff' }, svg);
      t.textContent = names[i];
    });
    mk('rect', { x: X0 - 50, y: TOP + 4 * (SH + GAP) - GAP, width: 100, height: 60, fill: '#1d7a86' }, svg);
    holes.forEach(h => {
      const g = mk('g', {}, svg);
      mk('circle', { cx: h.x, cy: h.y, r: 15, fill: '#d63a1c' }, g);
      const p = mk('g', { class: 'patch', opacity: 0 }, svg);
      mk('rect', { x: h.x - 24, y: h.y - 24, width: 48, height: 48, rx: 12, fill: '#11222b' }, p);
      mk('path', { d: `M${h.x - 11} ${h.y + 1} l8 8 l14 -17`, fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
      h.patchEls = h.patchEls || []; h.patchEls.push(p);
    });
    const num = mk('text', { x: X0, y: 564, 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 700, fill: '#fff', 'font-family': 'Unbounded, Onest, sans-serif' }, svg);
    num.setAttribute('class', 'dealnum');
    const cap = mk('text', { x: X0 + 78, y: 578, 'font-size': 15, 'font-weight': 500, fill: '#11222b' }, svg);
    cap.textContent = 'из 100 заявок';
    const canvas = document.createElement('canvas'); host.appendChild(canvas);
    funnels.push({ host, svg, canvas, ctx: canvas.getContext('2d'), num, parts: [], acc: 0, f: [0, 0, 0], p: 0, scene: host.hasAttribute('data-scene'), vis: true });
  });

  const fitCanvas = F => {
    const r = F.host.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    F.canvas.width = Math.max(1, r.width * d); F.canvas.height = Math.max(1, r.height * d);
    F.k = r.width / 520 * d; F.d = d;
  };
  funnels.forEach(F => {
    fitCanvas(F);
    new IntersectionObserver(es => { F.vis = es[0].isIntersecting; }).observe(F.host);
  });
  addEventListener('resize', () => funnels.forEach(fitCanvas));

  // scene progress
  const scene = $('#scene'), panes = $$('.pane');
  const progress = () => {
    if (!scene) return 0;
    const r = scene.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight));
  };
  const setPanes = p => {
    const idx = p < .22 ? 0 : p < .46 ? 1 : p < .7 ? 2 : 3;
    panes.forEach((el, i) => { el.classList.toggle('on', i === idx); el.classList.toggle('past', i < idx); });
  };

  let last = performance.now();
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const sp = progress();
    funnels.forEach(F => {
      if (F.scene) {
        F.p = sp; setPanes(sp);
        F.f = holes.map((h, i) => clamp((sp - (.2 + i * .24)) / .08));
      } else F.f = [0, 0, 0];
      holes.forEach((h, i) => h.patchEls[funnels.indexOf(F)] && (h.patchEls[funnels.indexOf(F)].setAttribute('opacity', F.f[i] > .5 ? 1 : 0)));
      const patched = F.f.reduce((a, b) => a + b, 0) / 3;
      F.num.textContent = (8 + 4 * patched).toFixed(0).replace(/^(\d)$/, '$1');
      if (reduce) { draw(F, true); return; }
      if (!F.vis || document.hidden) return;
      F.acc += dt * 16;
      while (F.acc >= 1) {
        F.acc--;
        const hw = W[0] / 2 - 40;
        F.parts.push({ x: X0 + (Math.random() * 2 - 1) * hw, y: TOP + 4, vy: 70 + Math.random() * 50, vx: 0, leak: false, t: Math.random() });
      }
      F.parts.forEach(q => {
        if (q.leak) { q.vy += 520 * dt; q.y += q.vy * dt; q.x += q.vx * dt; return; }
        const y0 = q.y; q.y += q.vy * dt;
        holes.forEach((h, i) => {
          if (!q.leak && y0 < h.y && q.y >= h.y && Math.random() < (1 - F.f[i]) * .38) { q.leak = true; q.vx = h.side * (60 + Math.random() * 70); q.vy = -30; q.x = h.x; }
        });
        if (!q.leak) {
          const half = widthAt(Math.min(q.y, TOP + 4 * (SH + GAP) - GAP)) / 2 - 14;
          q.x = X0 + clamp((q.x - X0) * .985 + Math.sin(now / 500 + q.t * 9) * .3, -half, half);
        }
      });
      F.parts = F.parts.filter(q => q.y < 600);
      draw(F);
    });
    requestAnimationFrame(frame);
  };
  const draw = (F, still) => {
    const c = F.ctx, k = F.k;
    c.clearRect(0, 0, F.canvas.width, F.canvas.height);
    if (still) {
      c.fillStyle = '#d63a1c';
      holes.forEach((h, i) => { if (F.f[i] < .5) for (let j = 1; j < 4; j++) { c.beginPath(); c.arc((h.x + h.side * 12 * j) * k, (h.y + 18 * j * j) * k, 5 * k, 0, 7); c.fill(); } });
      return;
    }
    F.parts.forEach(q => {
      c.fillStyle = q.leak ? '#d63a1c' : '#ffffff';
      c.beginPath(); c.arc(q.x * k, q.y * k, (q.leak ? 5.5 : 4) * k, 0, 7); c.fill();
    });
  };
  requestAnimationFrame(frame);

  // ---------- calc ----------
  safe(() => {
    const R = $('#cRev'), C = $('#cChk'), V = $('#cConv');
    const bN = $('#bNow'), bA = $('#bAft'), sum = $('#sumTxt'), how = $('#howTxt');
    const render = () => {
      const rev = +R.value, chk = +C.value, conv = +V.value;
      $('#oRev').textContent = rub(rev); $('#oChk').textContent = rub(chk); $('#oConv').textContent = conv.toString().replace('.', ',') + ' %';
      const after = rev * 1.2, deals = rev / chk;
      const conv2 = conv * 1.2 / 1.1;
      bN.style.height = '83%'; bA.style.height = '100%';
      sum.textContent = '';
      const b = s => { const e = document.createElement('b'); e.textContent = s; return e; };
      sum.append('Выручка ', rub(rev), ' → ', b(rub(after)), ' в месяц');
      how.textContent = 'Это +' + rub(after - rev) + ' в месяц и +' + rub((after - rev) * 12) + ' за год. Чтобы получить рост на 20%, чек вырастает на 10% (до ' + rub(chk * 1.1) + '), а конверсия с ' + conv.toString().replace('.', ',') + '% до ' + conv2.toFixed(1).replace('.', ',') + '% на том же потоке заявок. Сделок в месяц: ' + deals.toFixed(1).replace('.', ',') + ' → ' + (deals * 1.2 / 1.1 * 1.1).toFixed(1).replace('.', ',') + '.';
    };
    [R, C, V].forEach(e => e.addEventListener('input', render)); render();
  });

  // phone mask
  // Preserve the full value during typing and paste. Format a complete local number on blur.
  function leadPhoneValue(raw) {
    const s = String(raw || '').trim();
    if (!/^\+?[\d\s().–—-]+$/.test(s)) return '';
    const digits = s.replace(/\D/g, '');
    if (s.startsWith('+')) {
      if (digits.startsWith('7')) return digits.length === 11 ? s : '';
      return /^[1-9]\d{7,14}$/.test(digits) ? s : '';
    }
    if (/^[78]\d{10}$/.test(digits)) return '+7' + digits.slice(1);
    if (/^[349]\d{9}$/.test(digits)) return '+7' + digits;
    return '';
  }
  function finishLeadPhone(field) {
    const phone = leadPhoneValue(field.value);
    if (!phone) return;
    if (!phone.startsWith('+7')) return;
    const d = phone.replace(/\D/g, '');
    field.value = '+7 (' + d.slice(1, 4) + ') ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9);
  }
  document.querySelectorAll('#leadForm input[name="phone"]').forEach(field => {
    field.addEventListener('blur', () => finishLeadPhone(field));
  });

  // form
  const form = $('#leadForm');
  let leadPending = false;
  const leadFeedback = document.getElementById('leadFormStatus');
  function showLeadStatus(message, field, fallback) {
    if (!leadFeedback) return;
    leadFeedback.hidden = !message;
    leadFeedback.textContent = message;
    if (fallback) {
      const link = document.createElement('a');
      link.href = fallback.href;
      link.textContent = fallback.label;
      link.style.cssText = 'display:inline-block;padding:8px 0;color:inherit;text-decoration:underline;text-underline-offset:3px';
      if (link.protocol === 'https:') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      leadFeedback.append(document.createElement('br'), link);
    }
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
  }
  form?.addEventListener('input', e => {
    e.target.removeAttribute('aria-invalid');
    if (!leadPending) showLeadStatus('');
  });
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const phoneInput = e.currentTarget.elements.namedItem('phone');
    const dial = leadPhoneValue(phoneInput.value);
    if (dial && !phoneInput.value.trim().startsWith('+')) phoneInput.value = dial;
    if (leadPending) return;
    const btn = form.querySelector('button[type="submit"]');
    const label = btn;
    const orig = label.textContent;
    const payload = Object.fromEntries(new FormData(form));
    if (payload._gotcha) return;
    const fields = form.elements;
    const contact = (payload.phone || '').trim();
    const validPhone = !!dial;
    payload.name = (payload.name || '').trim();
    if (!payload.name) return showLeadStatus('Укажите, как к вам обращаться.', fields.namedItem('name'));
    const username = contact.replace(/^(?:(?:https?:\/\/)?t\.me\/|@)/i, '').replace(/\/$/, '');
    const telegram = /^[a-z][a-z0-9_]{2,31}$/i.test(username);
    if (!validPhone && !telegram) {
      return showLeadStatus('Укажите полный номер телефона или имя пользователя Telegram, например @primer.', fields.namedItem('phone'));
    }
    payload.phone = contact;
    if (!fields.namedItem('consent').checked) {
      return showLeadStatus('Для отправки заявки отметьте согласие на обработку персональных данных.', fields.namedItem('consent'));
    }
    delete payload.consent;
    payload.comment = 'Выручка в месяц: ' + payload.revenue;
    leadPending = true;
    btn.disabled = true;
    label.textContent = 'Отправляем…';
    showLeadStatus('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {

      const response = await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(withChecklistSource(payload)),
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const receipt = await response.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
    } catch (error) {
      const message = error.name === 'AbortError'
        ? 'Сервер не подтвердил получение заявки. Введённые данные остались в форме.'
        : 'Не удалось подтвердить отправку. Данные остались в форме. Попробуйте ещё раз.';
      showLeadStatus(message, null, null);
      return;
    } finally {
      clearTimeout(timeout);
      leadPending = false;
      label.textContent = orig;
      btn.disabled = false;
    }
    form.reset();

    showLeadStatus('Заявка отправлена.');
  });
})();
