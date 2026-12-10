# shanelevs.github.io

账号根站主页，只放三件事：

- `index.html`：个人主页，只展示两个产品（[AgentDeck](https://shanelevs.github.io/AgentDeck/)、[GoodJob](https://shanelevs.github.io/GoodJob/)）。视觉采用 StyleKit「量化线场」（Quantized Line Field）：每个产品标志只采样一次，转成 60×60 亮度表，用四档粗细的竖线分段绘制，缓慢流动噪声、指针弹簧散开、蓝色检测框；纸面色编辑风排版，衬线标题，只有位移没有阴影。纯静态单文件，无构建、无外部字体。
- `icons/goodjob.png`：GoodJob 图标的高清副本（源自 `GoodJob/build/icon.png` 缩至 256px），供线场采样（项目站只部署了 64px 版）。AgentDeck 图标直接采样项目站的 `/AgentDeck/icons/logo.png`。
- `404.html`：GitHub Pages 的项目站路径区分大小写，`/agentdeck/**`、`/goodjob/**` 会在边缘节点直接 404，到不了各自项目站的 404 页。这里用账号级自定义 404 把仓库名大小写写错的链接改写到正确大小写（`/AgentDeck/**`、`/GoodJob/**`）；其他未命中的地址显示「页面不存在」并回到主页。新增项目站时，在 `404.html` 的 `routes` 数组里加一行即可。

不要在这里放产品站内容，那部分由各产品仓库构建后部署到 `/<仓库名>/`。

**注意：`404.html` 不能删、不能漏。** 删掉它，所有写错大小写的 `/agentdeck/**`、`/goodjob/**` 链接都会直接 404。
