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
  /* ---------- выбор даты: две недели плитками вместо системного календаря ---------- */
  const days = $('[data-days]');
  if (days) {
    const wd = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
    const mon = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const long = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const part = (cls, txt) => { const s = document.createElement('span'); s.className = cls; s.textContent = txt; s.setAttribute('aria-hidden', 'true'); return s; };
    const start = new Date(); start.setHours(12, 0, 0, 0);
    days.textContent = '';
    for (let i = 0; i < 14; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const l = document.createElement('label');
      l.className = 'day' + (d.getDay() % 6 === 0 ? ' day--weekend' : '') + (i === 0 ? ' day--today' : '');
      const inp = document.createElement('input');
      inp.type = 'radio'; inp.name = 'date'; inp.value = iso(d);
      inp.setAttribute('aria-label', (i === 0 ? 'сегодня, ' : i === 1 ? 'завтра, ' : '') + long.format(d));
      l.append(inp, part('day__wd', i === 0 ? 'сегодня' : wd[d.getDay()]), part('day__num', d.getDate()), part('day__mon', mon[d.getMonth()]));
      days.appendChild(l);
    }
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
