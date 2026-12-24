// 耳朵食堂官網：讀到哪一站，右邊手機換成那一站的畫面；「回想」可以自己排一次。
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var seen = 'IntersectionObserver' in window ? new IntersectionObserver(function (items) {
    items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add('seen'); seen.unobserve(it.target); } });
  }, { rootMargin: '0px 0px -12% 0px' }) : null;
  document.querySelectorAll('.reveal').forEach(function (el) { seen ? seen.observe(el) : el.classList.add('seen'); });

  var layers = document.querySelectorAll('.stage .layer');
  if (layers.length && 'IntersectionObserver' in window) {
    var mid = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (!it.isIntersecting) return;
        var n = Number(it.target.getAttribute('data-shot'));
        layers.forEach(function (l, i) { l.classList.toggle('on', i === n); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.step').forEach(function (s) { mid.observe(s); });
  }

  var bench = document.querySelector('.bench');
  if (!bench) return;
  var slots = bench.querySelector('.slots'), tiles = bench.querySelector('.tiles'), verdict = bench.querySelector('.verdict');
  var answer = bench.getAttribute('data-answer'), total = tiles.querySelectorAll('.tile').length;

  function judge() {
    var picked = Array.prototype.map.call(slots.querySelectorAll('.tile'), function (t) { return t.textContent; });
    verdict.className = 'verdict';
    if (picked.length < total) { verdict.textContent = ''; return; }
    var right = picked.join(' ') === answer;
    verdict.textContent = right ? bench.getAttribute('data-right') : bench.getAttribute('data-wrong');
    if (!right) verdict.classList.add('miss');
  }
  bench.addEventListener('click', function (ev) {
    var t = ev.target.closest('.tile');
    if (!t) return;
    (t.parentNode === tiles ? slots : tiles).appendChild(t);
    judge();
  });
  bench.querySelector('.say').addEventListener('click', function () {
    if (!('speechSynthesis' in window)) return;
    var u = new SpeechSynthesisUtterance(answer);
    u.lang = 'en-US'; u.rate = 0.9;
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
  });
})();
