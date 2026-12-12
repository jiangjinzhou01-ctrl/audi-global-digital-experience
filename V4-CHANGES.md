# Audi — Beyond Form V4

Beyond appearance. Beyond motion. Beyond form.

超越外观。超越运动。超越形态。

基线为 `3ab75e6`，对应已上线的 V3 连续圆角版本。V4 在 [PR #4](https://github.com/jiangjinzhou01-ctrl/audi-global-digital-experience/pull/4) 中独立审核。保留 React 19、严格 TypeScript、Vite 与 GitHub Pages。

## 滚动叙事修订

在 `e496edb` 上重排首页。四组数据计数、独立镜头运动、柔边交接、全站摄影对焦与分层文字使用同一套视口调度。补充 [截图、参数与验收方法](CINEMA.md)。沿用已署名的车尾、座舱和概念车细节摄影。没有新增模型、字体、第三方脚本或运行时依赖。

## 体验变化

| 场景 | V4 可用内容 |
| --- | --- |
| 首页 | 暗部揭示、实拍灯带描线、横竖独立构图。保留三组可手动切换的封面，增加四段随滚动变化的影像、章节跳转与车型入口。 |
| 展厅 | 车身、动力和车系叠加筛选，收藏与仅看收藏。当前设备可保留选择。 |
| 对比 | 最多三辆并排。尺寸包络与车轴用同一比例，数据条从零开始。常规和起步控制数据分行。链接可在新设备恢复顺序。 |
| 车型 | A 系列强调侧影，Q 系列强调舱内空间，RS 采用深色性能页，Concept C 采用展览摄影。新增关联车型、分车系图库、德国市场技术表与出处。 |
| 技术 | 前后轴分配、驱动与回收和充电路径、气流速度、灯光单元、路线与温控、结构拆解。全部为原理示意。 |
| 工作室 | 摄影配置器保留 A/B 保存、恢复、差异、滑动对照与链接。Three.js 工作台可旋转与缩放三个材质样件，调整饰面及切换三套 HDR 环境。 |
| 兼容性 | 旧语言参数、Hash、当前配置与已有 A/B 存档保留。拒绝存储时采用内存状态。缺少 WebGL2 时可关闭工作台继续使用摄影模式。 |

## 技术选择

- `src/catalog.ts` 统一每个入口的标题、描述、Open Graph、语言、规范地址及结构化数据。`scripts/generate.mjs` 用构建期模块生成中英文静态摘要、车型来源、工程说明和跨页链接。启用脚本后由 React 接管，交互区在客户端渲染。
- `src/routes.ts` 同时支持仓库子路径和旧 Hash。新路径示例为 `zh-CN/models/q6/`。片段地址不会让搜索引擎获取独立 HTML，保留给已有书签、配置和对比状态。规范地址与 Sitemap 均指向独立页面。
- `src/collection.tsx` 管理收藏、对比、跨标签页存储事件及异常值过滤。`src/specs.ts` 管理有版本和出处的参数。车型图像仅代表车系，未依据实拍车辆推测动力版本。
- 对比区响应式图片按实际列数选择。车型页提供手机 960 像素 AVIF 与 WebP 回退。首次访问只提示当前路由的模块和首图，首页工作室接近视窗才挂载。光照组件、Three.js 和模型解析器分开打包。
- `src/vitals.ts` 空闲加载 web-vitals。开发者可查看浏览器 Performance 的 audi:LCP、audi:CLS、audi:INP 标记，或订阅 audi:vital 事件。数据按文档生命周期记录。没有跨用户采集、上传服务或真实用户分位报告。
- 继续使用原生路由事件、SVG 及浏览器 View Transition。手势、焦点、错误重试和减少动态效果继续使用现有组件。三维层使用 Three.js 与 OrbitControls，按需绘制，无需再引入第二套 React 渲染运行时。

## 资料与许可

新增 12 张 Wikimedia Commons 摄影原图的 WebP 衍生版本，摄影作者、原始页面、改动、许可与响应式版本均记录在 [署名清单](public/media/credits.json)。新摄影来自 Damian B Oh、Alexander-93、Alexander Migl、© M 93、Dinkun Chen 和 Matti Blume。衍生摄影遵循各自的 CC BY-SA 4.0 或 CC BY-SA 3.0 DE。A5 座舱为 B10 Avant 参考，A6L 中国长轴版和 2021/2023 年 GT 内饰单独标注。Concept C 没有引入未经核实的内饰图。保留既有建筑合成说明、Manrope 字体许可、商标与独立作品声明。

三套 Poly Haven 环境光为 CC0。下载路径、作者、模型候选审查与资产接入流程见 [三维资源记录](src/studio/README.md)。构建产物提供 third-party.txt。未纳入不可核实的整车模型。工作台的样件和摄影效果均不表示官方可购买配置。

## 车型数据的阅读方式

| 德国市场资料 | 版本 | 表格日期 |
| --- | --- | --- |
| [A5](https://www.audi.com/en/audi-a5-sedan-16091) | Sedan TFSI S tronic 150 kW | 2026-10-26 |
| [A6](https://www.audi.com/en/audi-a6-sedan-16598) | Sedan TFSI S tronic 150 kW | 2026-07-09 |
| [Q5](https://www.audi.com/en/audi-q5-suv-12871) | SUV TDI quattro S tronic 150 kW | 2026-10-29 |
| [Q6](https://www.audi.com/en/audi-q6-suv-e-tron-15939) | SUV e-tron quattro 315 kW | 2026-10-01 |
| [RS](https://www.audi.com/en/audi-rs-e-tron-gt-performance-16050) | RS e-tron GT performance 550 kW | 2026-10-01 |

每个详情页和对比表均链接到对应版本的官方 PDF。尺寸范围对应不同装备与悬架，宽度不含外后视镜。示意图采用各区间下限，前后悬位置仅作示意。Q5 仅计发动机额定功率。电动续航使用 WLTP 综合值，充电时间指厂商条件下直流 10–80%。起步控制下 RS 为 680 kW、2.5 秒。常规值为 550 kW、2.9 秒。未对概念车补填量产数据。
