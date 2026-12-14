// explain-visually: shared behaviour for every layout. new-page.mjs inlines this file into the page.
(() => {
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const SVG = 'http://www.w3.org/2000/svg';
  const svgEl = (name, attrs = {}) => {
    const el = document.createElementNS(SVG, name);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  };
  const words = text => (text || '').split(/\s+/).filter(Boolean);

  // Screen mocks: clone the <template> named by data-screen into a shadow root, wrapped in
  // <div class="screen" data-state="...">. The mock's CSS lives inside the template; CSS that
  // several screens share (tokens, the app shell) lives in <template id="mock-shared">.
  const shared = document.getElementById('mock-shared');
  $$('.frame[data-screen]').forEach(frame => {
    const template = document.getElementById(frame.dataset.screen);
    if (!template) return console.error(`explain: no <template id="${frame.dataset.screen}">`);
    const host = document.createElement('div');
    host.className = 'mock-host';
    host.style.width = `${+frame.dataset.vw || 1280}px`;
    const screen = document.createElement('div');
    screen.className = 'screen';
    screen.dataset.state = frame.dataset.state || '';
    // <template lang="ja"> carries the app's language, which decides how CJK glyphs render.
    if (template.lang) screen.lang = template.lang;
    screen.append(template.content.cloneNode(true));
    const root = host.attachShadow({ mode: 'open' });
    if (shared) root.append(shared.content.cloneNode(true));
    root.append(screen);
    frame.prepend(host);
  });

  // Drawn frames: a frame with data-use="<template id>" gets a copy of that template, so one
  // diagram can serve several steps. The page's CSS applies to it.
  $$('.frame[data-use]').forEach(frame => {
    const template = document.getElementById(frame.dataset.use);
    if (!template) return console.error(`explain: no <template id="${frame.dataset.use}">`);
    frame.prepend(template.content.cloneNode(true));
  });

  // Diagram frames: nodes sit in a CSS grid (data-col / data-row place one explicitly).
  // The frame's data-lit and data-bad name the nodes a step is about; drawEdges() adds the arrows.
  $$('.frame.diagram').forEach(frame => {
    const lit = words(frame.dataset.lit);
    const bad = words(frame.dataset.bad);
    const ok = words(frame.dataset.ok);
    $$('.node', frame).forEach(node => {
      if (node.dataset.col) node.style.gridColumn = node.dataset.col;
      if (node.dataset.row) node.style.gridRow = node.dataset.row;
      node.classList.toggle('lit', lit.includes(node.dataset.id));
      node.classList.toggle('bad', bad.includes(node.dataset.id));
      node.classList.toggle('ok', ok.includes(node.dataset.id));
    });
    frame.prepend(svgEl('svg', { class: 'edges' }));
  });

  // Lanes frames: one column per .actor, one row per .msg. A message runs from the centre of
  // its data-from actor to the centre of its data-to actor; a .note sits on its data-at actor.
  // The frame's data-now is the number of the message a step is about; data-bad marks messages
  // as wrong and data-ok as right again. Each message gets data-msg="<number>" for callouts to target.
  $$('.frame.lanes').forEach(frame => {
    const actors = $$('.actor', frame);
    const column = id => {
      const i = actors.findIndex(a => a.dataset.id === id);
      if (i < 0) console.error(`explain: lanes frame has no actor "${id}"`);
      return i;
    };
    const messages = $$('.msg', frame);
    const now = +frame.dataset.now || 0;
    const bad = words(frame.dataset.bad).map(Number);
    const ok = words(frame.dataset.ok).map(Number);
    frame.style.setProperty('--actors', actors.length);
    actors.forEach((actor, i) => {
      actor.style.gridColumn = i + 1;
      const lifeline = document.createElement('div');
      lifeline.className = 'lifeline';
      lifeline.style.gridColumn = i + 1;
      lifeline.style.gridRow = `2 / span ${messages.length || 1}`;
      frame.append(lifeline);
    });
    messages.forEach((msg, i) => {
      const label = document.createElement('span');
      label.className = 'label';
      label.append(...msg.childNodes);
      msg.append(label);
      msg.style.gridRow = i + 2;
      if (msg.classList.contains('note')) {
        msg.style.gridColumn = column(msg.dataset.at) + 1;
      } else {
        const from = column(msg.dataset.from);
        const to = column(msg.dataset.to);
        msg.classList.add(from <= to ? 'ltr' : 'rtl');
        msg.style.marginLeft = `${(Math.min(from, to) + 0.5) / actors.length * 100}%`;
        msg.style.width = `${Math.abs(to - from) / actors.length * 100}%`;
      }
      if (now) msg.classList.add(i + 1 < now ? 'done' : i + 1 === now ? 'now' : 'later');
      if (bad.includes(i + 1)) msg.classList.add('bad');
      if (ok.includes(i + 1)) msg.classList.add('ok');
      msg.dataset.msg = i + 1;
    });
  });

  // Icons: anything with data-type gets its icon in front. A <pre> gets a label bar above it
  // instead (data-label sets the text). Line icons drawn for this skill, 24 × 24.
  const ICONS = {
    db: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    api: '<path d="M4 9h13M13 5l4 4-4 4"/><path d="M20 16H7M11 12l-4 4 4 4"/>',
    service: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    screen: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6.5 6.5h.01M9.5 6.5h.01"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    job: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    queue: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    cloud: '<path d="M7 18a4 4 0 0 1-.5-7.97A6 6 0 0 1 18 9.5a4.25 4.25 0 0 1 .5 8.5z"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    shell: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
    config: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    warning: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  };
  const iconSvg = type => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[type]}</svg>`;
  const PRE_LABELS = { db: 'Database', table: 'Table', api: 'Request', file: 'Code', shell: 'Shell', config: 'Config' };
  // Each type belongs to one colour group (the stylesheet gives each group its hue).
  const GROUPS = {
    data: 'db table', net: 'api', code: 'file shell config code', run: 'service job queue cloud bell',
    client: 'screen phone user', guard: 'lock key clock', risk: 'warning',
  };
  const groupOf = type => Object.keys(GROUPS).find(group => words(GROUPS[group]).includes(type));
  $$('[data-type]').forEach(el => {
    const type = el.dataset.type;
    if (!ICONS[type]) return console.error(`explain: unknown data-type "${type}"`);
    if (el.tagName !== 'PRE') {
      el.dataset.group = groupOf(type);
      return el.insertAdjacentHTML('afterbegin', iconSvg(type));
    }
    const label = document.createElement('div');
    label.className = 'pre-label';
    label.dataset.group = groupOf(type);
    label.innerHTML = iconSvg(type);
    label.append(el.dataset.label || PRE_LABELS[type] || type);
    el.before(label);
  });

  // Heading colours: a heading's text decides its tone, so the same heading has the same
  // colour on every page. Unknown headings keep the default blue.
  const TONES = {
    see: 'you see|where|what stays the same',
    bad: 'actual|what goes wrong|risk|when it fails',
    ok: 'expected|fix|what is new',
    state: 'state|before you start|status|open questions|still open|cost',
    cause: 'cause|why it happens|why|why now|why it matters|depends on|what it relies on',
    code: 'behind this (screen|step|part)',
    reach: 'also affects|already decided|used by|outside this map|who uses it|who decides|out of scope',
  };
  $$('aside h2, .brief dt').forEach(heading => {
    const text = heading.textContent.trim();
    const tone = Object.keys(TONES).find(key => new RegExp(`^(${TONES[key]})$`, 'i').test(text));
    if (tone) heading.dataset.tone = tone;
  });

  // Theme button: dark is the default; the button switches to light and back, remembered per browser.
  const top = document.querySelector('.top');
  if (top) {
    const KEY = 'explain-theme';
    let light = false;
    try { light = localStorage.getItem(KEY) === 'light'; } catch {}
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    const apply = () => {
      if (light) document.documentElement.dataset.theme = 'light'; else delete document.documentElement.dataset.theme;
      button.innerHTML = iconSvg(light ? 'moon' : 'sun');
      button.append(light ? 'Dark' : 'Light');
    };
    apply();
    button.addEventListener('click', () => {
      light = !light;
      try { localStorage.setItem(KEY, light ? 'light' : 'dark'); } catch {}
      apply();
      refresh();
    });
    const actions = document.createElement('div');
    actions.className = 'top-actions';
    const codeButton = document.getElementById('code-toggle');
    if (codeButton) actions.append(codeButton);
    actions.append(button);
    top.append(actions);
  }

  // "Hide code" button: the code details (.detail blocks) show by default. The button hides
  // them and turns into "Show code"; the choice is remembered per browser.
  const codeToggle = document.getElementById('code-toggle');
  if (codeToggle) {
    const KEY = 'explain-code';
    let hidden = false;
    try { hidden = localStorage.getItem(KEY) === 'hidden'; } catch {}
    const apply = () => {
      document.body.classList.toggle('hide-code', hidden);
      codeToggle.querySelector('span').textContent = hidden ? 'Show code' : 'Hide code';
      codeToggle.setAttribute('aria-pressed', String(!hidden));
    };
    apply();
    codeToggle.addEventListener('click', () => {
      hidden = !hidden;
      try { localStorage.setItem(KEY, hidden ? 'hidden' : 'shown'); } catch {}
      apply();
      refresh();
    });
  }

  // Colour the pre blocks: file:line, HTTP method, status after an arrow, CONSTANT, tree lines, keys.
  const TOKEN = /(^[A-Za-z_]\w*)(?=\s{2,})|([\w./-]+\.(?:go|tsx|ts|jsx|js|dart|sql|yaml|yml)\b(?::\d+(?:-\d+)?)?)|\b(GET|POST|PUT|PATCH|DELETE)\b|(?<=→ )([1-5]\d\d)\b|([├└│─]+)|\b([A-Z][A-Z_]{2,})\b/gm;
  const esc = t => t.replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
  function colour(text) {
    return esc(text).replace(TOKEN, (all, key, file, method, status, tree, constant) => {
      const cls = key ? 'key' : file ? 'f' : method ? 'm' : status ? (status[0] === '2' ? 'ok' : 'bad') : tree ? 't' : 'c';
      return `<span class="${cls}">${all}</span>`;
    });
  }
  // A <pre class="diff"> is coloured by line instead: "+" lines added, "-" lines removed.
  $$('pre.diff').forEach(pre => {
    pre.innerHTML = pre.textContent.split('\n').map(line =>
      line[0] === '+' ? `<span class="add">${esc(line)}</span>` : line[0] === '-' ? `<span class="del">${esc(line)}</span>` : esc(line)).join('\n');
  });
  $$('pre:not(.diff)').forEach(pre => {
    const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const span = document.createElement('span');
      span.innerHTML = colour(n.nodeValue);
      n.replaceWith(...span.childNodes);
    });
  });

  // Zoom each visible mock to the width of its stage. Below 50% a mock is unreadable, so it
  // stops shrinking there and scrolls inside its screen. The side-by-side view is the
  // exception: there the whole screen must show, and a click opens it at reading size.
  function fit(scope) {
    $$('.mock-host', scope).forEach(host => {
      const floor = host.closest('.side-by-side') ? 0.2 : 0.5;
      const stage = host.closest('.stage');
      if (!stage || !stage.clientWidth) return;
      host.style.zoom = Math.max(floor, Math.min(1, (stage.clientWidth - 2) / parseFloat(host.style.width)));
    });
  }

  // A node's data-to lists its targets, comma-separated: "repo" or "repo: reads rows".
  const targets = node => (node.dataset.to || '').split(',').filter(spec => spec.trim()).map(spec => {
    const colon = spec.indexOf(':');
    return { id: (colon < 0 ? spec : spec.slice(0, colon)).trim(), label: colon < 0 ? '' : spec.slice(colon + 1).trim() };
  });

  // Draw the arrows of each visible diagram. An arrow is lit when the nodes at both ends are,
  // or when it touches the selected part of a map.
  function drawEdges(scope) {
    $$('.frame.diagram', scope).forEach(frame => {
      const svg = frame.querySelector('.edges');
      const o = frame.getBoundingClientRect();
      if (!o.width) return;
      svg.replaceChildren();
      const centre = r => ({ x: r.left + r.width / 2 - o.left, y: r.top + r.height / 2 - o.top });
      // Where the line from a box's centre towards (tx, ty) leaves the box, plus a gap.
      const leave = (r, c, tx, ty, gap) => {
        const dx = tx - c.x, dy = ty - c.y;
        const len = Math.hypot(dx, dy) || 1;
        const s = Math.min(dx ? r.width / 2 / Math.abs(dx) : Infinity, dy ? r.height / 2 / Math.abs(dy) : Infinity);
        return { x: c.x + dx * s + dx / len * gap, y: c.y + dy * s + dy / len * gap };
      };
      $$('.node[data-to]', frame).forEach(from => {
        targets(from).forEach(({ id, label }) => {
          const to = frame.querySelector(`.node[data-id="${id}"]`);
          if (!to) return console.error(`explain: node "${from.dataset.id}" points at missing node "${id}"`);
          const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
          const ca = centre(a), cb = centre(b);
          const p1 = leave(a, ca, cb.x, cb.y, 4);
          const tip = leave(b, cb, ca.x, ca.y, 5);
          const len = Math.hypot(tip.x - p1.x, tip.y - p1.y) || 1;
          const ux = (tip.x - p1.x) / len, uy = (tip.y - p1.y) / len;
          const base = { x: tip.x - ux * 10, y: tip.y - uy * 10 };
          const lit = (from.classList.contains('lit') && to.classList.contains('lit')) || from.classList.contains('sel') || to.classList.contains('sel');
          const g = svgEl('g', lit ? { class: 'lit' } : {});
          g.append(
            svgEl('line', { x1: p1.x, y1: p1.y, x2: base.x, y2: base.y }),
            svgEl('polygon', { points: `${tip.x},${tip.y} ${base.x - uy * 5},${base.y + ux * 5} ${base.x + uy * 5},${base.y - ux * 5}` }));
          if (label) {
            // Above a sideways arrow; to the right of an up-or-down one.
            const mid = { x: (p1.x + tip.x) / 2, y: (p1.y + tip.y) / 2 };
            const upDown = Math.abs(uy) > Math.abs(ux);
            const text = svgEl('text', upDown ? { x: mid.x + 9, y: mid.y + 4, class: 'side' } : { x: mid.x, y: mid.y - 7 });
            text.textContent = label;
            g.append(text);
          }
          svg.append(g);
        });
      });
    });
  }

  // Wires: hovering a panel line that carries a badge draws a line from each badge in it to
  // the callout with the same number, and lights that callout up.
  const wire = svgEl('svg', { class: 'wire' });
  document.body.append(wire);
  let hovered = null;

  function drawWires() {
    wire.replaceChildren();
    $$('.callout.hot').forEach(c => c.classList.remove('hot'));
    if (!hovered) return;
    $$('.n', hovered).forEach(badge => {
      const callout = hovered.closest('.step')?.querySelector(`.callout[data-n="${badge.textContent.trim()}"]:not(.lost)`);
      if (!callout) return;
      callout.classList.add('hot');
      const b = badge.getBoundingClientRect();
      const c = callout.getBoundingClientRect();
      const s = callout.closest('.screen').getBoundingClientRect();
      // The callout box, cut to the part of it that shows inside its screen.
      const box = { left: Math.max(c.left, s.left), right: Math.min(c.right, s.right), top: Math.max(c.top, s.top), bottom: Math.min(c.bottom, s.bottom) };
      // Beside the frame, the wire leaves from the panel's edge at the badge's height, so it
      // never crosses the panel's text. Under the frame, it leaves from the badge itself.
      const a = badge.closest('aside').getBoundingClientRect();
      const from = { x: box.right < a.left ? a.left : b.left + b.width / 2, y: b.top + b.height / 2 };
      const to = { x: Math.max(box.left, Math.min(from.x, box.right)), y: Math.max(box.top, Math.min(from.y, box.bottom)) };
      const colour = getComputedStyle(badge).backgroundColor;
      const line = document.createElementNS(SVG, 'line');
      Object.entries({ x1: from.x, y1: from.y, x2: to.x, y2: to.y, stroke: colour }).forEach(([k, v]) => line.setAttribute(k, v));
      const dots = [from, to].map(p => {
        const dot = document.createElementNS(SVG, 'circle');
        Object.entries({ cx: p.x, cy: p.y, r: 4, fill: colour }).forEach(([k, v]) => dot.setAttribute(k, v));
        return dot;
      });
      wire.append(line, ...dots);
    });
  }

  $$('aside .n').forEach(badge => {
    const item = badge.closest('li, p, dd') || badge;
    if (item.classList.contains('ref')) return;
    item.classList.add('ref');
    item.addEventListener('mouseenter', () => { hovered = item; drawWires(); });
    item.addEventListener('mouseleave', () => { hovered = null; drawWires(); });
  });
  // Scrolling the page, the panel or a mock moves the ends of a wire.
  window.addEventListener('scroll', drawWires, { passive: true, capture: true });

  // Put each visible callout over the element its data-for selector names (in the frame or its mock).
  function place(scope) {
    $$('.callout', scope).forEach(callout => {
      const frame = callout.closest('.frame');
      const shadow = frame.querySelector('.mock-host')?.shadowRoot;
      const sel = callout.dataset.for;
      const target = sel && (frame.querySelector(sel) || shadow?.querySelector(sel));
      const box = target?.getBoundingClientRect();
      if (!box || !box.width) {
        callout.classList.add('lost');
        return console.error(`explain: callout ${callout.dataset.n} has no visible target "${sel}"`);
      }
      const f = frame.getBoundingClientRect();
      const pad = 3;
      // A lanes message draws its arrow on its bottom edge, and the arrowhead hangs 6px below
      // the box. Leave room under it, so the callout's border does not cover the arrow.
      const below = target.matches('.msg:not(.note)') ? 11 : pad;
      Object.assign(callout.style, {
        left: `${(box.left - f.left - pad) / f.width * 100}%`, top: `${(box.top - f.top - pad) / f.height * 100}%`,
        width: `${(box.width + pad * 2) / f.width * 100}%`, height: `${(box.height + pad + below) / f.height * 100}%`,
      });
      // The badge hangs outside its box, up and to the left. At the frame's edge that would
      // be cut off, so there it moves inside the box.
      callout.classList.toggle('edge-left', box.left - f.left - pad < 12);
      callout.classList.toggle('edge-top', box.top - f.top - pad < 12);
    });
  }

  // Motion. Moving to another view animates what changed, read from the attributes the page
  // already has (data-now, data-lit, data-bad, data-ok, tr.add, tr.del, <ins>), so a page
  // needs no markup for it. Motion only leads to what the script has already drawn: the
  // end state is the same as with no motion. A reader whose system asks for reduced motion
  // gets none, and Replay then shows the messages one by one without drawing them.
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const DRAW = 380, GAP = 420, PULSE = 520, MOVE = 650;
  // fill "backwards": a delayed animation shows its first keyframe while it waits.
  const run = (el, frames, opts = {}) =>
    el.animate(frames, { duration: DRAW, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards', ...opts });
  // Animate from the given values to the values the element's CSS gives it now.
  const fromTo = (el, from, opts) => {
    const cs = getComputedStyle(el);
    return run(el, [from, Object.fromEntries(Object.keys(from).map(k => [k, cs[k]]))], opts);
  };
  const cssVar = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const stopMotion = scope => scope.getAnimations({ subtree: true }).forEach(a => a.cancel());
  // A dot that travels from p to q in a frame, then goes. Without p it appears at q with a ring.
  function travel(frame, p, q, duration) {
    const dot = document.createElement('div');
    dot.className = 'motion-dot';
    frame.append(dot);
    const at = (pt, extra = '') => `translate(${pt.x}px, ${pt.y}px)${extra}`;
    const keyframes = p
      ? [{ transform: at(p) }, { transform: at(q), opacity: 1, offset: 0.85 }, { transform: at(q), opacity: 0 }]
      : [{ transform: at(q, ' scale(2.2)'), opacity: 0 }, { transform: at(q), opacity: 1, offset: 0.6 }, { transform: at(q), opacity: 0 }];
    run(dot, keyframes, { duration, fill: 'none' }).finished.then(() => dot.remove(), () => dot.remove());
  }
  const centreIn = (el, frame) => {
    const r = el.getBoundingClientRect(), f = frame.getBoundingClientRect();
    return { x: r.left + r.width / 2 - f.left, y: r.top + r.height / 2 - f.top };
  };

  // A node: a quick grow and a ring that spreads in its own colour.
  function pulse(el, delay = 0) {
    const c = getComputedStyle(el).borderTopColor;
    run(el, [
      { transform: 'scale(1)', boxShadow: `0 0 0 0 ${c}` },
      { transform: 'scale(1.07)', offset: 0.35 },
      { transform: 'scale(1)', boxShadow: '0 0 0 14px rgb(0 0 0 / 0)' },
    ], { delay, duration: PULSE, fill: 'none' });
  }

  // Lanes: a message draws from its sender to its receiver; a note fades in. The negative
  // insets keep the arrowhead, which hangs outside the message's box, in view.
  function drawMessage(msg, delay) {
    if (msg.classList.contains('note')) {
      return run(msg, [{ opacity: 0, transform: 'scale(0.9)' }, { opacity: getComputedStyle(msg).opacity, transform: 'none' }], { delay });
    }
    const start = msg.classList.contains('ltr') ? 'inset(-10px 100% -10px -10px)' : 'inset(-10px -10px -10px 100%)';
    return run(msg, [{ clipPath: start }, { clipPath: 'inset(-10px)' }], { delay });
  }
  // After a step of the same drawing at an earlier message, every message since then draws,
  // in order; otherwise only the step's own message does.
  function enterLanes(frame, old) {
    const msgs = $$('.msg', frame);
    const now = +frame.dataset.now || 0;
    if (!now) return 0;
    const before = old ? +old.dataset.now || 0 : 0;
    let t = 0;
    for (let i = before && before < now ? before + 1 : now; i <= now; i++, t += GAP) drawMessage(msgs[i - 1], t);
    return t - GAP + DRAW;
  }
  // Replay button: the messages up to data-now (all of them without it), one every 600 ms.
  function replay(frame) {
    stopMotion(frame);
    const msgs = $$('.msg', frame);
    const n = +frame.dataset.now || msgs.length;
    let t = 0;
    msgs.slice(0, n).forEach(msg => {
      if (reducedMotion.matches) run(msg, [{ opacity: 0 }, { opacity: 0 }], { duration: t || 1, fill: 'none' });
      else drawMessage(msg, t);
      t += 600;
    });
    const end = t - 600 + DRAW;
    msgs.slice(n).forEach(msg => run(msg, [{ opacity: 0 }, { opacity: 0 }], { duration: end, fill: 'none' }));
    $$('.callout', frame).forEach(c => run(c, [{ opacity: 0 }, { opacity: 1 }], { delay: end, duration: 200 }));
  }

  // Diagrams: after a step of the same drawing, the nodes whose mark (lit, bad, ok) is new
  // pulse; coming from anything else, the bad and ok nodes do.
  function enterDiagram(frame, old) {
    const marks = n => ['lit', 'bad', 'ok'].filter(c => n.classList.contains(c)).join(' ');
    const nodes = $$('.node', frame);
    let changed = nodes.filter(n => n.matches('.bad, .ok'));
    if (old) {
      const before = new Map($$('.node', old).map(n => [n.dataset.id, marks(n)]));
      changed = nodes.filter(n => marks(n) && marks(n) !== before.get(n.dataset.id));
    }
    const moved = frame.matches('.states') ? moveState(frame) : 0;
    changed.forEach(n => pulse(n, moved));
    return moved + (changed.length ? PULSE : 0);
  }
  // States with two lit statuses are a move: the lit arrow draws and a dot travels along it.
  // The direction comes from data-to.
  function moveState(frame) {
    const lit = words(frame.dataset.lit).map(id => frame.querySelector(`.node[data-id="${id}"]`));
    if (lit.length !== 2 || !lit[0] || !lit[1]) return 0;
    let [a, b] = lit;
    if (!targets(a).some(t => t.id === b.dataset.id) && targets(b).some(t => t.id === a.dataset.id)) [a, b] = [b, a];
    $$('.edges g.lit', frame).forEach(g => {
      const line = g.querySelector('line');
      const len = Math.hypot(line.x2.baseVal.value - line.x1.baseVal.value, line.y2.baseVal.value - line.y1.baseVal.value);
      run(line, [{ strokeDasharray: len, strokeDashoffset: len }, { strokeDasharray: len, strokeDashoffset: 0 }], { duration: MOVE });
      $$('polygon, text', g).forEach(el => run(el, [{ opacity: 0 }, { opacity: 1 }], { delay: MOVE - 150, duration: 200 }));
    });
    travel(frame, centreIn(a, frame), centreIn(b, frame), MOVE);
    return MOVE;
  }

  // Rows: the markup already says what changed, so rows animate after any step. Removed rows
  // strike through, changed cells flash, then added rows fill in with a flash. (Cell borders
  // belong to the table, so fading a whole row would leave its empty boxes in view.)
  function enterRows(frame) {
    const text = getComputedStyle(document.body).color;
    const clear = 'rgb(0 0 0 / 0)';
    $$('tr.del td', frame).forEach(td => fromTo(td, { textDecorationColor: clear, backgroundColor: clear, color: text }, { duration: 500 }));
    $$('td del', frame).forEach(del => fromTo(del, { textDecorationColor: clear, color: text }, { delay: 200, duration: 400 }));
    $$('td ins', frame).forEach(ins => fromTo(ins, { backgroundColor: cssVar('--look'), color: cssVar('--on-colour') }, { delay: 300, duration: 600 }));
    $$('tr.look td:first-child', frame).forEach(td => fromTo(td, { boxShadow: `inset 0 0 0 0 ${clear}` }, { delay: 200 }));
    let t = 500;
    $$('tr.add', frame).forEach(tr => {
      $$('td', tr).forEach(td => fromTo(td, { color: clear, backgroundColor: cssVar('--ok') }, { delay: t, duration: 500 }));
      t += 150;
    });
    return t - 150 + DRAW;
  }

  // Timeline: after another timeline step, the "now" dot slides to its new event and the
  // window moves to its new place; coming from anything else, the window grows from its start.
  function enterTimeline(frame, old) {
    const nowAt = f => $$('.tl li', f).findIndex(li => li.classList.contains('now'));
    const items = $$('.tl li', frame);
    const i = nowAt(frame);
    if (i < 0) return 0;
    const dotOf = li => {
      const r = li.getBoundingClientRect(), f = frame.getBoundingClientRect();
      return { x: r.left + 8 - f.left, y: r.top + 8 - f.top };
    };
    const range = frame.querySelector('.range');
    const j = old ? nowAt(old) : -1;
    if (j >= 0 && j !== i && items[j]) {
      const oldRange = old.querySelector('.range');
      if (range && oldRange) fromTo(range, { left: oldRange.style.left, width: oldRange.style.width }, { duration: MOVE });
      travel(frame, dotOf(items[j]), dotOf(items[i]), MOVE);
    } else {
      if (range) fromTo(range, { width: '0%' }, { duration: MOVE });
      travel(frame, null, dotOf(items[i]), MOVE);
    }
    return MOVE;
  }

  // Entering a step. from is the step shown before it, or null when the view before it was
  // not a single step.
  function enter(step, from) {
    const frame = step.querySelector('.frame');
    const old = from?.querySelector('.frame');
    const sameDrawing = old && frame?.dataset.use && old.dataset.use === frame.dataset.use ? old : null;
    let end = 0;
    if (frame?.matches('.lanes')) end = enterLanes(frame, sameDrawing);
    else if (frame?.matches('.diagram')) end = enterDiagram(frame, sameDrawing);
    else if (frame?.matches('.rows')) end = enterRows(frame);
    else if (frame?.matches('.timeline')) end = enterTimeline(frame, old?.matches('.timeline') ? old : null);
    // A changed State value flashes once with a ring in its own colour.
    $$('aside .state ins', step).forEach(ins => fromTo(ins, { boxShadow: `0 0 0 4px ${getComputedStyle(ins).color}` }, { delay: 150, duration: 700 }));
    // Callouts appear once the motion settles, so a box never sits over a moving thing.
    if (end) $$('.callout:not(.lost)', step).forEach(c => run(c, [{ opacity: 0 }, { opacity: 1 }], { delay: end, duration: 200 }));
  }

  // Animate the move from one view to the next. The first view a page opens on, and the
  // side-by-side view of a comparison, do not animate.
  function animate(from, to) {
    if (!from) return;
    from.steps.forEach(stopMotion);
    if (reducedMotion.matches || to.steps.length > 1) return;
    const step = to.steps[0];
    // Map: another part of the same map. The part just selected pulses.
    if (from.steps.length === 1 && from.steps[0] === step) {
      const selected = step.querySelector('.node.sel');
      if (selected) pulse(selected);
      return;
    }
    enter(step, from.steps.length === 1 ? from.steps[0] : null);
  }

  // Every lanes frame gets a Replay button, at the start of its caption.
  $$('.frame.lanes').forEach(frame => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'replay';
    button.textContent = '▶ Replay';
    button.addEventListener('click', () => replay(frame));
    const caption = frame.closest('.stage')?.querySelector('figcaption');
    if (caption) caption.prepend(button); else frame.after(button);
  });

  // Views. A view is what is on screen at once; the strip, the arrow keys and #n in the URL
  // pick one. Walkthrough: every step is its own view. Comparison: the steps inside .compare
  // are columns, and one extra view, placed before the first column, shows them side by side.
  // Map: the .map step holds one diagram and one panel per part; every panel is a view, and
  // the view lights its part ("all" is the whole map).
  // A composite page is a column of chapters (.chapter), each holding one of these layouts or
  // a single step. Each chapter gets its own views and strip; the URL hash is left to the
  // chapter links.
  function viewer(root, strip, hashed) {
    const steps = $$('.step', root);
    const columns = $$('.compare > .step', root);
    const views = [];
    let numbered = 0;
    steps.forEach(step => {
      if (step === columns[0]) views.push({ title: 'Side by side', steps: columns });
      if (step.classList.contains('map')) {
        $$('aside[data-part]', step).forEach(panel => {
          const whole = panel.dataset.part === 'all';
          views.push({ title: whole ? panel.dataset.title : `${++numbered}. ${panel.dataset.title}`, steps: [step], part: panel.dataset.part });
        });
        return;
      }
      const plain = columns.length || step.classList.contains('overview');
      views.push({ title: plain ? step.dataset.title : `${++numbered}. ${step.dataset.title}`, steps: [step], mark: step.dataset.mark });
    });
    let current = 0;

    const showPart = part => {
      const i = views.findIndex(view => view.part === part);
      if (i >= 0) show(i);
    };
    // A click on a part of the map, or on a part's name in a panel (<a data-part="db">), opens
    // that part. The links have no href, so make them reachable and usable from the keyboard.
    $$('.step.map .node', root).forEach(node => node.addEventListener('click', () => showPart(node.dataset.id)));
    $$('.step.map a[data-part]', root).forEach(link => {
      link.tabIndex = 0;
      link.setAttribute('role', 'link');
      link.addEventListener('click', () => showPart(link.dataset.part));
      link.addEventListener('keydown', event => { if (event.key === 'Enter') showPart(link.dataset.part); });
    });

    // Comparison columns: a title above each, and a click on a column's frame in the
    // side-by-side view opens that column alone at full size.
    columns.forEach(step => {
      step.parentElement.style.setProperty('--cols', columns.length);
      const title = document.createElement('h3');
      title.className = 'col-title';
      title.textContent = step.dataset.title;
      step.prepend(title);
      step.querySelector('.stage')?.addEventListener('click', () => {
        if (root.classList.contains('side-by-side')) show(views.findIndex(view => view.steps.length === 1 && view.steps[0] === step));
      });
    });

    function refresh() {
      (views[current]?.steps || []).forEach(scope => {
        fit(scope);
        drawEdges(scope);
        place(scope);
        reveal(scope);
      });
    }

    let last = null;
    function show(i) {
      current = Math.max(0, Math.min(i, views.length - 1));
      hovered = null;
      const shown = views[current].steps;
      steps.forEach(step => step.classList.toggle('active', shown.includes(step)));
      root.classList.toggle('side-by-side', shown.length > 1);
      if (views[current].part) selectPart(shown[0], views[current].part);
      $$('button', strip).forEach((b, j) =>
        j === current ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
      if (hashed) history.replaceState(null, '', `#${current + 1}`);
      refresh();
      drawWires();
      // After refresh(): the motion starts from the drawn arrows and the placed callouts.
      if (views[current] !== last) animate(last, views[current]);
      last = views[current];
    }

    // A chapter with one view (a single step) needs no strip.
    if (strip) strip.hidden = views.length < 2;
    if (strip && views.length > 1) {
      views.forEach((view, i) => {
        const b = document.createElement('button');
        b.textContent = view.title;
        if (view.mark) b.dataset.mark = view.mark;
        b.addEventListener('click', () => show(i));
        strip.appendChild(b);
      });
    }
    // Open the view a link between chapters names: a map part's id or a step's id.
    const open = key => {
      const i = views.findIndex(view => view.part === key || (view.steps.length === 1 && view.steps[0].id === key));
      if (i < 0) return console.error(`explain: chapter "${root.id}" has no part or step "${key}"`);
      show(i);
    };

    if (views.length && !hashed) show(0);
    return { root, refresh, show, open, move: d => show(current + d) };
  }

  // Map: show one part. Its panel replaces the others, the part is selected, the parts it is
  // connected to stay clear, and the rest fade. "all" selects nothing and fades nothing.
  function selectPart(step, part) {
    $$('aside[data-part]', step).forEach(panel => { panel.hidden = panel.dataset.part !== part; });
    const frame = step.querySelector('.frame.diagram');
    const nodes = $$('.node', frame);
    const selected = nodes.find(node => node.dataset.id === part);
    const near = selected ? nodes.filter(node =>
      targets(selected).some(t => t.id === node.dataset.id) || targets(node).some(t => t.id === part)) : [];
    nodes.forEach(node => {
      node.classList.toggle('sel', node === selected);
      node.classList.toggle('lit', node === selected);
      node.classList.toggle('near', near.includes(node));
    });
    if (selected) frame.dataset.lit = part; else delete frame.dataset.lit;
  }

  // Criteria table (comparison): a row whose cells differ is marked, so the eye lands on it.
  $$('.criteria tbody tr').forEach(row => {
    const cells = $$('td', row).map(td => td.textContent.trim());
    row.classList.toggle('differs', new Set(cells).size > 1);
  });

  // A mock wider than its screen scrolls inside it: start scrolled to the first callout.
  function reveal(scope) {
    $$('.screen', scope).forEach(screen => {
      const first = screen.querySelector('.callout:not(.lost)');
      if (!first || screen.scrollWidth <= screen.clientWidth) return;
      const left = first.getBoundingClientRect().left - screen.getBoundingClientRect().left + screen.scrollLeft;
      screen.scrollLeft = Math.max(0, left - 24);
    });
  }

  // Composite page: number the chapters and list them in the sidebar (#toc), after a link
  // to the Overview (#overview).
  const chapters = $$('.chapter');
  const toc = document.getElementById('toc');
  const overview = document.getElementById('overview');
  const tocLink = (target, num, name) => {
    const link = document.createElement('a');
    link.href = `#${target.id}`;
    if (num) link.innerHTML = `<span class="num">${num}</span>`;
    link.append(name);
    toc.append(link);
  };
  if (toc && overview) tocLink(overview, 0, 'Overview');
  chapters.forEach((chapter, i) => {
    if (!chapter.id) chapter.id = `chapter-${i + 1}`;
    const title = chapter.querySelector('.chapter-title');
    const name = title?.textContent.trim() || chapter.id;
    if (title) title.insertAdjacentHTML('afterbegin', `<span class="num">${i + 1}</span>`);
    if (toc) tocLink(chapter, i + 1, name);
  });
  const sections = [overview, ...chapters].filter(Boolean);

  const viewers = chapters.length
    ? chapters.map(chapter => viewer(chapter, chapter.querySelector('.strip'), false))
    : [viewer(document.body, document.getElementById('strip'), true)];

  // Links between chapters: <a data-goto="twice"> scrolls to a chapter, and
  // <a data-goto="parts/batch"> also opens the view whose map part or step id is "batch".
  $$('a[data-goto]').forEach(link => {
    const [id, key] = link.dataset.goto.split('/');
    const v = viewers.find(viewer => viewer.root.id === id);
    if (!v) return console.error(`explain: data-goto names no chapter "${id}"`);
    link.href = `#${id}`;
    if (key) link.addEventListener('click', () => v.open(key));
  });

  function refresh() {
    viewers.forEach(v => v.refresh());
    drawWires();
  }

  // The section being read: the last one whose top has passed the top third of the window, or
  // the last one once the page is scrolled to its end. The sidebar marks it (scroll spy), and
  // the arrow keys move its views.
  function reading() {
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) return sections.at(-1);
    return sections.filter(section => section.getBoundingClientRect().top <= innerHeight / 3).at(-1) || sections[0];
  }
  function spy() {
    const id = reading()?.id;
    $$('a', toc).forEach(link =>
      link.getAttribute('href') === `#${id}` ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
  }
  if (toc) {
    window.addEventListener('scroll', spy, { passive: true });
    spy();
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const v = chapters.length ? viewers.find(viewer => viewer.root === reading()) : viewers[0];
    v?.move(e.key === 'ArrowRight' ? 1 : -1);
  });
  if (!chapters.length) {
    const fromHash = () => viewers[0].show((parseInt(location.hash.slice(1), 10) || 1) - 1);
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }
  window.addEventListener('resize', refresh);
})();
