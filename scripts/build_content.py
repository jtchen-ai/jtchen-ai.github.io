#!/usr/bin/env python3
"""
Content-Driven Static Site Compiler for jtchen-ai.github.io
-----------------------------------------------------------
Reads human-friendly YAML files in content/*.yaml and Markdown posts in
content/blogs/*.md, then compiles them into assets/js/site-content.js.

Usage:
    python scripts/build_content.py

Runs automatically in GitHub Actions on every push to `main`.
"""

from __future__ import annotations

import html
import json
import math
import re
import sys
from pathlib import Path
from typing import Any

try:
    import yaml
except ImportError:
    print(
        "[ERROR] PyYAML is not installed. Run: pip install pyyaml\n"
        "[错误] 未检测到 PyYAML，请先运行: pip install pyyaml",
        file=sys.stderr,
    )
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
BLOGS_DIR = CONTENT_DIR / "blogs"
OUT_FILE = ROOT / "assets" / "js" / "site-content.js"


def load_yaml(path: Path) -> Any:
    if not path.exists():
        print(f"[ERROR] Missing required content file: {path.relative_to(ROOT)}", file=sys.stderr)
        sys.exit(1)
    try:
        raw = path.read_text(encoding="utf-8")
        data = yaml.safe_load(raw)
        return {} if data is None else data
    except yaml.YAMLError as exc:
        mark = getattr(exc, "problem_mark", None)
        loc = f" (line {mark.line + 1}, col {mark.column + 1})" if mark else ""
        print(
            f"[YAML ERROR] Failed to parse {path.relative_to(ROOT)}{loc}:\n{exc}\n"
            f"[YAML 格式错误] 请检查该行缩进或冒号后是否漏了空格。",
            file=sys.stderr,
        )
        sys.exit(1)


def is_external_url(url: str) -> bool:
    return bool(re.match(r"^https?://", url.strip(), re.I))


def render_inline_md(text: str, protect_math: bool = False) -> str:
    """Convert clean inline Markdown (**bold**, *italic*, `code`, [text](url), ![alt](src)) to safe HTML."""
    if not isinstance(text, str):
        return ""

    placeholders: dict[str, str] = {}

    def stash(html_snippet: str) -> str:
        token = f"\x00PH{len(placeholders)}\x00"
        placeholders[token] = html_snippet
        return token

    s = text

    # 1) Protect inline code first
    def repl_code(m: re.Match[str]) -> str:
        return stash(f"<code>{html.escape(m.group(1))}</code>")

    s = re.sub(r"`([^`\n]+)`", repl_code, s)

    # 2) Protect inline LaTeX math ($...$) when rendering blog posts
    if protect_math:
        def repl_math(m: re.Match[str]) -> str:
            expr = m.group(1)
            return stash(f'<span class="math-inline">${html.escape(expr)}$</span>')

        s = re.sub(r"(?<!\\)\$(?!\$)([^$\n]+?)(?<!\\)\$", repl_math, s)

    # 3) Protect inline images ![alt](url)
    def repl_img(m: re.Match[str]) -> str:
        alt = html.escape(m.group(1), quote=True)
        src = html.escape(m.group(2).strip(), quote=True)
        return stash(f'<img src="{src}" alt="{alt}" loading="lazy" />')

    s = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", repl_img, s)

    # 4) Protect links [label](url)
    def repl_link(m: re.Match[str]) -> str:
        label = render_inline_md(m.group(1), protect_math=protect_math)
        url = m.group(2).strip()
        safe_url = html.escape(url, quote=True)
        if is_external_url(url):
            return stash(f'<a href="{safe_url}" target="_blank" rel="noopener noreferrer">{label}</a>')
        return stash(f'<a href="{safe_url}">{label}</a>')

    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", repl_link, s)

    # 5) Escape remaining raw HTML safely
    s = html.escape(s, quote=False)

    # 6) Bold (**text**) and safe Italic (*text*) — avoids trailing author markers like "Yimian Dai*"
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(
        r"(^|[\s（(【\[「『—·])\*([^*\s][^*\n]*?[^*\s]|[^*\s])\*(?=[\s.,;:!?）)】\]」』，。；：！？—·]|$)",
        r"\1<em>\2</em>",
        s,
    )

    # 7) Restore stashed HTML tokens
    for token, snippet in placeholders.items():
        s = s.replace(token, snippet)
    return s


def rich_field(val: Any) -> Any:
    """Transform a string or {en, zh} bilingual dict via inline Markdown."""
    if isinstance(val, str):
        return render_inline_md(val)
    if isinstance(val, dict):
        return {k: render_inline_md(v) if isinstance(v, str) else v for k, v in val.items()}
    return val


def rich_list(items: Any) -> list[Any]:
    if not isinstance(items, list):
        return []
    return [rich_field(item) for item in items]


def parse_frontmatter(raw: str, path: Path) -> tuple[dict[str, Any], str]:
    text = raw.lstrip("\ufeff")
    m = re.match(r"^---\s*\r?\n(.*?)\r?\n---\s*(?:\r?\n|$)(.*)", text, re.S)
    if not m:
        return {}, text
    try:
        meta = yaml.safe_load(m.group(1)) or {}
        if not isinstance(meta, dict):
            raise ValueError("Frontmatter must be a YAML mapping")
        return meta, m.group(2)
    except Exception as exc:
        print(
            f"[BLOG FRONTMATTER ERROR] {path.relative_to(ROOT)}: {exc}\n"
            f"[博客头部 YAML 错误] 请检查 --- 之间的格式。",
            file=sys.stderr,
        )
        sys.exit(1)


def strip_markdown_plain(md: str) -> str:
    s = re.sub(r"```.*?```", " ", md, flags=re.S)
    s = re.sub(r"\$\$.*?\$\$", " ", s, flags=re.S)
    s = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", s)
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
    s = re.sub(r"[#>*_`~$-]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def estimate_reading_minutes(md: str) -> int:
    plain = strip_markdown_plain(md)
    cjk = len(re.findall(r"[\u4e00-\u9fff]", plain))
    words = len(re.findall(r"[A-Za-z0-9_]+", plain))
    mins = math.ceil(cjk / 320.0 + words / 200.0)
    return max(1, mins)


def render_markdown_document(md: str) -> tuple[str, list[dict[str, Any]]]:
    """Compile full Markdown article to clean HTML with TOC, code blocks, tables, figures, and KaTeX math."""
    lines = md.replace("\r\n", "\n").split("\n")
    out: list[str] = []
    toc: list[dict[str, Any]] = []
    sec_counter = 0

    i = 0
    n = len(lines)

    def flush_paragraph(buf: list[str]) -> None:
        if not buf:
            return
        joined = " ".join(x.strip() for x in buf if x.strip())
        if joined:
            out.append(f"<p>{render_inline_md(joined, protect_math=True)}</p>")
        buf.clear()

    para_buf: list[str] = []

    while i < n:
        line = lines[i]
        stripped = line.strip()

        # Blank line
        if not stripped:
            flush_paragraph(para_buf)
            i += 1
            continue

        # Fenced code block ```lang
        fence = re.match(r"^```([A-Za-z0-9_+-]*)\s*$", stripped)
        if fence:
            flush_paragraph(para_buf)
            lang = fence.group(1) or "text"
            code_lines: list[str] = []
            i += 1
            while i < n and not re.match(r"^```\s*$", lines[i].strip()):
                code_lines.append(lines[i])
                i += 1
            i += 1  # skip closing ```
            escaped_code = html.escape("\n".join(code_lines))
            out.append(
                f'<div class="code-block">'
                f'<div class="code-head"><span>{html.escape(lang)}</span>'
                f'<button type="button" class="code-copy" data-copy-code>Copy</button></div>'
                f'<pre class="code-pre"><code>{escaped_code}</code></pre>'
                f"</div>"
            )
            continue

        # Display math block $$ ... $$
        if stripped.startswith("$$"):
            flush_paragraph(para_buf)
            if stripped.endswith("$$") and len(stripped) > 4:
                expr = stripped[2:-2].strip()
                i += 1
            else:
                math_lines: list[str] = []
                rest = stripped[2:].strip()
                if rest:
                    math_lines.append(rest)
                i += 1
                while i < n:
                    cur = lines[i].strip()
                    if cur.endswith("$$"):
                        before = cur[:-2].strip()
                        if before:
                            math_lines.append(before)
                        i += 1
                        break
                    math_lines.append(lines[i])
                    i += 1
                expr = "\n".join(math_lines).strip()
            out.append(f'<div class="math-block">$${html.escape(expr)}$$</div>')
            continue

        # Heading #, ##, ###, ####
        hm = re.match(r"^(#{1,4})\s+(.+?)\s*#*$", stripped)
        if hm:
            flush_paragraph(para_buf)
            level = len(hm.group(1))
            raw_title = hm.group(2).strip()
            rendered_title = render_inline_md(raw_title, protect_math=True)
            plain_title = strip_markdown_plain(raw_title)
            sec_counter += 1
            hid = f"sec-{sec_counter}"
            if level in (2, 3):
                toc.append({"id": hid, "level": level, "text": plain_title})
            tag = f"h{min(level, 4)}"
            out.append(f'<{tag} id="{hid}">{rendered_title}</{tag}>')
            i += 1
            continue

        # Horizontal rule
        if re.match(r"^(?:[-*_]\s*){3,}$", stripped):
            flush_paragraph(para_buf)
            out.append("<hr />")
            i += 1
            continue

        # Standalone figure image ![caption](src)
        im = re.match(r"^!\[([^\]]*)\]\(([^)\s]+)\)\s*$", stripped)
        if im:
            flush_paragraph(para_buf)
            cap = im.group(1).strip()
            src = html.escape(im.group(2).strip(), quote=True)
            cap_html = f"<figcaption>{html.escape(cap)}</figcaption>" if cap else ""
            out.append(
                f'<figure class="post-figure">'
                f'<img src="{src}" alt="{html.escape(cap, quote=True)}" loading="lazy" />'
                f"{cap_html}</figure>"
            )
            i += 1
            continue

        # Blockquote > ...
        if stripped.startswith(">"):
            flush_paragraph(para_buf)
            bq_lines: list[str] = []
            while i < n and lines[i].strip().startswith(">"):
                bq_lines.append(re.sub(r"^>\s?", "", lines[i].strip()))
                i += 1
            bq_html = "<br />".join(
                render_inline_md(x, protect_math=True) for x in bq_lines if x.strip()
            )
            out.append(f"<blockquote><p>{bq_html}</p></blockquote>")
            continue

        # Markdown table
        if (
            "|" in stripped
            and i + 1 < n
            and re.match(r"^\|?[\s:-]+\|[\s|:-]+$", lines[i + 1].strip())
        ):
            flush_paragraph(para_buf)
            def split_row(r: str) -> list[str]:
                r = r.strip().strip("|")
                return [c.strip() for c in r.split("|")]

            headers = split_row(stripped)
            i += 2
            rows: list[list[str]] = []
            while i < n and "|" in lines[i].strip() and lines[i].strip():
                rows.append(split_row(lines[i]))
                i += 1
            thead = "".join(f"<th>{render_inline_md(h, protect_math=True)}</th>" for h in headers)
            tbody = "".join(
                "<tr>" + "".join(f"<td>{render_inline_md(c, protect_math=True)}</td>" for c in row) + "</tr>"
                for row in rows
            )
            out.append(f'<div class="post-table-wrap"><table><thead><tr>{thead}</tr></thead><tbody>{tbody}</tbody></table></div>')
            continue

        # Unordered list
        if re.match(r"^[-*+]\s+", stripped):
            flush_paragraph(para_buf)
            items: list[str] = []
            while i < n and re.match(r"^[-*+]\s+", lines[i].strip()):
                item_txt = re.sub(r"^[-*+]\s+", "", lines[i].strip())
                items.append(f"<li>{render_inline_md(item_txt, protect_math=True)}</li>")
                i += 1
            out.append("<ul>" + "".join(items) + "</ul>")
            continue

        # Ordered list
        if re.match(r"^\d+\.\s+", stripped):
            flush_paragraph(para_buf)
            items = []
            while i < n and re.match(r"^\d+\.\s+", lines[i].strip()):
                item_txt = re.sub(r"^\d+\.\s+", "", lines[i].strip())
                items.append(f"<li>{render_inline_md(item_txt, protect_math=True)}</li>")
                i += 1
            out.append("<ol>" + "".join(items) + "</ol>")
            continue

        # Default paragraph line
        para_buf.append(stripped)
        i += 1

    flush_paragraph(para_buf)
    return "\n".join(out), toc


def load_blogs() -> list[dict[str, Any]]:
    if not BLOGS_DIR.exists():
        return []

    posts: list[dict[str, Any]] = []
    for path in sorted(BLOGS_DIR.glob("*.md")):
        if path.name.startswith("_") or path.name.lower() == "readme.md":
            continue
        raw = path.read_text(encoding="utf-8")
        meta, body = parse_frontmatter(raw, path)
        if meta.get("draft") is True:
            continue

        slug = str(meta.get("slug") or path.stem).strip()
        title = meta.get("title") or slug
        date_str = str(meta.get("date") or "").strip()
        lang = str(meta.get("lang") or "zh").strip().lower()
        tags = meta.get("tags") or []
        if isinstance(tags, str):
            tags = [t.strip() for t in tags.split(",") if t.strip()]
        external_url = str(meta.get("external_url") or "").strip()
        external_source = meta.get("external_source") or ""
        cover = str(meta.get("cover") or "").strip()
        pinned = bool(meta.get("pinned", False))

        summary = meta.get("summary")
        if not summary:
            plain = strip_markdown_plain(body)
            summary = (plain[:125] + "…") if len(plain) > 125 else plain

        body_html = ""
        toc: list[dict[str, Any]] = []
        read_mins = 1
        if not external_url:
            body_html, toc = render_markdown_document(body)
            read_mins = estimate_reading_minutes(body)

        posts.append(
            {
                "slug": slug,
                "title": title,
                "date": date_str,
                "lang": lang,
                "tags": tags,
                "summary": summary,
                "cover": cover,
                "pinned": pinned,
                "externalUrl": external_url,
                "externalSource": external_source,
                "readingMinutes": read_mins,
                "toc": toc,
                "bodyHtml": body_html,
            }
        )

    # Pinned first, then newest date descending
    posts.sort(key=lambda p: (0 if p["pinned"] else 1, p["date"]), reverse=False)
    # Sort within pinned and non-pinned by date descending
    pinned_posts = sorted([p for p in posts if p["pinned"]], key=lambda p: p["date"], reverse=True)
    normal_posts = sorted([p for p in posts if not p["pinned"]], key=lambda p: p["date"], reverse=True)
    return pinned_posts + normal_posts


def build() -> None:
    profile = load_yaml(CONTENT_DIR / "profile.yaml")
    news = load_yaml(CONTENT_DIR / "news.yaml")
    experience = load_yaml(CONTENT_DIR / "experience.yaml")
    research = load_yaml(CONTENT_DIR / "research.yaml")
    publications = load_yaml(CONTENT_DIR / "publications.yaml")
    honors = load_yaml(CONTENT_DIR / "honors.yaml")
    background = load_yaml(CONTENT_DIR / "background.yaml")

    # Apply inline Markdown rendering to rich-text fields across all YAML sections
    if isinstance(profile.get("hero"), dict):
        profile["hero"]["bios"] = rich_list(profile["hero"].get("bios"))

    for item in news.get("items") or []:
        item["text"] = rich_field(item.get("text"))

    for org in experience.get("organizations") or []:
        for proj in org.get("projects") or []:
            proj["summary"] = rich_field(proj.get("summary"))
            proj["bullets"] = rich_list(proj.get("bullets"))

    for sp in research.get("spotlights") or []:
        sp["advisors"] = rich_field(sp.get("advisors"))
        sp["summary"] = rich_field(sp.get("summary"))
        sp["bullets"] = rich_list(sp.get("bullets"))

    for lab in research.get("labs") or []:
        lab["advisors"] = rich_field(lab.get("advisors"))
        for proj in lab.get("projects") or []:
            proj["desc"] = rich_field(proj.get("desc"))

    for pub in publications.get("items") or []:
        pub["authorsHtml"] = render_inline_md(str(pub.get("authors") or ""))
        pub["takeaway"] = rich_field(pub.get("takeaway"))
        if isinstance(pub.get("bibtex"), str):
            pub["bibtex"] = pub["bibtex"].rstrip()

    if isinstance(background.get("community"), dict):
        background["community"]["items"] = rich_list(background["community"].get("items"))

    blogs = load_blogs()

    bundle = {
        "profile": profile,
        "news": news,
        "experience": experience,
        "research": research,
        "publications": publications,
        "honors": honors,
        "background": background,
        "blogs": blogs,
    }

    payload = json.dumps(bundle, ensure_ascii=False, indent=2)

    # Privacy safety check
    if "15559021698" in payload:
        print("[PRIVACY ERROR] Private phone number detected in compiled content!", file=sys.stderr)
        sys.exit(1)

    header = (
        "/* ==========================================================================\n"
        "   AUTO-GENERATED FILE — DO NOT EDIT DIRECTLY!\n"
        "   Edit files in content/*.yaml and content/blogs/*.md instead.\n"
        "   Generated by: python scripts/build_content.py\n"
        "   ========================================================================== */\n\n"
    )
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(f"{header}window.SITE_CONTENT = {payload};\n", encoding="utf-8")

    print(
        f"[OK] Built {OUT_FILE.relative_to(ROOT)} ({len(payload):,} bytes) | "
        f"news={len(news.get('items') or [])}, "
        f"orgs={len(experience.get('organizations') or [])}, "
        f"pubs={len(publications.get('items') or [])}, "
        f"honors={len(honors.get('items') or [])}, "
        f"blogs={len(blogs)}"
    )


if __name__ == "__main__":
    build()
