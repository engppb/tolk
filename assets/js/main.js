/* ============================================================
   TOLK — interaction layer
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.TOLK_CONFIG || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var doc = document.documentElement;
  var body = document.body;

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ----------------------------------------------------------
     boot sequence
     ---------------------------------------------------------- */
  var boot = $("#boot");
  var bootBar = $("#bootBar");
  var bootPct = $("#bootPct");
  var bootDone = false;

  function finishBoot() {
    if (bootDone) return;
    bootDone = true;
    if (boot) {
      boot.classList.add("is-done");
      window.setTimeout(function () {
        if (boot && boot.parentNode) boot.parentNode.removeChild(boot);
      }, 800);
    }
    body.classList.add("is-loaded");
    try { sessionStorage.setItem("tolk:boot", "1"); } catch (err) {}
    startReveals();
    startParallax();
  }

  var repeatVisit = false;
  try { repeatVisit = sessionStorage.getItem("tolk:boot") === "1"; } catch (err) {}

  var fastBoot = false;
  try { fastBoot = new URLSearchParams(window.location.search).has("skipboot"); } catch (err) {}

  if (!boot || repeatVisit || reduce || fastBoot) {
    if (boot) boot.classList.add("is-done");
    finishBoot();
  } else {
    boot.classList.add("is-active");
    var bootStart = performance.now();
    var bootDuration = 1250;

    (function tick(now) {
      var p = Math.min(1, (now - bootStart) / bootDuration);
      var eased = 1 - Math.pow(1 - p, 3);
      if (bootBar) bootBar.style.width = (eased * 100).toFixed(1) + "%";
      if (bootPct) bootPct.textContent = String(Math.round(eased * 100)).padStart(2, "0");
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        window.setTimeout(finishBoot, 160);
      }
    })(bootStart);
  }

  /* ----------------------------------------------------------
     footer year / console signature
     ---------------------------------------------------------- */
  var year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  try {
    console.log(
      "%cTOLK%c  Bass House / Tech House — Shield Records\n%cOfficial experience · @tolklive",
      "font:800 34px Syne,sans-serif;letter-spacing:-1px;color:#c8ff2e",
      "font:12px monospace;color:#e8e4da",
      "font:11px monospace;color:#8b877d"
    );
  } catch (err) {}

  /* ----------------------------------------------------------
     nav / progress / menu
     ---------------------------------------------------------- */
  var nav = $("#nav");
  var progressBar = $("#progressBar");
  var menuBtn = $("#menuBtn");
  var mobileMenu = $("#mobileMenu");
  var lastY = window.scrollY;
  var menuOpen = false;
  var ticking = false;

  function onScrollFrame() {
    var y = window.scrollY;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);

    if (progressBar) {
      progressBar.style.transform = "scaleX(" + Math.min(1, y / max).toFixed(4) + ")";
    }

    if (nav) {
      nav.classList.toggle("is-scrolled", y > 40);
      if (!menuOpen) {
        var goingDown = y > lastY && y > window.innerHeight * 0.85;
        var goingUp = y < lastY - 4;
        if (goingDown) nav.classList.add("is-hidden");
        if (goingUp || y < 120) nav.classList.remove("is-hidden");
      }
    }

    lastY = y;
    updateParallax(y);
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });

  function setMenu(open) {
    if (!mobileMenu || !menuBtn) return;
    menuOpen = open;
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    body.classList.toggle("is-locked", open);
    if (nav) nav.classList.remove("is-hidden");
    var label = menuBtn.querySelector(".menu-btn__label");
    if (label) label.textContent = open ? "Fechar" : "Menu";
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", function () { setMenu(!menuOpen); });
  }

  if (mobileMenu) {
    $$("a", mobileMenu).forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menuOpen) setMenu(false);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 900 && menuOpen) setMenu(false);
  }, { passive: true });

  /* ----------------------------------------------------------
     reveal on scroll
     ---------------------------------------------------------- */
  var revealStarted = false;

  function startReveals() {
    if (revealStarted) return;
    revealStarted = true;

    var targets = $$("[data-reveal], .sec-title");
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

    targets.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------------------------
     hero parallax
     ---------------------------------------------------------- */
  var heroTitle = $(".hero__title");
  var heroMeta = $(".hero__meta");
  var heroFoot = $(".hero__foot");

  function updateParallax(y) {
    if (reduce || !heroTitle) return;
    var limit = window.innerHeight;
    if (y > limit) return;
    var k = Math.min(1, y / limit);
    heroTitle.style.transform = "translate3d(0," + (k * 70).toFixed(2) + "px,0) scale(" + (1 - k * 0.04).toFixed(3) + ")";
    if (heroMeta) heroMeta.style.opacity = String(1 - k * 1.6);
    if (heroFoot) {
      heroFoot.style.transform = "translate3d(0," + (k * -26).toFixed(2) + "px,0)";
      heroFoot.style.opacity = String(1 - k * 0.85);
    }
  }

  function startParallax() {
    if (!reduce) updateParallax(window.scrollY);
  }

  /* ----------------------------------------------------------
     scroll-linked statement
     ---------------------------------------------------------- */
  var statement = $("[data-words]");

  function splitStatement() {
    if (!statement) return null;
    var text = statement.textContent.trim().replace(/\s+/g, " ");
    var words = text.split(" ");
    statement.textContent = "";
    words.forEach(function (word, i) {
      var span = document.createElement("span");
      span.className = "w";
      span.textContent = word;
      statement.appendChild(span);
      if (i < words.length - 1) statement.appendChild(document.createTextNode(" "));
    });
    return $$(".w", statement);
  }

  var words = splitStatement();

  function updateStatement() {
    if (!statement || !words || !words.length) return;
    var rect = statement.getBoundingClientRect();
    var vh = window.innerHeight;
    var start = vh * 0.85;
    var end = -rect.height + vh * 0.3;
    var p = (start - rect.top) / Math.max(1, start - end);
    p = Math.max(0, Math.min(1, p));
    var active = Math.ceil(p * words.length * 1.08);
    for (var i = 0; i < words.length; i++) {
      words[i].classList.toggle("is-on", i < active);
    }
  }

  if (reduce && words) {
    words.forEach(function (w) { w.classList.add("is-on"); });
  }

  /* ----------------------------------------------------------
     cursor
     ---------------------------------------------------------- */
  var cursor = $("#cursor");

  if (finePointer && cursor) {
    body.classList.add("has-cursor");

    var dot = $(".cursor__dot", cursor);
    var ring = $(".cursor__ring", cursor);
    var mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    var ringPos = { x: mouse.x, y: mouse.y };
    var cursorRaf = 0;

    window.addEventListener("pointermove", function (e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (dot) dot.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px) translate(-50%,-50%)";
      if (!cursorRaf) cursorRaf = requestAnimationFrame(cursorLoop);
    }, { passive: true });

    function cursorLoop() {
      ringPos.x += (mouse.x - ringPos.x) * 0.18;
      ringPos.y += (mouse.y - ringPos.y) * 0.18;
      if (ring) ring.style.transform = "translate(" + ringPos.x + "px," + ringPos.y + "px) translate(-50%,-50%)";
      cursorRaf = 0;
      if (Math.abs(mouse.x - ringPos.x) > 0.2 || Math.abs(mouse.y - ringPos.y) > 0.2) {
        cursorRaf = requestAnimationFrame(cursorLoop);
      }
    }

    var hoverSelector = "a, button, [data-cursor], input, select, textarea";
    document.addEventListener("pointerover", function (e) {
      var target = e.target.closest ? e.target.closest(hoverSelector) : null;
      if (!target) return;
      var label = target.getAttribute("data-cursor") || "";
      if (target.matches("input, textarea, select")) label = "TYPE";
      if (!label && target.matches("a, button")) label = "OPEN";
      cursor.classList.add("is-hot");
      if (ring) ring.setAttribute("data-label", label);
    });

    document.addEventListener("pointerout", function (e) {
      var from = e.target.closest ? e.target.closest(hoverSelector) : null;
      var to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(hoverSelector) : null;
      if (from && !to) {
        cursor.classList.remove("is-hot");
        if (ring) ring.setAttribute("data-label", "");
      }
    });

    document.addEventListener("pointerdown", function () { cursor.classList.add("is-down"); });
    document.addEventListener("pointerup", function () { cursor.classList.remove("is-down"); });
    document.addEventListener("mouseleave", function () { cursor.style.opacity = "0"; });
    document.addEventListener("mouseenter", function () { cursor.style.opacity = ""; });
  }

  /* ----------------------------------------------------------
     magnetic buttons
     ---------------------------------------------------------- */
  if (finePointer && !reduce) {
    $$(".btn").forEach(function (btn) {
      var raf = 0;
      var tx = 0;
      var ty = 0;

      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 14;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 10;
        if (!raf) raf = requestAnimationFrame(apply);
      });

      btn.addEventListener("pointerleave", function () {
        tx = 0;
        ty = 0;
        if (!raf) raf = requestAnimationFrame(apply);
      });

      function apply() {
        raf = 0;
        btn.style.transform = "translate(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px)";
      }
    });
  }

  /* ----------------------------------------------------------
     horizontal rail drag
     ---------------------------------------------------------- */
  var rail = $("#rail");
  if (rail) {
    var down = false;
    var startX = 0;
    var startScroll = 0;
    var moved = 0;

    rail.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      down = true;
      moved = 0;
      startX = e.clientX;
      startScroll = rail.scrollLeft;
      rail.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      rail.scrollLeft = startScroll - dx;
    });

    window.addEventListener("pointerup", function () {
      down = false;
      rail.classList.remove("is-dragging");
    });

    rail.addEventListener("click", function (e) {
      if (moved > 8) {
        e.preventDefault();
        e.stopPropagation();
      }
      moved = 0;
    }, true);
  }

  /* ----------------------------------------------------------
     active nav link
     ---------------------------------------------------------- */
  var navLinks = $$(".nav__links a");
  var sections = navLinks.map(function (a) {
    return document.getElementById(a.getAttribute("href").replace("#", ""));
  }).filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ----------------------------------------------------------
     booking form
     ---------------------------------------------------------- */
  var form = $("#bookForm");
  var status = $("#formStatus");

  function fieldOf(id) {
    var input = document.getElementById(id);
    if (!input) return null;
    return input.closest(".field");
  }

  function setError(id, message) {
    var input = document.getElementById(id);
    var field = fieldOf(id);
    var err = document.querySelector('[data-err-for="' + id + '"]');
    if (field) field.classList.toggle("is-invalid", !!message);
    if (err) err.textContent = message || "";
    if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function setStatus(message, isError) {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", !!isError);
  }

  function validate(payload) {
    var ok = true;
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!payload.name || payload.name.trim().length < 2) {
      setError("f-name", "Informe seu nome.");
      ok = false;
    }
    if (!emailRe.test(payload.email || "")) {
      setError("f-email", "Informe um e-mail válido.");
      ok = false;
    }
    if (!payload.type) {
      setError("f-type", "Selecione o tipo de projeto.");
      ok = false;
    }
    if (!payload.venue || payload.venue.trim().length < 2) {
      setError("f-venue", "Informe o local ou a cidade.");
      ok = false;
    }
    if (!payload.message || payload.message.trim().length < 10) {
      setError("f-msg", "Descreva o briefing com pelo menos 10 caracteres.");
      ok = false;
    }
    return ok;
  }

  function buildText(data) {
    var lines = [
      "TOLK — BOOKING REQUEST",
      "------------------------------",
      "Nome: " + data.name,
      "E-mail: " + data.email,
      "Tipo: " + data.type,
      "Data: " + (data.date || "a definir"),
      "Local: " + data.venue,
      "Orçamento: " + (data.budget || "a definir"),
      "",
      "Briefing:",
      data.message
    ];
    return lines.join("\n");
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  function copyTextSync(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  if (form) {
    $$("input, select, textarea", form).forEach(function (el) {
      el.addEventListener("input", function () {
        if (el.id) setError(el.id, "");
        if (status && status.textContent) setStatus("", false);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // honeypot
      var trap = form.querySelector('[name="company"]');
      if (trap && trap.value) {
        setStatus("Briefing recebido.", false);
        return;
      }

      var data = {
        name: (form.elements.name.value || "").trim(),
        email: (form.elements.email.value || "").trim(),
        type: (form.elements.type.value || "").trim(),
        date: (form.elements.date.value || "").trim(),
        venue: (form.elements.venue.value || "").trim(),
        budget: (form.elements.budget.value || "").trim(),
        message: (form.elements.message.value || "").trim()
      };

      ["f-name", "f-email", "f-type", "f-venue", "f-msg"].forEach(function (id) { setError(id, ""); });

      if (!validate(data)) {
        setStatus("Verifique os campos destacados.", true);
        var firstInvalid = form.querySelector(".is-invalid input, .is-invalid select, .is-invalid textarea");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var submit = form.querySelector('button[type="submit"]');
      var label = submit ? submit.querySelector(".btn__label") : null;
      var text = buildText(data);

      if (cfg.formEndpoint) {
        if (submit) submit.disabled = true;
        if (label) label.textContent = "Enviando...";
        setStatus("Enviando briefing...", false);

        fetch(cfg.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(data)
        })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            setStatus("Briefing enviado. Retorno em breve.", false);
            form.reset();
          })
          .catch(function () {
            setStatus("Falha no envio. Tente novamente ou use a DM oficial.", true);
          })
          .finally(function () {
            if (submit) submit.disabled = false;
            if (label) label.textContent = "Enviar briefing";
          });
        return;
      }

      if (cfg.bookingEmail) {
        var subject = "Booking TOLK — " + data.name + " — " + data.venue;
        window.location.href = "mailto:" + cfg.bookingEmail +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(text);
        setStatus("Cliente de e-mail aberto. Se não abrir, envie para " + cfg.bookingEmail, false);
        return;
      }

      // default flow: copy the brief sync (still inside the gesture) then open the official Instagram DM
      var dmUrl = cfg.instagramDM || "https://ig.me/m/tolklive";
      var copied = copyTextSync(text);
      var dmWindow = window.open(dmUrl, "_blank");
      var blocked = !dmWindow;
      if (dmWindow) {
        try { dmWindow.opener = null; } catch (err) {}
      }
      if (submit) submit.disabled = true;
      if (label) label.textContent = "Abrindo DM...";

      if (copied) {
        setStatus("Briefing copiado. Cole na DM do @tolklive que acabou de abrir.", false);
        if (submit) submit.disabled = false;
        if (label) label.textContent = "Enviar briefing";
        if (blocked) setStatus("Briefing copiado. Abra " + dmUrl + " e cole na DM.", true);
      } else {
        copyText(text)
          .then(function () {
            setStatus("Briefing copiado. Cole na DM do @tolklive.", false);
          })
          .catch(function () {
            setStatus("Não foi possível copiar automaticamente. Abra a DM e envie os dados manualmente.", true);
          })
          .finally(function () {
            if (submit) submit.disabled = false;
            if (label) label.textContent = "Enviar briefing";
            if (blocked) setStatus("Bloqueio de pop-up ativo. Abra " + dmUrl + " manualmente.", true);
          });
      }
    });
  }

  /* ----------------------------------------------------------
     statement + statement scroll hook
     ---------------------------------------------------------- */
  if (words && !reduce) {
    var stTicking = false;
    window.addEventListener("scroll", function () {
      if (stTicking) return;
      stTicking = true;
      requestAnimationFrame(function () {
        updateStatement();
        stTicking = false;
      });
    }, { passive: true });
    updateStatement();
  }

  /* ----------------------------------------------------------
     soft anchor offset via scroll-margin fallback
     ---------------------------------------------------------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", id);
    });
  });
})();
