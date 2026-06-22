/* ============================================================
   REVAMP DENTAL — interactions
   ============================================================ */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- INTRO + hero reveal ---------- */
  const intro = $("#intro");

  // CSS-driven hero reveal (does not depend on rAF, so it always fires)
  const revealHero = () => document.body.classList.add("hero-in");
  const finishIntro = () => { if (intro) intro.style.display = "none"; revealHero(); };

  if (reduce) {
    finishIntro();
  } else {
    gsap.timeline()
      .to(".intro__line", { width: "100%", duration: 0.7, ease: "expo.inOut" })
      .to(".intro__panel--top", { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, "+=0.15")
      .to(".intro__panel--bottom", { yPercent: 100, duration: 0.9, ease: "expo.inOut" }, "<")
      .to(".intro__line", { opacity: 0, duration: 0.4 }, "<")
      .add(revealHero, "-=0.6");
    // safety net: if rAF is throttled (background tab), guarantee reveal anyway
    setTimeout(finishIntro, 2600);
  }

  /* ---------- NAV solidify ---------- */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("solid", window.scrollY > 60);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  const burger = $("#navBurger"), navLinks = $("#navLinks");
  if (burger && navLinks) {
    const closeMenu = () => {
      burger.classList.remove("open"); navLinks.classList.remove("open");
      document.body.classList.remove("menu-open"); burger.setAttribute("aria-expanded", "false");
    };
    burger.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      burger.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", String(open));
    });
    $$("a", navLinks).forEach(a => a.addEventListener("click", closeMenu));
  }

  /* ---------- count-up stats ---------- */
  $$(".stat__num").forEach(el => {
    const target = +el.dataset.count;
    let started = false;
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting && !started) {
          started = true;
          if (reduce) { el.textContent = target.toLocaleString(); io.disconnect(); return; }
          const obj = { v: 0 };
          gsap.to(obj, {
            v: target, duration: 1.6, ease: "power2.out",
            onUpdate: () => { el.textContent = Math.floor(obj.v).toLocaleString(); }
          });
          io.disconnect();
        }
      });
    }, { threshold: 0.6 });
    io.observe(el);
  });

  /* ---------- generic reveal on scroll ---------- */
  $$(".section-title, .section-lead, .reason, .doc, .acc, .index, .contact__list, .trust__labels, .vcard")
    .forEach(el => el.setAttribute("data-reveal", ""));
  const revIO = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revIO.unobserve(e.target); } });
  }, { threshold: 0.15 });
  $$("[data-reveal]").forEach(el => revIO.observe(el));

  /* ---------- treatments: row -> image ---------- */
  const rows = $$(".index__row");
  const viewer = $("#indexImg");
  rows.forEach(row => {
    row.addEventListener("mouseenter", () => {
      const src = row.dataset.img;
      if (!viewer || viewer.getAttribute("src") === src) return;
      rows.forEach(r => r.classList.remove("active"));
      row.classList.add("active");
      if (reduce) { viewer.src = src; return; }
      gsap.to(viewer, {
        opacity: 0, duration: 0.2,
        onComplete: () => { viewer.src = src; gsap.to(viewer, { opacity: 1, duration: 0.35 }); }
      });
    });
  });

  /* ---------- lightbox (see-through images) ---------- */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  const items = rows.map(r => ({ img: r.dataset.img, name: $(".index__name", r).textContent.trim() }));
  let lbIndex = 0;
  function renderLB() {
    const it = items[lbIndex];
    lbImg.src = it.img; lbImg.alt = it.name; lbCap.textContent = it.name;
  }
  function openLB(i) {
    lbIndex = i; renderLB(); lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false"); document.body.classList.add("menu-open");
  }
  function closeLB() {
    lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
  }
  const stepLB = d => { lbIndex = (lbIndex + d + items.length) % items.length; renderLB(); };

  rows.forEach((row, i) => {
    const open = e => { e.stopPropagation(); openLB(i); };
    $(".index__view", row).addEventListener("click", open);
    // tap the row opens it too (key on touch where hover doesn't exist)
    row.addEventListener("click", () => openLB(i));
  });
  const expandBtn = $("#indexExpand");
  if (expandBtn) expandBtn.addEventListener("click", () => {
    const cur = viewer.getAttribute("src");
    const idx = items.findIndex(it => it.img === cur);
    openLB(idx < 0 ? 0 : idx);
  });
  $("#lbClose").addEventListener("click", closeLB);
  $("#lbPrev").addEventListener("click", () => stepLB(-1));
  $("#lbNext").addEventListener("click", () => stepLB(1));
  lb.addEventListener("click", e => { if (e.target === lb) closeLB(); });
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowLeft") stepLB(-1);
    if (e.key === "ArrowRight") stepLB(1);
  });

  /* ---------- team drag-to-scroll ---------- */
  const roster = $("#roster");
  if (roster) {
    let down = false, startX, scrollLeft;
    roster.addEventListener("mousedown", e => { down = true; roster.classList.add("dragging"); startX = e.pageX; scrollLeft = roster.scrollLeft; });
    window.addEventListener("mouseup", () => { down = false; roster.classList.remove("dragging"); });
    roster.addEventListener("mouseleave", () => { down = false; roster.classList.remove("dragging"); });
    roster.addEventListener("mousemove", e => { if (!down) return; e.preventDefault(); roster.scrollLeft = scrollLeft - (e.pageX - startX) * 1.4; });
  }

  /* ---------- quotes rotator ---------- */
  const quotes = $$(".quote");
  const dotsWrap = $("#quoteDots");
  let qi = 0, qTimer;
  if (quotes.length && dotsWrap) {
    quotes.forEach((_, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "Show testimonial " + (i + 1));
      if (i === 0) b.classList.add("active");
      b.addEventListener("click", () => { showQuote(i); resetTimer(); });
      dotsWrap.appendChild(b);
    });
    const dots = $$("button", dotsWrap);
    function showQuote(n) {
      quotes[qi].classList.remove("is-active");
      dots[qi].classList.remove("active");
      qi = n;
      quotes[qi].classList.add("is-active");
      dots[qi].classList.add("active");
    }
    function next() { showQuote((qi + 1) % quotes.length); }
    function resetTimer() { clearInterval(qTimer); qTimer = setInterval(next, 5000); }
    resetTimer();
  }

  /* ---------- patient video modal ---------- */
  const vmodal = $("#vmodal"), vmFrame = $("#vmFrame");
  if (vmodal) {
    const openVideo = id => {
      vmFrame.innerHTML = '<iframe src="https://www.youtube.com/embed/' + id +
        '?autoplay=1&rel=0&playsinline=1" title="Patient video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      vmodal.classList.add("open"); vmodal.setAttribute("aria-hidden", "false");
      document.body.classList.add("menu-open");
    };
    const closeVideo = () => {
      vmodal.classList.remove("open"); vmodal.setAttribute("aria-hidden", "true");
      vmFrame.innerHTML = ""; document.body.classList.remove("menu-open");
    };
    $$(".vcard").forEach(c => c.addEventListener("click", () => openVideo(c.dataset.yt)));
    $("#vmClose").addEventListener("click", closeVideo);
    vmodal.addEventListener("click", e => { if (e.target === vmodal) closeVideo(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && vmodal.classList.contains("open")) closeVideo(); });
  }

  /* ---------- FAQ accordion ---------- */
  $$(".acc").forEach(acc => {
    const q = $(".acc__q", acc), a = $(".acc__a", acc);
    q.addEventListener("click", () => {
      const open = acc.classList.contains("open");
      $$(".acc").forEach(o => { o.classList.remove("open"); $(".acc__q", o).setAttribute("aria-expanded", "false"); $(".acc__a", o).style.height = "0px"; });
      if (!open) { acc.classList.add("open"); q.setAttribute("aria-expanded", "true"); a.style.height = a.scrollHeight + "px"; }
    });
  });

  /* ---------- magnetic buttons ---------- */
  if (!reduce && window.matchMedia("(pointer:fine)").matches) {
    $$("[data-magnetic]").forEach(btn => {
      btn.addEventListener("mousemove", e => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        gsap.to(btn, { x: x * 0.28, y: y * 0.4, duration: 0.4, ease: "power3.out" });
      });
      btn.addEventListener("mouseleave", () => gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1,0.4)" }));
    });
  }

  /* ---------- custom cursor ---------- */
  const cursor = $("#cursor");
  if (cursor && window.matchMedia("(pointer:fine)").matches && !reduce) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener("mousemove", e => { tx = e.clientX; ty = e.clientY; cursor.style.opacity = "1"; });
    (function loop() {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    $$("a, button, .index__row, .doc").forEach(el => {
      el.addEventListener("mouseenter", () => cursor.classList.add("hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("hover"));
    });
  }

  /* ---------- forms (Web3Forms) ---------- */
  $$(".form").forEach(form => {
    const msg = form.parentElement.querySelector(".form__msg");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const key = form.querySelector('[name="access_key"]').value;
      if (key.includes("YOUR-WEB3FORMS")) {
        if (msg) { msg.textContent = "Form not yet connected — add your Web3Forms key. See README."; msg.className = "form__msg err"; }
        return;
      }
      const btn = form.querySelector("button[type=submit]");
      const original = btn.innerHTML;
      btn.innerHTML = "<span class='btn__label'><span>Sending…</span><span>Sending…</span></span>";
      btn.disabled = true;
      try {
        const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        const data = await res.json();
        if (data.success) {
          if (msg) { msg.textContent = "Thank you. We'll call you back shortly."; msg.className = "form__msg ok"; }
          form.reset();
        } else throw new Error(data.message || "error");
      } catch (err) {
        if (msg) { msg.textContent = "Something went wrong. Please call +91 70751 88098."; msg.className = "form__msg err"; }
      } finally {
        btn.innerHTML = original; btn.disabled = false;
      }
    });
  });

})();
