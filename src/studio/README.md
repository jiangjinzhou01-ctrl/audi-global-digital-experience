# 光照工作台及整车接入

V5 沿用的可用资产包括带清漆、合金与内饰的实时样件，以及 14 张可回退的摄影研究视图。材质仅表达设计意图。光照工作台与摄影模式共用 Build，修改会自动保存在当前浏览器，A/B 存档、分享与还原继续使用同一数据模型。

## 模型审查

2026-12-12 查阅 [Sketchfab 的候选条目](https://sketchfab.com/3d-models/2026-audi-rs-e-tron-gt-performance-7d46935b6a6048429332156ff6d9bdb5)。上传者 BMW'S Lost Proxy 标为 CC BY 4.0，元数据为 760,165 面、43 张纹理。官方下载接口要求认证，描述只有外部图片。无法检查实际文件、原始权属、几何、车门枢轴和座舱完整度。其他检索结果包含不同年款，GitHub 搜索未找到同时满足条件的 GLB。未导入这些资源。没有使用浏览器缓存或第三方查看器提取文件。

## 接入步骤

1. 取得可修改和公开再分发的 RS e-tron GT performance 文件，留存作者、授权、版本和变更说明。核对德国市场数据表、四视图、驾驶侧、内饰、灯组及车门铰链。未通过前保持 vehicle.ts 中 approved 为空。
2. 以米为单位、Y 轴向上、地面为零，车体居中。每个车门节点的局部 Y 轴须与真实铰链重合，旋转值用弧度。烘焙遮蔽到 glTF occlusionTexture。保留饰面分区、独立灯组和内部座舱。建议先制备中低档 Meshopt 压缩网格与 1K/2K KTX2 贴图，按目标 GPU 的实际纹理预算调整。只使用完整内嵌资源的 GLB。
3. 文件放在 public/media 下，在 vehicle.ts 写入 Vehicle 条目，file 相对该目录。填写 SHA-256、车内视点、目标、车门轴节点和 glTF 材质名称。发布署名及授权记录。bind.ts 校验摘要与分区、绑定材质和发光体，仅在有模型时加载 Meshopt、KTX2 和 GLTFLoader。缺失区域会停止加载并返回摄影工作室。
4. 在实体设备上重复测试旋转与双指缩放、铰链、灯光、切换座舱、色彩校准、纹理占用、上下文丢失与关闭重开。运行现有回归后补充真实模型的交互和截图基准。目前没有把整车渲染路径标为验收通过。

## 资源寿命

工作台由用户主动打开。OrbitControls 仅在交互、惯性收敛、尺寸变化或环境切换时请求帧。小屏设备限制起始 DPR，连续慢帧降低分辨率。关闭时断开观察器、事件与动画，释放网格、材质、环境纹理、阴影、渲染器和上下文。光照请求按版本丢弃迟到结果。样件使用接触投影和 HDR 环境反射，没有额外的全屏 SSAO 通道。

环境为 Poly Haven 1K HDR 原件，采用 [CC0](https://polyhaven.com/license)。展厅来自 Sergej Majboroda 的 [Studio Small 08](https://polyhaven.com/a/studio_small_08)。日间与夜间来自 Greg Zaal 的 [Potsdamer Platz](https://polyhaven.com/a/potsdamer_platz) 及 [Shanghai Bund](https://polyhaven.com/a/shanghai_bund)。不随首屏请求。
