(function () {
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); };
  function save(k, v) { try { localStorage[k] = v; } catch (e) {} }
  function digits(s) { return s.replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 0x966; }); }

  // रात्रि मोड
  var tb = $('[data-theme-btn]');
  function mark() { tb.setAttribute('aria-pressed', root.dataset.theme === 'dark'); }
  if (tb) { mark(); tb.onclick = function () {
    if (root.dataset.theme === 'dark') { delete root.dataset.theme; save('theme', 'light'); } else { root.dataset.theme = 'dark'; save('theme', 'dark'); }
    mark();
  }; }

  // अक्षरों का आकार
  var S = ['1.1rem', '1.3rem', '1.5rem', '1.75rem', '2.05rem', '2.4rem'], sb = document.querySelectorAll('[data-size]');
  var si = S.indexOf(root.style.getPropertyValue('--size').trim()); if (si < 0) si = 1;
  function size() { sb.forEach(function (b) { b.disabled = b.dataset.size < 0 ? si === 0 : si === S.length - 1; }); }
  if (sb.length) { size(); sb.forEach(function (b) { b.onclick = function () {
    // पढ़ने की जगह वही रहे
    var y = 70, el = [].find.call(document.querySelectorAll('.text>*'), function (e) { return e.getBoundingClientRect().bottom > y; });
    var t = el && el.getBoundingClientRect().top;
    si = Math.max(0, Math.min(S.length - 1, si + Number(b.dataset.size)));
    root.style.setProperty('--size', S[si]); save('size', S[si]); size();
    if (el && scrollY > 200) scrollBy({ top: el.getBoundingClientRect().top - t, behavior: 'instant' });
  }; }); }

  // हिंदी अर्थ
  var mb = $('[data-mean]'), text = $('.text');
  if (mb) {
    var off = false; try { off = localStorage.mean === 'off'; } catch (e) {}
    var showM = function () { text.classList.toggle('no-mean', off); mb.setAttribute('aria-pressed', !off); };
    mb.hidden = false; showM(); mb.onclick = function () { off = !off; save('mean', off ? 'off' : 'on'); showM(); };
  }

  // स्क्रीन चालू रखें
  var wb = $('[data-wake]'), lock = null, want = false;
  if (wb && 'wakeLock' in navigator) {
    var setW = function () { wb.setAttribute('aria-pressed', want); };
    var ask = function () { return navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () { want = false; setW(); }); };
    wb.hidden = false;
    wb.onclick = function () { want = !want; if (want) ask(); else if (lock) { lock.release(); lock = null; } setW(); };
    document.addEventListener('visibilitychange', function () { if (want && document.visibilityState === 'visible') ask(); });
  }

  // श्लोक पर जाएँ (25 या २५)
  var jf = $('.jump');
  if (jf) { jf.hidden = false; jf.onsubmit = function (e) {
    e.preventDefault();
    var n = digits(jf.querySelector('input').value.trim()), el = /^\d+$/.test(n) && document.getElementById('v' + Number(n)), m = jf.querySelector('.msg');
    m.textContent = el ? '' : 'यह श्लोक नहीं है। १ से ' + String(jf.dataset.max).replace(/\d/g, function (d) { return '०१२३४५६७८९'[d]; }) + ' तक की संख्या लिखें।';
    if (el) { document.querySelectorAll('.found').forEach(function (x) { x.classList.remove('found'); }); el.classList.add('found'); el.scrollIntoView({ behavior: "instant" }); }
  }; }

  // खोज: हिंदी या रोमन
  var q = $('#q');
  if (q) {
    var fold = function (s) {
      return s.toLowerCase().normalize('NFD').replace(/[़\u200c\u200d]/g, '').replace(/ँ/g, 'ं').replace(/ङ्|ञ्|ण्(?=[टठडढ])|न्(?=[तथदध])|म्(?=[पफबभ])/g, 'ं')
        .replace(/ाँ/g, 'ां').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/aa/g, 'a').replace(/sh/g, 's').replace(/w/g, 'v').replace(/ay\b/g, 'ai').replace(/([a-z])\1/g, '$1');
    };
    var items = [].map.call(document.querySelectorAll('.dev li'), function (li) { return { li: li, k: fold(li.dataset.k), t: li.dataset.type }; }), type = '';
    var run = function () {
      var w = fold(q.value).split(/\s+/).filter(Boolean), any = false;
      items.forEach(function (i) { var ok = (!type || i.t === type) && w.every(function (x) { return i.k.indexOf(x) > -1; }); i.li.hidden = !ok; any = any || ok; });
      document.querySelectorAll('.dev').forEach(function (d) { d.hidden = !d.querySelector('li:not([hidden])'); });
      $('.none').hidden = any;
    };
    $('.find').hidden = false; $('.chips').hidden = false;
    q.oninput = run;
    $('.find').onsubmit = function (e) { e.preventDefault(); q.blur(); $('.chips').scrollIntoView(); };
    document.querySelectorAll('.chip').forEach(function (c) { c.onclick = function () {
      type = c.dataset.f; document.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === c); }); run();
    }; });
    run();
  }
})();
