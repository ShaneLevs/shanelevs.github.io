# shanelevs.github.io

账号根站，只做两件事：

- `index.html`：根地址跳到 [AgentDeck 产品站](https://shanelevs.github.io/AgentDeck/)。
- `404.html`：GitHub Pages 的项目站路径区分大小写，`/agentdeck/**` 会在边缘节点直接 404，到不了 `AgentDeck` 仓库自己的 404 页。这里用账号级自定义 404 把仓库名大小写写错的链接改写到 `/AgentDeck/**`；其他未命中的地址显示「页面不存在」。

不要在这里放 AgentDeck 的站点内容，那部分由 `ShaneLevs/AgentDeck` 的 `website/` 构建后部署到 `/AgentDeck/`。
