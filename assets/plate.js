// 耳朵食堂官網：便當換畫面、5／15 分鐘、四站各一個能操作的小樣（複習、精聽、跟讀、回想）。
(function () {
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  function all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function say(text, voice) {
    if (!('speechSynthesis' in window)) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = voice; u.rate = 0.9;
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
  }

  var seen = 'IntersectionObserver' in window ? new IntersectionObserver(function (items) {
    items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add('seen'); seen.unobserve(it.target); } });
  }, { rootMargin: '0px 0px -10% 0px' }) : null;
  all('.reveal').forEach(function (el) { seen ? seen.observe(el) : el.classList.add('seen'); });

  // 首屏：點便當的一格，手機換成那一站；再點一次回到首頁畫面
  var layers = all('.hero-phone .layer'), spots = all('.spot'), pinned = 0;
  function show(n) {
    layers.forEach(function (l, i) { l.classList.toggle('on', i === n); });
    spots.forEach(function (s) { s.classList.toggle('on', Number(s.getAttribute('data-layer')) === n); });
  }
  // 滑過只是預覽，點了才固定；固定的那格再點一次才回首頁畫面（觸控的點一下會先送 mouseenter，不能拿「現在亮著」當依據）
  spots.forEach(function (s) {
    var n = Number(s.getAttribute('data-layer'));
    s.addEventListener('click', function () { pinned = pinned === n ? 0 : n; show(pinned); });
    s.addEventListener('mouseenter', function () { show(n); });
    s.addEventListener('mouseleave', function () { show(pinned); });
  });

  // 一份怎麼排
  all('.pick button').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.getAttribute('data-min');
      all('.pick button').forEach(function (x) { x.classList.toggle('on', x === b); });
      all('.seg').forEach(function (seg) {
        seg.style.setProperty('--m', seg.getAttribute('data-m' + m));
        seg.querySelector('.mins').textContent = seg.getAttribute('data-t' + m);
        seg.querySelector('.note').textContent = seg.getAttribute('data-n' + m);
      });
    });
  });

  // 複習
  all('.d-review').forEach(function (box) {
    var peek = box.querySelector('.peek'), meaning = box.querySelector('.meaning'), result = box.querySelector('.result');
    peek.addEventListener('click', function () { meaning.hidden = false; peek.hidden = true; });
    all('.grade', box).forEach(function (g) {
      g.addEventListener('click', function () {
        meaning.hidden = false; peek.hidden = true;
        all('.grade', box).forEach(function (x) { x.classList.toggle('on', x === g); });
        result.textContent = box.getAttribute('data-label') + '：' + g.getAttribute('data-when');
      });
    });
  });

  // 精聽
  all('.d-listen').forEach(function (box) {
    var toast = box.querySelector('.toast'), voice = box.getAttribute('data-voice');
    box.addEventListener('click', function (ev) {
      var v = ev.target.closest('.vocab'), tr = ev.target.closest('.tr'), play = ev.target.closest('.say');
      if (v) { v.classList.add('kept'); toast.textContent = v.getAttribute('data-tip'); return; }
      if (tr) { tr.textContent = tr.getAttribute('data-text'); tr.classList.add('open'); return; }
      if (play) {
        var li = play.closest('li');
        all('li', box).forEach(function (x) { x.classList.toggle('now', x === li); });
        say(li.getAttribute('data-say'), voice);
      }
    });
  });

  // 跟讀：波形是固定的假資料，按住時「我的」那一排往右長
  function shape(n, seed, gaps) {
    var out = [], s = seed;
    for (var i = 0; i < n; i++) {
      s = (s * 9301 + 49297) % 233280;
      var v = 0.25 + 0.75 * (s / 233280);
      if (gaps.indexOf(i) >= 0 || gaps.indexOf(i - 1) >= 0) v = 0.06;
      out.push(v);
    }
    return out;
  }
  all('.d-shadow').forEach(function (box) {
    var N = 56, orig = shape(N, 7, [20]), mine = shape(N, 23, [17, 38]);
    var o = box.querySelector('.orig'), m = box.querySelector('.mine'), hold = box.querySelector('.hold'), measure = box.querySelector('.measure');
    orig.forEach(function (v) { var b = doc.createElement('i'); b.style.height = Math.round(v * 100) + '%'; o.appendChild(b); });
    mine.forEach(function () { m.appendChild(doc.createElement('i')); });
    var bars = all('i', m), timer = null, at = 0, origSec = 2.3;
    function stop() {
      if (!timer) return;
      clearInterval(timer); timer = null; hold.classList.remove('down');
      if (at < 6) return;
      var sec = (at / N * 2.9).toFixed(1), pauses = (at > 18 ? 1 : 0) + (at > 39 ? 1 : 0);
      var fs = box.getAttribute('data-fmt-sec');
      function secs(x) { return fs.replace('%.1f', x); }
      // App 裡西方語系用兩個空白隔開「原音／你」，網頁會把連續空白併成一個，所以換成間隔號
      function gap(t) { return t.replace(/ {2,}/g, ' · '); }
      box.querySelector('.m-len').textContent = box.getAttribute('data-len') + '　' +
        gap(box.getAttribute('data-fmt-len')).replace('%@', secs(origSec.toFixed(1))).replace('%@', secs(sec));
      box.querySelector('.m-pause').textContent = box.getAttribute('data-pause') + '　' +
        gap(box.getAttribute('data-fmt-pause')).replace(/%(\d\$)?lld/, '1').replace(/%(\d\$)?lld/, String(pauses));
      measure.hidden = false;
    }
    function start(ev) {
      ev.preventDefault();
      if (timer) return;
      at = 0; measure.hidden = true; hold.classList.add('down');
      bars.forEach(function (b) { b.classList.remove('in'); b.style.height = ''; });
      timer = setInterval(function () {
        if (at >= N) { stop(); return; }
        bars[at].classList.add('in'); bars[at].style.height = Math.round(mine[at] * 100) + '%'; at++;
      }, 52);
    }
    hold.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { hold.addEventListener(n, stop); });
    hold.addEventListener('keydown', function (ev) { if (ev.key === ' ' || ev.key === 'Enter') start(ev); });
    hold.addEventListener('keyup', stop);
  });

  // 回想
  all('.bench').forEach(function (bench) {
    var slots = bench.querySelector('.slots'), tiles = bench.querySelector('.tiles'), verdict = bench.querySelector('.verdict');
    var answer = bench.getAttribute('data-answer'), sep = bench.getAttribute('data-sep'), total = all('.tile', tiles).length;
    bench.addEventListener('click', function (ev) {
      var t = ev.target.closest('.tile');
      if (t) {
        (t.parentNode === tiles ? slots : tiles).appendChild(t);
        var picked = all('.tile', slots).map(function (x) { return x.textContent; });
        verdict.className = 'verdict'; verdict.textContent = '';
        if (picked.length === total) {
          var right = picked.join(sep) === answer;
          verdict.textContent = right ? bench.getAttribute('data-right') : bench.getAttribute('data-wrong');
          if (!right) verdict.classList.add('miss');
        }
        return;
      }
      if (ev.target.closest('.say')) say(answer, bench.getAttribute('data-voice'));
    });
  });
})();
