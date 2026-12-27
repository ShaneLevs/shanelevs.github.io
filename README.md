# shanelevs.github.io

账号根站主页，只展示两个产品：[Capypara](https://shanelevs.github.io/Capypara/) 与 [GoodJob](https://shanelevs.github.io/GoodJob/)。

- `index.html`：个人主页（一屏不滚动，进来就能看到两张 HoloCard 产品卡和链接）。纯静态、无构建、无外部字体。
- `assets/meadow.js`：俯视角像素草地背景（WebGL1 全屏片元，低分辨率画布 2px 格最近邻放大，蓝噪声抖动 8 色调色板）。风是两层梯度噪声叠加的不规则阵风块，整体沿风向漂移；支持鼠标指针拨草与点击阵风环；光影按电脑本地时间在 9 个 24h 关键帧之间连续插值（调色板、太阳方位、定向受光强度、穗尖碎光、scrim 与 CSS 兜底色）。每帧 1 次 draw call、上限 30fps，离屏或标签页隐藏时暂停，`prefers-reduced-motion` 下只画当前时刻的静止帧，慢帧自动降到 3px 格；无 WebGL / 无 JS 时用 `.meadow-layer` 的 CSS 渐变兜底。卡片为半透明毛玻璃（`backdrop-filter`），配色改为与草地同频的暖色材质：Capypara 深苔绿、GoodJob 麦草纸色，文字与描边保持足够对比度。`assets/aurora.js` 保留一个发布周期以便回滚。`docs/meadow-*` 是方案、样张与预览图。
- `icons/capypara-logo.svg`：Capypara 的头顶柚子水豚标记（从 Capypara 仓库的 `public/logo.svg` 同步，主页卡面里用）。
- `icons/bee.png`：GoodJob 的蜜蜂标记（源自 GoodJob 仓库的蜜蜂 SVG，已去掉背景方块，栅格化为 320px 透明 PNG），主页里用。
- `icons/avatar.png`：GitHub 头像的本地副本（128px），页眉和站点图标用，不再实时从 GitHub 拉取。
- `404.html`：GitHub Pages 的项目站路径区分大小写，`/capypara/**`、`/goodjob/**` 会在边缘节点直接 404，到不了各自项目站的 404 页。这里用账号级自定义 404 把仓库名大小写写错的链接改写到正确大小写（`/Capypara/**`、`/GoodJob/**`），旧仓库名 `/agentdeck/**` 也重定向到 `/Capypara/**`；其他未命中的地址显示「页面不存在」并回到主页。新增项目站时，在 `404.html` 的 `routes` 数组里加一行即可。

不要在这里放产品站内容，那部分由各产品仓库构建后部署到 `/<仓库名>/`。

**注意：`404.html` 不能删、不能漏。** 删掉它，所有写错大小写的 `/capypara/**`、`/goodjob/**` 链接和旧的 `/agentdeck/**` 链接都会直接 404。
