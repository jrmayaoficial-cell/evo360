(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Loader ---------- */
  var loader = document.querySelector(".loader");
  var count = document.querySelector(".loader__count");
  var bar = document.querySelector(".loader__bar i");
  var n = 0;

  function finishLoad() {
    loader.classList.add("is-done");
    document.body.classList.add("is-ready");
    staggerLetters();
    setTimeout(function () {
      var fill = document.querySelector(".progress__fill");
      var pct = document.querySelector(".progress__pct");
      var target = parseInt(fill.getAttribute("data-progress"), 10) || 80;
      fill.style.width = target + "%";
      countTo(pct, target, 2400);
    }, 3000);
    setTimeout(typeLoop, 2800);
  }

  (function tick() {
    n += Math.max(1, Math.round((100 - n) * 0.08));
    if (n > 100) n = 100;
    count.textContent = (n < 10 ? "0" : "") + n;
    bar.style.width = n + "%";
    if (n < 100) setTimeout(tick, reduced ? 0 : 28);
    else setTimeout(finishLoad, reduced ? 0 : 250);
  })();

  /* ---------- Logo letter stagger ---------- */
  function staggerLetters() {
    var word = document.querySelectorAll(".logo .word path");
    var prof = document.querySelectorAll(".logo .prof path");
    word.forEach(function (p, i) { p.style.animationDelay = 0.5 + i * 0.08 + "s"; });
    prof.forEach(function (p, i) { p.style.animationDelay = 1.4 + i * 0.05 + "s"; });
    document.querySelectorAll(".headline .w > span").forEach(function (s, i) {
      s.style.animationDelay = 1.9 + i * 0.07 + "s";
    });
  }

  /* ---------- Counter ---------- */
  function countTo(el, to, dur) {
    var start = null;
    function step(t) {
      if (!start) start = t;
      var p = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(to * e) + "%";
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Typing effect ---------- */
  var words = ["precision", "performance", "elegance", "excellence"];
  var typed = document.querySelector(".typed");
  var wi = 0, ci = 0, deleting = false;
  function typeLoop() {
    var w = words[wi];
    ci += deleting ? -1 : 1;
    typed.textContent = w.slice(0, ci);
    var delay = deleting ? 45 : 95;
    if (!deleting && ci === w.length) { deleting = true; delay = 1800; }
    else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 350; }
    setTimeout(typeLoop, delay);
  }

  /* ---------- Cursor light + logo tilt ---------- */
  var light = document.querySelector(".cursor-light");
  var logo = document.querySelector(".logo");
  var mx = innerWidth / 2, my = innerHeight / 2, lx = mx, ly = my;

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    document.body.classList.add("has-pointer");
    mx = e.clientX; my = e.clientY;
  });

  (function follow() {
    lx += (mx - lx) * 0.12; ly += (my - ly) * 0.12;
    light.style.transform = "translate(" + (lx - 260) + "px," + (ly - 260) + "px)";
    if (!reduced) {
      var rx = ((ly / innerHeight) - 0.5) * -10;
      var ry = ((lx / innerWidth) - 0.5) * 14;
      logo.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
    }
    requestAnimationFrame(follow);
  })();

  /* ---------- Gold particles ---------- */
  var canvas = document.getElementById("particles");
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W, H, parts = [];

  function resize() {
    W = canvas.width = innerWidth * dpr;
    H = canvas.height = innerHeight * dpr;
    var amount = Math.round(Math.min(140, (innerWidth * innerHeight) / 11000));
    parts = [];
    for (var i = 0; i < amount; i++) parts.push(make(true));
  }

  function make(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + 10,
      r: (Math.random() * 1.6 + 0.3) * dpr,
      vy: -(Math.random() * 0.35 + 0.08) * dpr,
      vx: (Math.random() - 0.5) * 0.15 * dpr,
      a: Math.random() * 0.6 + 0.15,
      tw: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.25
    };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var px = mx * dpr, py = my * dpr;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.tw += 0.03;
      // gentle repel from cursor
      var dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy, R = 140 * dpr;
      if (d2 < R * R) { var f = (1 - Math.sqrt(d2) / R) * 0.9; p.x += dx * f * 0.04; p.y += dy * f * 0.04; }
      p.x += p.vx; p.y += p.vy;
      if (p.y < -10 || p.x < -10 || p.x > W + 10) parts[i] = make(false);
      var alpha = p.a * (0.6 + Math.sin(p.tw) * 0.4);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold ? "rgba(208,179,119," + alpha + ")" : "rgba(255,255,255," + alpha * 0.6 + ")";
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  if (!reduced) draw();

  /* ---------- Year ---------- */
  var y = document.querySelector(".year");
  if (y) y.textContent = new Date().getFullYear();
})();
