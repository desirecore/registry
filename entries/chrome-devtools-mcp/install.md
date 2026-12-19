---
title: 安装 Chrome DevTools MCP
---

# 安装 Chrome DevTools MCP 1.17.0

在 Windows 的 DesireCore 服务市场中选择本条目，核对版本和下列范围后发起安装。需另行安装 Chrome 稳定版，准备 npm 和满足 `^20.19.0 || ^22.12.0 || >=23` 的 Node.js。首次准备依赖需要访问 npm，无需填写 API 密钥。

服务按需启动带临时配置的无头 Chrome，不自动附着现有浏览器。已关闭本服务的使用统计和 CrUX 查询。页面仍会访问网络，浏览器本身的数据设置另计。页面内容、请求、截图和脚本结果可能返回给调用方。仅测试获授权的页面，提交表单或上传文件前确认影响。

发起连接测试前可对照下方配置，无需再手动注册第二份服务。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "chrome-devtools-mcp@1.17.0",
    "--headless",
    "--isolated",
    "--no-usage-statistics",
    "--no-performance-crux"
  ]
}
```

连接成功后应能列出 38 个工具。工具列表可用只说明 MCP 通信正常。另行调用 `list_pages` 确认 Chrome 可以启动。

如连接失败，先检查运行时版本、包下载网络和服务端错误，再重试连接。不要用浮动版本替代收录版本。

[使用说明](./usage.md) · [制品与许可](./THIRD_PARTY_NOTICES.md)
