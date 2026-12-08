# 栖云小筑 · 古风个人博客

一方纸墨，半窗松影。纯静态古风博客，无构建依赖，直接部署于 GitHub Pages。

**线上地址**：<https://royanddyy.github.io/>

已发布至 [`Royanddyy/Royanddyy.github.io`](https://github.com/Royanddyy/Royanddyy.github.io)，由 GitHub Pages 从 `main` 分支根目录自动构建。

## 本地预览

```powershell
cd C:\Users\Administrator\Documents\qiyun-blog
python -m http.server 8080
```

浏览器打开 <http://127.0.0.1:8080>。

## 目录

```
index.html          首页
archive.html        文集 / 检索
about.html          关于
404.html            404 页
essays/             六篇文章页
assets/style.css    样式
assets/app.js       交互（夜读、检索、目录、竖排、进度）
assets/favicon.svg  印章图标
assets/og.png       社交分享图
feed.xml            RSS 订阅
sitemap.xml         站点地图
robots.txt          爬虫说明
```

## 自定义

- **站名、署名、简介**：全局搜索「栖云」「云栖」「Royanddyy」，替换为你的信息。
- **文章**：`essays/` 下六篇为示例文稿，可直接改写正文；标题、摘要、日期在每页 `<head>` 与页头中同步修改。
- **新增文章**：复制任一文章页，改正文与前后篇链接，并在 `archive.html`、`feed.xml`、`sitemap.xml` 中补一条。
- **配色与字体**：`assets/style.css` 顶部 `:root` 与 `html[data-theme="night"]` 变量。
- **社交链接**：页脚与 `about.html` 中的 GitHub 地址。
- **域名**：若绑定自定义域名，需同时替换各页 `<link rel="canonical">`、Open Graph URL、`feed.xml` 与 `sitemap.xml` 中的绝对地址。

## 特性

- 宣纸质感、墨山、印章、竖排阅读、夜读模式
- 文集检索与分类筛选（纯前端）
- 文章自动目录、阅读进度、复制链接
- 响应式布局，支持键盘与减少动态偏好
- 无广告、无统计、无外部依赖

## 更新

仓库 `Royanddyy/Royanddyy.github.io`，`main` 分支根目录，由 GitHub Pages 自动构建。

- 少量修改：直接在 GitHub 网页打开对应文件，编辑并提交，约一分钟后自动更新。
- 本地修改：配置好 Git 凭据后 `git add . && git commit -m "更新" && git push`。
- 新增文章后，记得同步更新 `archive.html`、`feed.xml` 与 `sitemap.xml`。

## 版权

站点代码与样式可自由取用；示例文章为习作，转载请先来信。
