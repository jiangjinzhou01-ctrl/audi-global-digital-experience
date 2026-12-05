# Audi — Form and Motion

独立设计作品。手机与桌面均支持简体中文和英文，包含品牌首页、车型展厅、六个车型详情页、配置器、电动汽车、Audi Sport、工程技术、设计专题、摄影署名及法律信息，共 15 个页面。

首次访问跟随浏览器语言，也可以用右上角的“中文 / EN”即时切换。普通入口会记住选择，带 `?lang=zh-CN` 或 `?lang=en` 的分享链接优先使用指定语言。英文车型标识、作品原名和许可名称保留原文。

[移动端艺术指导](DESIGN.md) · [V2 视觉与交互验收](V2-QA.md)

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

`dist/` 是可直接托管的静态站点。Vite 使用相对资源路径，页面使用 hash 路由。网站可部署在域名根目录或 GitHub Pages 的仓库子目录，直接访问和刷新车型详情页均无需服务器重写。

## GitHub Pages

本项目已使用公开仓库的 GitHub Actions 部署。`main` 分支的更新会触发构建与发布。[中文站点](https://jiangjinzhou01-ctrl.github.io/audi-global-digital-experience/?lang=zh-CN) · [英文站点](https://jiangjinzhou01-ctrl.github.io/audi-global-digital-experience/?lang=en)

工作流会安装依赖、执行类型检查和生产构建，再将 `dist/` 发布到 GitHub Pages。Vite 使用相对资源路径和 hash 路由，支持 `https://<用户名>.github.io/<仓库名>/` 的仓库子路径。

可从 **Actions → Deploy static site to GitHub Pages** 查看部署状态与线上链接。

## 结构

- `src/data.ts` 管理车型、技术章节、导航与引用。
- `src/i18n.ts` 和 `src/zh-CN.json` 管理语言偏好、中文界面与车型文案。
- `src/mobile.css` 与 `src/useCompact.ts` 组织紧凑屏幕与手机横屏的排版和交互。
- `src/Home.tsx` 组织首屏和首页各章节。
- `src/Range.tsx` 实现车身类别、动力和系列的组合筛选。
- `src/Configuration.tsx` 管理真实前后视角、配色、轮毂表面处理、内饰材质和本机保存。
- `src/Stories.tsx` 包含车型详情、滚动工程叙事、摄影浏览器与专题页面。
- `src/ui.tsx` 提供通用图形、按钮、手势与对话框行为。
- `public/media/` 保存本地摄影资料与配置器成像。逐项署名保存在 `credits.json`，也可从页脚的 Image credits 进入。
- `public/fonts/` 包含自托管的 Manrope 字体及 SIL 开放字体许可证。

## 摄影与配置器

RS e-tron GT performance 首屏来自真实摄影，经过抠像、色调处理和接触阴影合成。混凝土展厅是为本次设计生成的建筑背景。手机和桌面分别构图。

配置器采用同一辆 RS e-tron GT performance 的前、后两张照片。三种车漆、两种轮毂表面处理形成 12 张外观视图。两张内饰材质视图取自 2021 款 RS e-tron GT 的车门细节。界面标明为摄影材质研究，颜色与配置用于视觉演示。程序将选择保存在本地浏览器。

所有再加工摄影延续各自的原始许可。品牌商标归相应权利人所有。

## 浏览与可访问性

车型和首屏支持触摸滑动。菜单与照片浏览器使用原生模态对话框，支持焦点约束、Escape 关闭和返回焦点。照片浏览器也支持左右方向键。系统减少动态效果时，页面转场、镜头推进、遮罩动画与视差均会停止。

Unofficial design concept. Created for portfolio and demonstration purposes. Not affiliated with AUDI AG.
