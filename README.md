# shanelevs.github.io

账号根站主页，只展示两个产品：[Capypara](https://shanelevs.github.io/Capypara/) 与 [GoodJob](https://shanelevs.github.io/GoodJob/)。

- `index.html`：个人主页（一屏不滚动，进来就能看到两张 HoloCard 产品卡和链接）。纯静态、无构建、无外部字体。
- `assets/meadow.js`：俯视角像素草地背景（WebGL1 全屏片元，低分辨率画布 2px 格最近邻放大，蓝噪声抖动 8 色调色板）。风是两层梯度噪声叠加的不规则阵风块，整体沿风向漂移；支持鼠标指针拨草与点击阵风环；光影按电脑本地时间在 9 个 24h 关键帧之间连续插值（调色板、太阳方位、定向受光强度、穗尖碎光、scrim 与 CSS 兜底色），并把当前调色板写进 `.scene` 的 `--meadow-0..3`，供卡面取色。每帧 1 次 draw call、上限 30fps，离屏或标签页隐藏时暂停，`prefers-reduced-motion` 下只画当前时刻的静止帧，慢帧自动降到 3px 格；无 WebGL / 无 JS 时用 `.meadow-layer` 的 CSS 渐变兜底。`assets/aurora.js` 保留一个发布周期以便回滚。`docs/meadow-*` 是方案、样张与预览图。

  **卡片是躺在草地上的**，草地分两遍画：
  1. 地面那一遍（`.meadow-layer` 里的 canvas）用 `u_cardA` / `u_cardB` 拿到两张卡的矩形，算出到卡片边缘的距离，在卡片周围和底下把草压平（草丝被向外梳、暗一档、不再闪碎光），并按太阳方位在背光一侧投一条窄影。
  2. 前景那一遍（`.scene` 里的 `canvas.meadow-front`，`pointer-events: none`，盖在卡片上面）画三样：压在卡片边缘上的草叶（迎风一侧侵入得多，其他边少一点，形状跟着风摆，风大时盖得更多）、云的投影、以及**最顶层的像素云本身**（会遮挡两张卡片）。没有云和草叶的地方它是透明的。

  **像素云**由算法生成，屏幕上常驻 3–4 朵从左往右、同时缓慢向上飘：初始错落铺满整个宽度，之后每有一朵从右缘或上缘飘出，隔 0.3–1.5 秒再从左边补入一朵（不会几朵挤在一起同时出现），速度按厚薄分档（薄快厚慢）。云生成时的高度在整屏范围内完全随机，其中 65% 落在上半屏。四个云槽位各烘一张 128×64 的格点 RGBA 纹理（R 密度，G/B 打包的高度场坡度），`generateCloud()` 参考俯视云朵算法移植：随机游走连通的云团骨架（沿风向 ±0.45，含桥接、子团与外缘薄絮）→ 近等比缩放到目标宽度（薄云压扁；`CLOUD_KINDS` 三档：薄 / 中 / 厚，各自的宽度、厚度、噪声与出现权重）→ 域扭曲 + 360° metaball 累加 `(1-d²)²·w` → 软饱和 `raw/(1+0.34·raw)` → fbm 噪声乘出空洞 → 3×3 高斯高度场求坡度 → 裁剪到有效包围盒。着色器按密度分 5 档（0.12 / 0.26 / 0.48 / 0.78 / 1.12）给透明度，用同一太阳/月亮方向做高度场自照明（`u_cloudLit/Mid/Shade/Deep` 四色阶，随 9 个时间关键帧插值），薄云带轻微闪烁。云在 y 的 `rows*0.24..0.76` 带内轻微漂移与上下浮动，飘出右边界即回收。云影在同一前景 pass 里按太阳方位与高度偏移采样（`shadowLen = 0.04 / max(sunAlt, 0.24)`，正午短、晨昏长且方向随方位旋转），叠在草叶、卡片之上、云本身之下。`prefers-reduced-motion` 下改为静止的一薄一厚两朵（宽屏放卡片两侧，竖屏放卡片上方）。`window.__meadow` 暴露 `setHour` / `placeClouds` / `spawnWave` / `getState` / `destroy` 便于预览与测试。

  卡片矩形是 `collectCards()` 用 `getBoundingClientRect()` 量出来的（窗口变化时重测，循环里每 20 帧兜底一次），改卡片尺寸或位置不用动着色器。`u_reach` 的两个分量分别是压草带宽度和草叶侵入深度（p-space，屏幕高度为 1）。第二遍拿不到 WebGL 上下文时自动移除，不影响地面那一遍。
- `assets/holo-card.css`：卡片的站点集成与玻璃材质。卡面底色用 `color-mix` 从 `--meadow-1/2/3` 派生（`backdrop-filter: blur(20px) saturate(1.35)`），所以白天是苔绿、黄昏转暖金、夜晚转深青，两张卡同一族色，只靠 logo 与文字区分；下缘用 `mask-image` 渐隐。`.holo-card__shadow` 已停用（`display: none`），接地阴影由草地着色器画。
- `assets/holo-card.js`：卡面绘制与全息着色器。卡面 canvas（630×880）只画一层极淡的高光和浅色文字（带 text-shadow），不再画实心底色和内描边；点阵 logo 为 132 列 1-bit 抖动（缩到 300px 宽时每格约 1.6px，不会糊）。`width: 336` 是卡片最大宽度。卡片现在是静止的：`idle: false`、`tiltMax: 0`、`hoverScale: 1`、`glare: 0`，鼠标移上去不再倾斜、放大或反光；唯一保留的指针交互是移上去时点阵 logo 渐显成彩色原图。
- `icons/capypara-logo.svg`：Capypara 的头顶柚子水豚标记（从 Capypara 仓库的 `public/logo.svg` 同步，主页卡面里用）。
- `icons/bee.png`：GoodJob 的蜜蜂标记（源自 GoodJob 仓库的蜜蜂 SVG，已去掉背景方块，栅格化为 320px 透明 PNG），主页里用。
- `icons/avatar.png`：GitHub 头像的本地副本（128px），页眉和站点图标用，不再实时从 GitHub 拉取。
- `404.html`：GitHub Pages 的项目站路径区分大小写，`/capypara/**`、`/goodjob/**` 会在边缘节点直接 404，到不了各自项目站的 404 页。这里用账号级自定义 404 把仓库名大小写写错的链接改写到正确大小写（`/Capypara/**`、`/GoodJob/**`），旧仓库名 `/agentdeck/**` 也重定向到 `/Capypara/**`；其他未命中的地址显示「页面不存在」并回到主页。新增项目站时，在 `404.html` 的 `routes` 数组里加一行即可。

不要在这里放产品站内容，那部分由各产品仓库构建后部署到 `/<仓库名>/`。

**注意：`404.html` 不能删、不能漏。** 删掉它，所有写错大小写的 `/capypara/**`、`/goodjob/**` 链接和旧的 `/agentdeck/**` 链接都会直接 404。
