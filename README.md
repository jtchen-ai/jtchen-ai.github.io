# Jingtang Chen (陈竟镗) — Personal Academic Homepage

**Live Site**: [https://jtchen-ai.github.io/](https://jtchen-ai.github.io/)

这是一个**内容与前端完全分离**的现代清爽学术主页仓库（支持 **EN / 中文** 一键切换、**亮色 / 暗色**模式、**News 动态时间线**、**Markdown 博客 + LaTeX 数学公式**）。

**你完全不需要懂前端代码（HTML / CSS / JS）**——所有页面内容都在 [`content/`](./content/) 文件夹里，改网站就像改 Word 简历或写 Obsidian 笔记一样直接。在 GitHub 网页点铅笔修改保存（Commit），约 **20 秒后 GitHub Actions 自动编译并上线**。

---

## 1. 每个板块对应改哪个文件？（速查表）

| 网站板块 | 对应文件 | 平时怎么改 |
| :--- | :--- | :--- |
| **顶部名片 / 头像 / 简介 / 4 张亮点卡 / 板块开关** | [`content/profile.yaml`](./content/profile.yaml) | 改简介、换邮箱/链接、把任意板块设为 `false` 隐藏 |
| **News 最新动态** | [`content/news.yaml`](./content/news.yaml) | 在 `items:` 最上面复制 4 行粘贴，支持 Markdown 链接 |
| **工业界实习（博世等）** | [`content/experience.yaml`](./content/experience.yaml) | 改指标数字、新增项目或追加新公司实习 |
| **学术科研（南开 VCIP / RLID）** | [`content/research.yaml`](./content/research.yaml) | 改图文展示卡或实验室项目卡 |
| **学术论文 & BibTeX** | [`content/publications.yaml`](./content/publications.yaml) | 在 `items:` 顶部加一篇，筛选条篇数自动更新 |
| **Blogs 博客 / 科研笔记** | [`content/blogs/*.md`](./content/blogs/) | 丢进一个 `.md` 文件即自动发布（参考 [`_template.md`](./content/blogs/_template.md)） |
| **竞赛与荣誉奖项** | [`content/honors.yaml`](./content/honors.yaml) | `top: true` 置顶大卡片，`top: false` 双列展示 |
| **教育背景 / 社区服务 / 技术栈** | [`content/background.yaml`](./content/background.yaml) | 改 GPA、服务经历或增删技能标签 |
| **头像与配图** | [`assets/img/`](./assets/img/) | 上传新图片后在 YAML / Markdown 里用 `./assets/img/xxx.png` 引用 |

---

## 2. 三大常见更新场景（30 秒上手）

### 场景 A：发一条新动态（News）

1. 在 GitHub 打开 [`content/news.yaml`](./content/news.yaml)，点右上角 **铅笔图标（Edit）**。
2. 在 `items:` 最上面粘贴 4 行（**只写中文或只写英文都可以，不用强求双语**）：

```yaml
  - date: "2027.01"
    tag: "Paper"            # 可写中文或英文
    color: "emerald"        # 可选: blue / indigo / emerald / amber
    text: "我们的论文被 **ICML** 录用！欢迎查看[项目主页](https://...)"
```

3. 点 **Commit changes**，20 秒后刷新 https://jtchen-ai.github.io/ 即可看到。

### 场景 B：写一篇新博客 / 科研笔记（站内长文）

1. 进入 [`content/blogs/`](./content/blogs/) 目录，点 **Add file → Create new file**，命名如 `2027-01-my-note.md`（注意：**不要以下划线 `_` 开头**，下划线开头的文件会被当成模板隐藏）。
2. 复制以下最简头部 + Markdown 正文：

```markdown
---
title: "这篇论文最妙的一个直觉"
date: "2027-01-15"
lang: "zh"
tags: ["Research Note", "VLA"]
summary: "用大白话拆解这篇论文为什么有效。"
cover: "./assets/img/adascope-preview.webp"
---

## 1. 背景

支持 **加粗**、代码块、表格、图片以及 LaTeX 公式 $E = mc^2$ 和独立公式块 `$$ ... $$`。
```

3. 点 **Commit changes**，网站会自动生成首页博客卡片和可分享的独立阅读页链接：`https://jtchen-ai.github.io/post.html?slug=2027-01-my-note`。

### 场景 C：把小红书 / 知乎文章挂到博客区（站外卡片）

在 `content/blogs/` 新建一个 `.md` 文件，加上 `external_url` 字段即可（正文留空）：

```markdown
---
title: "小红书图解：一图看懂 AdaScope 红外小目标检测"
date: "2026-08-01"
lang: "zh"
tags: ["RedNote", "Paper Breakdown"]
summary: "把复杂论文画成直观可视化卡片，3 分钟抓核心。"
external_url: "https://www.xiaohongshu.com/..."
external_source: "RedNote 小红书"
---
```

---

## 3. 编辑技巧与双语规则

- **零 HTML 门槛**：所有 YAML 文本字段直接支持 `**加粗**`、`*斜体*`、`` `代码` ``、`[链接文字](https://...)`，不需要手写任何 HTML 标签。
- **灵活双语 + 智能回退**：
  - 写完整双语：`title: { en: "English", zh: "中文" }`
  - 快速只写单语：`title: "直接写中文或英文"`（切换另一种语言时自动回退显示，绝不留白）。
- **暂存草稿**：博客头部写 `draft: true` 即可先保存在仓库里不公开，写完改成 `false` 自动上线。

---

## 4. 本地预览（可选）

如果你在本地电脑修改了 `content/` 里的文件，想推送前先预览效果：

```bash
pip install pyyaml
python scripts/build_content.py
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

如果直接在 GitHub 网页改文件，**完全不需要运行上述命令**，GitHub Actions（[`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)）会自动替你执行。
