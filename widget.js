/* TensorCore.si cloud GPU price widget. Free to embed:
   <div class="tc-gpu-widget" data-gpu="all" data-theme="dark"></div>
   <script async src="https://cdn.jsdelivr.net/gh/scienceinquiry12-max/tensorcore-gpu-prices@main/widget.js"></script>
   data-gpu: all | h100 | h200 | b200 | a100 (comma-separated allowed). data-theme: dark | light. */
(function () {
  var SRC = [
    'https://raw.githubusercontent.com/scienceinquiry12-max/tensorcore-gpu-prices/main/data/prices.json',
    'https://cdn.jsdelivr.net/gh/scienceinquiry12-max/tensorcore-gpu-prices@main/data/prices.json'
  ];
  function load(i) {
    return fetch(SRC[i], { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function () { return i + 1 < SRC.length ? load(i + 1) : null; });
  }
  function med(a) { var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function f(x) { return '$' + x.toFixed(2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function render(el, d) {
    var keys = (el.getAttribute('data-gpu') || 'all').toLowerCase();
    keys = keys === 'all' ? ['h100', 'h200', 'b200', 'a100'] : keys.split(',').map(function (k) { return k.trim(); }).filter(function (k) { return d.D[k]; });
    if (!keys.length) keys = ['h100'];
    var light = el.getAttribute('data-theme') === 'light';
    var bg = light ? '#ffffff' : '#0e121b', tx = light ? '#0e121b' : '#e8ecf4', dim = light ? '#5b6475' : '#9aa5ba', ln = light ? '#e3e7ee' : '#232b3b', ac = '#16a37a', ac2 = light ? '#0b8a65' : '#3ddc97';
    var rows = keys.map(function (k) {
      var g = d.D[k], p = g.rows.map(function (r) { return r[1]; }), lo = g.rows.reduce(function (a, r) { return r[1] < a[1] ? r : a; });
      return '<tr><td><b>' + esc(g.n) + '</b></td><td class="n">' + f(lo[1]) + '<small>' + esc(lo[0]) + '</small></td><td class="n">' + f(med(p)) + '<small>' + p.length + ' providers</small></td></tr>';
    }).join('');
    var root = el.attachShadow ? el.attachShadow({ mode: 'open' }) : el;
    root.innerHTML = '<style>:host{display:block}.w{font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;background:' + bg + ';color:' + tx + ';border:1px solid ' + ln + ';border-radius:14px;padding:16px 18px;max-width:440px}' +
      '.t{font-weight:700;font-size:15px;margin:0 0 2px}.s{color:' + dim + ';font-size:12px;margin:0 0 10px}table{width:100%;border-collapse:collapse}th{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:' + dim + ';text-align:left;padding:6px 4px;border-bottom:1px solid ' + ln + '}' +
      'td{padding:8px 4px;border-bottom:1px solid ' + ln + ';vertical-align:top}tr:last-child td{border-bottom:0}.n{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}th.n{text-align:right}small{display:block;font-weight:400;color:' + dim + ';font-size:11.5px}' +
      '.f{margin:10px 0 0;font-size:12px;color:' + dim + '}a{color:' + ac2 + ';text-decoration:none;font-weight:600}a:hover{text-decoration:underline}.dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:' + ac + ';margin-right:6px}</style>' +
      '<div class="w"><p class="t">Cloud GPU prices per hour</p><p class="s"><span class="dot"></span>On-demand, USD per GPU · updated ' + esc(d.updated) + '</p>' +
      '<table><thead><tr><th>GPU</th><th class="n">Lowest</th><th class="n">Median</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="f">Data: <a href="https://tensorcore.si/gpu-cloud-pricing/" target="_blank">TensorCore.si GPU price tracker</a></p></div>';
  }
  function run() {
    var els = document.querySelectorAll('.tc-gpu-widget:not([data-done])');
    if (!els.length) return;
    for (var i = 0; i < els.length; i++) els[i].setAttribute('data-done', '1');
    load(0).then(function (d) { if (!d || !d.D) return; for (var i = 0; i < els.length; i++) render(els[i], d); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
