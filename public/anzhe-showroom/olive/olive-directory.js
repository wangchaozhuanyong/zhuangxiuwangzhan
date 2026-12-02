(() => {
  // Touch and trackpad swipes use native overflow and scroll snapping. A mouse
  // can also grab the cards in a narrow browser window.
  const rail = document.querySelector('body[data-theme="olive"] .collection-editions');
  if (rail) {
    const stopFor = card => Math.min(rail.scrollWidth - rail.clientWidth,
      rail.scrollLeft + card.getBoundingClientRect().left - rail.getBoundingClientRect().left);
    rail.addEventListener('focusin', event => {
      const card = event.target.closest('.edition-cover:focus-visible');
      if (card && rail.scrollWidth > rail.clientWidth) {
        rail.scrollTo({ left: stopFor(card), behavior: 'instant' });
      }
    });

    let blockDragClick = false;
    rail.addEventListener('click', event => {
      if (blockDragClick && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
    rail.addEventListener('pointerdown', event => {
      blockDragClick = false;
      if (event.pointerType !== 'mouse' || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || rail.scrollWidth <= rail.clientWidth) return;

      const startX = event.clientX;
      const startY = event.clientY;
      const startLeft = rail.scrollLeft;
      const stops = Array.from(rail.children, stopFor);
      const nearest = left => stops.reduce((best, stop, i) =>
        Math.abs(stop - left) < Math.abs(stops[best] - left) ? i : best, 0);
      const listeners = new AbortController();
      const options = { signal: listeners.signal };
      const end = () => {
        listeners.abort();
        rail.classList.remove('is-dragging');
      };
      rail.addEventListener('dragstart', e => e.preventDefault(), options);
      window.addEventListener('pointermove', e => {
        if (e.pointerId !== event.pointerId) return;
        if (e.buttons !== 1) { end(); return; }
        const dx = e.clientX - startX;
        if (!blockDragClick) {
          if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(e.clientY - startY)) return;
          blockDragClick = true;
          rail.setPointerCapture(e.pointerId);
          rail.classList.add('is-dragging');
        }
        rail.scrollLeft = startLeft - dx;
      }, options);
      window.addEventListener('pointerup', e => {
        if (e.pointerId !== event.pointerId) return;
        if (!blockDragClick) { end(); return; }
        const distance = startX - e.clientX;
        const first = nearest(startLeft);
        let target = nearest(rail.scrollLeft);
        if (target === first && Math.abs(distance) > rail.clientWidth * .12) {
          target = Math.max(0, Math.min(stops.length - 1, first + Math.sign(distance)));
        }
        end();
        rail.scrollTo({ left: stops[target], behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }, options);
      window.addEventListener('pointercancel', end, options);
      window.addEventListener('blur', end, options);
    });
  }

  function mount() {
    const directory = document.querySelector('body[data-theme="olive"] #collection #directory');
    const cards = directory?.querySelector('.dir-cards');
    if (!cards || !rail) return;

    const visibleCount = 4;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'olive-directory-toggle';
    let expanded = false;

    function update() {
      const all = directory.querySelector('[data-dir-filter="all"][aria-pressed="true"]');
      const products = [...cards.querySelectorAll(':scope > .dir-card')];
      const extra = products.slice(visibleCount);
      if (!all || !extra.length) {
        delete cards.dataset.oliveDisclosure;
        toggle.remove();
        return;
      }

      // Keep the disclosure after the fourth card so its position and focus stay
      // stable when the customer shows or hides the remaining products.
      const fourth = products[visibleCount - 1];
      if (fourth.nextElementSibling !== toggle) fourth.after(toggle);
      const ids = extra.map(card => {
        card.id = 'olive-directory-' + card.querySelector('[data-dir-card]').dataset.dirCard;
        return card.id;
      });
      toggle.setAttribute('aria-controls', ids.join(' '));
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? rail.dataset.fewerModels : rail.dataset.moreModels.replace('{count}', extra.length);
      cards.dataset.oliveDisclosure = expanded ? 'expanded' : 'collapsed';
    }

    toggle.addEventListener('click', () => {
      expanded = !expanded;
      update();
    });

    // The existing showroom replaces these cards when filtering or restoring
    // a selection. Its own product links, comparison controls and handlers stay intact.
    new MutationObserver(update).observe(cards, { childList: true });
    update();
  }

  if (window.showroomInteractive) mount();
  else window.addEventListener('showroom:ready', mount, { once: true });
})();
