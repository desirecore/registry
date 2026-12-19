---
title: 安装 Trends Hub 中文热榜 MCP
---

# 安装 Trends Hub 中文热榜 MCP 1.7.0

在 Windows 上准备 Node.js 和 npm，确认能运行 npx。此版本使用 Node.js 24 验证。首次获取依赖需联网访问 npm，无需配置 API 密钥。

提供中文工具说明，可按来源获取热点、科技资讯和阅读榜单。通过本地 stdio 启动，需要 Node.js 和 npm。调用时会向所选站点发送榜单请求和筛选条件，无需填写账号或密钥。外部内容仅供参考，来源可能限流或更改接口。

从服务市场选择本机，核对以下启动配置后确认安装。已通过市场接入时无需再次手动注册。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "mcp-trends-hub@1.7.0"
  ]
}
```

连接测试应列出 21 个工具。可用澎湃新闻热榜验证网络。某个榜单访问失败时应分别检查对应站点。 如启动失败，检查 npx、npm 网络及服务错误，保留固定版本重试。

[使用示例](./usage.md) · [来源和许可](./THIRD_PARTY_NOTICES.md)
