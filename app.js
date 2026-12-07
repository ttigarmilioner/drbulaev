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
    navLinks.forEach((a) => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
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

  /* ---------- ticker pause ---------- */
  const ticker = $('.ticker');
  const tickBtn = $('.ticker__toggle');
  if (ticker && tickBtn) tickBtn.addEventListener('click', () => {
    const paused = ticker.classList.toggle('is-paused');
    tickBtn.setAttribute('aria-label', paused ? 'Запустить бегущую строку' : 'Остановить бегущую строку');
  });

  /* ---------- booking: preselect format from service cards ---------- */
  const bForm = $('#booking-form');
  const syncReveal = () => {
    const v = (bForm.querySelector('input[name="format"]:checked') || {}).value;
    $$('[data-show-for]', bForm).forEach((el) => { el.hidden = el.dataset.showFor !== v; });
  };
  $$('[data-book]').forEach((a) => a.addEventListener('click', () => {
    const fmt = a.dataset.book;
    if (fmt) { const r = bForm.querySelector(`input[name="format"][value="${fmt}"]`); if (r) { r.checked = true; syncReveal(); } }
    setTimeout(() => { const n = $('#b-name'); if (n && !n.value) n.focus({ preventScroll: true }); }, 450);
  }));
  bForm.addEventListener('change', (e) => { if (e.target.name === 'format') syncReveal(); });
  const date = $('#b-date');
  if (date) date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  /* ---------- phone mask (+7) ---------- */
  $$('[data-phone]').forEach((inp) => {
    const fmt = (v) => {
      let d = v.replace(/\D/g, '');
      if (d.startsWith('8')) d = '7' + d.slice(1);
      if (!d.startsWith('7')) d = '7' + d;
      d = d.slice(0, 11);
      const p = d.slice(1);
      let out = '+7';
      if (p.length) out += ' (' + p.slice(0, 3);
      if (p.length >= 3) out += ')';
      if (p.length > 3) out += ' ' + p.slice(3, 6);
      if (p.length > 6) out += '-' + p.slice(6, 8);
      if (p.length > 8) out += '-' + p.slice(8, 10);
      return out;
    };
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').length ? fmt(inp.value) : ''; });
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+7 ('; });
    inp.addEventListener('blur', () => { if (inp.value.replace(/\D/g, '').length <= 1) inp.value = ''; });
  });

  /* ---------- validation ---------- */
  const check = (el) => {
    let ok = true;
    if (el.type === 'checkbox') ok = !el.required || el.checked;
    else if (el.hasAttribute('data-phone')) ok = el.value.replace(/\D/g, '').length === 11;
    else if (el.required) ok = el.value.trim().length >= (+el.getAttribute('minlength') || 1);
    const field = el.closest('.field');
    const err = field && field.querySelector('.field__error');
    if (field) field.classList.toggle('has-error', !ok);
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (err) err.textContent = ok ? '' : el.dataset.msg || 'Заполните поле';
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

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bad = fields.filter((el) => !check(el));
      const list = $('ul', summary);
      if (bad.length) {
        list.innerHTML = bad.map((el) => `<li><a href="#${el.id || ''}">${el.dataset.msg}</a></li>`).join('');
        summary.classList.add('is-visible');
        $$('a', list).forEach((a, i) => a.addEventListener('click', (ev) => { ev.preventDefault(); bad[i].focus(); }));
        if (bad.length > 1) summary.focus(); else bad[0].focus();
        return;
      }
      summary.classList.remove('is-visible');

      const btn = $('button[type="submit"]', form);
      const label = btn.textContent;
      btn.setAttribute('aria-busy', 'true'); btn.disabled = true; btn.textContent = 'Отправляем';

      const data = Object.fromEntries(new FormData(form));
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
        list.innerHTML = '<li>Не удалось отправить. Попробуйте ещё раз или напишите в WhatsApp / Telegram.</li>';
        summary.classList.add('is-visible'); summary.focus();
      } finally {
        btn.removeAttribute('aria-busy'); btn.disabled = false; btn.textContent = label;
      }
    });

    const resetBtn = $(`[data-reset="${name}"]`);
    if (resetBtn) resetBtn.addEventListener('click', () => {
      form.reset(); form.hidden = false; success.classList.remove('is-visible');
      $$('.has-error', form).forEach((f) => f.classList.remove('has-error'));
      if (name === 'booking') syncReveal();
      const first = $('input:not([type=radio]), textarea', form); if (first) first.focus();
    });
  });
})();
