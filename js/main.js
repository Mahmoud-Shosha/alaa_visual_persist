/* Immune-system visual maps — interactions (no backend, no build step). */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (tag, cls, html) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html !== undefined) node.innerHTML = html;
    return node;
  };

  /* ---------- Mobile nav ---------- */
  const navToggle = $('.nav-toggle');
  const navLinks = $('.nav-links');
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Mind map ---------- */
  const mapEl = $('#mindmap');
  const linesSvg = $('#mindmap-lines');
  const infoPanel = $('#info-panel');
  const nodeIndex = {};   // id -> { data, branch, element }

  function renderMindMap() {
    const c = MIND_MAP.center;
    const centerBtn = el('button', 'mm-node mm-center', `${icon(c.icon, "mm-icon")}<span>${c.title}</span>`);
    centerBtn.dataset.id = c.id;
    const centerWrap = el('div', 'mm-center-wrap');
    centerWrap.appendChild(centerBtn);
    mapEl.appendChild(centerWrap);
    nodeIndex[c.id] = { data: c, branch: null, element: centerBtn };

    MIND_MAP.branches.forEach((b, i) => {
      const branch = el('div', `mm-branch color-${b.color}`);
      branch.style.gridArea = `b${i + 1}`;
      branch.dataset.branch = b.id;

      const head = el('div', 'mm-branch-head');
      const headBtn = el('button', 'mm-node mm-branch-node', `<span class="mm-bubble">${icon(b.icon, "mm-icon")}</span><span>${b.title}</span>`);
      headBtn.dataset.id = b.id;
      const toggle = el('button', 'mm-toggle', '−');
      toggle.setAttribute('aria-label', `طيّ أو فتح فرع ${b.title}`);
      toggle.setAttribute('aria-expanded', 'true');
      toggle.addEventListener('click', () => setCollapsed(branch, !branch.classList.contains('collapsed')));
      head.append(headBtn, toggle);
      branch.appendChild(head);
      nodeIndex[b.id] = { data: b, branch: b, element: headBtn };

      const list = el('ul', 'mm-children');
      b.children.forEach(ch => {
        const li = el('li');
        const btn = el('button', 'mm-node mm-leaf', `${icon(ch.icon, "mm-icon")}<span>${ch.title}</span>`);
        btn.dataset.id = ch.id;
        li.appendChild(btn);
        list.appendChild(li);
        nodeIndex[ch.id] = { data: ch, branch: b, element: btn };
      });
      branch.appendChild(list);
      mapEl.appendChild(branch);
    });

    mapEl.addEventListener('click', e => {
      const node = e.target.closest('.mm-node');
      if (node) selectNode(node.dataset.id);
    });
  }

  function renderLegend() {
    const legend = $('#legend');
    MIND_MAP.branches.forEach(b => {
      legend.appendChild(el('li', `color-${b.color}`, `${icon(b.icon, "legend-ico")}${b.title}`));
    });
  }

  function setCollapsed(branchEl, collapsed) {
    branchEl.classList.toggle('collapsed', collapsed);
    const t = $('.mm-toggle', branchEl);
    t.textContent = collapsed ? '+' : '−';
    t.setAttribute('aria-expanded', String(!collapsed));
    drawLines();
  }

  function selectNode(id) {
    const entry = nodeIndex[id];
    if (!entry) return;
    $$('.mm-node.active', mapEl).forEach(n => n.classList.remove('active'));
    entry.element.classList.add('active');

    const { data, branch } = entry;
    const colorCls = branch ? `color-${branch.color}` : 'color-center';
    let html = `
      <div class="info-head ${colorCls}">
        <span class="info-icon">${icon(data.icon)}</span>
        <div>
          ${branch && branch.id !== data.id ? `<span class="info-tag">${branch.title}</span>` : ''}
          <h3>${data.title}</h3>
        </div>
      </div>
      <p class="info-desc">${data.desc}</p>`;

    // Related nodes: children of a branch, branches of the center, siblings of a leaf.
    let related = [];
    if (id === MIND_MAP.center.id) related = MIND_MAP.branches;
    else if (branch && branch.id === id) related = branch.children;
    else if (branch) related = branch.children.filter(c => c.id !== id);
    if (related.length) {
      html += `<p class="info-rel-title">${branch && branch.id !== id ? 'مفاهيم في الفرع نفسه' : 'يتفرّع منه'}:</p><div class="info-rel">`;
      html += related.map(r => `<button class="chip" data-id="${r.id}">${icon(r.icon)} ${r.title}</button>`).join('');
      html += '</div>';
    }
    infoPanel.innerHTML = `<button class="info-close" aria-label="إغلاق">✕</button><div class="sheet-grip" aria-hidden="true"></div>` + html;
    infoPanel.classList.add('filled');
    infoPanel.scrollTop = 0;

    if (isPhone()) {
      // On phones the panel is a bottom sheet over the map.
      infoPanel.classList.add('open');
      sheetBackdrop.classList.add('show');
    } else if (window.matchMedia('(max-width: 1060px)').matches) {
      infoPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  const isPhone = () => window.matchMedia('(max-width: 720px)').matches;
  const sheetBackdrop = el('div', 'sheet-backdrop');
  document.body.appendChild(sheetBackdrop);
  function closeSheet() {
    infoPanel.classList.remove('open');
    sheetBackdrop.classList.remove('show');
  }
  sheetBackdrop.addEventListener('click', closeSheet);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  window.addEventListener('resize', () => { if (!isPhone()) closeSheet(); });

  infoPanel.addEventListener('click', e => {
    if (e.target.closest('.info-close')) return closeSheet();
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const id = chip.dataset.id;
    const entry = nodeIndex[id];
    if (entry && entry.branch && entry.branch.id !== id) {
      const branchEl = $(`.mm-branch[data-branch="${entry.branch.id}"]`, mapEl);
      if (branchEl.classList.contains('collapsed')) setCollapsed(branchEl, false);
    }
    selectNode(id);
  });

  function drawLines() {
    const centerEl = $('.mm-center', mapEl);
    const mapRect = mapEl.getBoundingClientRect();
    linesSvg.setAttribute('width', mapRect.width);
    linesSvg.setAttribute('height', mapRect.height);
    linesSvg.innerHTML = '';
    if (getComputedStyle(linesSvg).display === 'none') return;

    const cr = centerEl.getBoundingClientRect();
    const cx = cr.left + cr.width / 2 - mapRect.left;
    const cy = cr.top + cr.height / 2 - mapRect.top;

    $$('.mm-branch', mapEl).forEach(branchEl => {
      const head = $('.mm-branch-node', branchEl).getBoundingClientRect();
      const hy = head.top + head.height / 2 - mapRect.top;
      const headCx = head.left + head.width / 2 - mapRect.left;
      // Attach to the side of the branch head facing the center.
      const hx = headCx < cx ? head.right - mapRect.left : head.left - mapRect.left;
      const sx = hx < cx ? cr.left - mapRect.left : cr.right - mapRect.left;
      const midX = (sx + hx) / 2;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${sx} ${cy} C ${midX} ${cy}, ${midX} ${hy}, ${hx} ${hy}`);
      path.setAttribute('class', `line ${[...branchEl.classList].find(c => c.startsWith('color-'))}`);
      linesSvg.appendChild(path);
    });
  }

  function initMapTools() {
    $('#expand-all').addEventListener('click', () => $$('.mm-branch', mapEl).forEach(b => setCollapsed(b, false)));
    $('#collapse-all').addEventListener('click', () => $$('.mm-branch', mapEl).forEach(b => setCollapsed(b, true)));

    const normalize = s => s.replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').trim();
    $('#map-search').addEventListener('input', e => {
      const q = normalize(e.target.value);
      $$('.mm-node', mapEl).forEach(n => n.classList.remove('match', 'dim'));
      if (!q) return;
      let first = null;
      Object.entries(nodeIndex).forEach(([id, entry]) => {
        const hay = normalize(entry.data.title + ' ' + entry.data.desc);
        const hit = hay.includes(q);
        entry.element.classList.add(hit ? 'match' : 'dim');
        if (hit && entry.branch) {
          const branchEl = $(`.mm-branch[data-branch="${entry.branch.id}"]`, mapEl);
          if (branchEl.classList.contains('collapsed')) setCollapsed(branchEl, false);
        }
        if (hit && !first) first = id;
      });
    });

    new ResizeObserver(drawLines).observe(mapEl);
    window.addEventListener('resize', drawLines);
    document.fonts && document.fonts.ready.then(drawLines);
  }

  /* ---------- Flow map ---------- */
  let flowIndex = 0;
  let flowTimer = null;

  function renderFlow() {
    const track = $('#flow-track');
    FLOW_STEPS.forEach((s, i) => {
      const li = el('li');
      const btn = el('button', 'flow-dot', `<span class="flow-num">${icon(s.icon)}<span class="flow-badge">${i + 1}</span></span><span class="flow-label">${s.title}</span>`);
      btn.addEventListener('click', () => { stopFlow(); showStep(i); });
      li.className = `tone-${s.tone}`;
      li.appendChild(btn);
      track.appendChild(li);
    });
    // Colour key for the defence lines used in the track.
    const tones = [];
    FLOW_STEPS.forEach(s => { if (!tones.some(t => t.tone === s.tone)) tones.push(s); });
    $('#flow-legend').innerHTML = tones.map(t => `<li class="tone-${t.tone}"><span class="swatch"></span>${t.line}</li>`).join('');

    $('#flow-prev').addEventListener('click', () => { stopFlow(); showStep(flowIndex - 1); });
    $('#flow-next').addEventListener('click', () => { stopFlow(); showStep(flowIndex + 1); });
    $('#flow-play').addEventListener('click', () => (flowTimer ? stopFlow() : playFlow()));
    showStep(0);
  }

  function showStep(i) {
    flowIndex = Math.max(0, Math.min(FLOW_STEPS.length - 1, i));
    const s = FLOW_STEPS[flowIndex];
    $$('#flow-track li').forEach((li, j) => {
      li.classList.toggle('done', j < flowIndex);
      li.classList.toggle('current', j === flowIndex);
    });
    const card = $('#flow-card');
    card.className = `flow-card tone-${s.tone}`;
    void card.offsetWidth; // restart the animation
    card.classList.add('enter');
    card.innerHTML = `
      <div class="flow-card-icon">${icon(s.icon)}</div>
      <div>
        <span class="flow-line">${s.line} · المرحلة ${flowIndex + 1} من ${FLOW_STEPS.length}</span>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        ${flowIndex < FLOW_STEPS.length - 1 ? `<p class="flow-next-hint">⬇ يؤدي إلى: <b>${FLOW_STEPS[flowIndex + 1].title}</b></p>` : ''}
      </div>`;
    $('#flow-prev').disabled = flowIndex === 0;
    $('#flow-next').disabled = flowIndex === FLOW_STEPS.length - 1;
  }

  function playFlow() {
    if (flowIndex >= FLOW_STEPS.length - 1) showStep(0);
    $('#flow-play').textContent = '⏸ إيقاف';
    flowTimer = setInterval(() => {
      if (flowIndex >= FLOW_STEPS.length - 1) return stopFlow();
      showStep(flowIndex + 1);
    }, 3500);
  }

  function stopFlow() {
    clearInterval(flowTimer);
    flowTimer = null;
    $('#flow-play').textContent = '▶ تشغيل تلقائي';
  }

  /* ---------- Sort activity ---------- */
  let selectedCard = null;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderSort() {
    const pool = $('#sort-pool');
    pool.innerHTML = '';
    $$('.bin-drop').forEach(d => (d.innerHTML = ''));
    $('#sort-result').textContent = '';
    shuffle(SORT_ITEMS).forEach((item, i) => {
      const card = el('button', 'sort-card', `${icon(item.icon)}<span>${item.text}</span>`);
      card.draggable = true;
      card.dataset.answer = item.bin;
      card.id = `sort-card-${i}`;
      card.addEventListener('dragstart', e => {
        e.dataTransfer.setData('text/plain', card.id);
        card.classList.add('dragging');
      });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
      card.addEventListener('click', e => {
        e.stopPropagation();
        if (selectedCard === card) { card.classList.remove('selected'); selectedCard = null; return; }
        if (selectedCard) selectedCard.classList.remove('selected');
        selectedCard = card;
        card.classList.add('selected');
      });
      pool.appendChild(card);
    });
  }

  function dropTarget(zone) {
    return zone.classList.contains('sort-bin') ? $('.bin-drop', zone) : zone;
  }

  function moveCard(card, zone) {
    card.classList.remove('selected', 'right', 'wrong');
    dropTarget(zone).appendChild(card);
    $('#sort-result').textContent = '';
  }

  function initSort() {
    renderSort();
    $$('.sort-bin, #sort-pool').forEach(zone => {
      zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('over'); });
      zone.addEventListener('dragleave', () => zone.classList.remove('over'));
      zone.addEventListener('drop', e => {
        e.preventDefault();
        zone.classList.remove('over');
        const card = document.getElementById(e.dataTransfer.getData('text/plain'));
        if (card) moveCard(card, zone);
      });
      zone.addEventListener('click', () => {
        if (!selectedCard) return;
        moveCard(selectedCard, zone);
        selectedCard = null;
      });
    });

    $('#sort-check').addEventListener('click', () => {
      let right = 0;
      $$('.sort-bin').forEach(bin => {
        $$('.sort-card', bin).forEach(card => {
          const ok = card.dataset.answer === bin.dataset.bin;
          card.classList.toggle('right', ok);
          card.classList.toggle('wrong', !ok);
          if (ok) right++;
        });
      });
      const left = $$('.sort-card', $('#sort-pool')).length;
      const res = $('#sort-result');
      res.textContent = left
        ? `صحيح ${right} من ${SORT_ITEMS.length} — ما زالت ${left} بطاقات بلا تصنيف.`
        : right === SORT_ITEMS.length
          ? `ممتاز! صنّفت البطاقات العشر كلها تصنيفاً صحيحاً 🎉`
          : `صحيح ${right} من ${SORT_ITEMS.length}. انقل البطاقات الحمراء إلى الصندوق الآخر.`;
    });
    $('#sort-reset').addEventListener('click', () => { selectedCard = null; renderSort(); });
  }

  /* ---------- Quiz ---------- */
  let quizIndex = 0;
  let quizScore = 0;

  function renderQuestion() {
    const box = $('#quiz-box');
    if (quizIndex >= QUIZ.length) {
      const pct = Math.round((quizScore / QUIZ.length) * 100);
      const msg = pct === 100 ? 'رائع! فهمك لجهاز المناعة ممتاز.'
        : pct >= 60 ? 'جيد جداً، راجع الفروع التي أخطأت فيها على الخريطة.'
        : 'لا بأس، عد إلى الخريطة الذهنية وخريطة التدفق ثم حاول مرة أخرى.';
      box.innerHTML = `
        <div class="quiz-done">
          <div class="score-ring" style="--pct:${pct}"><span>${icon(pct >= 60 ? "trophy" : "bulb", "score-ico")}<b>${quizScore}/${QUIZ.length}</b></span></div>
          <p>${msg}</p>
          <button class="btn btn-primary" id="quiz-restart">أعد الاختبار</button>
        </div>`;
      $('#quiz-restart').addEventListener('click', () => { quizIndex = 0; quizScore = 0; renderQuestion(); });
      return;
    }
    const item = QUIZ[quizIndex];
    box.innerHTML = `
      <div class="quiz-progress"><span style="width:${(quizIndex / QUIZ.length) * 100}%"></span></div>
      <p class="quiz-count">السؤال ${quizIndex + 1} من ${QUIZ.length}</p>
      <h3 class="quiz-q">${item.q}</h3>
      <div class="quiz-options">
        ${item.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${o}</button>`).join('')}
      </div>
      <div class="quiz-feedback" aria-live="polite"></div>`;

    $$('.quiz-opt', box).forEach(btn => btn.addEventListener('click', () => {
      const chosen = Number(btn.dataset.i);
      const ok = chosen === item.answer;
      if (ok) quizScore++;
      $$('.quiz-opt', box).forEach((b, i) => {
        b.disabled = true;
        if (i === item.answer) b.classList.add('right');
        else if (i === chosen) b.classList.add('wrong');
      });
      const fb = $('.quiz-feedback', box);
      fb.className = `quiz-feedback ${ok ? 'ok' : 'no'}`;
      fb.innerHTML = `<strong>${ok ? '✔ إجابة صحيحة' : '✘ إجابة غير صحيحة'}</strong><p>${item.explain}</p>
        <button class="btn btn-primary btn-small" id="quiz-next">${quizIndex === QUIZ.length - 1 ? 'عرض النتيجة' : 'السؤال التالي'}</button>`;
      $('#quiz-next').addEventListener('click', () => { quizIndex++; renderQuestion(); });
    }));
  }

  /* ---------- Compare table: labels for the stacked phone layout ---------- */
  function labelCompareTable() {
    const heads = $$('.compare-table thead th').map(th => th.textContent.trim());
    $$('.compare-table tbody tr').forEach(tr => {
      $$('td', tr).forEach((td, i) => td.setAttribute('data-label', heads[i]));
    });
  }

  /* ---------- Castle: three lines of defence ---------- */
  function initCastle() {
    const cards = $('#castle-cards');
    cards.innerHTML = DEFENSE_LINES.map(l => `
      <button class="castle-card tone-${l.tone}" data-line="${l.id}">
        <span class="castle-card-icon">${icon(l.icon)}</span>
        <span class="castle-card-body">
          <b>${l.title}</b>
          <small>${l.who}</small>
          <span class="castle-card-desc">${l.desc}</span>
        </span>
      </button>`).join('');

    let pinned = null;
    const highlight = id => {
      $$('.castle-card').forEach(c => c.classList.toggle('active', c.dataset.line === id));
      $$('.castle-svg .ring').forEach(r => r.classList.toggle('active', r.dataset.line === id));
      $('.castle-svg').classList.toggle('focused', !!id);
    };
    const bind = (node, id) => {
      node.addEventListener('mouseenter', () => highlight(id));
      node.addEventListener('mouseleave', () => highlight(pinned));
      node.addEventListener('click', e => {
        e.stopPropagation();
        pinned = pinned === id ? null : id;
        highlight(pinned);
      });
    };
    $$('.castle-card').forEach(c => bind(c, c.dataset.line));
    // Rings are nested, so hit-test by distance from the centre instead of by element.
    const svg = $('.castle-svg');
    const ringAt = e => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const d = Math.hypot(p.x - 210, p.y - 210);
      return d <= 50 ? null : d <= 100 ? 'l3' : d <= 150 ? 'l2' : d <= 200 ? 'l1' : null;
    };
    svg.addEventListener('mousemove', e => highlight(ringAt(e) || pinned));
    svg.addEventListener('mouseleave', () => highlight(pinned));
    svg.addEventListener('click', e => {
      const id = ringAt(e);
      pinned = id && pinned !== id ? id : null;
      highlight(pinned);
    });
  }

  /* ---------- Cell gallery ---------- */
  function initCells() {
    const grid = $('#cells-grid');
    const typeName = { innate: 'مناعة فطرية', adaptive: 'مناعة مكتسبة' };
    grid.innerHTML = CELLS.map(c => `
      <button class="cell-card type-${c.type}" data-type="${c.type}" aria-pressed="false">
        <span class="cell-inner">
          <span class="cell-front">
            <span class="cell-portrait">${icon(c.icon)}</span>
            <span class="cell-nick">${c.nick}</span>
            <b class="cell-name">${c.name}</b>
            <span class="cell-type">${typeName[c.type]}</span>
            <span class="cell-hint">اضغط لمعرفة دوره ↻</span>
          </span>
          <span class="cell-back">
            ${icon(c.icon, 'cell-back-ico')}
            <b>${c.name}</b>
            <span>${c.role}</span>
          </span>
        </span>
      </button>`).join('');

    grid.addEventListener('click', e => {
      const card = e.target.closest('.cell-card');
      if (!card) return;
      const flipped = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(flipped));
    });

    $$('.filter-tabs .tab').forEach(tab => tab.addEventListener('click', () => {
      const f = tab.dataset.filter;
      $$('.filter-tabs .tab').forEach(t => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      $$('.cell-card', grid).forEach(c => c.classList.toggle('hidden', f !== 'all' && c.dataset.type !== f));
    }));
  }

  /* ---------- Init ---------- */
  initCastle();
  initCells();
  labelCompareTable();
  renderLegend();
  renderMindMap();
  initMapTools();
  renderFlow();
  initSort();
  renderQuestion();
  drawLines();
})();
