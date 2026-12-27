---
# ============================================================================
# 博客文章模板（文件名以下划线 `_` 开头会被自动忽略，不会发布到网站！）
#
# 使用方法（超简单，30 秒发新文章）：
#   1. 在 content/blogs/ 下新建一个文件，例如：2027-01-my-note.md
#   2. 复制下面 --- 到 --- 之间的头部，改成你自己的标题、日期、标签和正文
#   3. 推送到 GitHub（或直接在 GitHub 网页点 Add file -> Create new file）
#      约 20 秒后自动上线！
#
# 小技巧：
#   - 只写中文或只写英文都可以（title 和 summary 直接写一行文字即可）
#   - 想做「站外卡片」（如小红书 / 知乎 / 公众号链接）：填上 external_url，正文可留空！
#   - 正文支持完整 Markdown：标题、列表、表格、引用、代码块、图片、LaTeX 公式（$...$ 和 $$...$$）
# ============================================================================

title: "在这里写你的文章标题（支持直接写单语，也支持下面那种 en/zh 双语）"
# 双语写法示例（可选）：
# title:
#   zh: "中文标题"
#   en: "English Title"

date: "2027-01-01"
lang: "zh"                    # 可填 zh / en / bilingual（显示在卡片右上角小标签）
tags: ["Research Note", "AI"] # 自由添加标签，首页会自动生成按标签筛选的按钮
summary: "一句话简介（如果不写，系统会自动截取正文前 120 字）"

# 以下均为可选字段，不用可直接删掉：
# cover: "./assets/img/your-image.png"
# external_url: "https://www.xiaohongshu.com/..."   # 填了它，点击卡片直接跳去外链
# external_source: "RedNote 小红书"                 # 站外来源标签（可选）
# pinned: false                                     # 设为 true 可置顶在第一张卡片
draft: true                                         # 设为 true 暂存草稿，改成 false 即发布
---

## 1. 引言

像在 Obsidian / Notion / Typora 里一样直接写正文即可。

- 支持 **加粗**、*斜体*、`行内代码` 和 [超链接](https://jtchen-ai.github.io/)。
- 支持行内公式 $E = mc^2$ 和独立公式块：

$$
\mathcal{L}(\theta) = \mathbb{E}_{s, a \sim \pi_\theta}\left[ R(s, a) \right]
$$

- 支持代码块：

```python
print("Hello from my personal blog!")
```

- 插入图片（把图片放进 `assets/img/` 目录后引用）：

![示例配图](./assets/img/adascope-preview.webp)
