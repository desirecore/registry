# 安装 飞书官方 OpenAPI MCP 0.5.1

准备 Node.js 20 或更新版本、npm 和飞书开放平台应用。给应用开通文档正文读取权限及测试文档访问权限。在仅自己可访问的专用目录创建 `feishu-mcp.json`，包含应用的 `appId` 和 `appSecret`。安装时选中该目录作为服务工作目录。不要把配置提交到 Git 或发进聊天。

```json
{"appId":"替换为本机应用 ID","appSecret":"替换为本机应用 Secret"}
```

需要支持 MCP 数据目录选择的桌面客户端。

在 Windows 的 DesireCore 服务市场选择本机，核对以下固定配置后安装。首次获取依赖需访问 npm。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "@larksuiteoapi/lark-mcp@0.5.1",
    "mcp",
    "--config",
    "feishu-mcp.json",
    "--mode",
    "stdio",
    "--language",
    "zh",
    "--token-mode",
    "tenant_access_token",
    "--tools",
    "docx.v1.document.rawContent"
  ],
  "requiresDataDirectory": true
}
```

配置成功后应发现 1 个工具。[使用说明](./usage.md) · [制品与许可](./THIRD_PARTY_NOTICES.md)
