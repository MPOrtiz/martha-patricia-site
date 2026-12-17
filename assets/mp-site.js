/* Martha Patricia Ortiz · interacción del sitio
   Idioma ES/EN, menú y Servicios, formularios (Netlify Forms), copiar contacto,
   contenido editable desde content/*.json (Decap CMS), demo de tablero y test de madurez.
   La medición (GA4) y el banner de cookies viven en privacy.js. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function en() { return (root.lang || '').indexOf('en') === 0; }
  function L(es, eng) { return en() ? eng : es; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var BASE = document.body.getAttribute('data-root') || '/', IDX = document.body.getAttribute('data-idx') || '';
  function u(path) { return /^https?:/.test(path) ? path : BASE + String(path).replace(/^\//, ''); }
  function pg(path) { return u(path) + (path.slice(-1) === '/' ? IDX : ''); }
  var hooks = [];
  function onLang(fn) { hooks.push(fn); }

  /* ---------- Idioma ---------- */
  var titleEs = document.title, metaD = document.querySelector('meta[name="description"]'), descEs = metaD ? metaD.content : '';
  function applyLang(lang) {
    var toEn = lang === 'en';
    root.lang = toEn ? 'en' : 'es';
    try { localStorage.setItem('mp-lang', root.lang); } catch (e) {}
    document.querySelectorAll('[data-en]').forEach(function (el) {
      if (el.dataset.es == null) el.dataset.es = el.innerHTML;
      var v = toEn ? el.dataset.en : el.dataset.es;
      if (el.innerHTML !== v) el.innerHTML = v;
    });
    document.querySelectorAll('[data-en-ph]').forEach(function (el) {
      if (el.dataset.esPh == null) el.dataset.esPh = el.placeholder;
      el.placeholder = toEn ? el.dataset.enPh : el.dataset.esPh;
    });
    var b = document.body;
    document.title = toEn && b.dataset.titleEn ? b.dataset.titleEn : titleEs;
    if (metaD) metaD.content = toEn && b.dataset.descEn ? b.dataset.descEn : descEs;
    document.querySelectorAll('[data-lang-toggle]').forEach(function (t) { t.textContent = toEn ? 'ES' : 'EN'; t.setAttribute('aria-label', toEn ? 'Cambiar a español' : 'Switch to English'); });
    hooks.forEach(function (fn) { try { fn(); } catch (e) {} });
  }
  document.querySelectorAll('[data-lang-toggle]').forEach(function (t) {
    t.addEventListener('click', function () { applyLang(en() ? 'es' : 'en'); });
  });
  var saved = null; try { saved = localStorage.getItem('mp-lang'); } catch (e) {}
  if (saved === 'en') applyLang('en'); else document.querySelectorAll('[data-lang-toggle]').forEach(function (t) { t.textContent = 'EN'; });

  /* ---------- Menú ---------- */
  var mb = document.querySelector('.menu-btn'), mm = document.getElementById('mnav');
  if (mb && mm) mb.addEventListener('click', function () { var o = mb.getAttribute('aria-expanded') === 'true'; mb.setAttribute('aria-expanded', String(!o)); mm.hidden = o; });
  var ddb = document.querySelector('.dd-btn'), dd = document.getElementById('dd');
  function closeDd() { if (dd && !dd.hidden) { dd.hidden = true; ddb.setAttribute('aria-expanded', 'false'); } }
  if (ddb && dd) {
    ddb.addEventListener('click', function (e) { e.stopPropagation(); var o = ddb.getAttribute('aria-expanded') === 'true'; ddb.setAttribute('aria-expanded', String(!o)); dd.hidden = o; });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) closeDd(); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (dd && !dd.hidden) { closeDd(); ddb.focus(); }
    if (mm && !mm.hidden) { mm.hidden = true; mb.setAttribute('aria-expanded', 'false'); mb.focus(); }
  });

  /* ---------- Formularios (Netlify Forms) ---------- */
  var LIVE = !/claude|localhost|127\.0\.0\.1|^$/.test(location.hostname);
  document.querySelectorAll('form[data-netlify][data-ok]').forEach(function (form) {
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      function show(cls, text) { msg.hidden = false; msg.className = 'form-msg ' + cls; msg.textContent = text; }
      if (!LIVE) { show('info', L('Vista previa: el envío funciona cuando el sitio está publicado en Netlify. Mientras, escríbenos por WhatsApp al +52 222 158 0381.', 'Preview: sending works once the site is live on Netlify. Meanwhile, message us on WhatsApp at +52 222 158 0381.')); return; }
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
        .then(function (r) { if (!r.ok) throw new Error(r.status); show('ok', en() ? form.dataset.okEn : form.dataset.ok); form.reset(); })
        .catch(function () { show('info', L('No se pudo enviar. Escríbenos por WhatsApp al +52 222 158 0381.', 'It couldn’t be sent. Message us on WhatsApp at +52 222 158 0381.')); });
    });
  });

  /* ---------- Copiar contacto ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy'), old = b.innerHTML;
      function done() { b.textContent = L('Copiado', 'Copied'); setTimeout(function () { b.innerHTML = old; }, 1600); }
      function pick() { var s = b.parentElement.querySelector('.sel'); if (!s) return; var r = document.createRange(); r.selectNodeContents(s); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }
      try { navigator.clipboard.writeText(t).then(done, pick); } catch (e) { pick(); }
    });
  });

  /* ---------- Contenido editable (content/*.json) ---------- */
  function getJSON(url, fn) { if (!window.fetch) return; fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d) fn(d); }).catch(function () {}); }
  function f(o, k) { return (en() && o[k + '_en']) ? o[k + '_en'] : (o[k + '_es'] || o[k + '_en'] || ''); }

  var cl = document.querySelector('[data-clients]');
  if (cl) getJSON(u('/content/clientes.json'), function (d) {
    var logos = (d.logos || []).filter(function (x) { return x && x.src; });
    if (!logos.length) return;
    var items = logos.map(function (x) { return '<img src="' + esc(u(x.src)) + '" alt="' + esc(x.name) + '" loading="lazy">'; }).join('');
    var many = logos.length >= 4 && !reduce;
    cl.querySelector('.track').innerHTML = many ? items + items : items;
    cl.classList.toggle('many', many); cl.hidden = false;
  });

  var rv = document.querySelector('[data-reviews]');
  if (rv) getJSON(u('/content/resenas.json'), function (d) {
    function draw() {
      var items = (d.items || []).filter(function (x) { return x && x.visible !== false && (x.quote_es || x.quote_en); });
      if (!items.length) { rv.hidden = true; return; }
      rv.querySelector('[data-rv-h]').textContent = f(d, 'headline');
      rv.querySelector('[data-rv-i]').textContent = f(d, 'intro');
      rv.querySelector('[data-rv-cta]').textContent = f(d, 'cta') + ' →';
      rv.querySelector('[data-rv-list]').innerHTML = items.map(function (x) {
        var who = [f(x, 'role'), x.company].filter(Boolean).join(' · ');
        return '<figure class="review" style="margin:0"><q>' + esc(f(x, 'quote')) + '</q><figcaption><b>' + esc(x.name) + '</b><span>' + esc(who) + '</span></figcaption></figure>';
      }).join('');
      rv.hidden = false;
    }
    draw(); onLang(draw);
  });

  var bd = document.querySelector('[data-beyond]');
  if (bd) getJSON(u('/content/en-movimiento.json'), function (d) {
    function draw() {
      var items = (d.items || []).filter(Boolean);
      if (!items.length) { bd.hidden = true; return; }
      bd.querySelector('[data-bd-h]').textContent = f(d, 'headline') || 'Beyond the Desk';
      bd.querySelector('[data-bd-i]').textContent = f(d, 'intro');
      bd.querySelector('[data-bd-list]').innerHTML = items.map(function (x) {
        var meta = [f(x, 'type').trim(), f(x, 'location'), x.year].filter(Boolean).join(' · ');
        return '<article class="bd">' + (x.image ? '<img src="' + esc(u(x.image)) + '" alt="' + esc(f(x, 'title')) + '" loading="lazy">' : '') +
          '<small>' + esc(meta) + '</small><h3>' + esc(f(x, 'title')) + '</h3><p>' + esc(f(x, 'description')) + '</p>' +
          (x.link ? '<a href="' + esc(x.link) + '" target="_blank" rel="noopener">' + L('Ver más', 'See more') + ' ↗</a>' : '') + '</article>';
      }).join('');
      bd.hidden = false;
    }
    draw(); onLang(draw);
  });

  /* ---------- Demo de tablero (Analítica & BI) ---------- */
  var demo = document.getElementById('demo');
  if (demo) initDemo(demo);
  function initDemo(rootEl) {
    var ME = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep'], MI = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
    var R = {
      Centro: { s: [212, 225, 219, 236, 248, 241, 259, 281, 276], m: [38.2, 38.5, 37.9, 38.8, 39.2, 39.0, 39.6, 40.1, 39.8], cat: [0.34, 0.27, 0.22, 0.17], cm: [41, 37, 39, 36] },
      Norte: { s: [168, 174, 171, 183, 190, 188, 197, 214, 209], m: [36.1, 36.4, 36.0, 36.9, 37.2, 37.0, 37.5, 38.2, 37.9], cat: [0.30, 0.31, 0.21, 0.18], cm: [39, 35, 38, 34] },
      Sur: { s: [121, 126, 119, 131, 137, 134, 129, 138, 147], m: [34.0, 34.3, 33.8, 34.6, 35.0, 34.5, 33.9, 33.4, 33.1], cat: [0.28, 0.25, 0.19, 0.28], cm: [37, 34, 35, 29] }
    };
    var CE = ['Herramienta eléctrica', 'Plomería', 'Iluminación', 'Pinturas'], CI = ['Power tools', 'Plumbing', 'Lighting', 'Paint'];
    var REG = Object.keys(R), cur = 'Todas';
    function M() { return en() ? MI : ME; }
    function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
    function series(reg) {
      if (reg !== 'Todas') return { s: R[reg].s.slice(), m: R[reg].m.slice() };
      var s = ME.map(function (_, i) { return REG.reduce(function (a, k) { return a + R[k].s[i]; }, 0); });
      var m = ME.map(function (_, i) { return REG.reduce(function (a, k) { return a + R[k].s[i] * R[k].m[i]; }, 0) / s[i]; });
      return { s: s, m: m };
    }
    function cats(reg) {
      var list = reg === 'Todas' ? REG : [reg];
      return CE.map(function (name, j) { var tot = 0, mg = 0; list.forEach(function (k) { var v = sum(R[k].s) * R[k].cat[j]; tot += v; mg += v * R[k].cm[j]; }); return { name: en() ? CI[j] : name, v: tot, m: mg / tot }; }).sort(function (a, b) { return b.v - a.v; });
    }
    function money(k) { return k >= 1000 ? '$' + (k / 1000).toFixed(2) + 'M' : '$' + Math.round(k) + 'K'; }
    function pct(x, d) { return (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d == null ? 1 : d); }
    function avgW(s, m, a, b) { var t = 0, w = 0; for (var i = a; i < b; i++) { t += s[i] * m[i]; w += s[i]; } return t / w; }
    var kpiEl = rootEl.querySelector('[data-kpis]'), chartEl = rootEl.querySelector('[data-chart]'), topEl = rootEl.querySelector('[data-top]'), tblEl = rootEl.querySelector('[data-table]'), tip = rootEl.querySelector('.c-tip');
    function k(lbl, val, delta, up) { return '<div class="d-kpi"><span>' + lbl + '</span><b>' + val + '</b><em class="' + (up ? '' : 'down') + '">' + (up ? '▲ ' : '▼ ') + delta + '</em></div>'; }
    function render() {
      var d = series(cur), s = d.s, m = d.m, g = (s[8] / s[0] - 1) * 100, q3 = avgW(s, m, 6, 9), q2 = avgW(s, m, 3, 6), all = avgW(s, m, 0, 9), mom = (s[8] / s[7] - 1) * 100;
      kpiEl.innerHTML = k(L('Ventas ene–sep', 'Sales Jan–Sep'), money(sum(s)), pct(g, 0) + L('% sep vs ene', '% Sep vs Jan'), g >= 0) + k(L('Margen bruto', 'Gross margin'), all.toFixed(1) + '%', pct(q3 - q2) + L(' pt T3 vs T2', ' pt Q3 vs Q2'), q3 - q2 >= 0) + k(L('Venta de septiembre', 'September sales'), money(s[8]), pct(mom) + L('% vs agosto', '% vs August'), mom >= 0);
      drawChart(s, m);
      var c = cats(cur), max = c[0].v;
      topEl.innerHTML = c.map(function (x) { return '<li><div class="row"><span>' + x.name + '</span><b>' + money(x.v) + '</b></div><div class="track"><div class="fill" style="width:' + (x.v / max * 100).toFixed(1) + '%"></div></div><span class="mg">' + L('Margen ', 'Margin ') + x.m.toFixed(1) + '%</span></li>'; }).join('');
      tblEl.innerHTML = '<thead><tr><th>' + L('Mes', 'Month') + '</th><th>' + L('Ventas', 'Sales') + '</th><th>' + L('Margen', 'Margin') + '</th></tr></thead><tbody>' + M().map(function (mm, i) { return '<tr><td>' + mm + '</td><td>$' + Math.round(s[i]) + 'K</td><td>' + m[i].toFixed(1) + '%</td></tr>'; }).join('') + '</tbody>';
    }
    function nice(max) { var raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p; var st = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; return { step: st, top: Math.ceil(max / st) * st }; }
    function drawChart(s, m) {
      var W = Math.max(280, Math.round(chartEl.clientWidth || 560)), H = W < 480 ? 200 : 230, Lf = 46, Rt = 8, T = 12, B = 26, sc = nice(Math.max.apply(null, s)), top = sc.top;
      var y = function (v) { return T + (H - T - B) * (1 - v / top); }, bw = (W - Lf - Rt) / s.length, barW = Math.min(28, bw * 0.56), out = '', MM = M();
      for (var v = 0; v <= top + 1e-9; v += sc.step) out += '<line class="c-grid" x1="' + Lf + '" x2="' + (W - Rt) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text class="c-ax" x="' + (Lf - 8) + '" y="' + (y(v) + 3.5) + '" text-anchor="end">' + (v === 0 ? '$0' : v >= 1000 ? '$' + (v / 1000) + 'M' : '$' + v + 'K') + '</text>';
      s.forEach(function (val, i) {
        var cx = Lf + bw * i + bw / 2, yy = y(val), h = y(0) - yy, r = Math.min(4, h / 2), x0 = cx - barW / 2, x1 = cx + barW / 2;
        out += '<path class="c-bar" d="M' + x0 + ',' + y(0) + 'V' + (yy + r) + 'Q' + x0 + ',' + yy + ' ' + (x0 + r) + ',' + yy + 'H' + (x1 - r) + 'Q' + x1 + ',' + yy + ' ' + x1 + ',' + (yy + r) + 'V' + y(0) + 'Z"/><text class="c-ax" x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + MM[i] + '</text>' +
          '<rect class="c-hit" data-i="' + i + '" x="' + (Lf + bw * i) + '" y="' + T + '" width="' + bw + '" height="' + (H - T - B) + '" tabindex="0" role="img" aria-label="' + MM[i] + ': $' + Math.round(val) + 'K, ' + m[i].toFixed(1) + '%"/>';
      });
      chartEl.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%">' + out + '</svg>';
      var bars = chartEl.querySelectorAll('.c-bar');
      function on(i) {
        bars.forEach(function (b, j) { b.classList.toggle('dim', j !== i); });
        var svg = chartEl.querySelector('svg'), rect = svg.getBoundingClientRect(), wrap = chartEl.getBoundingClientRect();
        tip.style.left = Math.max(70, Math.min(wrap.width - 70, (Lf + bw * i + bw / 2) / W * rect.width + (rect.left - wrap.left))) + 'px';
        tip.style.top = (y(s[i]) / H * rect.height + (rect.top - wrap.top)) + 'px';
        tip.innerHTML = '<b>' + MM[i].toUpperCase() + ' 2026</b>' + L('Ventas', 'Sales') + ' $' + Math.round(s[i]) + 'K<br>' + L('Margen', 'Margin') + ' ' + m[i].toFixed(1) + '%'; tip.hidden = false;
      }
      function off() { bars.forEach(function (b) { b.classList.remove('dim'); }); tip.hidden = true; }
      chartEl.querySelectorAll('.c-hit').forEach(function (h) { var i = +h.getAttribute('data-i'); ['mouseenter', 'focus', 'click'].forEach(function (ev) { h.addEventListener(ev, function () { on(i); }); }); h.addEventListener('mouseleave', off); h.addEventListener('blur', off); });
    }
    rootEl.querySelectorAll('.seg button').forEach(function (b) {
      b.addEventListener('click', function () { cur = b.getAttribute('data-r'); rootEl.querySelectorAll('.seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); render(); });
    });
    render(); onLang(render);
    var lastW = chartEl.clientWidth, ro = new ResizeObserver(function () { if (Math.abs(chartEl.clientWidth - lastW) > 8) { lastW = chartEl.clientWidth; render(); } });
    ro.observe(chartEl);
  }

  /* ---------- Test de madurez ---------- */
  var quiz = document.getElementById('quiz');
  if (quiz) initQuiz(quiz);
  function initQuiz(rootEl) {
    var Q = [
      { t: ['¿Dónde viven hoy los datos de tu empresa?', 'Where does your company’s data live today?'], o: [['En hojas de Excel sueltas', 'In scattered Excel sheets'], ['En varios sistemas que no se hablan', 'In several systems that don’t talk to each other'], ['Integrados en una sola base', 'Integrated in one database']] },
      { t: ['¿Tus áreas usan la misma definición de cada indicador?', 'Do your departments use the same definition for each metric?'], o: [['No tenemos indicadores definidos', 'We have no defined metrics'], ['Cada área usa los suyos', 'Each department uses its own'], ['Sí, una sola definición', 'Yes, one definition']] },
      { t: ['¿Con qué decide hoy la dirección?', 'What does leadership base decisions on today?'], o: [['Con experiencia e intuición', 'Experience and intuition'], ['Con reportes de meses pasados', 'Reports from past months'], ['Con datos al día y pronósticos', 'Up-to-date data and forecasts']] },
      { t: ['¿Cuánto trabajo repetitivo hay en tu operación?', 'How much repetitive work is in your operation?'], o: [['Mucho: capturamos y copiamos a mano', 'A lot: we enter and copy by hand'], ['Algo, con algunas automatizaciones', 'Some, with a few automations'], ['Poco: lo rutinario ya corre solo', 'Little: routine work already runs itself']] },
      { t: ['¿Ya usan IA en algún proceso?', 'Do you already use AI in any process?'], o: [['Todavía no', 'Not yet'], ['Pruebas sueltas sin resultados claros', 'Scattered tests without clear results'], ['Sí, en un proceso real y medido', 'Yes, in a real, measured process']] }
    ];
    var LV = [
      { min: 0, n: 1, name: ['Ordenar la base', 'Build the foundation'], lead: ['Tus datos y procesos todavía viven en archivos y sistemas sueltos. El mayor retorno está en ordenarlos antes de pensar en IA.', 'Your data and processes still live in scattered files and systems. The biggest return is in organizing them before thinking about AI.'], steps: [['Haz un inventario de tus sistemas, fuentes y reportes.', 'Take inventory of your systems, sources and reports.'], ['Acuerda 5 indicadores con una sola fórmula.', 'Agree on 5 metrics with a single formula.'], ['Elige el proceso manual que más horas le quita a tu equipo.', 'Pick the manual process that costs your team the most hours.']], offer: ['un Diagnóstico de datos e IA', 'a Data & AI Diagnostic'], href: '/servicios/estrategia/' },
      { min: 4, n: 2, name: ['Conectar y medir', 'Connect and measure'], lead: ['Ya tienes información útil. Falta conectarla y llevarla a tableros con lectura que tu equipo use cada semana.', 'You already have useful information. It needs to be connected and turned into dashboards with readings your team uses every week.'], steps: [['Conecta tus fuentes en una sola base en la nube.', 'Connect your sources in one cloud database.'], ['Lleva tus indicadores a un tablero que se actualice solo.', 'Put your metrics in a dashboard that updates itself.'], ['Automatiza el reporte que hoy se arma a mano.', 'Automate the report that is built by hand today.']], offer: ['Analítica & BI', 'Analytics & BI'], href: '/servicios/analitica-bi/' },
      { min: 8, n: 3, name: ['Escalar con IA', 'Scale with AI'], lead: ['Tu base es sólida. Estás listo para anticipar con modelos y poner agentes de IA a trabajar en procesos reales, con control.', 'Your foundation is solid. You’re ready to anticipate with models and put AI agents to work on real processes, under control.'], steps: [['Elige un proceso repetitivo con mucho volumen.', 'Pick a high-volume repetitive process.'], ['Prueba un agente con aprobación humana en lo crítico.', 'Pilot an agent with human approval on critical steps.'], ['Mide costo contra resultado antes de escalar.', 'Measure cost vs. result before scaling.']], offer: ['un piloto de Agentes de IA', 'an AI agents pilot'], href: '/servicios/agentes-ia/' }
    ];
    var ans = [], step = 0, body = rootEl.querySelector('[data-q-body]'), i = en() ? 1 : 0;
    function draw() {
      i = en() ? 1 : 0;
      if (step >= Q.length) return result();
      var q = Q[step];
      body.innerHTML = '<div class="q-prog"><div class="bars">' + Q.map(function (_, j) { return '<i class="' + (j <= step ? 'on' : '') + '"></i>'; }).join('') + '</div><span>' + (step + 1) + L(' de ', ' of ') + Q.length + '</span></div>' +
        '<p class="q-title" id="qt">' + q.t[i] + '</p><div class="q-opts" role="group" aria-labelledby="qt">' +
        q.o.map(function (o, j) { return '<button type="button" data-v="' + j + '" aria-pressed="' + (ans[step] === j) + '"><i aria-hidden="true"></i>' + o[i] + '</button>'; }).join('') +
        '</div><button type="button" class="q-back"' + (step === 0 ? ' disabled' : '') + '>← ' + L('Anterior', 'Back') + '</button>';
      body.querySelectorAll('.q-opts button').forEach(function (b) { b.addEventListener('click', function () { ans[step] = +b.getAttribute('data-v'); step++; draw(); var f = body.querySelector('.q-opts button, .q-res h3'); if (f) f.focus({ preventScroll: true }); }); });
      body.querySelector('.q-back').addEventListener('click', function () { if (step > 0) { step--; draw(); } });
    }
    function result() {
      var score = ans.reduce(function (a, b) { return a + b; }, 0), lv = LV.filter(function (l) { return score >= l.min; }).pop();
      body.innerHTML = '<div class="q-res" aria-live="polite"><span class="lv">' + L('Etapa ', 'Stage ') + lv.n + L(' de 3 · ', ' of 3 · ') + score + L(' de 10 puntos', ' of 10 points') + '</span><h3 tabindex="-1">' + lv.name[i] + '</h3><p>' + lv.lead[i] + '</p>' +
        '<div><b>' + L('Tus siguientes 3 pasos', 'Your next 3 steps') + '</b><ol>' + lv.steps.map(function (s) { return '<li>' + s[i] + '</li>'; }).join('') + '</ol></div>' +
        '<p class="rec">' + L('Te recomendamos empezar con ', 'We recommend starting with ') + '<b>' + lv.offer[i] + '</b>.</p>' +
        '<div class="acts" style="margin-top:4px"><a class="btn" href="' + pg('/contacto/') + '" data-evt="cta_click" data-label="test_contacto">' + L('Revisemos tu resultado', 'Let’s review your result') + '</a><a class="more" href="' + pg(lv.href) + '">' + L('Ver el servicio', 'See the service') + '</a></div>' +
        '<button type="button" class="q-again">' + L('Volver a empezar', 'Start over') + '</button></div>';
      body.querySelector('.q-again').addEventListener('click', function () { ans = []; step = 0; draw(); });
      try { if (typeof window.gtag === 'function') window.gtag('event', 'quiz_complete', { score: score, level: lv.name[0] }); } catch (e) {}
    }
    draw(); onLang(draw);
  }

  var yr = document.querySelector('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
})();
