/* ==========================================================================
   Jingtang Chen — Standalone Blog Reader Page (post.html?slug=...)
   Supports Markdown HTML, KaTeX math, TOC, Copy Code, Share Link, EN/ZH & Theme
   ========================================================================== */

(function () {
  const S = { lang: "en", slug: "" };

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

  function pick(val) {
    if (val === null || val === undefined) return "";
    if (typeof val === "string" || typeof val === "number") return String(val);
    if (typeof val === "object") return val[S.lang] || val.en || val.zh || "";
    return "";
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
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
      showToast(msg);
    } catch (_) {
      showToast("Copy unavailable");
    }
  }

  function typesetMath(root) {
    if (typeof window.renderMathInElement === "function") {
      try {
        window.renderMathInElement(root, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false
        });
      } catch (_) {}
    }
  }

  function renderPost() {
    const C = window.SITE_CONTENT;
    const mount = document.getElementById("postMount");
    if (!C || !mount) return;

    document.documentElement.setAttribute("lang", S.lang === "zh" ? "zh-CN" : "en");
    document.documentElement.setAttribute("data-lang", S.lang);
    document.querySelectorAll("[data-lang-btn]").forEach(btn => {
      const active = btn.getAttribute("data-lang-btn") === S.lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const site = (C.profile && C.profile.site) || {};
    const bAvatar = document.getElementById("brandAvatar");
    const bName = document.getElementById("brandName");
    const backNav = document.getElementById("postBackNav");
    if (bAvatar && site.brand_initials) bAvatar.textContent = site.brand_initials;
    if (bName && site.brand_name) bName.textContent = site.brand_name;
    if (backNav) {
      backNav.innerHTML = `
        <a href="index.html?lang=${S.lang}" class="nav-link">← ${esc(ui("post.backHome"))}</a>
        <a href="index.html?lang=${S.lang}#blogs" class="nav-link">${esc(ui("post.allBlogs"))}</a>
      `;
    }

    const fCopy = document.getElementById("footerCopy");
    const fLinks = document.getElementById("footerLinks");
    if (fCopy) fCopy.textContent = pick(site.footer_note);
    if (fLinks) {
      fLinks.innerHTML = (site.footer_links || []).map(lk =>
        `<a href="${esc(lk.url)}"${/^https?:\/\//i.test(lk.url) ? ' target="_blank" rel="noopener noreferrer"' : ""}>${esc(pick(lk.label))}</a>`
      ).join("");
    }

    const internalPosts = (C.blogs || []).filter(p => !p.externalUrl);
    const idx = internalPosts.findIndex(p => p.slug === S.slug);
    const post = idx >= 0 ? internalPosts[idx] : (S.slug ? null : internalPosts[0] || null);

    if (!post) {
      document.title = `${ui("post.notFoundTitle")} — ${site.brand_name || "Blog"}`;
      mount.innerHTML = `
        <div class="card post-empty">
          <h1>${esc(ui("post.notFoundTitle"))}</h1>
          <p class="card-lead">${esc(ui("post.notFoundDesc"))}</p>
          <a href="index.html?lang=${S.lang}#blogs" class="btn btn-primary">← ${esc(ui("post.backHome"))}</a>
        </div>
      `;
      return;
    }

    const titleText = pick(post.title);
    document.title = `${titleText} — ${site.brand_name || "Jingtang Chen"}`;

    const tocHtml = (post.toc && post.toc.length) ? `
      <aside class="post-toc" aria-label="Table of contents">
        <div class="post-toc-box">
          <div class="post-toc-title">${esc(ui("post.toc"))}</div>
          <nav class="post-toc-list">
            ${post.toc.map(h => `<a href="#${esc(h.id)}" class="toc-link toc-l${h.level}">${esc(h.text)}</a>`).join("")}
          </nav>
        </div>
      </aside>
    ` : "";

    const prevPost = idx > 0 ? internalPosts[idx - 1] : null;
    const nextPost = idx >= 0 && idx < internalPosts.length - 1 ? internalPosts[idx + 1] : null;
    const pagerHtml = (prevPost || nextPost) ? `
      <nav class="post-pager" aria-label="Adjacent posts">
        ${prevPost ? `<a class="pager-card" href="post.html?slug=${encodeURIComponent(prevPost.slug)}&lang=${S.lang}"><span>← ${esc(ui("post.prev"))}</span><strong>${esc(pick(prevPost.title))}</strong></a>` : "<div></div>"}
        ${nextPost ? `<a class="pager-card pager-card--right" href="post.html?slug=${encodeURIComponent(nextPost.slug)}&lang=${S.lang}"><span>${esc(ui("post.next"))} →</span><strong>${esc(pick(nextPost.title))}</strong></a>` : "<div></div>"}
      </nav>
    ` : "";

    mount.innerHTML = `
      <div class="post-layout${tocHtml ? " post-layout--with-toc" : ""}">
        <article class="card post-article">
          <header class="post-header">
            <div class="post-breadcrumb">
              <a href="index.html?lang=${S.lang}#blogs">← ${esc(ui("post.allBlogs"))}</a>
              <button type="button" class="pub-btn" id="copyPostLinkBtn">${esc(ui("post.copyLink"))}</button>
            </div>
            <div class="blog-meta-row">
              <time class="blog-date">${esc(post.date || "")}</time>
              <span>·</span>
              <span>${esc(ui("blogs.minRead", { n: post.readingMinutes || 1 }))}</span>
            </div>
            <h1 class="post-h1">${esc(titleText)}</h1>
            ${post.summary ? `<p class="post-lead">${esc(pick(post.summary))}</p>` : ""}
            <div class="blog-tags">${(post.tags || []).map(tg => `<span class="chip">${esc(tg)}</span>`).join("")}</div>
          </header>

          <div class="post-prose" id="postProse">${post.bodyHtml || ""}</div>
          ${pagerHtml}
        </article>
        ${tocHtml}
      </div>
    `;

    const shareBtn = document.getElementById("copyPostLinkBtn");
    if (shareBtn) {
      shareBtn.addEventListener("click", () => copyText(window.location.href, ui("post.linkCopied")));
    }

    mount.querySelectorAll("[data-copy-code]").forEach(btn => {
      btn.addEventListener("click", () => {
        const block = btn.closest(".code-block");
        const code = block && block.querySelector("code");
        if (code) copyText(code.textContent || "", ui("post.codeCopied"));
      });
    });

    const proseEl = document.getElementById("postProse");
    if (proseEl) typesetMath(proseEl);
  }

  function init() {
    const params = new URLSearchParams(window.location.search);
    S.slug = params.get("slug") || "";
    const urlLang = params.get("lang");
    const saved = localStorage.getItem("jtchen_lang");
    S.lang = (urlLang === "zh" || urlLang === "en") ? urlLang : ((saved === "zh" || saved === "en") ? saved : "en");

    document.querySelectorAll("[data-lang-btn]").forEach(btn => {
      btn.addEventListener("click", () => {
        S.lang = btn.getAttribute("data-lang-btn");
        localStorage.setItem("jtchen_lang", S.lang);
        renderPost();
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

    renderPost();
    // Retry math typesetting once deferred KaTeX script finishes loading
    window.addEventListener("load", () => {
      const proseEl = document.getElementById("postProse");
      if (proseEl) typesetMath(proseEl);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
