// Tablero de consulta. Lee datos.js y no usa servicios externos.
(function () {
  'use strict';
  var M = window.DATOS.metas, $ = function (id) { return document.getElementById(id); };
  var PLAD = 'PLADECO 2026-2030';
  var PLANES = [['', 'Todas'], ['pladeco', 'PLADECO 2026-2030'], ['salud', 'Plan de Salud 2027']];
  var COMP = { C1: 'Cobertura y acceso equitativo', C2: 'Dispositivos e infraestructura', C3: 'Experiencia usuaria y buen trato', C4: 'Gestión interna', C5: 'Promoción y prevención' };
  var COLOR = { 'En plazo': 'var(--ok)', 'En riesgo': 'var(--riesgo)', 'Atrasada': 'var(--mal)', 'Por iniciar': 'var(--idle)', 'Completada': 'var(--navy)' };
  var CLAVES = ['plan', 'estado', 'q', 'comp', 'unidad', 'inicio', 'cierre', 'orden', 'meta'];
  var f = {}, abiertas = {};
  var d0 = new Date(), dos = function (n) { return String(n).padStart(2, '0'); };
  var HOY = d0.getFullYear() + '-' + dos(d0.getMonth() + 1) + '-' + dos(d0.getDate());

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function fecha(s) { return s ? s.split('-').reverse().join('-') : ''; }
  function sem(s) { return s.slice(0, 4) + '-' + (+s.slice(5, 7) <= 6 ? 1 : 2); }
  function semTxt(k) { return (k[5] === '1' ? 'I' : 'II') + ' sem. ' + k.slice(0, 4); }
  function estado(m) { return m.etapa === 'Completada' ? 'Completada' : m.fecha_inicio > HOY ? 'Por iniciar' : m.semaforo; }
  function sinPaso(m) { return m.etapa !== 'Completada' && m.fecha_inicio <= HOY && !m.fecha_proximo; }
  function atencion(m) { var e = estado(m); return e === 'En riesgo' || e === 'Atrasada'; }
  function comp(m) { return m.componente.slice(0, 2); }
  var ESTADOS = [
    ['plazo', 'En plazo', 'var(--ok)', function (m) { return estado(m) === 'En plazo'; }],
    ['atencion', 'Requieren atención', 'var(--riesgo)', atencion],
    ['iniciar', 'Por iniciar', 'var(--idle)', function (m) { return estado(m) === 'Por iniciar'; }],
    ['lista', 'Completadas', 'var(--navy)', function (m) { return estado(m) === 'Completada'; }],
    ['sinpaso', 'Iniciadas sin fecha de próximo paso', 'var(--coral)', sinPaso]
  ];

  // La dirección guarda los filtros (funciona en GitHub Pages sin servidor)
  function leer() { var p = new URLSearchParams(location.hash.slice(1)); CLAVES.forEach(function (k) { f[k] = p.get(k) || ''; }); if (f.meta) abiertas[f.meta] = true; }
  function enlace(x) { var p = new URLSearchParams(); CLAVES.forEach(function (k) { if (x[k]) p.set(k, x[k]); }); return location.pathname + (p.toString() ? '#' + p : ''); }
  function poner(k, v) { f[k] = v; f.meta = ''; try { history.replaceState(null, '', enlace(f)); } catch (e) {} pintar(); }

  function pasa(m, salvo) {
    var q = f.q.toLowerCase().trim(), e = ESTADOS.filter(function (x) { return x[0] === f.estado; })[0];
    return (salvo === 'plan' || !f.plan || (f.plan === 'pladeco') === (m.cat === PLAD)) &&
      (salvo || !e || e[3](m)) && (!f.comp || comp(m) === f.comp) && (!f.unidad || m.unidad === f.unidad) &&
      (!f.cierre || m.termino.slice(0, 4) === f.cierre) && (!f.inicio || f.inicio.split(',').indexOf(sem(m.fecha_inicio)) >= 0) &&
      (!q || [m.codigo, m.medida, m.unidad, m.avance, m.proximo, m.descripcion, m.objetivo].join(' ').toLowerCase().indexOf(q) >= 0);
  }

  function opciones(s, titulo, lista, v) {
    s.replaceChildren(new Option(titulo, '')); lista.forEach(function (o) { s.add(new Option(o[1], o[0])); });
    s.value = v; s.classList.toggle('on', !!v);
  }
  function unicos(fn) { return M.map(fn).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).sort(); }

  function pos(s) { var a = new Date('2026-01-01'), b = new Date('2031-01-01'); return Math.max(0, Math.min(100, 100 * (new Date(s) - a) / (b - a))); }

  function fila(m) {
    var d = el('details', 'meta'), s = el('summary'), e = estado(m); d.id = m.codigo;
    s.append(el('span', 'cod', m.codigo));
    var t = el('span', 'txt'); t.append(el('span', 'tit', m.medida), el('span', 'sub', m.unidad));
    if (m.proximo) t.append(el('span', 'sub paso', 'Próximo paso: ' + m.proximo.replace(/\.$/, '') + (m.fecha_proximo ? ' · ' + fecha(m.fecha_proximo) : '')));
    var c = el('span', 'tmp'), l = el('span', 'linea'), i = el('i'), u = el('u');
    i.style.left = pos(m.fecha_inicio) + '%'; i.style.right = (100 - pos(m.termino)) + '%'; u.style.left = pos(HOY) + '%'; l.append(i, u);
    c.append(l, el('span', 'fechas', semTxt(sem(m.fecha_inicio)) + ' a dic. ' + m.termino.slice(0, 4)));
    var p = el('span', 'estc'), q = el('span', 'est', e); q.style.setProperty('--c', COLOR[e]); p.append(q);
    if (e !== 'Por iniciar' && e !== 'Completada' && m.semaforo_validado === false) p.append(el('span', 'val', 'Por validar'));
    s.append(t, c, p); d.append(s);
    d.addEventListener('toggle', function () { abiertas[m.codigo] = d.open; if (d.open && d.children.length < 2) d.append(detalle(m)); });
    if (abiertas[m.codigo]) { d.append(detalle(m)); d.open = true; }
    return d;
  }

  function detalle(m) {
    var b = el('div', 'det'), p = el('div', 'paso2'), dl = el('dl');
    p.append(el('b', '', 'Estado de avance: '), m.avance || 'sin registro', m.avance && m.actualizado ? ' (al ' + fecha(m.actualizado) + ')' : ''); b.append(p);
    function par(t, v) { if (!v) return; var dd = el('dd'); if (typeof v === 'string') dd.textContent = v; else dd.append.apply(dd, v); dl.append(el('dt', '', t), dd); }
    par('Próximo paso', (m.proximo || 'Sin definir') + (m.proximo && !m.fecha_proximo ? ' Sin fecha.' : m.fecha_proximo ? ' Fecha: ' + fecha(m.fecha_proximo) + '.' : ''));
    var ind = m.indicadores || [];
    par(ind.length > 1 ? 'Indicadores' : 'Indicador', ind.map(function (x) { var y = el('p'); y.append(el('b', '', x.nombre)); if (x.formula) y.append(el('br'), 'Cálculo: ' + x.formula.replace(/\}\s*$/, '')); if (x.meta) y.append(el('br'), 'Meta: ' + x.meta); return y; }));
    par('Línea base', m.linea_base == null || m.linea_base === '' ? 'No informada' : String(m.linea_base));
    par('Descripción', m.descripcion); par('Objetivo', m.objetivo); par('Acción 2027', m.accion); par('Verificador', m.verificador_ficha);
    b.append(dl);
    var z = el('p', 'fte', m.fuente || ''), k = el('button', 'copiar', 'Copiar enlace'); k.type = 'button';
    k.addEventListener('click', function () {
      var url = location.origin + location.pathname + '#meta=' + m.codigo;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { k.textContent = 'Enlace copiado'; }, function () { window.prompt('Copie el enlace:', url); });
    });
    z.append(k); b.append(z); return b;
  }

  function urgencia(m) { var e = estado(m); return e === 'Atrasada' ? 0 : e === 'En riesgo' ? 1 : sinPaso(m) ? 2 : e === 'En plazo' ? 3 : e === 'Por iniciar' ? 4 : 5; }
  function grupo(t, a) { var g = el('section', 'grupo'), h = el('h2', '', t), c = el('div', 'caja'); h.append(el('small', '', a.length + (a.length === 1 ? ' meta' : ' metas'))); a.forEach(function (m) { c.append(fila(m)); }); g.append(h, c); return g; }

  function pintar() {
    var base = M.filter(function (m) { return pasa(m, 'estado'); }), v = M.filter(function (m) { return pasa(m); });
    $('pest').replaceChildren.apply($('pest'), PLANES.map(function (p) {
      var n = M.filter(function (m) { return pasa(m, 'plan') && (!p[0] || (p[0] === 'pladeco') === (m.cat === PLAD)); }).length;
      var b = el('button', '', p[1]); b.type = 'button'; b.append(el('span', '', n)); b.setAttribute('aria-pressed', f.plan === p[0]); b.onclick = function () { poner('plan', p[0]); }; return b;
    }));
    $('barra').replaceChildren(); $('estados').replaceChildren();
    ESTADOS.forEach(function (e) {
      var n = base.filter(e[3]).length; if (e[0] === 'lista' && !n) return;
      if (e[0] !== 'sinpaso' && n) { var i = el('i'); i.style.cssText = 'flex:' + n + ';background:' + e[2]; $('barra').append(i); }
      var b = el('button', e[0] === 'sinpaso' ? 'hueco' : ''); b.type = 'button'; b.style.setProperty('--c', e[2]); b.append(el('b', '', n), e[1]);
      b.setAttribute('aria-pressed', f.estado === e[0]); b.onclick = function () { poner('estado', f.estado === e[0] ? '' : e[0]); }; $('estados').append(b);
    });
    opciones($('comp'), 'Componente', Object.keys(COMP).map(function (k) { return [k, k + ' ' + COMP[k]]; }), f.comp);
    opciones($('unidad'), 'Responsable', unicos(function (m) { return m.unidad; }).map(function (x) { return [x, x]; }), f.unidad);
    opciones($('cierre'), 'Cierre', unicos(function (m) { return m.termino.slice(0, 4); }).map(function (x) { return [x, 'Cierra en ' + x]; }), f.cierre);
    $('orden').value = f.orden; if ($('q').value !== f.q) $('q').value = f.q;
    var sel = f.inicio ? f.inicio.split(',') : [], mu = $('inicio');
    mu.classList.toggle('on', !!sel.length); mu.querySelector('summary').textContent = sel.length ? (sel.length > 1 ? sel.length + ' semestres' : 'Inicia ' + semTxt(sel[0])) : 'Inicio';
    mu.querySelector('div').replaceChildren.apply(mu.querySelector('div'), unicos(function (m) { return sem(m.fecha_inicio); }).map(function (k) {
      var l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = sel.indexOf(k) >= 0;
      c.onchange = function () { poner('inicio', (c.checked ? sel.concat(k) : sel.filter(function (x) { return x !== k; })).sort().join(',')); }; l.append(c, semTxt(k)); return l;
    }));
    $('cuenta').textContent = v.length === M.length ? M.length + ' metas' : v.length + ' de ' + M.length + ' metas';
    $('limpiar').hidden = !['plan', 'estado', 'q', 'comp', 'unidad', 'inicio', 'cierre'].some(function (k) { return f[k]; });
    $('abrir').textContent = v.length && v.every(function (m) { return abiertas[m.codigo]; }) ? 'Cerrar todas' : 'Abrir todas';
    var L = $('lista'); L.replaceChildren();
    if (!v.length) { L.append(el('p', 'vacio', 'Ninguna meta coincide. Quite un filtro para ver más.')); return; }
    if (f.orden === 'urgencia') L.append(grupo('Por urgencia', v.slice().sort(function (a, b) { return urgencia(a) - urgencia(b) || a.termino.localeCompare(b.termino); })));
    else if (f.orden === 'inicio') unicos(function (m) { return sem(m.fecha_inicio); }).forEach(function (k) { var a = v.filter(function (m) { return sem(m.fecha_inicio) === k; }); if (a.length) L.append(grupo('Inician en ' + semTxt(k), a)); });
    else Object.keys(COMP).forEach(function (k) { var a = v.filter(function (m) { return comp(m) === k; }); if (a.length) L.append(grupo(COMP[k], a)); });
  }

  $('corte').textContent = fecha(window.DATOS.corte);
  ['comp', 'unidad', 'cierre', 'orden'].forEach(function (k) { $(k).onchange = function () { poner(k, $(k).value); }; });
  $('q').oninput = function () { poner('q', $('q').value); };
  $('limpiar').onclick = function () { CLAVES.forEach(function (k) { if (k !== 'orden') f[k] = ''; }); poner('q', ''); };
  $('abrir').onclick = function () { var v = M.filter(function (m) { return pasa(m); }), a = !v.every(function (m) { return abiertas[m.codigo]; }); v.forEach(function (m) { abiertas[m.codigo] = a; }); pintar(); };
  document.addEventListener('click', function (e) { if (!$('inicio').contains(e.target) && document.contains(e.target)) $('inicio').open = false; });
  $('csv').onclick = function () {
    var K = ['codigo', 'cat', 'componente', 'medida', 'unidad', 'fecha_inicio', 'termino', 'etapa', 'estado', 'avance', 'proximo', 'fecha_proximo', 'linea_base', 'actualizado'];
    var c = function (x) { return '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'; };
    var t = [K.join(';')].concat(M.filter(function (m) { return pasa(m); }).map(function (m) { return K.map(function (k) { return c(k === 'estado' ? estado(m) : m[k]); }).join(';'); })).join('\r\n');
    var a = el('a'); a.href = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/csv' })); a.download = 'metas_salud_maipu.csv'; a.click();
  };
  window.addEventListener('hashchange', function () { leer(); pintar(); ir(); });
  function ir() { var x = f.meta && $(f.meta); if (x) x.scrollIntoView(); }
  leer(); pintar(); ir();
})();
