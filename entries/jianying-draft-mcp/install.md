# 安装 剪映官方 MCP 0.8.118

准备 Node.js 18.17 或更新版本及 npm。检查目标 Agent 中是否已有剪映官方 MCP，已有则复用，避免重复注册。目录安装的是 npm 连接器，剪映桌面程序、账号登录、授权与配套 Skill 请按[剪映官方指南](https://jianying.com/jianying-pc-mcp.md)处理。

在 Windows 的 DesireCore 服务市场选择本机，核对以下固定配置后安装。首次获取依赖需访问 npm。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "--registry=https://registry.npmjs.org/",
    "@capcut/jianying-mcp@0.8.118"
  ]
}
```

配置成功后应发现 30 个工具。[使用说明](./usage.md) · [制品与许可](./THIRD_PARTY_NOTICES.md)
