# Audi — Form and Motion V2 验收

手机与桌面共用 15 个页面、6 款车型、一套筛选与配置状态。可直接进入[中文首页](https://jiangjinzhou01-ctrl.github.io/audi-global-digital-experience/?lang=zh-CN)或[中文配置工作室](https://jiangjinzhou01-ctrl.github.io/audi-global-digital-experience/?lang=zh-CN#/configure)。

## 手机上看到的变化

三张封面分别为 RS 的斜光混凝土展亭、Q6 的浅色展台、Concept C 的正面展览摄影。车身保持原片透视。导航在首屏融入背景，紧凑横屏为操作与摄影分配左右两个区域。只在 RS 专题下呈现 RS 的性能数据。

![三张中文手机封面](docs/v2/covers.webp)

展厅将整车放在介绍前，三个筛选条件收进底部面板。配置器在材质选择区滚动时保留上方车图，新图解码完成后再融合切换。[首页前后对照](docs/v2/home-comparison.webp) · [车型展厅对照](docs/v2/models-comparison.webp) · [配置工作室对照](docs/v2/configure-comparison.webp)

## 浏览器记录

生产构建通过 TypeScript 和 Vite 检查。Chromium 在模拟 GitHub Pages 子目录的 HTTP 服务上加载生产文件，逐页等待字体和图片解码，分别采集中英文 165 个页面视口。两轮均未发现页面级横向溢出、未加载的图片、HTTP 错误或控制台错误。另用正常动态效果检查三组封面，以及材质切换后的舞台位置和浏览器返回时的阅读位置。[结构化检查结果](docs/v2/results.json)

| 设备构图 | 测试视口，CSS px | 截图 |
| --- | --- | --- |
| 手机竖屏 | 320 × 640、360 × 800、375 × 812、390 × 844、412 × 915、430 × 932 | [六种尺寸](docs/v2/sizes.webp) |
| 平板与手机横屏 | 768 × 1024、844 × 390 | [两种构图](docs/v2/landscape-tablet.webp) |
| 桌面 | 1280 × 800、1440 × 900、1920 × 1080 | [1440px 基准与新版](docs/v2/desktop.webp) |

所有页面均有独立抓图，含六个车型详情、电动出行、技术、运动、设计、署名及法律页。[中文页面总览](docs/v2/pages-zh.webp) · [英文页面总览](docs/v2/pages-en.webp)

## 功能复核

Chromium 和 WebKit 均在 390 × 844 与 1440 × 900 运行交互检查，手机配置启用触摸。以下流程完成并检查了最终状态。

- 依次切换三个首屏专题，核对 RS 数据的显示归属；手机测试手势事件。
- 按动力与车系组合筛选 Q6、切换语言、触发空结果和重置，再以前后按钮或手势切换车型。
- 用“纯电”搜索，进入 Q6 详情并返回上一个页面。切换页脚地区面板语言，核对刷新后的选择。
- 遍历三种车漆、两种轮毂、两个外观视角的 12 种组合，以及两种内饰，核对图片文件与解码状态。
- 展开配置摘要、切换语言并刷新，核对已保存的车漆、轮毂与内饰，再重置为初始配置。
- 浏览技术摄影、使用方向键切换照片、Escape 关闭浏览器、展开摄影署名。

[菜单、搜索、筛选、配置及大图浏览截图](docs/v2/controls.webp)

## 桌面回归与修正

以提交 `2c655ef` 为基准，对三个桌面尺寸共 45 组英文首视口逐一比较。顶栏新增语言入口。排除 74px 顶栏后，除更新隐私文案的项目说明页，其他页面中像素差异超过每色道 16 级的面积最高为 0.0034%。项目说明页在三个尺寸中的差异为 1.38% 至 1.80%。计算使用相同压缩设置的截图，指标取单个像素三个色道中差异最大的值。

验收中修正了桌面首个性能指标的缩进、手机横屏导航和标题的重叠，以及平板封面左缘的断层。中文标题使用独立字距和换行规则。浏览器引擎与视口模拟未覆盖实体 iPhone、Android 手机的系统工具栏、屏幕亮度及触感差异。

截图中的摄影均来自项目内资产。逐图许可、原作者与合成说明见[素材清单](public/media/credits.json)。配置器为实拍材质研究，外观视角为前、后两张照片，内饰局部取自 2021 年款 RS e-tron GT。

Unofficial design concept. Created for portfolio and demonstration purposes. Not affiliated with AUDI AG.
