# shanelevs.github.io

账号根站主页，只展示两个产品：[Capypara](https://shanelevs.github.io/Capypara/) 与 [GoodJob](https://shanelevs.github.io/GoodJob/)。

- `index.html`：个人主页（一屏不滚动，进来就能看到两张 HoloCard 产品卡和链接）。纯静态、无构建、无外部字体。
- `assets/aurora.js`：极光背景，移植自 dithercn 的 Aurora 示例（MIT，dither-core 引擎；WebGL 片元着色器与调色板保持一致，只把 React 外壳换成无依赖原生 JS）。参数按参考截图：边缘绿、尖端蓝、5 道帘幕、高度 0.16、间距 0.1、摆幅 0.5、湍流 1.1、9 条光线、光长 0.5、边缘辉光 0.8、倾角 0°、漂移 -0.25、光线朝下、无遮罩、blue-noise 矩阵、2px 单元格、开启动画。每帧只画一个像素/单元格、上限 30fps，离屏或标签页隐藏时暂停，`prefers-reduced-motion` 下只画静止帧；无 WebGL / 无 JS 时用 `.aurora-layer` 的 CSS 极光渐变兜底。
- `icons/capypara-logo.svg`：Capypara 的头顶柚子水豚标记（从 Capypara 仓库的 `public/logo.svg` 同步，主页卡面里用）。
- `icons/bee.png`：GoodJob 的蜜蜂标记（源自 GoodJob 仓库的蜜蜂 SVG，已去掉背景方块，栅格化为 320px 透明 PNG），主页里用。
- `icons/avatar.png`：GitHub 头像的本地副本（128px），页眉和站点图标用，不再实时从 GitHub 拉取。
- `404.html`：GitHub Pages 的项目站路径区分大小写，`/capypara/**`、`/goodjob/**` 会在边缘节点直接 404，到不了各自项目站的 404 页。这里用账号级自定义 404 把仓库名大小写写错的链接改写到正确大小写（`/Capypara/**`、`/GoodJob/**`），旧仓库名 `/agentdeck/**` 也重定向到 `/Capypara/**`；其他未命中的地址显示「页面不存在」并回到主页。新增项目站时，在 `404.html` 的 `routes` 数组里加一行即可。

不要在这里放产品站内容，那部分由各产品仓库构建后部署到 `/<仓库名>/`。

**注意：`404.html` 不能删、不能漏。** 删掉它，所有写错大小写的 `/capypara/**`、`/goodjob/**` 链接和旧的 `/agentdeck/**` 链接都会直接 404。
