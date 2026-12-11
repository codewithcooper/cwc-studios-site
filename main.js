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
  var burst = document.getElementById("burst");
  function labelFor(v) {
    if (v >= 100) return "100% LIVE. Shipped.";
    if (v >= 85) return v + "% and almost there";
    if (v >= 55) return v + "% and stuck";
    if (v >= 25) return v + "% prototype";
    if (v > 0) return v + "% and just an idea";
    return "0% and just an idea";
  }
  function setFinish(v) {
    v = Math.max(0, Math.min(100, Math.round(v)));
    if (range) range.value = v;
    if (fill) fill.style.width = v + "%";
    if (dot) dot.style.left = v + "%";
    if (status) status.textContent = labelFor(v);
    if (go) go.textContent = v >= 100 ? "That is the job. Let us do yours" : "Take it to live";
  }
  if (range) {
    setFinish(parseInt(range.value, 10) || 70);
    range.addEventListener("input", function () { setFinish(parseInt(range.value, 10) || 0); });
  }
  function celebrate() {
    if (!burst || reduced) return;
    burst.innerHTML = "";
    var colors = ["#6b93e8", "#2ec4b2", "#2456d6", "#ffffff", "#f26d54"];
    for (var i = 0; i < 36; i++) {
      var s = document.createElement("i");
      s.style.background = colors[i % colors.length];
      s.style.setProperty("--x", (Math.random() * 280 - 140) + "px");
      s.style.setProperty("--y", (Math.random() * -220 - 30) + "px");
      s.style.animationDelay = (Math.random() * 0.18) + "s";
      burst.appendChild(s);
    }
    burst.classList.remove("go");
    void burst.offsetWidth;
    burst.classList.add("go");
  }
  if (go && range) {
    go.addEventListener("click", function () {
      if (parseInt(range.value, 10) >= 100) {
        document.getElementById("contact").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        return;
      }
      if (reduced) { setFinish(100); return; }
      var from = parseInt(range.value, 10) || 0, start = null, dur = 1500;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 4);
        setFinish(from + (100 - from) * eased);
        if (p < 1) requestAnimationFrame(step); else celebrate();
      }
      requestAnimationFrame(step);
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
    var hero = document.querySelector(".hero");
    if (hero) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        hero.querySelectorAll("[data-parallax]").forEach(function (el) {
          var depth = parseFloat(el.getAttribute("data-parallax")) || 0;
          el.style.translate = (x * depth) + "px " + (y * depth) + "px";
        });
      });
    }
  }
})();
