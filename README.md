# shanelevs.github.io

账号根站主页，只展示两个产品：[AgentDeck](https://shanelevs.github.io/AgentDeck/) 与 [GoodJob](https://shanelevs.github.io/GoodJob/)。

- `index.html`：个人主页（纸面编辑风，两张产品卡链到各自产品站）。纯静态、无构建、无外部字体。
- `icons/bee.png`：GoodJob 的蜜蜂标记（源自 GoodJob 仓库的蜜蜂 SVG，已去掉背景方块，栅格化为 320px 透明 PNG），主页里用。AgentDeck 图标直接引用项目站的 `/AgentDeck/icons/logo.png`。
- `icons/avatar.png`：GitHub 头像的本地副本（128px），页眉和站点图标用，不再实时从 GitHub 拉取。
- `assets/gradient-ascii.js`：Vue Bits「Gradient ASCII」的 vanilla WebGL2 移植（无框架、无构建），主页全屏背景。不支持 WebGL2 时自动移除，不画任何东西。许可证为 MIT + Commons Clause，版权归 David Haz，文件头保留声明。
- `404.html`：GitHub Pages 的项目站路径区分大小写，`/agentdeck/**`、`/goodjob/**` 会在边缘节点直接 404，到不了各自项目站的 404 页。这里用账号级自定义 404 把仓库名大小写写错的链接改写到正确大小写（`/AgentDeck/**`、`/GoodJob/**`）；其他未命中的地址显示「页面不存在」并回到主页。新增项目站时，在 `404.html` 的 `routes` 数组里加一行即可。

不要在这里放产品站内容，那部分由各产品仓库构建后部署到 `/<仓库名>/`。

**注意：`404.html` 不能删、不能漏。** 删掉它，所有写错大小写的 `/agentdeck/**`、`/goodjob/**` 链接都会直接 404。
