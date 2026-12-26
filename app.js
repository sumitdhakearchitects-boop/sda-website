(function () {
  "use strict";

  const data = window.SDA_DATA;
  if (!data) return;

  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const pageMode = document.body.dataset.page || "home";
  const pageCategory = document.body.dataset.category || "";

  let activeSlide = 0;
  let slideTimer = null;
  let activeProjectIdx = -1;
  let modalProjects = data.projects || [];

  // Header scroll state (always scrolled on category subpages)
  const header = document.getElementById("site-header");
  if (header && pageMode === "home") {
    window.addEventListener("scroll", () => {
      header.classList.toggle("scrolled", window.scrollY > 40);
    });
  }

  // Hero Slides (Home)
  function initHero() {
    const slidesWrap = document.getElementById("hero-slides");
    const dotsWrap = document.getElementById("hero-dots");
    const capWrap = document.getElementById("hero-slide-caption");
    if (!slidesWrap || !dotsWrap || !capWrap) return;

    const slides = data.heroSlides || [];
    slidesWrap.innerHTML = slides
      .map(
        (s, i) => `
      <div class="hero-slide ${i % 2 === 1 ? "ken-alt" : ""} ${i === 0 ? "active" : ""}" data-slide="${i}">
        <img src="${esc(s.image)}" alt="${esc(s.title)}" style="object-position: ${esc(s.focus || "center 48%")};" />
      </div>`
      )
      .join("");

    dotsWrap.innerHTML = slides
      .map(
        (_, i) =>
          `<button type="button" class="hero-dot ${i === 0 ? "active" : ""}" aria-label="Show slide ${i + 1}" data-slide="${i}"><span class="hero-dot-fill"></span></button>`
      )
      .join("");

    function showSlide(idx) {
      activeSlide = (idx + slides.length) % slides.length;
      slidesWrap.querySelectorAll(".hero-slide").forEach((el, i) => {
        const isTarget = i === activeSlide;
        if (isTarget) {
          el.classList.remove("active");
          void el.offsetWidth;
          el.classList.add("active");
        } else {
          el.classList.remove("active");
        }
      });
      dotsWrap.querySelectorAll(".hero-dot").forEach((el, i) => {
        const isTarget = i === activeSlide;
        if (isTarget) {
          el.classList.remove("active");
          void el.offsetWidth;
          el.classList.add("active");
        } else {
          el.classList.remove("active");
        }
      });
      const cur = slides[activeSlide];
      capWrap.classList.remove("is-changing");
      void capWrap.offsetWidth;
      capWrap.innerHTML = `<span>${esc(cur.title)}</span> ${esc(cur.meta)}`;
      capWrap.classList.add("is-changing");
    }

    const prevBtn = document.getElementById("hero-prev");
    const nextBtn = document.getElementById("hero-next");

    dotsWrap.addEventListener("click", (e) => {
      const btn = e.target.closest(".hero-dot");
      if (!btn) return;
      showSlide(Number(btn.dataset.slide));
      restartTimer();
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        showSlide(activeSlide - 1);
        restartTimer();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        showSlide(activeSlide + 1);
        restartTimer();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.target && e.target.closest("input, textarea, select")) return;
      const modal = document.getElementById("case-modal");
      if (modal && modal.classList.contains("open")) return;
      if (window.scrollY > window.innerHeight * 0.65) return;
      showSlide(e.key === "ArrowRight" ? activeSlide + 1 : activeSlide - 1);
      restartTimer();
    });

    function restartTimer() {
      if (slideTimer) clearInterval(slideTimer);
      slideTimer = setInterval(() => showSlide(activeSlide + 1), 6500);
    }

    const heroEl = slidesWrap.closest(".hero");
    if (heroEl) {
      let touchX = 0;
      let touchY = 0;
      heroEl.addEventListener(
        "touchstart",
        (e) => {
          touchX = e.touches[0].clientX;
          touchY = e.touches[0].clientY;
        },
        { passive: true }
      );
      heroEl.addEventListener(
        "touchend",
        (e) => {
          const dx = e.changedTouches[0].clientX - touchX;
          const dy = e.changedTouches[0].clientY - touchY;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
            showSlide(dx < 0 ? activeSlide + 1 : activeSlide - 1);
            restartTimer();
          }
        },
        { passive: true }
      );
    }

    showSlide(0);
    restartTimer();
  }

  // About Us Section (Home)
  function initAbout() {
    const headingEl = document.getElementById("about-heading");
    if (!headingEl) return;

    const studio = data.studio;
    headingEl.textContent = studio.headline;

    const bioList = Array.isArray(studio.bio) ? studio.bio : [studio.bio];
    document.getElementById("about-bio").innerHTML = bioList
      .map((para) => `<p class="about-bio">${esc(para)}</p>`)
      .join("");

    document.getElementById("metrics-row").innerHTML = studio.metrics
      .map(
        (m) => `
      <div class="metric-stack-row">
        <div class="metric-val tabular">${esc(m.value)}</div>
        <div class="metric-lbl">${esc(m.label)}</div>
      </div>`
      )
      .join("");

    document.getElementById("founders-grid").innerHTML = (studio.founders || [])
      .map(
        (f) => `
      <div class="founder-card">
        <div class="founder-photo-wrap">
          <img src="${esc(f.image)}" alt="${esc(f.name)}" />
        </div>
        <div class="founder-info">
          <div class="founder-role">${esc(f.role)}</div>
          <h4 class="founder-name">${esc(f.name)}</h4>
          <div class="founder-edu">${esc(f.education)}</div>
          <p class="founder-focus">${esc(f.focus)}</p>
        </div>
      </div>`
      )
      .join("");

    document.getElementById("pillars-grid").innerHTML = (studio.pillars || [])
      .map(
        (p) => `
      <div class="pillar-card">
        <div class="pillar-num tabular">${esc(p.num)}</div>
        <h3 class="pillar-title">${esc(p.title)}</h3>
        <p class="pillar-desc">${esc(p.desc)}</p>
      </div>`
      )
      .join("");
  }

  // 4 Lavish Architectural Chapter Spreads (Alternating Overlapping Plaques + Scroll Reveal)
  function initCategoryPortals() {
    const wrap = document.getElementById("category-portals");
    if (!wrap) return;

    const portals = data.homePortals || [];
    wrap.innerHTML = portals
      .map((cat, idx) => {
        const isReversed = idx % 2 === 1;
        return `
      <div class="chapter-spread ${isReversed ? "is-reversed" : ""}">
        <div class="chapter-plaque">
          <div class="chapter-eyebrow">${esc(cat.eyebrow)}</div>
          <h3 class="chapter-title">${esc(cat.title)}</h3>
          <p class="chapter-desc">${esc(cat.subtitle)}</p>
          <a class="chapter-cta" href="${esc(cat.href)}">Explore ${esc(cat.title)} →</a>
        </div>
        <a class="chapter-plate-link" href="${esc(cat.href)}" aria-label="Explore ${esc(cat.title)}">
          <img src="${esc(cat.coverImage)}" alt="${esc(cat.title)}" loading="lazy" />
        </a>
      </div>`;
      })
      .join("");

    const spreads = wrap.querySelectorAll(".chapter-spread");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
              entry.target.classList.add("is-revealed");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02 }
      );
      spreads.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          el.classList.add("is-revealed");
        } else {
          io.observe(el);
        }
      });
    } else {
      spreads.forEach((el) => el.classList.add("is-revealed"));
    }
  }

  // Shared Lookbook Helpers
  function firstSentence(narr) {
    const raw = Array.isArray(narr) ? narr[0] || "" : narr || "";
    const match = raw.match(/^(?:Sq\.Ft\.|Sq\.Mt\.|Ar\.|Dr\.|[^.!?]|\.(?!\s|$))+[.!?](?=\s|$)/);
    return match ? match[0].trim() : raw;
  }

  function renderSpecStamp(specs, dark = false) {
    const cls = dark ? "spec-stamp-cell spec-stamp-dark" : "spec-stamp-cell";
    return specs
      .map(
        (s) => `
      <div class="${cls}">
        <div class="spec-stamp-label">${esc(s.label)}</div>
        <div class="spec-stamp-val tabular">${esc(s.value)}</div>
      </div>`
      )
      .join("");
  }

  function renderSpecStrip(p) {
    return p.specs
      .slice(1)
      .map(
        (s) => `
        <div class="caption-spec-cell">
          <div class="caption-spec-label">${esc(s.label)}</div>
          <div class="caption-spec-val tabular">${esc(s.value)}</div>
        </div>`
      )
      .join("");
  }

  function renderFolioHeader(p, { includeExcerpt = false, showGhostNum = false } = {}) {
    const sampleBadge = p.isSample ? `<span class="sample-pill">Sample Concept</span>` : "";
    return `
      ${showGhostNum ? `<div class="folio-num-ghost tabular">${esc(p.number)}</div>` : ""}
      <div class="caption-eyebrow tabular">
        <span>${esc(p.number)} · ${esc(p.location)}</span>
        ${sampleBadge}
      </div>
      <h2 class="caption-title">${esc(p.name)}</h2>
      <div class="caption-typology">${esc(p.typology)}</div>
      ${includeExcerpt ? `<p class="folio-lead">${esc(firstSentence(p.narrative))}</p>` : ""}`;
  }

  function renderLookbook(items) {
    const feed = document.getElementById("lookbook-feed");
    if (!feed) return;

    let singleSideIdx = 0;
    let dualOffsetIdx = 0;

    function renderMobDualCarousel(p) {
      return `
        <div class="mob-dual-gallery">
          <div class="mob-swipe-track">
            <div class="mob-swipe-slide" data-project="${esc(p.number)}">
              <img src="${esc(p.heroImage)}" alt="${esc(p.name)} Plate I" loading="lazy" />
              <span class="mob-plate-tag tabular">Plate 01 / 02</span>
            </div>
            <div class="mob-swipe-slide" data-project="${esc(p.number)}">
              <img src="${esc(p.secondaryImage)}" alt="${esc(p.name)} Plate II" loading="lazy" />
              <span class="mob-plate-tag tabular">Plate 02 / 02</span>
            </div>
          </div>
          <div class="mob-swipe-hint">
            <span>← Swipe Plates →</span>
            ${p.detailCaption ? `<span class="mob-swipe-cap">${esc(p.detailCaption)}</span>` : ""}
          </div>
        </div>`;
    }

    feed.innerHTML = items
      .map((p, idx) => {
        const isPortrait =
          p.cardLayout === "portrait-diptych" || p.cardLayout === "portrait-diptych-flip";

        if (isPortrait && p.secondaryImage) {
          const portraitBox = `
            <div class="exhibit-frame media-box desktop-plate-only" data-project="${esc(p.number)}">
              <img src="${esc(p.heroImage)}" alt="${esc(p.name)}" loading="lazy" />
            </div>`;
          const rightBox = `
            <div class="diptych-right-stack">
              <div class="exhibit-frame media-box desktop-plate-only" data-project="${esc(p.number)}">
                <img src="${esc(p.secondaryImage)}" alt="${esc(p.name)} detail" loading="lazy" />
              </div>
              <div class="folio-colophon-compact">
                <div class="folio-colophon-top">
                  <div>${renderFolioHeader(p)}</div>
                  <button type="button" class="open-case-btn" data-project="${esc(p.number)}">Case Study →</button>
                </div>
                <div class="caption-specs-grid folio-specs-flat">${renderSpecStrip(p)}</div>
              </div>
            </div>`;
          const cls =
            p.cardLayout === "portrait-diptych-flip"
              ? "visual-portrait-diptych-flip"
              : "visual-portrait-diptych";

          return `
            <article class="project-entry">
              ${renderMobDualCarousel(p)}
              <div class="${cls}">
                ${p.cardLayout === "portrait-diptych-flip" ? rightBox + portraitBox : portraitBox + rightBox}
              </div>
            </article>`;
        }

        if (p.secondaryImage) {
          const isFlipped = dualOffsetIdx % 2 === 1;
          dualOffsetIdx++;
          return `
            <article class="project-entry">
              ${renderMobDualCarousel(p)}
              <div class="exhibit-frame visual-single desktop-plate-only" data-project="${esc(p.number)}">
                <img src="${esc(p.heroImage)}" alt="${esc(p.name)} Plate I" loading="lazy" />
              </div>
              <div class="folio-offset-row ${isFlipped ? "is-flipped" : ""}">
                <div class="folio-plaque-card">
                  ${renderFolioHeader(p, { includeExcerpt: true, showGhostNum: true })}
                  <div class="caption-specs-grid folio-specs-flat">${renderSpecStrip(p)}</div>
                  <div class="folio-plaque-cta">
                    <button type="button" class="open-case-btn" data-project="${esc(p.number)}">Case Study →</button>
                  </div>
                </div>
                <div class="folio-plate-pair desktop-plate-only">
                  <div class="exhibit-frame media-box" data-project="${esc(p.number)}">
                    <img src="${esc(p.secondaryImage)}" alt="${esc(p.name)} Plate II" loading="lazy" />
                  </div>
                  ${p.detailCaption ? `<div class="folio-plate-caption">${esc(p.detailCaption)}</div>` : ""}
                </div>
              </div>
            </article>`;
        }

        if (idx === 0) {
          return `
            <article class="project-entry">
              <div class="exhibit-frame visual-single" data-project="${esc(p.number)}">
                <img src="${esc(p.heroImage)}" alt="${esc(p.name)}" loading="lazy" />
              </div>
              <div class="caption-bar">
                <div class="caption-id">${renderFolioHeader(p)}</div>
                <div class="caption-specs-grid">${renderSpecStrip(p)}</div>
                <div class="caption-cta-wrap">
                  <button type="button" class="open-case-btn" data-project="${esc(p.number)}">Case Study →</button>
                </div>
              </div>
            </article>`;
        }

        const flipSide = singleSideIdx % 2 === 1;
        singleSideIdx++;
        return `
          <article class="project-entry">
            <div class="folio-asymmetric-stage ${flipSide ? "is-flipped" : ""}">
              <div class="exhibit-frame visual-single" data-project="${esc(p.number)}">
                <img src="${esc(p.heroImage)}" alt="${esc(p.name)}" loading="lazy" />
              </div>
              <aside class="folio-side-placard">
                ${renderFolioHeader(p, { includeExcerpt: true, showGhostNum: true })}
                <div class="folio-vertical-specs">${renderSpecStrip(p)}</div>
                <div class="folio-plaque-cta">
                  <button type="button" class="open-case-btn" data-project="${esc(p.number)}">Case Study →</button>
                </div>
              </aside>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderComingSoon(cat) {
    const feed = document.getElementById("lookbook-feed");
    if (!feed) return;

    const note =
      cat.key === "bungalow"
        ? "Our portfolio of private bungalows and courtyard homes is currently being prepared for publication. Our residential & commercial developments are open to explore now, and private bungalow plates can be shared on request."
        : "Our portfolio of bespoke interior architecture and arrival spaces is currently being prepared for publication. Our residential & commercial developments are open to explore now, and interior portfolio plates can be shared on request.";

    feed.innerHTML = `
      <section class="coming-soon-stage" aria-live="polite">
        <div class="coming-soon-inner">
          <div class="eyebrow eyebrow-light">Archive in Preparation · ${esc(cat.title)}</div>
          <h2 class="coming-soon-title">Coming Soon.</h2>
          <p class="coming-soon-desc">${esc(note)}</p>
          <div class="coming-soon-actions">
            <a class="coming-soon-btn-primary" href="developments.html">Explore Residential &amp; Commercial Works →</a>
            <a class="coming-soon-btn-secondary" href="index.html#studio">Request Private Portfolio Preview</a>
          </div>
        </div>
      </section>`;
  }

  // Dedicated Category Page Boot
  function initCategoryPage() {
    const heroEl = document.getElementById("cat-hero");
    const switcherEl = document.getElementById("cat-switcher");
    if (!heroEl || !switcherEl) return;

    const categories = data.categories || [];
    const currentCat = categories.find((c) => c.key === pageCategory) || categories[0];
    const isComingSoon = Boolean(currentCat.comingSoon);
    const items = isComingSoon ? [] : data.projects.filter((p) => p.category === currentCat.key);
    modalProjects = items;

    const countLabel = isComingSoon
      ? "Portfolio Preparing · Coming Soon"
      : `${String(items.length).padStart(2, "0")} Architectural ${items.length === 1 ? "Study" : "Projects"}`;

    heroEl.innerHTML = `
      <img class="cat-hero-bg" src="${esc(currentCat.coverImage)}" alt="${esc(currentCat.title)}" />
      <div class="cat-hero-scrim"></div>
      <div class="container cat-hero-inner">
        <a class="cat-back-link" href="index.html#works">← Return to Portfolio Chapters</a>
        <div class="eyebrow eyebrow-light" style="margin-bottom:10px;">${isComingSoon ? "Practice Archive" : "Studio Portfolio"}</div>
        <h1 class="cat-hero-title">${esc(currentCat.title)}</h1>
        <div class="cat-hero-foot">
          <p class="cat-hero-sub">${esc(currentCat.subtitle)}</p>
          <div class="cat-hero-folio tabular">
            <span class="folio-count">${esc(countLabel)}</span>
            <span class="folio-region">Pune &amp; Nashik</span>
          </div>
        </div>
      </div>`;

    switcherEl.innerHTML = `
      <div class="container cat-switcher-inner">
        <a class="cat-switcher-home" href="index.html#works">← All Chapters</a>
        <nav class="cat-switcher-links" aria-label="Category Chapters">
          ${categories
            .map(
              (c) =>
                `<a class="cat-switch-tab ${c.key === currentCat.key ? "active" : ""}" href="${esc(c.href)}">${esc(c.title)}</a>`
            )
            .join("")}
        </nav>
      </div>`;

    if (isComingSoon) {
      renderComingSoon(currentCat);
    } else {
      renderLookbook(items);
    }
  }

  // Studio Presence Band, Inquiry Form & Shared Footer
  function initStudioAndFooter() {
    const studio = data.studio;
    const contact = studio.contact;

    const processEl = document.getElementById("process-list");
    if (processEl) {
      processEl.innerHTML = studio.process
        .map(
          (step) => `
        <div class="process-compact-item">
          <div class="process-compact-num tabular">PHASE ${esc(step.num)}</div>
          <div class="process-compact-title">${esc(step.title)}</div>
          <p class="process-compact-desc">${esc(step.desc)}</p>
        </div>`
        )
        .join("");
    }

    const connectEl = document.getElementById("footer-connect");
    if (connectEl) {
      connectEl.innerHTML = `
        <a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>
        <a href="tel:${esc(contact.phone.replace(/\s+/g, ""))}">${esc(contact.phone)}</a>
        <span>${esc(contact.address)}</span>`;
    }

    const form = document.getElementById("inquiry-form");
    const statusEl = document.getElementById("inq-status");
    if (form && statusEl) {
      const submitBtn = form.querySelector(".inquiry-submit-btn");
      let lastSubmitAt = 0;
      const cleanInqField = (val, maxLen, stripFormula) => {
        let out = String(val ?? "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLen);
        if (stripFormula && /^[=+\-@]/.test(out)) out = "'" + out;
        return out;
      };
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = cleanInqField(document.getElementById("inq-name").value, 120, true);
        const email = cleanInqField(document.getElementById("inq-email").value, 160, false);
        const phone = cleanInqField(document.getElementById("inq-phone").value, 32, false);
        const location = cleanInqField(document.getElementById("inq-location").value, 120, true);
        const message = cleanInqField(document.getElementById("inq-message").value, 2500, true);
        const websiteEl = document.getElementById("inq-website");
        const website = websiteEl ? websiteEl.value.trim() : "";

        if (website) {
          form.reset();
          statusEl.className = "inq-status success";
          statusEl.textContent = "Thank you — your inquiry has been sent.";
          return;
        }

        if (Date.now() - lastSubmitAt < 8000) {
          statusEl.className = "inq-status error";
          statusEl.textContent = "Please wait a few seconds before sending another inquiry.";
          return;
        }

        if (!name || !email || !message) {
          statusEl.className = "inq-status error";
          statusEl.textContent = "Please fill in your name, email, and project brief.";
          return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          statusEl.className = "inq-status error";
          statusEl.textContent = "Please enter a valid email address.";
          return;
        }

        const lines = [
          `Project Inquiry - Sumit Dhake Architects`,
          `Name: ${name}`,
          `Email: ${email}`,
          phone ? `Phone: ${phone}` : null,
          location ? `Site Location: ${location}` : null,
          `Brief: ${message}`,
        ].filter(Boolean);

        const briefText = lines.join("\n");
        const mailSubject = encodeURIComponent(`Project Inquiry${location ? " - " + location : ""} (${name})`);
        const mailBody = encodeURIComponent(briefText);
        const mailHref = `mailto:${contact.email}?subject=${mailSubject}&body=${mailBody}`;

        const endpoint = contact.inquiryEndpoint;
        if (!endpoint) {
          statusEl.className = "inq-status";
          statusEl.innerHTML = `
            <div>Inquiry brief prepared for <strong>${esc(name)}</strong>.</div>
            <div class="inq-status-actions">
              <a class="inq-alt-link" href="${esc(mailHref)}">Open Email Draft ↗</a>
            </div>`;
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Sending Inquiry…";
        }
        statusEl.className = "inq-status";
        statusEl.textContent = "Submitting your inquiry…";

        try {
          const resp = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ name, email, phone, location, message, website }),
          });
          const result = await resp.json().catch(() => ({}));
          if (resp.ok && result && result.ok) {
            lastSubmitAt = Date.now();
            form.reset();
            statusEl.className = "inq-status success";
            statusEl.innerHTML = `Thank you, <strong>${esc(name)}</strong>. Your inquiry has been received by Sumit Dhake Architects.`;
          } else {
            throw new Error((result && result.error) || "Submission failed");
          }
        } catch (_) {
          statusEl.className = "inq-status error";
          statusEl.innerHTML = `
            <div>Could not submit directly right now. You can send the prepared brief via email:</div>
            <div class="inq-status-actions">
              <a class="inq-alt-link" href="${esc(mailHref)}">Open Email Draft ↗</a>
            </div>`;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Send Inquiry →";
          }
        }
      });
    }
  }

  // Case Study Modal Reader
  const modal = document.getElementById("case-modal");
  function openCaseByNumber(num) {
    const idx = modalProjects.findIndex((p) => p.number === num);
    if (idx === -1) return;
    openCase(idx);
  }

  function openCase(idx) {
    const projects = modalProjects;
    if (!projects.length) return;
    activeProjectIdx = (idx + projects.length) % projects.length;
    const p = projects[activeProjectIdx];
    const prevP = projects[(activeProjectIdx - 1 + projects.length) % projects.length];
    const nextP = projects[(activeProjectIdx + 1) % projects.length];

    document.getElementById("case-counter").textContent = `CASE DOSSIER · ${String(activeProjectIdx + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`;

    const eyebrowText = `${p.categoryLabel}${p.isSample ? " · SAMPLE CONCEPT" : ""}`;
    const narrList = Array.isArray(p.narrative) ? p.narrative : [p.narrative];
    const narrHtml = narrList.map((para) => `<p class="entry-narrative">${esc(para)}</p>`).join("");
    const darkSpecCellsHtml = renderSpecStamp(p.specs, true);
    const isPortraitHero = p.cardLayout === "portrait-diptych" || p.cardLayout === "portrait-diptych-flip";

    let heroStageHtml = "";
    if (isPortraitHero) {
      heroStageHtml = `
        <section class="case-hero-banner">
          <div class="container case-portrait-stage">
            <div class="case-hero-plate-frame case-portrait-frame">
              <img src="${esc(p.heroImage)}" alt="${esc(p.name)} Plate I" />
            </div>
            <div class="case-portrait-meta">
              <div class="eyebrow eyebrow-light">${esc(eyebrowText)}</div>
              <h2 id="case-title" class="case-title-light">${esc(p.name)}</h2>
              <div class="entry-typology-light">${esc(p.typology)} · ${esc(p.location)}</div>
              <div class="case-spec-ribbon case-spec-ribbon-dark">${darkSpecCellsHtml}</div>
              <p class="case-hero-lead">${esc(firstSentence(p.narrative))}</p>
            </div>
          </div>
        </section>`;
    } else {
      heroStageHtml = `
        <section class="case-hero-banner">
          <div class="container">
            <div class="case-top-ribbon">
              <div>
                <div class="eyebrow eyebrow-light">${esc(eyebrowText)}</div>
                <h2 id="case-title" class="case-title-light">${esc(p.name)}</h2>
                <div class="entry-typology-light">${esc(p.typology)} · ${esc(p.location)}</div>
              </div>
              <div class="case-spec-ribbon case-spec-ribbon-dark">${darkSpecCellsHtml}</div>
            </div>
            <div class="case-hero-plate-frame">
              <img src="${esc(p.heroImage)}" alt="${esc(p.name)} Plate I" />
            </div>
          </div>
        </section>`;
    }

    let dossierHtml = "";
    if (p.secondaryImage) {
      dossierHtml = `
        <div class="case-dual-row">
          <div>
            <div class="folio-num-ghost tabular">${esc(p.number)}</div>
            <div class="eyebrow" style="margin-bottom:8px;">Architectural Brief</div>
            <h3 class="case-essay-label" style="margin-top:0; margin-bottom:18px;">Design &amp; Site Strategy</h3>
            ${narrHtml}
          </div>
          <div>
            <div class="exhibit-frame case-plate-sub">
              <img src="${esc(p.secondaryImage)}" alt="${esc(p.name)} Plate II" />
            </div>
            ${p.detailCaption ? `<p class="case-caption">${esc(p.detailCaption)}</p>` : ""}
          </div>
        </div>
        ${
          Array.isArray(p.extraPlates) && p.extraPlates.length
            ? `<div class="case-extra-grid">
                ${p.extraPlates
                  .map(
                    (ep, eIdx) => `
                  <figure class="case-extra-item">
                    <div class="exhibit-frame case-plate-sub">
                      <img src="${esc(ep.image)}" alt="${esc(ep.caption || `${p.name} Plate ${eIdx + 3}`)}" loading="lazy" />
                    </div>
                    ${ep.caption ? `<figcaption class="case-caption">${esc(ep.caption)}</figcaption>` : ""}
                  </figure>`
                  )
                  .join("")}
              </div>`
            : ""
        }`;
    } else {
      dossierHtml = `
        <div class="case-essay-row">
          <div>
            <div class="folio-num-ghost tabular">${esc(p.number)}</div>
            <div class="eyebrow">Architectural Brief</div>
            <h3 class="case-essay-label">Design &amp; Site Strategy</h3>
            <p class="case-side-note">${esc(p.typology)} · ${esc(p.location)}</p>
          </div>
          <div class="case-essay-cols">
            ${narrHtml}
          </div>
        </div>
        ${p.detailCaption ? `<p class="case-caption" style="margin-top:22px;">${esc(p.detailCaption)}</p>` : ""}`;
    }

    const navHtml =
      projects.length > 1
        ? `
      <div class="case-bottom-nav">
        <button type="button" class="case-nav-card" id="case-bottom-prev">
          <span class="case-nav-dir">← Previous Dossier</span>
          <span class="case-nav-name">${esc(prevP.number)} · ${esc(prevP.name)}</span>
          <span class="case-nav-loc">${esc(prevP.location)}</span>
        </button>
        <button type="button" class="case-nav-card is-next" id="case-bottom-next">
          <span class="case-nav-dir">Next Dossier →</span>
          <span class="case-nav-name">${esc(nextP.number)} · ${esc(nextP.name)}</span>
          <span class="case-nav-loc">${esc(nextP.location)}</span>
        </button>
      </div>`
        : "";

    const contentHtml = `
      ${heroStageHtml}
      <section class="case-dossier-body section-stone">
        <div class="container">
          ${dossierHtml}
          ${navHtml}
        </div>
      </section>`;

    const caseBody = document.getElementById("case-body");
    caseBody.className = "case-body-shell";
    caseBody.innerHTML = contentHtml;

    const bPrev = document.getElementById("case-bottom-prev");
    const bNext = document.getElementById("case-bottom-next");
    if (bPrev) bPrev.addEventListener("click", (e) => { e.stopPropagation(); openCase(activeProjectIdx - 1); });
    if (bNext) bNext.addEventListener("click", (e) => { e.stopPropagation(); openCase(activeProjectIdx + 1); });

    modal.classList.add("open");
    modal.scrollTop = 0;
    document.body.style.overflow = "hidden";
  }

  function closeCase() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
    activeProjectIdx = -1;
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-project]");
    if (trigger) {
      openCaseByNumber(trigger.dataset.project);
    }
  });

  if (modal) {
    document.getElementById("case-close").addEventListener("click", (e) => {
      e.stopPropagation();
      closeCase();
    });
    document.getElementById("case-prev").addEventListener("click", (e) => {
      e.stopPropagation();
      if (activeProjectIdx >= 0) openCase(activeProjectIdx - 1);
    });
    document.getElementById("case-next").addEventListener("click", (e) => {
      e.stopPropagation();
      if (activeProjectIdx >= 0) openCase(activeProjectIdx + 1);
    });
  }

  window.addEventListener("keydown", (e) => {
    if (activeProjectIdx < 0) return;
    if (e.key === "Escape") closeCase();
    else if (e.key === "ArrowLeft") openCase(activeProjectIdx - 1);
    else if (e.key === "ArrowRight") openCase(activeProjectIdx + 1);
  });

  // Dual Aperture & Tapered Architectural Ink-Trace Cursor (Desktop Fine Pointer)
  function initCursor() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const cursor = document.getElementById("sda-cursor");
    if (!cursor) return;

    const core = cursor.querySelector(".cursor-core");
    const ring = cursor.querySelector(".cursor-ring");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const trailCanvas = document.createElement("canvas");
    trailCanvas.id = "sda-cursor-trail";
    trailCanvas.className = "sda-cursor-trail";
    trailCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(trailCanvas);
    const ctx = trailCanvas.getContext("2d");

    function resizeTrail() {
      const dpr = window.devicePixelRatio || 1;
      trailCanvas.width = window.innerWidth * dpr;
      trailCanvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resizeTrail);
    resizeTrail();

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = null;
    let isOnLight = false;
    const points = [];

    document.body.classList.add("has-custom-cursor");

    function updateContext(target) {
      if (!target || !(target instanceof Element)) return;

      const isInput = Boolean(target.closest("input, textarea, select"));
      cursor.classList.toggle("hidden-input", isInput);

      isOnLight = Boolean(
        target.closest(".section-stone") &&
          !target.closest(".cat-switcher-band, .case-hero-banner, .case-modal-bar, .exhibit-frame")
      );
      cursor.classList.toggle("on-light", isOnLight);

      const projectFrame = target.closest(
        ".media-box, .visual-single, .chapter-plate-link, .case-hero-plate-frame, .mob-swipe-slide"
      );
      const interactive = target.closest("a, button, .open-case-btn");
      const textArea = target.closest(
        ".about-bio, .entry-narrative, .pillar-desc, .founder-focus, .chapter-desc, .folio-lead, .hero-title"
      );

      cursor.classList.remove("mode-view", "mode-link", "mode-text");
      if (projectFrame) {
        cursor.classList.add("mode-view");
      } else if (interactive) {
        cursor.classList.add("mode-link");
      } else if (textArea) {
        cursor.classList.add("mode-text");
      }
    }

    function tick() {
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      const now = performance.now();
      ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);

      while (points.length && now - points[0].t > 420) {
        points.shift();
      }

      if (!reduceMotion && points.length > 2) {
        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const age = (now - p1.t) / 420;
          const alpha = Math.max(0, (1 - age) * 0.36);
          const width = Math.max(0.4, (1 - age) * 1.8);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = p1.light
            ? `rgba(122, 85, 40, ${alpha})`
            : `rgba(200, 173, 127, ${alpha})`;
          ctx.lineWidth = width;
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }

      const ringMoving = Math.abs(mouseX - ringX) > 0.2 || Math.abs(mouseY - ringY) > 0.2;
      if (ringMoving || points.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ringX = mouseX;
        ringY = mouseY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
        rafId = null;
      }
    }

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      core.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      if (!cursor.classList.contains("visible")) {
        ringX = mouseX;
        ringY = mouseY;
        cursor.classList.add("visible");
      }
      updateContext(e.target);
      if (!reduceMotion && !cursor.classList.contains("hidden-input")) {
        points.push({ x: mouseX, y: mouseY, t: performance.now(), light: isOnLight });
      }
      if (!rafId) rafId = requestAnimationFrame(tick);
    });

    document.addEventListener("mouseleave", () => cursor.classList.remove("visible"));
    window.addEventListener("mousedown", () => cursor.classList.add("is-down"));
    window.addEventListener("mouseup", () => cursor.classList.remove("is-down"));
  }

  // Mobile Architectural Drawer Navigation (<= 680px)
  function initMobileMenu() {
    const headerEl = document.getElementById("site-header");
    if (!headerEl) return;

    const menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.className = "mob-menu-btn";
    menuBtn.setAttribute("aria-label", "Open Menu");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.innerHTML = `<span class="mob-menu-lbl">Menu</span><span class="mob-menu-bars"><span></span><span></span></span>`;
    headerEl.appendChild(menuBtn);

    const homePrefix = pageMode === "home" ? "" : "index.html";
    const contact = data.studio.contact;
    const telHref = `tel:${contact.phone.replace(/\s+/g, "")}`;

    const drawer = document.createElement("div");
    drawer.id = "mobile-drawer";
    drawer.className = "mobile-drawer";
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `
      <div class="mob-drawer-top">
        <span class="eyebrow eyebrow-light">Navigation</span>
        <button type="button" class="mob-close-btn" aria-label="Close Menu">Close ✕</button>
      </div>
      <nav class="mob-drawer-links" aria-label="Mobile Navigation">
        <a href="${homePrefix}#top"><span class="mob-num tabular">01</span><span>Home</span></a>
        <a href="${homePrefix}#about"><span class="mob-num tabular">02</span><span>About Us</span></a>
        <a href="developments.html"><span class="mob-num tabular">03</span><span>Residential &amp; Commercial</span></a>
        <a href="bungalows.html"><span class="mob-num tabular">04</span><span>Bungalows &amp; Houses</span></a>
        <a href="interiors.html"><span class="mob-num tabular">05</span><span>Interiors</span></a>
        <a href="hospitality.html"><span class="mob-num tabular">06</span><span>Hospitality &amp; Institutional</span></a>
        <a href="${homePrefix}#studio"><span class="mob-num tabular">07</span><span>Project Inquiry</span></a>
      </nav>
      <div class="mob-drawer-foot">
        <a href="${esc(telHref)}">${esc(contact.phone)}</a>
        <a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>
        <span>${esc(contact.address)}</span>
      </div>`;
    document.body.appendChild(drawer);

    function setOpen(open) {
      drawer.classList.toggle("open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    }

    menuBtn.addEventListener("click", () => setOpen(true));
    drawer.querySelector(".mob-close-btn").addEventListener("click", () => setOpen(false));
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("open")) setOpen(false);
    });
  }

  // Boot
  if (pageMode === "home") {
    initHero();
    initAbout();
    initCategoryPortals();
  } else if (pageMode === "category") {
    initCategoryPage();
  }

  initStudioAndFooter();
  initMobileMenu();
  initCursor();
})();
