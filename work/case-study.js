// Keep a selection and its result together without moving the page when both already fit.
function reveal(...elements) {
  const boxes = elements.map(element => element.getBoundingClientRect());
  const top = Math.min(...boxes.map(box => box.top));
  const bottom = Math.max(...boxes.map(box => box.bottom));
  if (bottom - top > innerHeight - 24) {
    elements.at(-1).scrollIntoView({ block: 'nearest' });
  } else if (top < 12 || bottom > innerHeight - 12) {
    scrollBy(0, (top + bottom - innerHeight) / 2);
  }
}

function setupDiagram(figure) {
  const frame = figure.querySelector('.frame');
  if (history.state?.pan) frame.scrollLeft = history.state.pan;
  const sections = [...document.querySelectorAll('.text [data-nodes]')];
  const terms = document.querySelectorAll('.term[data-node]');
  const nodes = [...figure.querySelectorAll('[data-node]')];
  const edges = figure.querySelectorAll('[data-link]');
  let pinned;
  let active = '';
  let preview = '';
  let pending;

  // An edge is active only when the passage mentions both of its endpoints.
  function highlight() {
    const names = new Set((preview || active).split(' '));
    nodes.forEach(node => node.classList.toggle('lit', names.has(node.dataset.node)));
    edges.forEach(edge => edge.classList.toggle('lit', edge.dataset.link.split(' ').every(name => names.has(name))));
  }

  function update() {
    pending = false;
    const line = innerHeight * 0.45;
    const section = pinned && scrollY > 24 && sections.findLast(item => item.getBoundingClientRect().top <= line);
    const names = section ? section.dataset.nodes : '';
    if (names !== active) {
      active = names;
      highlight();
    }
  }

  function fit() {
    // Use the rendered layout so the keyboard behavior follows the CSS breakpoint.
    const sticky = getComputedStyle(figure).position === 'sticky';
    if (sticky !== pinned) {
      pinned = sticky;
      preview = '';
      for (const term of terms) {
        if (pinned) term.tabIndex = 0;
        else term.removeAttribute('tabindex');
      }
      highlight();
    }
    figure.style.setProperty('--height', figure.offsetHeight + 'px');
    if (frame.scrollWidth > frame.clientWidth + 1) {
      frame.tabIndex = 0;
      frame.setAttribute('role', 'region');
      frame.setAttribute('aria-label', 'Full diagram');
      frame.setAttribute('aria-describedby', 'pan-hint');
    } else {
      for (const attribute of ['tabindex', 'role', 'aria-label', 'aria-describedby']) frame.removeAttribute(attribute);
    }
    update();
  }

  for (const term of terms) {
    for (const type of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
      term.addEventListener(type, () => {
        if (!pinned) return;
        preview = term.matches(':hover, :focus-visible') ? term.dataset.node : '';
        highlight();
        if (type === 'focus' && term.matches(':focus-visible')) {
          reveal(...nodes.filter(node => node.classList.contains('lit')), term);
        }
      });
    }
  }
  addEventListener('scroll', () => {
    if (pinned && !pending) pending = requestAnimationFrame(update);
  }, { passive: true });
  const resize = new ResizeObserver(fit);
  resize.observe(figure);
  resize.observe(frame);
  addEventListener('resize', fit);
  fit();
}

document.querySelectorAll('.diagram').forEach(setupDiagram);

// A motif inside the text plays once, when it first scrolls into view.
document.querySelectorAll('.motif.on-page').forEach((m) => {
  m.classList.add('wait');
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    m.classList.remove('wait');
    io.disconnect();
  }, { threshold: 0.4 }).observe(m);
});
