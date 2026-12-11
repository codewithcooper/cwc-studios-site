(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;

  var header = document.getElementById("siteHeader");
  var progress = document.querySelector(".scroll-progress");
  var howFill = document.getElementById("howFill");
  var howSection = document.getElementById("how");
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle("scrolled", y > 40);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    if (howFill && howSection) {
      var r = howSection.getBoundingClientRect();
      var p = (window.innerHeight - r.top) / (r.height + window.innerHeight * 0.4);
      p = Math.max(0, Math.min(1, p));
      howFill.style.width = (reduced ? 100 : p * 100) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("mainNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduced) { el.textContent = target.toLocaleString("en-US"); return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      entry.target.querySelectorAll("[data-count]").forEach(animateCount);
      if (entry.target.hasAttribute("data-count")) animateCount(entry.target);
      entry.target.querySelectorAll(".stuck-bar").forEach(function (bar) {
        var fill = bar.querySelector("span");
        if (fill) fill.style.width = bar.getAttribute("data-progress") + "%";
      });
      io.unobserve(entry.target);
    });
  }, { threshold: 0.16 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  var range = document.getElementById("finishRange");
  var fill = document.getElementById("finishFill");
  var dot = document.getElementById("finishDot");
  var status = document.getElementById("finishStatus");
  var go = document.getElementById("finishGo");
  var stage = document.getElementById("launchStage");
  var widget = document.getElementById("finishWidget");
  var countdownTimer = null;
  var smokeTimer = null;
  var previousValue = range ? Number(range.value) : 0;

  // Slider 0..100 maps to T-10..T-0. A running countdown changes
  // the displayed second, progress, and swing arm on the same tick.
  function secondsLeft(v) {
    return Math.max(0, Math.ceil((100 - v) / 10));
  }
  function labelFor(v) {
    var seconds = secondsLeft(v);
    if (seconds === 0) return "T-00:00 · LIFTOFF";
    var clock = "T-00:" + String(seconds).padStart(2, "0");
    var stageName = seconds <= 1 ? "Swing arm releasing" :
      seconds <= 3 ? "Ignition checks" :
      seconds <= 5 ? "Final checks" :
      seconds <= 7 ? "Systems ready" : "On the pad";
    return clock + " · " + stageName;
  }
  function stopSmoke() {
    if (smokeTimer !== null) { clearTimeout(smokeTimer); smokeTimer = null; }
    if (stage) stage.classList.remove("smoke-active");
  }
  function stopCountdown() {
    if (countdownTimer !== null) { clearInterval(countdownTimer); countdownTimer = null; }
  }
  function setFinish(value) {
    var v = Math.max(0, Math.min(100, Math.round(value)));
    if (range) {
      range.value = v;
      range.setAttribute("aria-valuetext", labelFor(v));
    }
    if (fill) fill.style.width = v + "%";
    if (dot) dot.style.left = v + "%";
    if (status) status.textContent = labelFor(v);
    if (stage) {
      // Release starts at T-2 and is clear before liftoff.
      stage.style.setProperty("--release", Math.max(0, Math.min(1, (v - 80) / 20)).toFixed(3));
      // The orange lambda lifts at exactly T-0.
      stage.style.setProperty("--lift", v >= 100 ? "1" : "0");
      var caption = stage.querySelector(".launch-caption");
      if (caption) caption.textContent = v >= 100 ? "CLEAR / LIFTOFF" :
        v >= 90 ? "SWING ARM / CLEARING" : "SWING ARM / READY";
    }
    if (widget) widget.classList.toggle("is-launched", v === 100);
    if (go) go.textContent = countdownTimer !== null ? "Reset countdown ↺" :
      v >= 100 ? "Replay countdown ↺" : "Complete countdown ↗";
    previousValue = v;
  }
  function showLaunchSmoke() {
    if (reduced || !stage) return;
    stopSmoke();
    // Restart the plumes for each launch without adding DOM particles.
    void stage.offsetWidth;
    stage.classList.add("smoke-active");
    smokeTimer = setTimeout(function () {
      stage.classList.remove("smoke-active");
      smokeTimer = null;
    }, 2600);
  }
  function launch() {
    stopCountdown();
    setFinish(100);
    showLaunchSmoke();
  }
  function startCountdown(fromValue) {
    stopCountdown();
    stopSmoke();
    var from = Math.max(0, Math.min(99, Math.round(fromValue)));
    if (reduced) { setFinish(100); return; }
    var initialSeconds = secondsLeft(from);
    var started = Date.now();
    setFinish(from);
    function tick() {
      // Anchor every tick to elapsed wall-clock seconds, not 100ms timers,
      // so tabs that were briefly throttled never drift.
      var elapsed = Math.floor((Date.now() - started) / 1000);
      if (elapsed < 1) return;
      var remaining = Math.max(0, initialSeconds - elapsed);
      if (remaining === 0) { launch(); return; }
      setFinish(100 - remaining * 10);
    }
    countdownTimer = setInterval(tick, 100);
    if (go) go.textContent = "Reset countdown ↺";
  }
  if (range) {
    setFinish(Number(range.value) || 0);
    range.addEventListener("input", function () {
      // Dragging or keyboard input always cancels a running countdown.
      stopCountdown();
      stopSmoke();
      var selected = Number(range.value);
      if (selected >= 100) {
        // Scrubbing all the way to launch still observes real seconds
        // from the preceding slider position (at least T-1).
        if (reduced) setFinish(100);
        else startCountdown(Math.min(99, previousValue));
      } else setFinish(selected);
    });
  }
  if (go && range) {
    go.addEventListener("click", function () {
      if (countdownTimer !== null || Number(range.value) >= 100) {
        stopCountdown();
        stopSmoke();
        setFinish(0);
        return;
      }
      startCountdown(Number(range.value));
    });
  }

  if (fine && !reduced) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-y * 7) + "deg) rotateY(" + (x * 9) + "deg) translateY(-6px)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.14) + "px," + ((e.clientY - r.top - r.height / 2) * 0.22) + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
    // Hero phone motion: out-of-phase idle drift, eased cursor parallax
  // with inertia and a gentle return, plus scroll-linked drift. Chips and
  // background blobs move at their own depths. Touch keeps the idle and
  // scroll motion; reduced motion keeps everything still.
  var hero = document.querySelector(".hero");
  var visual = document.querySelector(".hero-visual");
  var frontPhone = document.querySelector(".phone-front");
  var backPhone = document.querySelector(".phone-back");
  if (hero && visual && frontPhone && backPhone && !reduced) {
    visual.classList.add("motion-live");
    var layers = Array.prototype.slice.call(hero.querySelectorAll("[data-parallax]"));
    var targetX = 0, targetY = 0, curX = 0, curY = 0, curScroll = 0;
    var heroHeight = Math.max(1, hero.offsetHeight);
    var inView = true, running = false;
    window.addEventListener("resize", function () {
      heroHeight = Math.max(1, hero.offsetHeight);
    }, { passive: true });
    if (fine) {
      hero.addEventListener("pointermove", function (event) {
        var rect = hero.getBoundingClientRect();
        targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
        targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      }, { passive: true });
      hero.addEventListener("pointerleave", function () {
        targetX = 0;
        targetY = 0;
      });
    }
    function frame(now) {
      if (!inView || document.hidden) { running = false; return; }
      curX += (targetX - curX) * 0.065;
      curY += (targetY - curY) * 0.065;
      var scrollTarget = Math.max(0, Math.min(1, (window.scrollY || 0) / heroHeight));
      curScroll += (scrollTarget - curScroll) * 0.08;
      var t = now / 1000;
      var amp = window.innerWidth <= 640 ? 0.55 : window.innerWidth <= 980 ? 0.78 : 1;
      var fx = (Math.sin(t * 0.85) * 11 + curX * 27 + curScroll * 20) * amp;
      var fy = (Math.sin(t * 1.12 + 1.3) * 18 + curY * 19 - curScroll * 60) * amp;
      frontPhone.style.transform =
        "translate3d(" + fx.toFixed(2) + "px," + fy.toFixed(2) + "px,0)" +
        " rotate(" + (4 + Math.sin(t * 0.62) * 1.8 + curX * 2.4 - curScroll * 2).toFixed(2) + "deg)" +
        " rotateY(" + (-11 + curX * 11 + Math.sin(t * 0.74) * 3.4 + curScroll * 7).toFixed(2) + "deg)" +
        " rotateX(" + (3.5 - curY * 7.5 + Math.cos(t * 0.9) * 1.9).toFixed(2) + "deg)";
      var bx = (Math.sin(t * 0.72 + 3.4) * 13 - curX * 19 - curScroll * 17) * amp;
      var by = (Math.sin(t * 0.98 + 4.6) * 21 - curY * 13 - curScroll * 36) * amp;
      backPhone.style.transform =
        "translate3d(" + bx.toFixed(2) + "px," + by.toFixed(2) + "px,0)" +
        " rotate(" + (-6.5 + Math.sin(t * 0.55 + 2.2) * 1.7 - curX * 2 + curScroll * 2.4).toFixed(2) + "deg)" +
        " rotateY(" + (11.5 - curX * 9.5 + Math.sin(t * 0.66 + 1.8) * 3.6 - curScroll * 6).toFixed(2) + "deg)" +
        " rotateX(" + (3 + curY * 6 + Math.cos(t * 0.8 + 2.6) * 1.8).toFixed(2) + "deg)";
      layers.forEach(function (el) {
        var depth = parseFloat(el.getAttribute("data-parallax")) || 0;
        var lx = curX * depth * amp;
        var ly = (curY * depth * 0.6 - curScroll * depth * 1.15) * amp;
        el.style.translate = lx.toFixed(2) + "px " + ly.toFixed(2) + "px";
      });
      visual.style.setProperty("--mx", curX.toFixed(3));
      visual.style.setProperty("--my", curY.toFixed(3));
      visual.style.setProperty("--sy", curScroll.toFixed(3));
      requestAnimationFrame(frame);
    }
    function start() {
      if (!running) { running = true; requestAnimationFrame(frame); }
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) start();
      }, { rootMargin: "140px" }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && inView) start();
    });
    start();
  }
}})();

