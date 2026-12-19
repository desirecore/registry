# 安装 中文天气 MCP（Open-Meteo） 2.5.8

准备 Node.js 22 或更新版本。默认公开 API 不需要 Key，仅面向符合 [Open-Meteo 服务条款](https://open-meteo.com/en/terms)的用途。

在 Windows 的 DesireCore 服务市场选择本机，核对以下固定配置后安装。首次获取依赖需访问 npm。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "open-meteo-mcp-server@2.5.8"
  ]
}
```

配置成功后应发现 17 个工具。[使用说明](./usage.md) · [制品与许可](./THIRD_PARTY_NOTICES.md)
