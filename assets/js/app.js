/* ==========================================================================
   Jingtang Chen — Content-Driven Homepage Renderer
   Reads window.SITE_CONTENT (compiled from content/*.yaml + content/blogs/*.md)
   ========================================================================== */

(function () {
  const S = {
    lang: "en",
    pubFilter: "all",
    blogTag: "all",
    newsExpanded: false
  };

  function ui(key, vars) {
    const dict = (window.UI_LABELS && window.UI_LABELS[S.lang]) || {};
    const fallback = (window.UI_LABELS && window.UI_LABELS.en) || {};
    let str = dict[key] !== undefined ? dict[key] : (fallback[key] !== undefined ? fallback[key] : key);
    if (vars) {
      Object.keys(vars).forEach(k => {
        str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(vars[k]));
      });
    }
    return str;
  }

  // Smart bilingual fallback: accepts either plain string or { en, zh }
  function pick(val) {
    if (val === null || val === undefined) return "";
    if (typeof val === "string" || typeof val === "number") return String(val);
    if (typeof val === "object") {
      return val[S.lang] || val.en || val.zh || "";
    }
    return "";
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isExternal(url) {
    return /^https?:\/\//i.test(String(url || "").trim());
  }

  function linkAttrs(url) {
    return isExternal(url) ? ' target="_blank" rel="noopener noreferrer"' : "";
  }

  function iconSvg(name) {
    switch (name) {
      case "mail":
        return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>';
      case "github":
        return '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.11.79-.25.79-.55v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.96 10.96 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>';
      case "globe":
        return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';
      case "link":
        return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
      default:
        return "";
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  async function copyText(str, msg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(str);
      } else {
        const ta = document.createElement("textarea");
        ta.value = str;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(msg || ui("pub.copied"));
    } catch (_) {
      showToast("Copy unavailable — please select text manually.");
    }
  }

  function renderHeaderAndFooter(C) {
    const site = (C.profile && C.profile.site) || {};
    const sections = (C.profile && C.profile.sections) || {};

    const bAvatar = document.getElementById("brandAvatar");
    const bName = document.getElementById("brandName");
    if (bAvatar && site.brand_initials) bAvatar.textContent = site.brand_initials;
    if (bName && site.brand_name) bName.textContent = site.brand_name;

    const navOrder = [
      { id: "about", key: "nav.about", always: true },
      { id: "news", key: "nav.news", toggle: "news" },
      { id: "experience", key: "nav.experience", toggle: "experience" },
      { id: "research", key: "nav.research", toggle: "research" },
      { id: "publications", key: "nav.publications", toggle: "publications" },
      { id: "blogs", key: "nav.blogs", toggle: "blogs" },
      { id: "honors", key: "nav.honors", toggle: "honors" },
      { id: "background", key: "nav.background", toggle: "background" }
    ];

    const visibleNav = navOrder.filter(item => item.always || sections[item.toggle] !== false);

    // Toggle section visibility
    navOrder.forEach(item => {
      if (item.toggle) {
        const sec = document.getElementById(item.id);
        if (sec) sec.hidden = sections[item.toggle] === false;
      }
    });

    const topNav = document.getElementById("topNav");
    const mobileNav = document.getElementById("mobileNav");
    if (topNav) {
      topNav.innerHTML = visibleNav.map((it, idx) =>
        `<a href="#${it.id}" class="nav-link${idx === 0 ? " is-active" : ""}" data-nav="${it.id}">${esc(ui(it.key))}</a>`
      ).join("");
    }
    if (mobileNav) {
      mobileNav.innerHTML = visibleNav.map(it =>
        `<a href="#${it.id}">${esc(ui(it.key))}</a>`
      ).join("");
      mobileNav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
        mobileNav.hidden = true;
        const mBtn = document.getElementById("mobileMenuBtn");
        if (mBtn) mBtn.setAttribute("aria-expanded", "false");
      }));
    }

    const fCopy = document.getElementById("footerCopy");
    const fLinks = document.getElementById("footerLinks");
    if (fCopy) fCopy.textContent = pick(site.footer_note);
    if (fLinks) {
      fLinks.innerHTML = (site.footer_links || []).map(lk =>
        `<a href="${esc(lk.url)}"${linkAttrs(lk.url)}>${esc(pick(lk.label))}</a>`
      ).join("");
    }
  }

  function renderHero(C) {
    const hero = (C.profile && C.profile.hero) || {};
    const highlights = (C.profile && C.profile.highlights) || [];
    const el = document.getElementById("heroCard");
    if (!el) return;

    const biosHtml = (hero.bios || []).map(b => `<p>${pick(b)}</p>`).join("");
    const actionsHtml = (hero.actions || []).map(act => `
      <a href="${esc(act.url)}"${linkAttrs(act.url)} class="btn ${act.primary ? "btn-primary" : "btn-secondary"}">
        ${iconSvg(act.icon)}
        <span>${esc(pick(act.label))}</span>
      </a>
    `).join("");

    const hiHtml = highlights.map(h => `
      <a href="${esc(h.href || "#")}" class="hi-card">
        <div class="hi-top">
          <span class="hi-k">${esc(pick(h.kicker))}</span>
          <span class="hi-badge hi-badge--${esc(h.badge_color || "blue")}">${esc(pick(h.badge))}</span>
        </div>
        <div class="hi-v">${esc(pick(h.value))}</div>
        <div class="hi-s">${esc(pick(h.sub))}</div>
      </a>
    `).join("");

    el.innerHTML = `
      <div class="hero-main">
        <div class="hero-portrait-col">
          <div class="portrait-frame">
            <img src="${esc(hero.portrait || "./assets/img/portrait.jpg")}" alt="${esc(hero.portrait_alt || hero.name_en || "")}" width="240" height="320" fetchpriority="high" />
          </div>
          <div class="portrait-location">${esc(pick(hero.location))}</div>
        </div>
        <div class="hero-info-col">
          <div class="status-pill">
            <span class="status-dot" aria-hidden="true"></span>
            <span>${esc(pick(hero.status))}</span>
          </div>
          <h1 class="hero-name">
            <span>${esc(hero.name_en || "")}</span>
            ${hero.name_zh ? `<span class="hero-name-zh">${esc(hero.name_zh)}</span>` : ""}
          </h1>
          <p class="hero-tagline">${esc(pick(hero.tagline))}</p>
          <div class="hero-bio">${biosHtml}</div>
          <div class="hero-actions">${actionsHtml}</div>
        </div>
      </div>
      ${highlights.length ? `<div class="highlights-grid">${hiHtml}</div>` : ""}
    `;
  }

  function renderNews(C) {
    const data = C.news || {};
    const items = data.items || [];
    const el = document.getElementById("newsContent");
    if (!el) return;

    const limit = Number(data.default_visible) || 5;
    const shown = S.newsExpanded ? items : items.slice(0, limit);
    const hasMore = items.length > limit;

    const rowsHtml = shown.map(item => `
      <li class="news-row">
        <div class="news-meta">
          <time class="news-date">${esc(item.date || "")}</time>
          ${item.tag ? `<span class="news-tag hi-badge--${esc(item.color || "blue")}">${esc(pick(item.tag))}</span>` : ""}
        </div>
        <div class="news-text">${pick(item.text)}</div>
      </li>
    `).join("");

    el.innerHTML = `
      <div class="news-card">
        <div class="news-card-head">
          <div>
            <h2 class="news-title">${esc(pick(data.title))}</h2>
            ${data.subtitle ? `<p class="news-sub">${esc(pick(data.subtitle))}</p>` : ""}
          </div>
          ${hasMore ? `
            <button type="button" class="news-toggle-btn" id="newsToggleBtn">
              ${esc(S.newsExpanded ? ui("news.showLess") : ui("news.showAll", { n: items.length }))}
            </button>
          ` : ""}
        </div>
        <ul class="news-list">${rowsHtml}</ul>
      </div>
    `;

    const btn = document.getElementById("newsToggleBtn");
    if (btn) {
      btn.addEventListener("click", () => {
        S.newsExpanded = !S.newsExpanded;
        renderNews(C);
      });
    }
  }

  function renderExperience(C) {
    const data = C.experience || {};
    const el = document.getElementById("experienceContent");
    if (!el) return;

    const orgsHtml = (data.organizations || []).map(org => {
      const tagsHtml = (org.tags || []).map(t => `<span class="chip">${esc(t)}</span>`).join("");
      const projsHtml = (org.projects || []).map(proj => {
        const kpisHtml = (proj.kpis && proj.kpis.length) ? `
          <div class="kpi-pills${proj.kpis.length === 3 ? " kpi-pills--3" : ""}">
            ${proj.kpis.map(k => `<div class="kpi-pill"><strong>${esc(k.value)}</strong><span>${esc(pick(k.label))}</span></div>`).join("")}
          </div>
        ` : "";

        const archHtml = (proj.arch_pills && proj.arch_pills.length) ? `
          <div class="arch-pills">
            ${proj.arch_pills.map(a => `<span class="arch-pill">${esc(pick(a))}</span>`).join("")}
          </div>
        ` : "";

        const bulletsHtml = (proj.bullets || []).map(b => `<li>${pick(b)}</li>`).join("");

        return `
          <article class="card card--feature">
            <div class="card-head-row">
              <span class="tag tag--${esc(proj.tag_color || "blue")}">${esc(pick(proj.tag))}</span>
            </div>
            <h3 class="card-title">${esc(pick(proj.title))}</h3>
            <p class="card-lead">${pick(proj.summary)}</p>
            ${kpisHtml}
            ${archHtml}
            <ul class="detail-list">${bulletsHtml}</ul>
          </article>
        `;
      }).join("");

      return `
        <div class="org-block">
          <div class="org-banner">
            <div class="org-banner-left">
              <div class="org-mark org-mark--${esc(org.mark_style || "bosch")}" aria-hidden="true">${esc(org.mark || "•")}</div>
              <div>
                <h3 class="org-name">${esc(pick(org.name))}</h3>
                <p class="org-role">${esc(pick(org.role))}</p>
              </div>
            </div>
            <div class="org-tags">${tagsHtml}</div>
          </div>
          <div class="two-col-cards">${projsHtml}</div>
        </div>
      `;
    }).join("");

    el.innerHTML = `
      <div class="section-head">
        <div>
          <h2 class="section-title">${esc(pick(data.title))}</h2>
          <p class="section-sub">${esc(pick(data.subtitle))}</p>
        </div>
        ${data.period ? `<span class="date-pill">${esc(pick(data.period))}</span>` : ""}
      </div>
      ${orgsHtml}
    `;
  }

  function renderResearch(C) {
    const data = C.research || {};
    const el = document.getElementById("researchContent");
    if (!el) return;

    const spotlightsHtml = (data.spotlights || []).map(sp => {
      const kpisHtml = (sp.kpis && sp.kpis.length) ? `
        <div class="kpi-pills kpi-pills--3">
          ${sp.kpis.map(k => `<div class="kpi-pill"><strong>${esc(k.value)}</strong><span>${esc(pick(k.label))}</span></div>`).join("")}
        </div>
      ` : "";
      const bulletsHtml = (sp.bullets || []).map(b => `<li>${pick(b)}</li>`).join("");
      const actionsHtml = (sp.actions || []).map(a =>
        `<a href="${esc(a.url)}"${linkAttrs(a.url)} class="btn ${a.primary ? "btn-primary" : "btn-secondary"}">${esc(pick(a.label))}</a>`
      ).join("");
      const mediaHtml = sp.media ? `
        <div class="spotlight-media">
          <a href="${esc(sp.media.url || "#")}"${linkAttrs(sp.media.url || "#")} class="media-card" aria-label="${esc(sp.media.alt || sp.heading || "")}">
            <img src="${esc(sp.media.image)}" alt="${esc(sp.media.alt || "")}" loading="lazy" />
            <div class="media-footer">
              <span>${esc(pick(sp.media.caption))}</span>
              ${sp.media.cta ? `<span class="media-cta">${esc(pick(sp.media.cta))}</span>` : ""}
            </div>
          </a>
        </div>
      ` : "";

      return `
        <article class="card spotlight-card">
          <div class="spotlight-grid">
            <div class="spotlight-copy">
              <div class="spotlight-meta">
                <span class="tag tag--${esc(sp.tag_color || "blue")}">${esc(pick(sp.tag))}</span>
                ${sp.dates ? `<span class="meta-date">${esc(pick(sp.dates))}</span>` : ""}
              </div>
              ${sp.advisors ? `<p class="advisor-note">${pick(sp.advisors)}</p>` : ""}
              <h3 class="spotlight-heading">${esc(pick(sp.heading))}</h3>
              <p class="card-lead">${pick(sp.summary)}</p>
              ${kpisHtml}
              <ul class="detail-list">${bulletsHtml}</ul>
              ${actionsHtml ? `<div class="spotlight-actions">${actionsHtml}</div>` : ""}
            </div>
            ${mediaHtml}
          </div>
        </article>
      `;
    }).join("");

    const labsHtml = (data.labs || []).map(lab => `
      <article class="card rlid-card">
        <div class="rlid-head">
          <div>
            <div class="spotlight-meta">
              <span class="tag tag--${esc(lab.tag_color || "emerald")}">${esc(pick(lab.tag))}</span>
              ${lab.dates ? `<span class="meta-date">${esc(pick(lab.dates))}</span>` : ""}
            </div>
            ${lab.advisors ? `<p class="advisor-note">${pick(lab.advisors)}</p>` : ""}
          </div>
          <div class="org-tags">${(lab.chips || []).map(ch => `<span class="chip">${esc(ch)}</span>`).join("")}</div>
        </div>
        <div class="rlid-grid">
          ${(lab.projects || []).map(p => `
            <div class="mini-item">
              <strong>${esc(pick(p.title))}</strong>
              <p>${pick(p.desc)}</p>
            </div>
          `).join("")}
        </div>
      </article>
    `).join("");

    el.innerHTML = `
      <div class="section-head">
        <div>
          <h2 class="section-title">${esc(pick(data.title))}</h2>
          <p class="section-sub">${esc(pick(data.subtitle))}</p>
        </div>
        ${data.period ? `<span class="date-pill">${esc(pick(data.period))}</span>` : ""}
      </div>
      ${spotlightsHtml}
      ${labsHtml}
    `;
  }

  function renderPublications(C) {
    const data = C.publications || {};
    const allItems = data.items || [];
    const filters = data.filters || [{ id: "all", label: { en: "All", zh: "全部" }, show_count: true }];
    const el = document.getElementById("publicationsContent");
    if (!el) return;

    const filterBtns = filters.map(f => {
      const count = f.id === "all"
        ? allItems.length
        : allItems.filter(p => (p.categories || []).includes(f.id)).length;
      const lbl = f.show_count ? `${pick(f.label)} (${count})` : pick(f.label);
      const active = S.pubFilter === f.id;
      return `<button type="button" class="filter-pill${active ? " is-active" : ""}" data-pub-filter="${esc(f.id)}" role="tab" aria-selected="${active}">${esc(lbl)}</button>`;
    }).join("");

    const shown = allItems.filter(p =>
      S.pubFilter === "all" || (p.categories || []).includes(S.pubFilter)
    );

    const cardsHtml = shown.map(p => {
      const linksHtml = (p.links || []).map(lk =>
        `<a href="${esc(lk.url)}"${linkAttrs(lk.url)} class="pub-btn">${esc(pick(lk.label))}</a>`
      ).join("");
      const hasBib = Boolean(p.bibtex && p.bibtex.trim());

      return `
        <article class="pub-card">
          <div class="pub-badges">
            <span class="pub-badge ${p.accepted ? "pub-badge--accepted" : ""}">${esc(pick(p.venue))}</span>
            <span class="pub-badge ${p.first_author ? "pub-badge--first" : "pub-badge--co"}">${esc(pick(p.role))}</span>
          </div>
          <h3 class="pub-title">${esc(p.title)}</h3>
          <p class="pub-authors">${p.authorsHtml || esc(p.authors || "")}</p>
          <p class="pub-takeaway">${pick(p.takeaway)}</p>
          <div class="pub-actions">
            ${linksHtml}
            ${hasBib ? `<button type="button" class="pub-btn" data-bib-id="${esc(p.id)}" aria-expanded="false">${esc(ui("pub.cite"))}</button>` : ""}
          </div>
          ${hasBib ? `
            <div class="bib-drawer" id="bib-${esc(p.id)}" hidden>
              <div class="bib-bar">
                <span>${esc(p.id)}.bib</span>
                <button type="button" class="bib-copy" data-copy-bib="${esc(p.id)}">${esc(ui("pub.copy"))}</button>
              </div>
              <pre class="bib-pre"><code>${esc(p.bibtex)}</code></pre>
            </div>
          ` : ""}
        </article>
      `;
    }).join("");

    el.innerHTML = `
      <div class="section-head section-head--wrap">
        <div>
          <h2 class="section-title">${esc(pick(data.title))}</h2>
          <p class="section-sub">${esc(pick(data.subtitle))}</p>
        </div>
        <div class="filter-pills" id="pubFilters" role="tablist" aria-label="Filter publications">${filterBtns}</div>
      </div>
      <div class="pub-stack">${cardsHtml}</div>
    `;

    el.querySelectorAll("[data-pub-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        S.pubFilter = btn.getAttribute("data-pub-filter");
        renderPublications(C);
      });
    });

    el.querySelectorAll("[data-bib-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-bib-id");
        const drawer = document.getElementById(`bib-${id}`);
        if (!drawer) return;
        const open = drawer.hidden;
        drawer.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
      });
    });

    el.querySelectorAll("[data-copy-bib]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pub = allItems.find(x => x.id === btn.getAttribute("data-copy-bib"));
        if (pub && pub.bibtex) copyText(pub.bibtex, ui("pub.copied"));
      });
    });
  }

  function langBadgeText(code) {
    if (code === "en") return ui("blogs.langEn");
    if (code === "bilingual" || code === "bi") return ui("blogs.langBi");
    return ui("blogs.langZh");
  }

  function renderBlogs(C) {
    const posts = C.blogs || [];
    const el = document.getElementById("blogsContent");
    if (!el) return;

    // Collect distinct tags across all posts
    const allTags = [];
    posts.forEach(p => (p.tags || []).forEach(tg => {
      if (!allTags.includes(tg)) allTags.push(tg);
    }));

    const showFilters = posts.length > 1 && allTags.length > 1;
    const filterHtml = showFilters ? `
      <div class="filter-pills" role="tablist" aria-label="Filter blog posts">
        <button type="button" class="filter-pill${S.blogTag === "all" ? " is-active" : ""}" data-blog-tag="all">${esc(ui("blogs.allTags"))} (${posts.length})</button>
        ${allTags.map(tg => `<button type="button" class="filter-pill${S.blogTag === tg ? " is-active" : ""}" data-blog-tag="${esc(tg)}">${esc(tg)}</button>`).join("")}
      </div>
    ` : "";

    const shown = posts.filter(p => S.blogTag === "all" || (p.tags || []).includes(S.blogTag));
    const singleFeatured = shown.length === 1;

    const cardsHtml = shown.length === 0
      ? `<div class="card"><p class="card-lead" style="margin:0">${esc(ui("blogs.empty"))}</p></div>`
      : shown.map(p => {
          const isExt = Boolean(p.externalUrl);
          const href = isExt ? p.externalUrl : `post.html?slug=${encodeURIComponent(p.slug)}&lang=${S.lang}`;
          const cta = isExt ? `${esc(pick(p.externalSource) || ui("blogs.openExternal"))} ↗` : `${esc(ui("blogs.readMore"))} →`;
          const metaRead = isExt ? "" : `<span>·</span><span>${esc(ui("blogs.minRead", { n: p.readingMinutes || 1 }))}</span>`;
          const coverHtml = p.cover ? `
            <div class="blog-cover">
              <img src="${esc(p.cover)}" alt="${esc(pick(p.title))}" loading="lazy" />
            </div>
          ` : "";

          return `
            <a href="${esc(href)}"${linkAttrs(href)} class="blog-card${singleFeatured ? " blog-card--featured" : ""}">
              <div class="blog-body">
                <div class="blog-meta-row">
                  ${p.pinned ? `<span class="blog-pill blog-pill--pin">${esc(ui("blogs.pinned"))}</span>` : ""}
                  <span class="blog-pill">${esc(langBadgeText(p.lang))}</span>
                  <time class="blog-date">${esc(p.date || "")}</time>
                  ${metaRead}
                </div>
                <h3 class="blog-title">${esc(pick(p.title))}</h3>
                <p class="blog-summary">${esc(pick(p.summary))}</p>
                <div class="blog-foot">
                  <div class="blog-tags">${(p.tags || []).map(tg => `<span class="chip">${esc(tg)}</span>`).join("")}</div>
                  <span class="blog-cta">${cta}</span>
                </div>
              </div>
              ${coverHtml}
            </a>
          `;
        }).join("");

    el.innerHTML = `
      <div class="section-head section-head--wrap">
        <div>
          <h2 class="section-title">${esc(ui("blogs.title"))}</h2>
          <p class="section-sub">${esc(ui("blogs.subtitle"))}</p>
        </div>
        ${filterHtml}
      </div>
      <div class="${singleFeatured ? "blogs-single" : "blogs-grid"}">${cardsHtml}</div>
    `;

    el.querySelectorAll("[data-blog-tag]").forEach(btn => {
      btn.addEventListener("click", () => {
        S.blogTag = btn.getAttribute("data-blog-tag");
        renderBlogs(C);
      });
    });
  }

  function renderHonors(C) {
    const data = C.honors || {};
    const items = data.items || [];
    const el = document.getElementById("honorsContent");
    if (!el) return;

    const top = items.filter(a => a.top);
    const rest = items.filter(a => !a.top);

    const featHtml = top.map(a => `
      <article class="honor-top-card">
        <div>
          <span class="honor-rank-pill">${esc(pick(a.rank))}</span>
          <h3 class="honor-title">${esc(pick(a.name))}</h3>
          <p class="honor-sub">${esc(pick(a.sub))}</p>
        </div>
        ${a.link && a.link.url ? `<div><a href="${esc(a.link.url)}"${linkAttrs(a.link.url)} class="pub-btn">${esc(pick(a.link.label))}</a></div>` : ""}
      </article>
    `).join("");

    const restHtml = rest.map(a => `
      <div class="honor-item">
        <div>
          <span class="honor-item-name">${esc(pick(a.name))}</span>
          <span class="honor-item-sub">${esc(pick(a.sub))}</span>
        </div>
        <span class="honor-item-rank">${esc(pick(a.rank))}</span>
      </div>
    `).join("");

    el.innerHTML = `
      <div class="section-head">
        <div>
          <h2 class="section-title">${esc(pick(data.title))}</h2>
          <p class="section-sub">${esc(pick(data.subtitle))}</p>
        </div>
      </div>
      ${top.length ? `<div class="honors-featured">${featHtml}</div>` : ""}
      ${rest.length ? `<div class="honors-grid">${restHtml}</div>` : ""}
    `;
  }

  function renderBackground(C) {
    const data = C.background || {};
    const edu = data.education || {};
    const comm = data.community || {};
    const skills = data.skills || [];
    const el = document.getElementById("backgroundContent");
    if (!el) return;

    const eduMetricsHtml = (edu.metrics || []).map(m =>
      `<div class="edu-stat"><strong>${esc(m.value)}</strong><span>${esc(pick(m.label))}</span></div>`
    ).join("");

    const commItemsHtml = (comm.items || []).map(item => `<li>${pick(item)}</li>`).join("");

    const skillsHtml = skills.map(sk => {
      let chips = sk.items;
      if (chips && !Array.isArray(chips) && typeof chips === "object") {
        chips = chips[S.lang] || chips.en || chips.zh || [];
      }
      if (typeof chips === "string") {
        chips = chips.split(/[,、]/).map(s => s.trim()).filter(Boolean);
      }
      return `
        <div class="skill-card">
          <h4>${esc(pick(sk.category))}</h4>
          <div class="skill-chips">${(chips || []).map(x => `<span class="skill-chip">${esc(x)}</span>`).join("")}</div>
        </div>
      `;
    }).join("");

    el.innerHTML = `
      <div class="section-head">
        <div><h2 class="section-title">${esc(pick(data.title))}</h2></div>
      </div>
      <div class="two-col-cards bg-top-grid">
        <article class="card">
          <span class="tag tag--blue">${esc(pick(edu.tag))}</span>
          <h3 class="card-title">${esc(pick(edu.school))}</h3>
          <p class="card-lead">${esc(pick(edu.degree))}</p>
          <div class="edu-metrics">${eduMetricsHtml}</div>
        </article>
        <article class="card">
          <span class="tag tag--indigo">${esc(pick(comm.tag))}</span>
          <h3 class="card-title">${esc(pick(comm.title))}</h3>
          <ul class="detail-list">${commItemsHtml}</ul>
        </article>
      </div>
      ${skills.length ? `<div class="skills-grid">${skillsHtml}</div>` : ""}
    `;
  }

  let scrollSpyObserver = null;
  function attachScrollSpy() {
    if (scrollSpyObserver) scrollSpyObserver.disconnect();
    if (!("IntersectionObserver" in window)) return;
    const links = Array.from(document.querySelectorAll(".nav-link[data-nav]"));
    const secs = links
      .map(l => document.getElementById(l.getAttribute("data-nav")))
      .filter(sec => sec && !sec.hidden);
    if (!secs.length) return;

    scrollSpyObserver = new IntersectionObserver(entries => {
      entries.forEach(ent => {
        if (ent.isIntersecting) {
          links.forEach(l => l.classList.toggle("is-active", l.getAttribute("data-nav") === ent.target.id));
        }
      });
    }, { rootMargin: "-22% 0px -66% 0px" });
    secs.forEach(sec => scrollSpyObserver.observe(sec));
  }

  function renderAll() {
    const C = window.SITE_CONTENT;
    if (!C) return;

    document.documentElement.setAttribute("lang", S.lang === "zh" ? "zh-CN" : "en");
    document.documentElement.setAttribute("data-lang", S.lang);

    document.querySelectorAll("[data-lang-btn]").forEach(btn => {
      const active = btn.getAttribute("data-lang-btn") === S.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    renderHeaderAndFooter(C);
    renderHero(C);
    renderNews(C);
    renderExperience(C);
    renderResearch(C);
    renderPublications(C);
    renderBlogs(C);
    renderHonors(C);
    renderBackground(C);
    attachScrollSpy();
  }

  function init() {
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    const saved = localStorage.getItem("jtchen_lang");
    S.lang = (urlLang === "zh" || urlLang === "en") ? urlLang : ((saved === "zh" || saved === "en") ? saved : "en");

    document.querySelectorAll("[data-lang-btn]").forEach(btn => {
      btn.addEventListener("click", () => {
        S.lang = btn.getAttribute("data-lang-btn");
        localStorage.setItem("jtchen_lang", S.lang);
        renderAll();
      });
    });

    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") || "light";
        const next = cur === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("jtchen_theme", next);
      });
    }

    const mBtn = document.getElementById("mobileMenuBtn");
    const mNav = document.getElementById("mobileNav");
    if (mBtn && mNav) {
      mBtn.addEventListener("click", () => {
        const open = mNav.hidden;
        mNav.hidden = !open;
        mBtn.setAttribute("aria-expanded", String(open));
      });
    }

    renderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
