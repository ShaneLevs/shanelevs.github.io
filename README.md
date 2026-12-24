# shanelevs.github.io

账号根站主页，只展示两个产品：[AgentDeck](https://shanelevs.github.io/AgentDeck/) 与 [GoodJob](https://shanelevs.github.io/GoodJob/)。

- `index.html`：个人主页（一屏不滚动，进来就能看到两张 HoloCard 产品卡和链接）。纯静态、无构建、无外部字体。
- `assets/dither-bg.js`：Aceternity UI「Dither Shader」风格的抖动背景（自包含，无依赖、无构建）。画面在离线阶段按参考组件算法烘焙好（480×360 抖动网格、4×4 Bayer 矩阵、`original` 保色模式、每通道四阶量化，共 24 色），以调色板 PNG 的 data URI 内嵌在 JS 里，仓库不保存原图、页面也不请求图片文件。运行时用一个小 WebGL2 shader 绘制：双线性采样 + 5 点模糊让画面更糊更柔和，叠加很轻的风动微光；鼠标悬停/划过会在指针处推挤、旋涡并荡开一圈圈波纹和拖尾，停下也会轻轻波动。无 WebGL2 时退回 Canvas 2D 画一张静态柔和版；`prefers-reduced-motion` 下只画静态一帧；无 JS 时用 `body` 的 CSS 蓝色渐变兜底。
- `icons/agentdeck-logo.svg`：AgentDeck 的头顶柚子水豚标记（从 AgentDeck 仓库的 `public/logo.svg` 同步，主页卡面里用）。
- `icons/bee.png`：GoodJob 的蜜蜂标记（源自 GoodJob 仓库的蜜蜂 SVG，已去掉背景方块，栅格化为 320px 透明 PNG），主页里用。
- `icons/avatar.png`：GitHub 头像的本地副本（128px），页眉和站点图标用，不再实时从 GitHub 拉取。
- `404.html`：GitHub Pages 的项目站路径区分大小写，`/agentdeck/**`、`/goodjob/**` 会在边缘节点直接 404，到不了各自项目站的 404 页。这里用账号级自定义 404 把仓库名大小写写错的链接改写到正确大小写（`/AgentDeck/**`、`/GoodJob/**`）；其他未命中的地址显示「页面不存在」并回到主页。新增项目站时，在 `404.html` 的 `routes` 数组里加一行即可。

不要在这里放产品站内容，那部分由各产品仓库构建后部署到 `/<仓库名>/`。

**注意：`404.html` 不能删、不能漏。** 删掉它，所有写错大小写的 `/agentdeck/**`、`/goodjob/**` 链接都会直接 404。
