/* ==========================================================================
   Jingtang Chen — Interactive Controller (Light/Dark, EN/ZH, Filters, BibTeX)
   ========================================================================== */

(function () {
  const S = { lang: "en", pubFilter: "all" };

  function t(key) {
    const d = (window.I18N && window.I18N[S.lang]) || {};
    return d[key] !== undefined ? d[key] : ((window.I18N && window.I18N.en && window.I18N.en[key]) || key);
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  async function copyText(str) {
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
      showToast(t("pub.copied"));
    } catch (_) {
      showToast("Copy unavailable — please select text manually.");
    }
  }

  function renderPublications() {
    const list = document.getElementById("pubList");
    if (!list || !window.PROFILE_DATA) return;
    const zh = S.lang === "zh";
    const items = window.PROFILE_DATA.publications.filter(p =>
      S.pubFilter === "all" || p.categories.includes(S.pubFilter)
    );

    list.innerHTML = items.map(p => {
      const venue = zh ? p.venueZh : p.venueEn;
      const role = zh ? p.roleZh : p.roleEn;
      const takeaway = zh ? p.takeawayZh : p.takeawayEn;
      const linksHtml = (p.links || []).map(lk =>
        `<a href="${lk.url}" target="_blank" rel="noopener noreferrer" class="pub-btn">${zh ? lk.labelZh : lk.labelEn}</a>`
      ).join("");

      return `
        <article class="pub-card">
          <div class="pub-badges">
            <span class="pub-badge ${p.accepted ? "pub-badge--accepted" : ""}">${venue}</span>
            <span class="pub-badge ${p.firstAuthor ? "pub-badge--first" : "pub-badge--co"}">${role}</span>
          </div>
          <h3 class="pub-title">${p.title}</h3>
          <p class="pub-authors">${p.authorsHtml}</p>
          <p class="pub-takeaway">${takeaway}</p>
          <div class="pub-actions">
            ${linksHtml}
            <button type="button" class="pub-btn" data-bib-id="${p.id}" aria-expanded="false">${t("pub.cite")}</button>
          </div>
          <div class="bib-drawer" id="bib-${p.id}" hidden>
            <div class="bib-bar">
              <span>${p.id}.bib</span>
              <button type="button" class="bib-copy" data-copy-bib="${p.id}">${t("pub.copy")}</button>
            </div>
            <pre class="bib-pre"><code>${p.bibtex.replace(/</g, "&lt;")}</code></pre>
          </div>
        </article>
      `;
    }).join("");

    list.querySelectorAll("[data-bib-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-bib-id");
        const drawer = document.getElementById(`bib-${id}`);
        if (!drawer) return;
        const open = drawer.hidden;
        drawer.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
      });
    });

    list.querySelectorAll("[data-copy-bib]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pub = window.PROFILE_DATA.publications.find(x => x.id === btn.getAttribute("data-copy-bib"));
        if (pub) copyText(pub.bibtex);
      });
    });
  }

  function renderHonors() {
    const featEl = document.getElementById("honorsFeatured");
    const gridEl = document.getElementById("honorsGrid");
    if (!featEl || !gridEl || !window.PROFILE_DATA) return;
    const zh = S.lang === "zh";
    const top = window.PROFILE_DATA.awards.filter(a => a.top);
    const rest = window.PROFILE_DATA.awards.filter(a => !a.top);

    featEl.innerHTML = top.map(a => `
      <article class="honor-top-card">
        <div>
          <span class="honor-rank-pill">${zh ? a.rankZh : a.rankEn}</span>
          <h3 class="honor-title">${zh ? a.nameZh : a.nameEn}</h3>
          <p class="honor-sub">${zh ? a.subZh : a.subEn}</p>
        </div>
        ${a.linkUrl ? `<div><a href="${a.linkUrl}" target="_blank" rel="noopener noreferrer" class="pub-btn">${zh ? a.linkZh : a.linkEn}</a></div>` : ""}
      </article>
    `).join("");

    gridEl.innerHTML = rest.map(a => `
      <div class="honor-item">
        <div>
          <span class="honor-item-name">${zh ? a.nameZh : a.nameEn}</span>
          <span class="honor-item-sub">${zh ? a.subZh : a.subEn}</span>
        </div>
        <span class="honor-item-rank">${zh ? a.rankZh : a.rankEn}</span>
      </div>
    `).join("");
  }

  function renderSkills() {
    const el = document.getElementById("skillsGrid");
    if (!el || !window.PROFILE_DATA) return;
    const zh = S.lang === "zh";
    el.innerHTML = window.PROFILE_DATA.skills.map(sk => {
      const items = (zh ? sk.itemsZh : sk.itemsEn).split(zh ? "、" : ", ");
      return `
        <div class="skill-card">
          <h4>${zh ? sk.catZh : sk.catEn}</h4>
          <div class="skill-chips">${items.map(x => `<span class="skill-chip">${x.trim()}</span>`).join("")}</div>
        </div>
      `;
    }).join("");
  }

  function applyI18n() {
    document.documentElement.setAttribute("lang", S.lang === "zh" ? "zh-CN" : "en");
    document.documentElement.setAttribute("data-lang", S.lang);

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const v = t(el.getAttribute("data-i18n"));
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(el => {
      const v = t(el.getAttribute("data-i18n-html"));
      if (v !== undefined) el.innerHTML = v;
    });

    document.querySelectorAll("[data-lang-btn]").forEach(btn => {
      const active = btn.getAttribute("data-lang-btn") === S.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    renderPublications();
    renderHonors();
    renderSkills();
  }

  function init() {
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    const saved = localStorage.getItem("jtchen_lang");
    S.lang = (urlLang === "zh" || urlLang === "en") ? urlLang : ((saved === "zh" || saved === "en") ? saved : "en");

    document.querySelectorAll("[data-lang-btn]").forEach(btn => {
      btn.addEventListener("click", () => {
        S.lang = btn.getAttribute("data-lang-btn");
        localStorage.setItem("jtchen_lang", S.lang);
        applyI18n();
      });
    });

    // Light / Dark theme toggle
    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") || "light";
        const next = cur === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("jtchen_theme", next);
      });
    }

    // Publication filter pills
    document.querySelectorAll("#pubFilters [data-pub-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        S.pubFilter = btn.getAttribute("data-pub-filter");
        document.querySelectorAll("#pubFilters [data-pub-filter]").forEach(b => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        renderPublications();
      });
    });

    // Mobile drawer
    const mBtn = document.getElementById("mobileMenuBtn");
    const mNav = document.getElementById("mobileNav");
    if (mBtn && mNav) {
      mBtn.addEventListener("click", () => {
        const open = mNav.hidden;
        mNav.hidden = !open;
        mBtn.setAttribute("aria-expanded", String(open));
      });
      mNav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
        mNav.hidden = true;
        mBtn.setAttribute("aria-expanded", "false");
      }));
    }

    // Top nav scroll-spy
    const ids = ["about", "bosch", "research", "publications", "honors", "background"];
    const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
    const links = document.querySelectorAll(".nav-link[data-nav]");
    if ("IntersectionObserver" in window && secs.length) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(ent => {
          if (ent.isIntersecting) {
            links.forEach(l => l.classList.toggle("is-active", l.getAttribute("data-nav") === ent.target.id));
          }
        });
      }, { rootMargin: "-25% 0px -65% 0px" });
      secs.forEach(sec => io.observe(sec));
    }

    applyI18n();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
