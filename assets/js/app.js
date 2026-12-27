/* ==========================================================================
   Jingtang Chen — Personal Website Interactive Controller
   Bilingual switching, publication filtering, BibTeX drawers, scroll-spy
   ========================================================================== */

(function () {
  const S = {
    lang: "en",
    pubFilter: "all"
  };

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
        `<a href="${lk.url}" target="_blank" rel="noopener noreferrer" class="pub-link">${zh ? lk.labelZh : lk.labelEn}</a>`
      ).join("");

      return `
        <article class="pub-item">
          <div class="pub-top">
            <span class="pub-venue ${p.accepted ? "pub-venue--accepted" : ""}">${venue}</span>
            <span class="pub-role-badge">${role}</span>
          </div>
          <h3 class="pub-title">${p.title}</h3>
          <p class="pub-authors">${p.authorsHtml}</p>
          <p class="pub-takeaway">${takeaway}</p>
          <div class="pub-links">
            ${linksHtml}
            <button type="button" class="bib-toggle" data-bib-id="${p.id}" aria-expanded="false">${t("pub.cite")}</button>
          </div>
          <div class="bib-drawer" id="bib-${p.id}" hidden>
            <div class="bib-drawer-bar">
              <span>${p.id}.bib</span>
              <button type="button" class="bib-copy-btn" data-copy-bib="${p.id}">${t("pub.copy")}</button>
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
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    list.querySelectorAll("[data-copy-bib]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-copy-bib");
        const pub = window.PROFILE_DATA.publications.find(x => x.id === id);
        if (pub) copyText(pub.bibtex);
      });
    });
  }

  function renderAwards() {
    const el = document.getElementById("awardsLedger");
    if (!el || !window.PROFILE_DATA) return;
    const zh = S.lang === "zh";
    el.innerHTML = window.PROFILE_DATA.awards.map(a => {
      const extra = a.linkUrl
        ? `<a href="${a.linkUrl}" target="_blank" rel="noopener noreferrer" class="award-extra">${zh ? a.linkZh : a.linkEn}</a>`
        : `<span class="award-extra"></span>`;
      return `
        <div class="award-row ${a.top ? "award-row--top" : ""}">
          <div class="award-rank">${zh ? a.rankZh : a.rankEn}</div>
          <div class="award-name">
            ${zh ? a.nameZh : a.nameEn}
            <span class="award-sub">${zh ? a.subZh : a.subEn}</span>
          </div>
          ${extra}
        </div>
      `;
    }).join("");
  }

  function renderSkills() {
    const el = document.getElementById("skillsLedger");
    if (!el || !window.PROFILE_DATA) return;
    const zh = S.lang === "zh";
    el.innerHTML = window.PROFILE_DATA.skills.map(sk => `
      <div class="skill-row">
        <div class="skill-cat">${zh ? sk.catZh : sk.catEn}</div>
        <div class="skill-items">${zh ? sk.itemsZh : sk.itemsEn}</div>
      </div>
    `).join("");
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
    renderAwards();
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

    // Quiet vertical left-rail scroll spy
    const ids = ["about", "bosch", "nankai", "publications", "competitions", "education"];
    const sections = ids.map(id => document.getElementById(id)).filter(Boolean);
    const links = document.querySelectorAll(".rail-link[data-nav]");
    if ("IntersectionObserver" in window && sections.length) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(ent => {
          if (ent.isIntersecting) {
            links.forEach(l => l.classList.toggle("is-active", l.getAttribute("data-nav") === ent.target.id));
          }
        });
      }, { rootMargin: "-20% 0px -65% 0px" });
      sections.forEach(sec => io.observe(sec));
    }

    applyI18n();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
