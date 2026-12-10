# shanelevs.github.io

账号根站主页，只放两件事：

- `index.html`：个人主页（深色单页，纯静态，无构建）。分区：产品站（[AgentDeck](https://shanelevs.github.io/AgentDeck/)、[GoodJob](https://shanelevs.github.io/GoodJob/)）、我的项目（自有、近半年有更新的仓库）、Fork 项目（注明上游原作）。超过半年没更新的项目不列（截至 2026 年 12 月：QuickRecord、HaveARest 已剔除）。
- `404.html`：GitHub Pages 的项目站路径区分大小写，`/agentdeck/**`、`/goodjob/**` 会在边缘节点直接 404，到不了各自项目站的 404 页。这里用账号级自定义 404 把仓库名大小写写错的链接改写到正确大小写（`/AgentDeck/**`、`/GoodJob/**`）；其他未命中的地址显示「页面不存在」并回到主页。新增项目站时，在 `404.html` 的 `routes` 数组里加一行即可。

不要在这里放产品站内容，那部分由各产品仓库构建后部署到 `/<仓库名>/`。

**注意：`404.html` 不能删、不能漏。** 删掉它，所有写错大小写的 `/agentdeck/**`、`/goodjob/**` 链接都会直接 404。
