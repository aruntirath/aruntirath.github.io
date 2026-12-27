/* पंचांग: सूर्य और चन्द्र की स्थिति से तिथि, मास और व्रत। समय भारतीय (IST), स्थान उज्जैन।
   गणना Meeus, Astronomical Algorithms के सूत्रों से। इंटरनेट या हर साल बदलाव की ज़रूरत नहीं। */
var Panchang = (function () {
  var LAT = 23.1765, LON = 75.7885, R = Math.PI / 180, DAY = 864e5, IST = 198e5;
  var sin = function (x) { return Math.sin(x * R); }, cos = function (x) { return Math.cos(x * R); }, mod = function (x, n) { return ((x % n) + n) % n; };
  // D, M, M', F, गुणांक (अंश × 10^6)
  var LT = [0,0,1,0,6288774,2,0,-1,0,1274027,2,0,0,0,658314,0,0,2,0,213618,0,1,0,0,-185116,0,0,0,2,-114332,2,0,-2,0,58793,2,-1,-1,0,57066,2,0,1,0,53322,2,-1,0,0,45758,0,1,-1,0,-40923,1,0,0,0,-34720,0,1,1,0,-30383,2,0,0,-2,15327,0,0,1,2,-12528,0,0,1,-2,10980,4,0,-1,0,10675,0,0,3,0,10034,4,0,-2,0,8548,2,1,-1,0,-7888,2,1,0,0,-6766,1,0,-1,0,-5163,1,1,0,0,4987,2,-1,1,0,4036,2,0,2,0,3994,4,0,0,0,3861,2,0,-3,0,3665,0,1,-2,0,-2689,2,0,-1,2,-2602,2,-1,-2,0,2390,1,0,1,0,-2348,2,-2,0,0,2236,0,1,2,0,-2120,0,2,0,0,-2069,2,-2,-1,0,2048,2,0,1,-2,-1773,2,0,0,2,-1595,4,-1,-1,0,1215,0,0,2,2,-1110,3,0,-1,0,-892,2,1,1,0,-810,4,-1,-2,0,759,0,2,-1,0,-713,2,2,-1,0,-700,2,1,-2,0,691,2,-1,0,-2,596,4,0,1,0,549,0,0,4,0,537,4,-1,0,0,520,1,0,-2,0,-487];
  var BT = [0,0,0,1,5128122,0,0,1,1,280602,0,0,1,-1,277693,2,0,0,-1,173237,2,0,-1,1,55413,2,0,-1,-1,46271,2,0,0,1,32573];
  function T(ms) { return ((ms + 70000) / DAY + 2440587.5 - 2451545) / 36525; }
  function sun(t) {
    var M = 357.52911 + 35999.05029 * t;
    return mod(280.46646 + 36000.76983 * t + .0003032 * t * t + (1.914602 - .004817 * t) * sin(M) + (.019993 - .000101 * t) * sin(2 * M) + .000289 * sin(3 * M) - .00569, 360);
  }
  function moon(t) {
    var L = 218.3164477 + 481267.88123421 * t - .0015786 * t * t, D = 297.8501921 + 445267.1114034 * t - .0018819 * t * t, M = 357.5291092 + 35999.0502909 * t,
      A = 134.9633964 + 477198.8675055 * t + .0087414 * t * t, F = 93.272095 + 483202.0175233 * t - .0036539 * t * t, E = 1 - .002516 * t;
    var sum = function (a) { for (var s = 0, i = 0; i < a.length; i += 5) s += a[i + 4] * Math.pow(E, Math.abs(a[i + 1])) * sin(a[i] * D + a[i + 1] * M + a[i + 2] * A + a[i + 3] * F); return s; };
    return { l: mod(L + (sum(LT) + 3958 * sin(119.75 + 131.849 * t) + 1962 * sin(L - F) + 318 * sin(53.09 + 479264.29 * t)) / 1e6, 360), b: sum(BT) / 1e6 };
  }
  function elong(ms) { var t = T(ms); return mod(moon(t).l - sun(t), 360); }
  function tithi(ms) { return Math.floor(elong(ms) / 12); }          // 0–14 शुक्ल, 15–29 कृष्ण
  function reach(ms, deg, dir) {                                     // कोण deg तक पहुँचने का समय, आगे (1) या पीछे (-1)
    var x = ms + (dir > 0 ? mod(deg - elong(ms), 360) : -mod(elong(ms) - deg, 360)) / 12.19 * DAY;
    for (var i = 0; i < 9; i++) x -= (mod(elong(x) - deg + 180, 360) - 180) / 12.19 * DAY;
    return x;
  }
  function alt(ms, l, b) {
    var t = T(ms), e = 23.4393 - .013 * t, ra = Math.atan2(sin(l) * cos(e) - Math.tan(b * R) * sin(e), cos(l)) / R, de = Math.asin(sin(b) * cos(e) + cos(b) * sin(e) * sin(l)) / R;
    var st = 280.46062 + 360.98564737 * (ms / DAY + 2440587.5 - 2451545) + LON;
    return Math.asin(sin(LAT) * sin(de) + cos(LAT) * cos(de) * cos(st - ra)) / R;
  }
  function sunAlt(ms) { return alt(ms, sun(T(ms)), 0) + .833; }
  function moonAlt(ms) { var m = moon(T(ms)); return alt(ms, m.l, m.b) - .125; }
  function cross(f, a, b) { for (var i = 0, s = f(a) > 0; i < 24; i++) { var m = (a + b) / 2; if ((f(m) > 0) === s) a = m; else b = m; } return (a + b) / 2; }
  // d = 1970 से दिन की संख्या (भारतीय तारीख)
  function at(d, h) { return d * DAY + h * 36e5 - IST; }
  var memo = {};
  function rise(d) { return memo[d] || (memo[d] = cross(sunAlt, at(d, 4), at(d, 9))); }
  function set(d) { return cross(sunAlt, at(d, 16), at(d, 21)); }
  function moonrise(d) { for (var h = 12; h < 30; h += .5) if (moonAlt(at(d, h)) <= 0 && moonAlt(at(d, h + .5)) > 0) return cross(moonAlt, at(d, h), at(d, h + .5)); return at(d, 21); }
  var tm = {}; function ut(d) { return d in tm ? tm[d] : (tm[d] = tithi(rise(d))); }

  function sign(ms) { var t = T(ms); return Math.floor(mod(sun(t) - 23.8571 - 1.396971 * t, 360) / 30); }
  // अमावस्या से अमावस्या तक का मास; संक्रान्ति न हो तो अधिक मास
  function lunation(ms) { var a = reach(ms, 0, -1), b = reach(a + 20 * DAY, 0, 1), s = sign(a); return { m: (s + 1) % 12, adhik: s === sign(b), end: b }; }
  function month(d) {
    var ms = rise(d), L = lunation(ms), t = ut(d), y = new Date(d * DAY), o = { m: L.m, adhik: L.adhik };
    if (t > 14 && !L.adhik) o.m = lunation(L.end + 3 * DAY).m;       // पूर्णिमान्त
    var g = y.getUTCMonth(); o.samvat = y.getUTCFullYear() + (L.m >= 7 && g < 5 ? 56 : 57);
    o.amanta = L.m; return o;
  }
  // उस दिन के व्रत: k = प्रकार, alt = दूसरी परंपरा की तारीख
  function vrat(d) {
    var a = ut(d - 1), t = ut(d), b = ut(d + 1), out = [], p = t > 14 ? 15 : 0, x;
    [10, 25].forEach(function (n) {
      var c = ut(d + 2);
      if (t === n && b !== n && !(a !== n && b === n + 2)) out.push(tithi(rise(d) - 5760e3) < n ? { k: 'ekadashi', n: n, alt: d + 1 } : { k: 'ekadashi', n: n });
      else if (t === n - 1 && b === n && c === n + 2) out.push({ k: 'ekadashi', n: n, alt: d + 1 });
      else if (t === n - 1 && b === n + 1) out.push({ k: 'ekadashi', n: n, alt: d + 1 });
    });
    var has = function (n, f) { return tithi(f(d)) === n && tithi(f(d - 1)) !== n || tithi(f(d)) < n && t >= n - 2 && tithi(f(d + 1)) > n && tithi(f(d)) === n - 1; };
    [12, 27].forEach(function (n) { if (Math.abs(t - n) < 3 && has(n, set)) out.push({ k: 'pradosh', n: n }); });
    if (Math.abs(t - 18) < 3 && has(18, moonrise)) out.push({ k: 'sankashti', n: 18 });
    if (Math.abs(t - 3) < 3 && has(3, function (q) { return (rise(q) + set(q)) / 2; })) out.push({ k: 'vinayaka', n: 3 });
    [14, 29].forEach(function (n) { if (t === n && a !== n || t === n - 1 && b === (n + 1) % 30) out.push({ k: n === 14 ? 'purnima' : 'amavasya', n: n }); });
    return out;
  }
  // नवरात्रि का कौन-सा दिन (0 = नहीं); प्रतिपदा का क्षय हो तो अमावस्या के दिन से
  function navratri(d) {
    var on = function (q) { var t = ut(q), k = t === 29 && ut(q + 1) === 1, m = month(k ? q + 1 : q); return !m.adhik && (m.amanta === 0 || m.amanta === 6) && (k || t < 9); };
    if (!on(d)) return 0;
    for (var n = 1; n < 11 && on(d - n); n++); return n;
  }
  // विजयादशमी: आश्विन शुक्ल दशमी अपराह्न में
  function vijaya(d) { var m = month(d), f = function (q) { return tithi(at(q, 14.5)) === 9; }; return m.amanta === 6 && !m.adhik && f(d) && !f(d - 1); }
  return { vijaya: vijaya, at: at, rise: rise, tithi: ut, now: tithi, month: month, vrat: vrat, navratri: navratri,
    end: function (ms) { return reach(ms, (tithi(ms) + 1) % 30 * 12, 1); }, today: function (ms) { return Math.floor((ms + IST) / DAY); }, IST: IST, DAY: DAY, moonrise: moonrise, set: set };
})();

(function () {
  var box = document.getElementById('panchang'); if (!box) return;
  var TI = 'प्रतिपदा द्वितीया तृतीया चतुर्थी पंचमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी'.split(' '),
    MA = 'चैत्र वैशाख ज्येष्ठ आषाढ़ श्रावण भाद्रपद आश्विन कार्तिक मार्गशीर्ष पौष माघ फाल्गुन'.split(' '),
    GM = 'जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(' '),
    WD = 'रविवार सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार'.split(' '),
    EK = { 25: 'पापमोचनी वरूथिनी अपरा योगिनी कामिका अजा इन्दिरा रमा उत्पन्ना सफला षटतिला विजया'.split(' '), 10: 'कामदा मोहिनी निर्जला देवशयनी पुत्रदा परिवर्तिनी पापांकुशा देवउठनी मोक्षदा पुत्रदा जया आमलकी'.split(' ') },
    // दिन और व्रत के पाठ: बदलने हों तो यहीं बदलें
    DP = [['ram/shri-ram-stuti', 'श्री राम स्तुति'], ['shiva/shiv-chalisa', 'श्री शिव चालीसा'], ['hanuman/hanuman-ashtak', 'संकट मोचन हनुमानाष्टक'], ['ganesh/ganesh-chalisa', 'श्री गणेश चालीसा'], ['vishnu/brihaspati-dev-aarti', 'श्री बृहस्पति देव की आरती'], ['lakshmi/jai-lakshmi-mata', 'ॐ जय लक्ष्मी माता'], ['shani/shani-chalisa', 'श्री शनि चालीसा']],
    VP = { ekadashi: ['vishnu/jai-jagdish-hare', 'ॐ जय जगदीश हरे'], pradosh: ['shiva/rudrashtakam', 'श्री रुद्राष्टकम्'], sankashti: ['ganesh/ganesh-chalisa', 'श्री गणेश चालीसा'], vinayaka: ['ganesh/ganesh-chalisa', 'श्री गणेश चालीसा'], purnima: ['vishnu/jai-lakshmi-ramna', 'श्री सत्यनारायण जी की आरती'], navratri: ['durga/durga-chalisa', 'श्री दुर्गा चालीसा'] };
  var hi = function (s) { return String(s).replace(/\d/g, function (d) { return '०१२३४५६७८९'[d]; }); };
  var gd = function (d) { return new Date(d * Panchang.DAY); };
  var date = function (d, y) { var g = gd(d); return WD[g.getUTCDay()] + ', ' + hi(g.getUTCDate()) + ' ' + GM[g.getUTCMonth()] + (y ? ' ' + hi(g.getUTCFullYear()) : ''); };
  var tname = function (t) { return t === 14 ? 'पूर्णिमा' : t === 29 ? 'अमावस्या' : TI[t % 15]; };
  function clock(ms, d) {
    var g = new Date(ms + Panchang.IST), h = g.getUTCHours(), m = g.getUTCMinutes();
    return (Panchang.today(ms) > d && h >= 4 ? 'कल ' : '') + (h < 4 || h >= 19 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : 'शाम') + ' ' + hi((h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m) + ' बजे';
  }
  function vname(v, d) {
    if (v.k === 'ekadashi') { var m = Panchang.month(d); if (m.adhik) return (v.n === 10 ? 'पद्मिनी' : 'परमा') + ' एकादशी'; var i = m.m; return EK[v.n][i] + ' एकादशी'; }
    return { pradosh: { 1: 'सोम प्रदोष', 2: 'भौम प्रदोष', 6: 'शनि प्रदोष' }[gd(d).getUTCDay()] || 'प्रदोष', sankashti: 'संकष्टी चतुर्थी', vinayaka: Panchang.month(d).amanta === 5 && !Panchang.month(d).adhik ? 'गणेश चतुर्थी' : 'विनायक चतुर्थी', purnima: 'पूर्णिमा', amavasya: 'अमावस्या' }[v.k] + (v.k === 'pradosh' ? ' व्रत' : '');
  }
  // चन्द्रमा का आकार, तिथि के अनुसार
  function moon(t) {
    var k = Math.cos((t + 1) * 12 * Math.PI / 180), w = t < 15 ? 1 : 0, rx = Math.abs(k) * 20;
    var lit = t === 14 ? 'M24 4a20 20 0 1 1 0 40a20 20 0 1 1 0-40z' : t === 29 ? '' : 'M24 4A20 20 0 0 ' + w + ' 24 44A' + rx.toFixed(1) + ' 20 0 0 ' + (k > 0 ? 1 - w : w) + ' 24 4z';
    return '<svg class="moon" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><path d="' + lit + '"/></svg>';
  }
  var shown;
  function draw() {
    var P = Panchang, now = Date.now(), d = P.today(now); if (d === shown) return; shown = d;
    var t = P.tithi(d), m = P.month(d), e = P.end(P.rise(d)), nr = P.navratri(d), V = P.vrat(d), W = gd(d).getUTCDay();
    var till = clock(e, d) + ' तक, फिर ' + tname((t + 1) % 30), e2 = P.end(e + 6e4);
    if (e2 < P.rise(d + 1)) till += ' (' + clock(e2, d) + ' तक)';
    var spec = [], path = [], add = function (p) { if (p && !path.some(function (x) { return x[0] === p[0]; })) path.push(p); };
    if (P.vijaya(d)) { spec.push('विजयादशमी'); add(DP[0]); }
    else if (nr) { spec.push((m.m === 0 || m.amanta === 11 ? 'चैत्र' : 'शारदीय') + ' नवरात्रि'); add(VP.navratri); }
    V.forEach(function (v) { if (v.k !== 'purnima' && v.k !== 'amavasya' || t !== v.n) spec.push(vname(v, d) + (v.alt ? ' (वैष्णव परंपरा में कल)' : '')); add(VP[v.k]); });
    P.vrat(d - 1).forEach(function (v) { if (v.alt === d) { spec.push(vname(v, d - 1) + ' (वैष्णव परंपरा)'); add(VP.ekadashi); } });
    add(DP[W]);
    for (var next = [], q = d + 1; next.length < 2 && q < d + 20; q++) P.vrat(q).forEach(function (v) { if (next.length < 2) next.push('<li><b>' + vname(v, q) + '</b> ' + date(q) + (v.alt ? ' (वैष्णव: ' + hi(gd(v.alt).getUTCDate()) + ' ' + GM[gd(v.alt).getUTCMonth()] + ')' : '') + '</li>'); });
    box.innerHTML = '<div class="pt">' + moon(t) + '<div><p class="pd">' + date(d, 1) + '</p><h2>' + (t === 14 || t === 29 ? '' : t < 15 ? 'शुक्ल पक्ष ' : 'कृष्ण पक्ष ') + tname(t) + '</h2><p>' + till + '</p><p>' + (m.adhik ? 'अधिक ' : '') + MA[m.m] + ' मास, विक्रम संवत् ' + hi(m.samvat) + '</p></div></div>'
      + (spec.length ? '<p class="ps">आज ' + spec.join(', ') + '</p>' : '')
      + '<p class="pp">आज का पाठ: ' + path.map(function (p) { return '<a href="' + p[0] + '.html">' + p[1] + '</a>'; }).join(' ') + '</p>'
      + '<div class="pv"><h3>आने वाले व्रत</h3><ul>' + next.join('') + '</ul></div>'
      + '<p class="pn1">समय उज्जैन के अनुसार। व्रत से पहले अपने स्थानीय पंचांग से मिला लें।</p>';
    box.hidden = false;
  }
  draw();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') draw(); });
  setInterval(draw, 6e4);
})();
