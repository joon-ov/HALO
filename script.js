(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(pointer: fine)');

  /* ---------- footer year ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- navigation, progress, ambient scroll ---------- */
  const nav = $('#nav');
  const progress = $('.scroll-progress span');
  const heroGlow = $('.hero-glow');
  const heroGhost = $('.hero-ghost');
  const hero = $('#top');
  let scrollQueued = false;

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 24);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${max > 0 ? Math.min((y / max) * 100, 100) : 0}%`;

    if (!reduceMotion.matches && hero && y < hero.offsetHeight * 1.3) {
      if (heroGlow) heroGlow.style.transform = `translate3d(0, ${y * 0.09}px, 0)`;
      if (heroGhost) heroGhost.style.transform = `translate3d(0, ${y * -0.025}px, 0)`;
    }
    scrollQueued = false;
  };

  const queueScroll = () => {
    if (!scrollQueued) {
      window.requestAnimationFrame(onScroll);
      scrollQueued = true;
    }
  };
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', queueScroll);
  onScroll();

  /* ---------- cursor glow ---------- */
  const glow = $('.cursor-glow');
  if (glow && finePointer.matches && !reduceMotion.matches) {
    let glowQueued = false;
    let gx = 0;
    let gy = 0;
    window.addEventListener('pointermove', (event) => {
      gx = event.clientX;
      gy = event.clientY;
      if (!glowQueued) {
        window.requestAnimationFrame(() => {
          glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
          glow.classList.add('is-active');
          glowQueued = false;
        });
        glowQueued = true;
      }
    }, { passive: true });
    document.addEventListener('mouseleave', () => glow.classList.remove('is-active'));
  }

  /* ---------- hero product tilt ---------- */
  const stage = $('#hero-stage');
  const productFloat = $('#product-float');
  if (stage && productFloat && finePointer.matches && !reduceMotion.matches) {
    let tiltQueued = false;
    let tiltX = 0;
    let tiltY = 0;

    const applyTilt = () => {
      productFloat.style.transform =
        `translateZ(30px) rotateX(${tiltY * -4.5}deg) rotateY(${tiltX * 7}deg) translateY(${tiltY * -7}px)`;
      tiltQueued = false;
    };

    stage.addEventListener('pointermove', (event) => {
      const rect = stage.getBoundingClientRect();
      tiltX = (event.clientX - rect.left) / rect.width - 0.5;
      tiltY = (event.clientY - rect.top) / rect.height - 0.5;
      if (!tiltQueued) {
        window.requestAnimationFrame(applyTilt);
        tiltQueued = true;
      }
    }, { passive: true });

    stage.addEventListener('pointerleave', () => {
      productFloat.style.transform = 'translateZ(30px)';
    });
  }

  /* ---------- active section in nav ---------- */
  const navLinks = $$('.nav-links a');
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('is-current', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* ---------- reveal on scroll ---------- */
  const reveals = $$('[data-reveal]');

  reveals.forEach((element) => {
    const parent = element.parentElement;
    if (!parent) return;
    const siblings = Array.from(parent.children).filter((child) => child.hasAttribute('data-reveal'));
    const index = siblings.indexOf(element);
    if (index > 0) element.style.setProperty('--d', `${Math.min(index * 65, 260)}ms`);
  });

  if (!('IntersectionObserver' in window) || reduceMotion.matches) {
    reveals.forEach((element) => element.classList.add('is-in'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach((element) => revealObserver.observe(element));
  }

  /* ---------- system section ---------- */
  const systemItems = $$('.system-item');
  const systemImages = $$('.system-img');
  const systemCaption = $('#system-caption');
  const systemFig = $('#system-fig');
  const systemBigIndex = $('#system-big-index');
  const systemBadge = $('#system-badge');

  const systemContent = [
    { caption: 'ClimateCore / Sealed', badge: '58°C', badgeSmall: 'Holding' },
    { caption: 'FlexTrays / Open', badge: '6', badgeSmall: 'Trays' },
    { caption: 'AeroSeal / Lid', badge: '360°', badgeSmall: 'Seal' }
  ];

  const setSystem = (activeIndex) => {
    systemItems.forEach((item, index) => {
      const isActive = index === activeIndex;
      item.classList.toggle('is-active', isActive);
      const button = $('.system-toggle', item);
      const panel = $('.system-panel', item);
      if (button) button.setAttribute('aria-expanded', String(isActive));
      if (panel) panel.inert = !isActive;
    });

    systemImages.forEach((image, index) => {
      image.classList.toggle('is-active', index === activeIndex);
    });

    const content = systemContent[activeIndex];
    if (systemCaption) systemCaption.textContent = content.caption;
    if (systemFig) systemFig.textContent = String(activeIndex + 1);
    if (systemBigIndex) systemBigIndex.textContent = `0${activeIndex + 1}`;
    if (systemBadge) {
      systemBadge.innerHTML = `<span>${content.badge}</span><small>${content.badgeSmall}</small>`;
    }
  };

  systemItems.forEach((item) => {
    const button = $('.system-toggle', item);
    if (!button) return;
    button.addEventListener('click', () => {
      const index = Number(button.dataset.system);
      if (!item.classList.contains('is-active')) setSystem(index);
    });
  });

  if (systemItems.length) setSystem(0);

  /* ---------- climate presets ---------- */
  const dial = $('#dial');
  const presets = $$('.preset');
  const dialTemp = $('#dialTemp');
  const dialMode = $('#dialMode');
  const dialState = $('#dialState');
  const dialHold = $('#dialHold');
  const dialBattery = $('#dialBattery');

  const formatHold = (value) => {
    const match = value.match(/(\d+)\s*h\s*(\d+)\s*m/);
    if (!match) return value;
    return `${match[1].padStart(2, '0')}:${match[2].padStart(2, '0')}`;
  };

  const setClimate = (button) => {
    presets.forEach((preset) => {
      const isActive = preset === button;
      preset.classList.toggle('is-active', isActive);
      preset.setAttribute('aria-pressed', String(isActive));
    });

    const temperature = Number(button.dataset.temp);
    const sweep = 22 + (temperature / 80) * 278;
    const angle = 210 + sweep;

    if (dial) {
      dial.style.setProperty('--sweep', `${sweep.toFixed(1)}deg`);
      dial.style.setProperty('--angle', `${angle.toFixed(1)}deg`);
      dial.style.setProperty('--dial-accent', button.dataset.accent);
    }
    if (dialTemp) dialTemp.textContent = String(temperature);
    if (dialMode) dialMode.textContent = `HOLDING ${button.dataset.mode}`;
    if (dialState) dialState.textContent = button.dataset.state;
    if (dialHold) dialHold.textContent = formatHold(button.dataset.hold);
    if (dialBattery) dialBattery.innerHTML = `${button.dataset.battery}<sup>%</sup>`;
  };

  presets.forEach((preset) => {
    preset.addEventListener('click', () => setClimate(preset));
  });

  const initialPreset = $('.preset.is-active');
  if (initialPreset) setClimate(initialPreset);

  /* ---------- details accordion ---------- */
  const accordionItems = $$('.acc-item');

  const closeAccordionItem = (item) => {
    item.classList.remove('is-open');
    const button = $('button', item);
    const panel = $('.acc-panel', item);
    if (button) button.setAttribute('aria-expanded', 'false');
    if (panel) panel.inert = true;
  };

  const openAccordionItem = (item) => {
    item.classList.add('is-open');
    const button = $('button', item);
    const panel = $('.acc-panel', item);
    if (button) button.setAttribute('aria-expanded', 'true');
    if (panel) panel.inert = false;
  };

  accordionItems.forEach((item) => {
    const button = $('button', item);
    if (!button) return;

    const panel = $('.acc-panel', item);
    if (panel) panel.inert = !item.classList.contains('is-open');

    button.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      accordionItems.forEach((other) => closeAccordionItem(other));
      if (!wasOpen) openAccordionItem(item);
    });
  });

  /* ---------- finish picker ---------- */
  const swatches = $$('.swatch');
  const reserveProduct = $('#reserve-product');
  const finishName = $('#finishName');
  const reserveCaption = $('#reserveCaption');
  const successFinish = $('#successFinish');
  let currentFinish = 'Ivory';

  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      currentFinish = swatch.dataset.finish;
      swatches.forEach((other) => {
        const isActive = other === swatch;
        other.classList.toggle('is-active', isActive);
        other.setAttribute('aria-pressed', String(isActive));
      });

      if (reserveProduct) {
        reserveProduct.classList.remove('tint-ivory', 'tint-sage', 'tint-graphite');
        reserveProduct.classList.add(`tint-${swatch.dataset.tint}`);
      }
      if (finishName) finishName.textContent = currentFinish;
      if (reserveCaption) reserveCaption.textContent = currentFinish;
      if (successFinish) successFinish.textContent = currentFinish;
    });
  });

  /* ---------- reservation form ---------- */
  const form = $('#reserve-form');
  const emailInput = $('#email');
  const inputRow = $('.input-row');
  const formMessage = $('#form-message');
  const successPanel = $('#reserve-success');

  if (form && emailInput) {
    const validate = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

    emailInput.addEventListener('input', () => {
      inputRow.classList.remove('is-error');
      formMessage.textContent = '';
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = emailInput.value.trim();

      if (!validate(value)) {
        inputRow.classList.add('is-error');
        formMessage.textContent = 'Please enter a valid email address.';
        emailInput.focus();
        return;
      }

      inputRow.classList.remove('is-error');
      formMessage.textContent = '';
      form.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.setAttribute('tabindex', '-1');
        successPanel.focus({ preventScroll: true });
      }
    });
  }

  /* ---------- mobile menu ---------- */
  const menuButton = $('.menu-btn');
  const mobileMenu = $('#mobile-menu');
  let menuOpen = false;

  const setMenu = (open) => {
    menuOpen = open;
    document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.inert = !open;

    if (open) {
      const firstLink = $('a', mobileMenu);
      window.setTimeout(() => firstLink?.focus(), 320);
    } else {
      menuButton.focus({ preventScroll: true });
    }
  };

  if (menuButton && mobileMenu) {
    mobileMenu.inert = true;

    menuButton.addEventListener('click', () => setMenu(!menuOpen));

    $$('a', mobileMenu).forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (!menuOpen) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        setMenu(false);
        return;
      }

      if (event.key === 'Tab') {
        const focusable = $$('a[href], button:not([disabled])', mobileMenu).filter((el) => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    const desktopQuery = window.matchMedia('(min-width: 961px)');
    desktopQuery.addEventListener('change', (event) => {
      if (event.matches && menuOpen) setMenu(false);
    });
  }

  /* ---------- keep parallax values tidy after resize ---------- */
  window.addEventListener('resize', () => {
    if (reduceMotion.matches && productFloat) productFloat.style.transform = 'translateZ(30px)';
  });
})();
