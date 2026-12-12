# Audi — Beyond Form V4

**Beyond appearance. Beyond motion. Beyond form.**

超越外观。超越运动。超越形态。

独立设计作品。手机与桌面均支持简体中文和英文，包含品牌首页、车型展厅、车型对比、六个车型详情页、配置器、电动汽车、Audi Sport、工程技术、设计专题、摄影署名及法律信息，共 16 个页面。

首次访问跟随浏览器语言，也可以用右上角的“中文 / EN”即时切换。普通入口会记住选择，带 `?lang=zh-CN` 或 `?lang=en` 的分享链接优先使用指定语言。英文车型标识、作品原名和许可名称保留原文。

[滚动叙事与中间帧](CINEMA.md) · [V4 变更及数据来源](V4-CHANGES.md) · [V4 测试与实拍对照](V4-QA.md) · [三维资产与接入](src/studio/README.md) · [设计系统](DESIGN.md)

### 体验入口

| 目标 | 生产构建内路径 |
| --- | --- |
| 中文首页与四段光影章节 | `zh-CN/` |
| 英文工程实验室 | `en/technology/` |
| 配置、保存及实时光照样件 | `zh-CN/configure/` |
| 对比 Q6 与 RS | `?lang=zh-CN#/compare?cars=q6,rs-gt` |
| 历史材质分享示例 | `?lang=en#/configure?paint=red&wheel=silver&trim=cognac` |

在配置页打开「实时光照 · 材质样件」可拖动、双指缩放或用方向和缩放按钮操作。没有可复核的授权整车文件，公开版本保留摄影配置器。实时样件仅供材质观察，车辆 360°、开门和车灯控制未开放。

### 历史版本

[V3 交互与视觉对比](docs/motion/README.md) · [V3 变更记录](V3-CHANGES.md) · [V3 实测与截图](V3-QA.md) · [移动端艺术指导](DESIGN.md) · [V2 验收档案](V2-QA.md)

## 本地运行

使用 Node.js 22 和 npm。

```sh
npm ci
npm run dev
```

## 生产构建

```sh
npm run build
npm run preview
```

`dist/` 是可静态部署的完整产物。先用 TypeScript 检查，再由 Vite 打包，最后生成 32 个双语页面、站点地图和第三方许可。开发服务器沿用 `?lang=zh-CN#/models/q6` 入口。运行 `npm run preview` 可访问静态路径 `/zh-CN/models/q6/`。使用 HTTP 服务预览，直接打开磁盘上的 HTML 无法正确加载模块。

## GitHub Pages

本项目已使用公开仓库的 GitHub Actions 部署。`main` 分支的更新会触发构建与发布。[中文站点](https://jiangjinzhou01-ctrl.github.io/audi-global-digital-experience/?lang=zh-CN) · [英文站点](https://jiangjinzhou01-ctrl.github.io/audi-global-digital-experience/?lang=en)

Pull Request 会运行类型检查、生产构建和浏览器测试，并上传 Playwright 报告。合入 main 后，工作流在通过同样的检查后发布 `dist/`。V4 保留相对路径，子目录的静态入口用 base 指向构建根目录，GitHub Pages 只需原生目录索引。部署至其他域名时同步更新 src/routes.ts 内的 production 和 index.html 默认分享图域名，再重新构建。GitHub Pages 控制缓存头。脚本和样式按内容散列，固定路径的摄影更新需考虑 CDN 过期时间。

### 回滚

V4 与后续滚动叙事重构通过 [PR #4](https://github.com/jiangjinzhou01-ctrl/audi-global-digital-experience/pull/4) 和上述工作流发布。如需回滚，可从当时最新 main 另开回滚分支，使用 `git revert <合并后的压缩提交>`，普通双亲合并改用 `git revert -m 1 <合并提交>`，再通过 PR 验收并发布。基准代码可从 `3ab75e68e391a07f1686e70ba8ecdfc3be4f4c31` 检出构建。无需改写历史。回滚后 V4 新路径不能继续使用，原有 Hash 分享与配置存档仍有效。

## 浏览器测试

```sh
npm run build
npx playwright install --with-deps chromium firefox webkit
npm test
```

Playwright 启动仓库子路径上的 Vite 生产预览，检查全部路由、双语、11 种视口、导航、材质与故障恢复。运行 `npx playwright show-report` 查看本地报告。

可从 **Actions → Deploy static site to GitHub Pages** 查看部署状态与线上链接。

## 结构

- `src/data.ts` 管理车型、技术章节、导航与引用。
- `src/i18n.ts` 和 `src/zh-CN.json` 管理语言偏好、中文界面与车型文案。
- `src/mobile.css` 与 `src/useCompact.ts` 组织紧凑屏幕与手机横屏的排版和交互。
- `src/motion.ts` 统一帧调度、视口监听和文字入场。`src/cinema.css` 与 `src/motion.css` 分别控制滚动叙事和基础交互。`src/PhotoSwap.tsx` 在图像解码完成后切换照片。
- `src/Home.tsx` 与 `src/Sequence.tsx` 组织开场、镜头联动与首页各章节。`src/Stats.tsx` 使用 `src/counter.ts` 做测量值插值和格式化。
- `src/catalog.ts`、`src/routes.ts` 与 `scripts/generate.mjs` 管理静态内容、元信息和旧路径。
- `src/Compare.tsx`、`src/collection.tsx` 与 `src/specs.ts` 处理车型对比、收藏和数据出处。
- `src/studio/` 提供按需加载的三维材质工作台和整车绑定接口。
- `src/Range.tsx` 实现车身类别、动力和系列的组合筛选。
- `src/Configuration.tsx` 管理真实前后视角、配色、轮毂表面处理、内饰材质和本机保存。
- `src/Stories.tsx` 包含车型详情与品牌专题。
- `src/Technology.tsx` 与 `src/Lab.tsx` 管理六个互动工程章节。`src/Gallery.tsx` 负责摄影浏览器，放大后按需请求原尺寸图像。
- `src/ui.tsx` 提供通用图形、按钮、手势与对话框行为。
- `public/media/` 保存本地摄影资料与配置器成像。逐项署名保存在 `credits.json`，也可从页脚的 Image credits 进入。
- `public/fonts/` 包含自托管的 Manrope 字体及 SIL 开放字体许可证。

## 摄影与配置器

RS e-tron GT performance 首屏来自真实摄影，经过抠像、色调处理和接触阴影合成。混凝土展厅是为本次设计生成的建筑背景。手机和桌面分别构图。

配置器采用同一辆 RS e-tron GT performance 的前、后两张照片。三种车漆、两种轮毂表面处理形成 12 张外观视图。两张内饰材质视图取自 2021 款 RS e-tron GT 的车门细节。界面标明为摄影材质研究，颜色与配置用于视觉演示。程序将选择保存在本地浏览器。

通过“保存、对比与分享”可以存入方案 A 或 B、比较差异、重新应用或移除方案。两套配置存在差异时，拖动照片分隔线或使用左右方向键比较同机位的效果。分享地址包含语言、车漆、轮毂和内饰，其他设备可直接打开。浏览器存储兼容 V2 的当前配置。

所有再加工摄影延续各自的原始许可。品牌商标归相应权利人所有。

## 浏览与可访问性

车型和首屏支持触摸滑动。菜单与照片浏览器使用原生模态对话框，支持焦点约束、Escape 关闭和返回焦点。照片浏览器也支持左右方向键。系统减少动态效果时，页面转场、镜头推进、遮罩动画与视差均会停止。

Unofficial design concept. Created for portfolio and demonstration purposes. Not affiliated with AUDI AG.
