# shanelevs.github.io

账号根站主页，只展示两个产品：[AgentDeck](https://shanelevs.github.io/AgentDeck/) 与 [GoodJob](https://shanelevs.github.io/GoodJob/)。

- `index.html`：个人主页（一屏不滚动，进来就能看到两张 HoloCard 产品卡和链接）。纯静态、无构建、无外部字体。
- `assets/wind-grass.js`：风吹草地背景，移植自 Dotmira 的「Wind Through Grass Background」（MIT，许可证头保留在文件顶部）。原组件是 React + TypeScript，这里改成无依赖、无构建的原生 JS：从 `[data-wind-grass]` 包装节点上的 data 属性读参数（`speed`、`wind`、`density`、`grass-height`、`horizon`、`color`、`tip-color`、`interactive`、`label`），默认值与组件一致。WebGL2 / WebGL1（`ANGLE_instanced_arrays`）逐叶实例化绘制，顶点着色器计算阵风、草叶弯曲与高光；指针划过像手一样拨开草丛并留下慢慢合拢的痕迹，点击送出环形阵风，横向拖动改变风向；键盘方向键拨草、Shift + 左右改变风向、回车或空格送风。无 WebGL 时退回 SVG 分带草丛；`prefers-reduced-motion` 下静止，只在用户操作后短暂回落；没有 JS 时用 `.scene` 的 CSS 黄昏渐变兜底。深色/浅色主题由根节点背景色自动决定，本页用蓝色黄昏的夜间草地。
- `icons/agentdeck-logo.svg`：AgentDeck 的头顶柚子水豚标记（从 AgentDeck 仓库的 `public/logo.svg` 同步，主页卡面里用）。
- `icons/bee.png`：GoodJob 的蜜蜂标记（源自 GoodJob 仓库的蜜蜂 SVG，已去掉背景方块，栅格化为 320px 透明 PNG），主页里用。
- `icons/avatar.png`：GitHub 头像的本地副本（128px），页眉和站点图标用，不再实时从 GitHub 拉取。
- `404.html`：GitHub Pages 的项目站路径区分大小写，`/agentdeck/**`、`/goodjob/**` 会在边缘节点直接 404，到不了各自项目站的 404 页。这里用账号级自定义 404 把仓库名大小写写错的链接改写到正确大小写（`/AgentDeck/**`、`/GoodJob/**`）；其他未命中的地址显示「页面不存在」并回到主页。新增项目站时，在 `404.html` 的 `routes` 数组里加一行即可。

不要在这里放产品站内容，那部分由各产品仓库构建后部署到 `/<仓库名>/`。

**注意：`404.html` 不能删、不能漏。** 删掉它，所有写错大小写的 `/agentdeck/**`、`/goodjob/**` 链接都会直接 404。
