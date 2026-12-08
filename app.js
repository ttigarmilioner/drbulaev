/* Др. Булаев — интерактив: меню, запись, валидация форм */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- header shadow + mobile bar ---------- */
  const header = $('#header');
  const mbar = $('#mbar');
  const hero = $('#top');
  const booking = $('#booking');
  let heroOut = false, bookingIn = false;
  const syncBar = () => mbar && mbar.classList.toggle('is-visible', heroOut && !bookingIn);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; header.classList.toggle('is-scrolled', heroOut || window.scrollY > 8); syncBar(); }, { rootMargin: '-120px 0px 0px 0px' }).observe(hero);
    new IntersectionObserver(([e]) => { bookingIn = e.isIntersecting; syncBar(); }, { threshold: 0.15 }).observe(booking);
  }
  window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 8), { passive: true });

  /* ---------- active nav link ---------- */
  const navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => io.observe(s));
  }

  /* ---------- mobile menu ---------- */
  const menu = $('#menu');
  const openBtn = $('[data-menu-open]');
  const openMenu = () => {
    menu.classList.add('is-open'); openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('nav a', menu).focus(), 50);
  };
  const closeMenu = (returnFocus = true) => {
    menu.classList.remove('is-open'); openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (returnFocus) openBtn.focus({ preventScroll: true });
  };
  openBtn.addEventListener('click', openMenu);
  const desktopMq = window.matchMedia('(min-width: 1101px)');
  const onDesktop = (e) => { if (e.matches && menu.classList.contains('is-open')) closeMenu(false); };
  if (desktopMq.addEventListener) desktopMq.addEventListener('change', onDesktop); else desktopMq.addListener(onDesktop);
  $$('[data-menu-close]', menu).forEach((el) => el.addEventListener('click', () => closeMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu();
    if (e.key === 'Tab' && menu.classList.contains('is-open')) {
      const f = $$('a, button', menu); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- reveal on scroll ---------- */
  const revealSel = '.section__head, .faq__head, .symptom, .symptoms__note, .service, .services__note, .process .frame, .step, .about .frame, .about__text > *, .guide, .faq__list > details, .booking__intro, .booking__card, .aside-list li, .messenger, .contact__info > *, .contact__card';
  if ('IntersectionObserver' in window && !reduceMotion) {
    const items = $$(revealSel);
    const ro = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    items.forEach((el) => {
      const sibs = [...el.parentElement.children].filter((c) => c.matches(revealSel));
      el.style.setProperty('--i', Math.min(sibs.indexOf(el), 6));
      el.setAttribute('data-reveal', '');
      ro.observe(el);
    });
    /* переход по якорю: показать сразу, без ожидания анимации */
    window.addEventListener('hashchange', () => {
      const t = $(location.hash); if (t) $$('[data-reveal]', t).forEach((el) => el.classList.add('is-in'));
    });
  }

  /* ---------- process: progress line ---------- */
  const steps = $('.steps');
  if (steps) {
    const stepEls = $$('.step', steps);
    let ticking = false;
    const update = () => {
      ticking = false;
      const base = steps.getBoundingClientRect();
      const nums = stepEls.map((s) => $('.step__num', s).getBoundingClientRect());
      const top = nums[0].top + nums[0].height / 2 - base.top;
      const bottom = nums[nums.length - 1].top + nums[nums.length - 1].height / 2 - base.top;
      if (!(bottom > top)) return;
      steps.style.setProperty('--line-t', top + 'px');
      steps.style.setProperty('--line-h', (bottom - top) + 'px');
      const mark = window.innerHeight * 0.62;
      const p = Math.min(1, Math.max(0, (mark - (base.top + top)) / (bottom - top)));
      steps.style.setProperty('--p', reduceMotion ? 1 : p.toFixed(3));
      stepEls.forEach((s, i) => s.classList.toggle('is-on', reduceMotion || nums[i].top + nums[i].height / 2 < mark));
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    update();
  }

  /* ---------- booking: preselect format from service cards ---------- */
  const bForm = $('#booking-form');
  const syncReveal = () => {
    const v = (bForm.querySelector('input[name="format"]:checked') || {}).value;
    $$('[data-show-for]', bForm).forEach((el) => { el.hidden = el.dataset.showFor !== v; });
    const w = (bForm.querySelector('input[name="when"]:checked') || {}).value;
    $$('[data-show-when]', bForm).forEach((el) => { el.hidden = el.dataset.showWhen !== w; });
    const c = (bForm.querySelector('input[name="contact"]:checked') || {}).value;
    $$('[data-show-contact]', bForm).forEach((el) => { el.hidden = el.dataset.showContact !== c; });
    const pl = $('[data-phone-label]', bForm);
    if (pl) pl.textContent = c === 'whatsapp' ? 'Номер WhatsApp' : 'Телефон';
  };
  /* ---------- попап записи: карточка формы переезжает в диалог и обратно ---------- */
  const modal = $('#book-modal');
  const slot = modal && $('[data-modal-slot]', modal);
  const card = $('.booking__card');
  const canModal = modal && typeof modal.showModal === 'function' && card;
  let holder = null, opener = null;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const openModal = (trigger) => {
    opener = trigger;
    holder = document.createElement('div');
    holder.className = 'booking__card booking__card--holder';
    holder.style.height = card.offsetHeight + 'px';
    holder.setAttribute('aria-hidden', 'true');
    card.replaceWith(holder);
    slot.appendChild(card);
    document.documentElement.classList.add('modal-open');
    modal.showModal();
    modal.scrollTop = 0;
    if (finePointer) { const n = $('#b-name'); if (n && !n.value) n.focus(); }
  };
  if (canModal) {
    modal.addEventListener('close', () => {
      if (holder) { holder.replaceWith(card); holder = null; }
      document.documentElement.classList.remove('modal-open');
      const back = opener && opener.offsetParent ? opener : (menu && openBtn.offsetParent ? openBtn : null);
      if (back) back.focus({ preventScroll: true });
      opener = null;
    });
    modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-modal-close]')) modal.close(); });
  }
  $$('[data-book]').forEach((a) => a.addEventListener('click', (e) => {
    const fmt = a.dataset.book;
    if (fmt) { const r = bForm.querySelector(`input[name="format"][value="${fmt}"]`); if (r) { r.checked = true; syncReveal(); } }
    if (canModal && !modal.open) { e.preventDefault(); openModal(a); return; }
    setTimeout(() => { const n = $('#b-name'); if (n && !n.value) n.focus({ preventScroll: true }); }, 450);
  }));
  bForm.addEventListener('change', (e) => { if (['format', 'when', 'contact'].includes(e.target.name)) syncReveal(); });
  bForm.addEventListener('reset', () => setTimeout(syncReveal));
  syncReveal();
  window.addEventListener('pageshow', syncReveal);
  /* ---------- календарь записи: месяц сеткой, как на 6form.ru ---------- */
  const cal = $('[data-cal]');
  if (cal) {
    const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    const WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
    const off = (cal.dataset.offDays || '').split(',').map((s) => +s.trim()).filter(Boolean);
    const ahead = +cal.dataset.monthsAhead || 3;
    const long = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const last = new Date(today); last.setMonth(last.getMonth() + ahead);
    const minView = new Date(today.getFullYear(), today.getMonth(), 1);
    const maxView = new Date(last.getFullYear(), last.getMonth(), 1);
    let view = new Date(minView);
    let selected = '';
    const arrow = (d) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    cal.innerHTML = `<div class="cal__head">
        <button type="button" class="cal__nav" data-cal-prev aria-label="Предыдущий месяц">${arrow('M15 6l-6 6 6 6')}</button>
        <span class="cal__title" aria-live="polite"></span>
        <button type="button" class="cal__nav" data-cal-next aria-label="Следующий месяц">${arrow('M9 6l6 6-6 6')}</button>
      </div>
      <div class="cal__wd" aria-hidden="true">${WD.map((w, i) => `<span${i > 4 ? ' class="is-we"' : ''}>${w}</span>`).join('')}</div>
      <div class="cal__grid" role="group" aria-label="Дни месяца"></div>
      ${off.length ? '<p class="cal__legend" aria-hidden="true"><span class="cal__key"></span>свободно<span class="cal__key cal__key--off"></span>приёма нет</p>' : ''}
      <input type="hidden" name="date" value="">`;
    const title = $('.cal__title', cal), grid = $('.cal__grid', cal), field = $('input[name="date"]', cal);
    const prev = $('[data-cal-prev]', cal), next = $('[data-cal-next]', cal);
    const wait = $('[data-time-wait]'), opts = $('[data-time-opts]');
    const syncTime = () => { if (wait) wait.hidden = !!selected; if (opts) opts.hidden = !selected; };

    const render = (focusIso) => {
      title.textContent = `${MONTHS[view.getMonth()]} ${view.getFullYear()}`;
      prev.disabled = view <= minView; next.disabled = view >= maxView;
      grid.textContent = '';
      const lead = (view.getDay() + 6) % 7;
      for (let i = 0; i < lead; i++) grid.appendChild(document.createElement('span'));
      const dim = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      const btns = [];
      for (let n = 1; n <= dim; n++) {
        const d = new Date(view.getFullYear(), view.getMonth(), n);
        const v = iso(d);
        const wd = (d.getDay() + 6) % 7 + 1;
        const past = d < today || d > last;
        const isOff = !past && off.includes(wd);
        if (past || isOff) {
          const s = document.createElement('span');
          s.className = 'cal__day ' + (isOff ? 'is-off' : 'is-past');
          s.textContent = n; s.setAttribute('aria-hidden', 'true');
          grid.appendChild(s); continue;
        }
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'cal__day'; b.textContent = n; b.dataset.date = v; b.tabIndex = -1;
        if (+d === +today) b.classList.add('is-today');
        b.setAttribute('aria-label', (+d === +today ? 'сегодня, ' : '') + long.format(d));
        b.setAttribute('aria-pressed', v === selected ? 'true' : 'false');
        grid.appendChild(b); btns.push(b);
      }
      const target = btns.find((b) => b.dataset.date === (focusIso || selected)) || btns[0];
      if (target) { target.tabIndex = 0; if (focusIso) target.focus(); }
    };
    const choose = (v) => {
      selected = v; field.value = v;
      $$('.cal__day[data-date]', grid).forEach((b) => b.setAttribute('aria-pressed', b.dataset.date === v ? 'true' : 'false'));
      syncTime();
    };
    const shift = (m) => { view = new Date(view.getFullYear(), view.getMonth() + m, 1); render(); };
    prev.addEventListener('click', () => shift(-1));
    next.addEventListener('click', () => shift(1));
    grid.addEventListener('click', (e) => {
      const b = e.target.closest('.cal__day[data-date]'); if (!b) return;
      $$('.cal__day[data-date]', grid).forEach((x) => { x.tabIndex = -1; }); b.tabIndex = 0;
      choose(b.dataset.date);
    });
    grid.addEventListener('keydown', (e) => {
      const b = e.target.closest('.cal__day[data-date]'); if (!b) return;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!step) return;
      e.preventDefault();
      const d = new Date(b.dataset.date + 'T00:00:00');
      for (let i = 0; i < 31; i++) {
        d.setDate(d.getDate() + step);
        if (d < today || d > last) return;
        if (!off.includes((d.getDay() + 6) % 7 + 1)) break;
      }
      const v = iso(d);
      if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) view = new Date(d.getFullYear(), d.getMonth(), 1);
      render(v);
    });
    bForm.addEventListener('reset', () => { selected = ''; view = new Date(minView); setTimeout(() => { field.value = ''; render(); syncTime(); }); });
    render(); syncTime();
  }

  /* ---------- phone mask: +7 по умолчанию, международный номер через «+» ---------- */
  const phoneDigits = (v) => v.replace(/\D/g, '');
  const isIntl = (v) => /^\s*\+\s*[0-689]/.test(v);       // +49…, +380… (не +7)
  const fmtRu = (raw) => {
    let d = phoneDigits(raw);
    if (!d.length) return '';
    if (d.length === 1 && /[78]/.test(d)) return '+7';
    if (/^[78]/.test(d)) d = d.slice(1);                   // 8 926… / 7 926… / +7 926…
    d = d.slice(0, 10);
    let out = '+7 (' + d.slice(0, 3);
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  };
  const fmtPhone = (raw) => {
    if (/^\s*\+\s*$/.test(raw)) return '+';                // начали вводить код страны
    return isIntl(raw) ? '+' + phoneDigits(raw).slice(0, 15) : fmtRu(raw);
  };
  const phoneOk = (v) => {
    const d = phoneDigits(v);
    return isIntl(v) ? d.length >= 8 && d.length <= 15 : d.length === 11;
  };
  $$('[data-phone]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const old = inp.value;
      const pos = inp.selectionStart == null ? old.length : inp.selectionStart;
      const atEnd = pos >= old.length;
      const before = phoneDigits(old.slice(0, pos)).length;
      const next = fmtPhone(old);
      inp.value = next;
      let c = next.length;
      if (!atEnd) {
        let n = 0;
        for (c = 0; c < next.length && n < before; c++) if (/\d/.test(next[c])) n++;
      }
      try { inp.setSelectionRange(c, c); } catch (_) { /* type=tel без выделения */ }
    });
  });

  /* ---------- validation ---------- */
  const msgFor = (el) => (!el.value.trim() && el.type !== 'checkbox' && el.dataset.msgEmpty) || el.dataset.msg || 'Заполните поле';
  const check = (el) => {
    let ok = true;
    if (el.type === 'checkbox') ok = !el.required || el.checked;
    else if (el.hasAttribute('data-phone')) ok = phoneOk(el.value);
    else if (el.required) ok = el.value.trim().length >= (+el.getAttribute('minlength') || 1);
    const field = el.closest('.field');
    const err = field && field.querySelector('.field__error');
    if (field) field.classList.toggle('has-error', !ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (err) err.textContent = ok ? '' : msgFor(el);
    const f = el.form;
    if (ok && f && !f.querySelector('.has-error')) { const sm = f.querySelector('[data-summary]'); if (sm) sm.classList.remove('is-visible'); }
    return ok;
  };

  $$('form[data-form]').forEach((form) => {
    const name = form.dataset.form;
    const success = $(`[data-success="${name}"]`);
    const summary = $('[data-summary]', form);
    const fields = $$('[required]', form);

    fields.forEach((el) => {
      el.addEventListener('blur', () => { if (el.type !== 'checkbox' && (el.value || el.closest('.field').classList.contains('has-error'))) check(el); });
      el.addEventListener('input', () => { if (el.closest('.field').classList.contains('has-error')) check(el); });
      el.addEventListener('change', () => { if (el.type === 'checkbox') check(el); });
    });

    let sending = false;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;
      const bad = fields.filter((el) => !check(el));
      const list = $('ul', summary);
      if (bad.length) {
        list.innerHTML = bad.map((el) => `<li><a href="#${el.id || ''}">${msgFor(el)}</a></li>`).join('');
        summary.classList.add('is-visible');
        $$('a', list).forEach((a, i) => a.addEventListener('click', (ev) => { ev.preventDefault(); bad[i].focus(); }));
        if (bad.length > 1) summary.focus(); else bad[0].focus();
        return;
      }
      summary.classList.remove('is-visible');

      const btn = $('button[type="submit"]', form);
      const label = btn.textContent;
      /* без disabled: так фокус остаётся на кнопке */
      sending = true;
      btn.setAttribute('aria-busy', 'true'); btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Отправляем…';

      const data = Object.fromEntries(new FormData(form));
      if (data.when === 'soon') { delete data.date; delete data.time; }
      try {
        /* Подключение: укажите data-endpoint (обработчик PHP / Telegram-бот / CRM). Без него — демо-режим. */
        if (form.dataset.endpoint) {
          const res = await fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ form: name, ...data }) });
          if (!res.ok) throw new Error(res.status);
        } else {
          await new Promise((r) => setTimeout(r, 900));
        }
        form.hidden = true;
        success.classList.add('is-visible');
        success.setAttribute('tabindex', '-1'); success.focus();
      } catch (err) {
        list.innerHTML = '<li>Не удалось отправить. Попробуйте ещё раз, позвоните по <a href="tel:+79267761875">+7&nbsp;926&nbsp;776-18-75</a> или напишите в <a href="https://wa.me/79267761875" target="_blank" rel="noopener">WhatsApp</a> / <a href="https://telegram.me/BUL_502" target="_blank" rel="noopener">Telegram</a>.</li>';
        summary.classList.add('is-visible'); summary.focus();
      } finally {
        sending = false;
        btn.removeAttribute('aria-busy'); btn.removeAttribute('aria-disabled'); btn.textContent = label;
      }
    });

    const resetBtn = $(`[data-reset="${name}"]`);
    if (resetBtn) resetBtn.addEventListener('click', () => {
      form.reset(); form.hidden = false; success.classList.remove('is-visible');
      $$('.has-error', form).forEach((f) => f.classList.remove('has-error'));
      $$('[aria-invalid]', form).forEach((f) => f.removeAttribute('aria-invalid'));
      $$('.field__error', form).forEach((f) => { f.textContent = ''; });
      summary.classList.remove('is-visible'); $('ul', summary).innerHTML = '';
      if (name === 'booking') syncReveal();
      const first = $('input[name="name"]', form); if (first) first.focus();
    });
  });
})();
