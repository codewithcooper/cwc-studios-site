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
  var launchFrame = null;
  function labelFor(v) {
    if (v >= 100) return "T+00:00 · LIFTOFF";
    if (v >= 90) return "T−00:10 · Swing arm releasing";
    if (v >= 75) return "T−01:00 · Ignition checks";
    if (v >= 50) return "T−03:00 · Final checks";
    if (v >= 25) return "T−05:00 · Systems ready";
    return "T−10:00 · On the pad";
  }
  function setFinish(v) {
    v = Math.max(0, Math.min(100, Math.round(v)));
    if (range) { range.value = v; range.setAttribute("aria-valuetext", labelFor(v)); }
    if (fill) fill.style.width = v + "%";
    if (dot) dot.style.left = v + "%";
    if (status) status.textContent = labelFor(v);
    if (stage) {
      stage.style.setProperty("--release", Math.max(0, Math.min(1, (v - 82) / 18)).toFixed(3));
      stage.style.setProperty("--lift", Math.max(0, Math.min(1, (v - 92) / 8)).toFixed(3));
      var caption = stage.querySelector(".launch-caption");
      if (caption) caption.textContent = v >= 100 ? "CLEAR / LIFTOFF" : v >= 83 ? "SWING ARM / RELEASING" : "SWING ARM / READY";
    }
    if (widget) widget.classList.toggle("is-launched", v >= 100);
    if (go) go.textContent = v >= 100 ? "Start your own launch ↗" : "Complete countdown ↗";
  }
  if (range) {
    setFinish(parseInt(range.value, 10) || 0);
    range.addEventListener("input", function () {
      if (launchFrame !== null) { cancelAnimationFrame(launchFrame); launchFrame = null; }
      setFinish(parseInt(range.value, 10) || 0);
    });
  }
  if (go && range) {
    go.addEventListener("click", function () {
      if (launchFrame !== null) { cancelAnimationFrame(launchFrame); launchFrame = null; }
      if (parseInt(range.value, 10) >= 100) {
        var contact = document.getElementById("contact");
        if (contact) contact.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        return;
      }
      if (reduced) { setFinish(100); return; }
      var from = parseInt(range.value, 10) || 0, start = null, dur = 1300;
      function tick(ts) {
        if (start === null) start = ts;
        var progress = Math.min(1, (ts - start) / dur);
        setFinish(from + (100 - from) * (1 - Math.pow(1 - progress, 3)));
        launchFrame = progress < 1 ? requestAnimationFrame(tick) : null;
      }
      launchFrame = requestAnimationFrame(tick);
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

