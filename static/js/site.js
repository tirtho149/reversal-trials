/* Reversal-stratified trial agreement project page. Catalog counts come from the studies the paper cites;
   simulator scores are toy values. */
(function () {
  'use strict';
  var U = window.UI, $ = U.$, h = U.h, s = U.s;
  function f2(x) { return isFinite(x) ? x.toFixed(2) : '–'; }
  function thr(n) { return 0.5 + 1.96 / Math.sqrt(8 * n); }

  /* hero scorer */
  var PRE = { 'Always "benefit"': [20, 0, 0, 20], 'Never "benefit"': [20, 0, 20, 0], 'Leans toward benefit': [20, 0, 6, 18], 'Follows the trials': [20, 0, 16, 17], 'Abstains often': [20, 8, 10, 10] };
  var ids = ['s-n', 's-a', 's-v', 's-f'];
  function score(ev) {
    var n = +$('s-n').value, a = Math.min(+$('s-a').value, n - 1); $('s-a').max = n - 1; $('s-a').value = a;
    var m = n - a; ['s-v', 's-f'].forEach(function (i) { $(i).max = m; if (+$(i).value > m) $(i).value = m; });
    var v = +$('s-v').value, f = +$('s-f').value;
    ids.forEach(function (i) { $('o-' + i).textContent = $(i).value; });
    var rv = v / m, rf = f / m, bal = (rv + rf) / 2, balM = (v / n + f / n) / 2, t = thr(m);
    $('s-out').innerHTML = [
      ['Reversal recall', v + ' / ' + m, rv],
      ['Reaffirmation recall', f + ' / ' + m, rf],
      ['Balanced score', 'mean of the two', bal],
      ['Abstentions as misses', (v + f) + ' / ' + (2 * n) + ' trials', balM],
      ['Abstention rate', a + ' / ' + n + ' per stratum', a / n]
    ].map(function (r, i) { var c = i === 4 ? 'gone' : (r[2] >= .5 ? 'use' : 'warn'); return '<div class="lane2"><b>' + r[0] + '<small>' + r[1] + '</small></b><span class="st8 ' + c + '">' + f2(r[2]) + '</span></div>'; }).join('');
    var o = $('s-verdict');
    if (balM > t) { o.className = 'outcome ok'; o.innerHTML = '<div class="o1">Above chance: ' + f2(balM) + ' &gt; ' + f2(t) + '</div><div class="o2">The calls follow the stratum. The next question is whether the simulator beats both run baselines.</div>'; }
    else { o.className = 'outcome warn'; o.innerHTML = '<div class="o1">Not distinguishable from 0.5</div><div class="o2">With ' + m + ' non-abstained trials per stratum, a score must exceed about ' + f2(t) + '. A constant rule scores 0.5 by construction.</div>'; }
  }
  Object.keys(PRE).forEach(function (k) { var b = h('button', { type: 'button', class: 'button is-small is-rounded' }, k); b.addEventListener('click', function () { var p = PRE[k]; $('s-n').value = p[0]; $('s-a').value = p[1]; $('s-v').max = 40; $('s-f').max = 40; $('s-v').value = p[2]; $('s-f').value = p[3]; score(); }); $('presets').appendChild(b); });
  ids.forEach(function (i) { $(i).addEventListener('input', score); }); score();

  /* reversal catalog bar (Prasad and colleagues, 363 articles) */
  var CAT = [['Reversed', 146, '#D55E00', 'No better than a lesser therapy'], ['Reaffirmed', 138, '#009E73', 'The established practice held up'], ['Neither', 79, '#9aa7b6', 'Inconclusive or other result']];
  U.responsive($('cat'), function (w) {
    var H = 96, svg = s('svg', { viewBox: '0 0 ' + w + ' ' + H, width: w, height: H, class: 'ch' }), x = 0, tot = 363;
    CAT.forEach(function (c) {
      var bw = (w - 2) * c[1] / tot, r = s('rect', { x: x + 1, y: 18, width: Math.max(0, bw - 3), height: 44, rx: 8, fill: c[2], class: 'wbar' });
      U.tip(r, function () { return '<b>' + c[0] + ': ' + c[1] + ' of 363</b><br>' + c[3] + ' (' + Math.round(100 * c[1] / tot) + '%)'; });
      svg.appendChild(r);
      svg.appendChild(s('text', { x: x + bw / 2, y: 46, 'text-anchor': 'middle', fill: '#fff', 'font-weight': 700, 'font-family': 'Google Sans', 'font-size': 14, 'pointer-events': 'none' }, c[1]));
      svg.appendChild(s('text', { x: x + bw / 2, y: 84, 'text-anchor': 'middle', class: 'lab' }, c[0]));
      x += bw;
    });
    $('cat').innerHTML = ''; $('cat').appendChild(svg);
  });

  /* lean grid: 30 reaffirmed and 10 reversed trials, because most tested practices were right */
  var CALLS = ['Benefit', 'No benefit shown', 'Harm'];
  var LEAN = {
    'Always "benefit"': [[30, 0, 0], [10, 0, 0]],
    'Leans toward benefit': [[27, 3, 0], [7, 3, 0]],
    'Leans toward the null': [[12, 18, 0], [1, 8, 1]],
    'Follows the trials': [[25, 5, 0], [2, 7, 1]]
  };
  function lean(k) {
    var L = LEAN[k], rf = L[0][0] / 30, rv = (L[1][1] + L[1][2]) / 10, pooled = (L[0][0] + L[1][1] + L[1][2]) / 40, bal = (rf + rv) / 2;
    $('g-body').innerHTML = CALLS.map(function (c, i) {
      var hf = i === 0, hv = i > 0;
      return '<tr><td><b>' + c + '</b></td><td><span class="st8 ' + (hf ? 'ok' : 'warn') + '">' + (hf ? 'Hit' : 'Miss') + ' &middot; ' + L[0][i] + '</span></td><td><span class="st8 ' + (hv ? 'ok' : 'warn') + '">' + (hv ? 'Hit' : 'Miss') + ' &middot; ' + L[1][i] + '</span></td></tr>';
    }).join('');
    $('lean-out').innerHTML = [['Pooled agreement', '40 trials together', pooled], ['Reaffirmation recall', 'of 30 reaffirmed', rf], ['Reversal recall', 'of 10 reversed', rv], ['Balanced score', 'mean of the two recalls', bal]]
      .map(function (r, i) { return '<div class="lane2"><b>' + r[0] + '<small>' + r[1] + '</small></b><span class="st8 ' + (i === 0 ? 'gone' : r[2] >= .5 ? 'use' : 'warn') + '">' + f2(r[2]) + '</span></div>'; }).join('');
    var o = $('lean-v');
    if (k === 'Always "benefit"') { o.className = 'outcome warn'; o.innerHTML = '<div class="o1">Pooled 0.75, balanced 0.50</div><div class="o2">Copying practice looks good when most practices were right. The reversed stratum exposes it.</div>'; }
    else if (k === 'Leans toward benefit') { o.className = 'outcome warn'; o.innerHTML = '<div class="o1">Same pooled score as copying practice</div><div class="o2">The lean that record-based studies showed is penalized only on reversed trials.</div>'; }
    else if (k === 'Leans toward the null') { o.className = 'outcome amb'; o.innerHTML = '<div class="o1">Low pooled, good on reversals</div><div class="o2">A lean toward the null is penalized on reaffirmed trials. Reporting both strata shows either lean.</div>'; }
    else { o.className = 'outcome ok'; o.innerHTML = '<div class="o1">High in both strata</div><div class="o2">The report shows agreement. It does not show its cause; the baselines address that.</div>'; }
  }
  U.seg($('lean-seg'), Object.keys(LEAN), 'Leans toward benefit', lean, 'Model lean'); lean('Leans toward benefit');

  /* protocol walkthrough */
  var WALK = [
    ['Evaluator', 'Input contract', 'Supplies the trial list, one record source, a freeze date for each trial, the emulation design, the interval rule and the cohort size. The developer supplies a simulator and the dates of every training source.', 'use'],
    ['S1', 'Select', 'Randomized trials of a practice in use with partial uptake in the records, so both arms are observed. Prospective: trials still ongoing. Pilot: labels from a catalog, reversals confirmed by a systematic review.', 'use'],
    ['S2', 'Freeze and audit', 'The freeze date precedes the first public report. The audit reports the earliest public mention of each result and the dates of every pretraining source.', 'amb'],
    ['S3', 'Emulate', 'The registry gives eligibility, arms, endpoint and horizon. The simulator generates both arms under the evaluator\'s design, or abstains.', 'use'],
    ['S4', 'Lock', 'An effect estimate, an interval and one call: benefit, no benefit shown, harm or abstain, time-stamped before results.', 'amb'],
    ['S5', 'Score', 'Reversal recall, reaffirmation recall, the balanced score with and without abstentions as misses, the abstention rate and interval coverage.', 'ok']
  ], w = 0;
  function walk() {
    $('w-box').innerHTML = WALK.slice(0, w + 1).map(function (x) { return '<div class="lane2"><b>' + x[0] + '</b><span class="st8 ' + x[3] + '">' + x[1] + '<small style="display:block;font-weight:400;color:inherit">' + x[2] + '</small></span></div>'; }).join('');
    $('w-n').textContent = (w + 1) + ' / ' + WALK.length; $('w-prev').disabled = !w; $('w-next').disabled = w === WALK.length - 1;
  }
  $('w-prev').addEventListener('click', function () { if (w) { w--; walk(); } }); $('w-next').addEventListener('click', function () { if (w < WALK.length - 1) { w++; walk(); } }); walk();

  /* sample size chart */
  var redraw = U.responsive($('pw-chart'), drawPw);
  function drawPw(w) {
    var H = 260, x0 = 48, x1 = w - 14, y0 = 12, y1 = H - 44, n = +$('pw-n').value;
    function X(v) { return x0 + (v - 5) / 55 * (x1 - x0); } function Y(v) { return y1 - (v - 0.5) / 0.4 * (y1 - y0); }
    var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + H, width: w, height: H, class: 'ch' });
    U.axis(svg, x0, x1, y0, y1, [5, 10, 20, 30, 40, 50, 60].map(function (v) { return [X(v), v]; }), [0.5, 0.6, 0.7, 0.8, 0.9].map(function (v) { return [Y(v), v.toFixed(1)]; }), 'Non-abstained trials per stratum', 'Score needed');
    var d = ''; for (var k = 5; k <= 60; k++) d += (k === 5 ? 'M' : 'L') + X(k) + ',' + Y(thr(k));
    svg.appendChild(s('path', { d: d + 'L' + X(60) + ',' + y1 + 'L' + X(5) + ',' + y1 + 'Z', fill: 'rgba(213,94,0,.10)' }));
    svg.appendChild(s('path', { d: d, fill: 'none', stroke: '#D55E00', 'stroke-width': 2.5 }));
    [10, 30].forEach(function (k) { svg.appendChild(s('circle', { cx: X(k), cy: Y(thr(k)), r: 3.5, fill: '#0b2545' })); svg.appendChild(s('text', { x: X(k) + 6, y: Y(thr(k)) - 6, class: 'tick strong' }, 'n=' + k + ': ' + thr(k).toFixed(2))); });
    svg.appendChild(s('line', { x1: X(n), x2: X(n), y1: y0, y2: y1, stroke: '#0b2545', 'stroke-dasharray': '3 3' }));
    svg.appendChild(s('circle', { cx: X(n), cy: Y(thr(n)), r: 6, fill: '#0072B2', stroke: '#fff', 'stroke-width': 2 }));
    svg.appendChild(s('text', { x: X(40), y: Y(0.53), class: 'lab' }, 'shaded: indistinguishable from 0.5'));
    $('pw-chart').innerHTML = ''; $('pw-chart').appendChild(svg);
    $('o-pw-n').textContent = n;
    $('pw-out').innerHTML = '<div class="o1">' + n + ' trials per stratum: score above ' + thr(n).toFixed(2) + '</div><div class="o2">Standard error at most ' + (1 / Math.sqrt(8 * n)).toFixed(3) + '. The paper does not yet know whether ten emulable trials per stratum exist.</div>';
  }
  $('pw-n').addEventListener('input', function () { redraw(); });

  /* baseline margin */
  var BS = [['b-s', 'Simulator', '#0072B2'], ['b-a', 'Associational', '#9aa7b6'], ['b-r', 'Records-free', '#6E6E6E']];
  var redrawB = U.responsive($('b-chart'), drawB);
  function drawB(w) {
    var H = 150, x0 = 104, x1 = w - 40, svg = s('svg', { viewBox: '0 0 ' + w + ' ' + H, width: w, height: H, class: 'ch' });
    function X(v) { return x0 + v * (x1 - x0); }
    BS.forEach(function (b, i) {
      var v = +$(b[0]).value, y = 14 + i * 38; $('o-' + b[0]).textContent = v.toFixed(2);
      svg.appendChild(s('text', { x: x0 - 8, y: y + 17, 'text-anchor': 'end', class: 'lab' + (i ? '' : ' b') }, b[1]));
      svg.appendChild(s('rect', { x: x0, y: y, width: Math.max(0, X(v) - x0), height: 24, rx: 6, fill: b[2] }));
      svg.appendChild(s('text', { x: X(v) + 5, y: y + 17, class: 'tick strong' }, v.toFixed(2)));
    });
    svg.appendChild(s('line', { x1: X(.5), x2: X(.5), y1: 6, y2: H - 18, stroke: '#D55E00', 'stroke-dasharray': '4 3' }));
    svg.appendChild(s('text', { x: X(.5), y: H - 4, 'text-anchor': 'middle', class: 'tick' }, '0.5: any constant rule'));
    $('b-chart').innerHTML = ''; $('b-chart').appendChild(svg);
    var sv = +$('b-s').value, best = Math.max(+$('b-a').value, +$('b-r').value), m = sv - best, o = $('b-out');
    if (m > 0) { o.className = 'outcome ok'; o.innerHTML = '<div class="o1">Credited margin: +' + m.toFixed(2) + '</div><div class="o2">Agreement beyond what the cohort and a design summary give.</div>'; }
    else { o.className = 'outcome warn'; o.innerHTML = '<div class="o1">Credited margin: ' + (m === 0 ? '0' : m.toFixed(2)) + '</div><div class="o2">The check found nothing specific to simulation. If the associational baseline matches the best simulator, the paper says to drop the rule.</div>'; }
  }
  BS.forEach(function (b) { $(b[0]).addEventListener('input', function () { redrawB(); }); });
})();
