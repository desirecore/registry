---
title: 安装 AntV Chart MCP
---

# 安装 AntV Chart MCP 0.9.10

在 Windows 的 DesireCore 服务市场中选择本条目，核对版本和下列范围后发起安装。确认 Node.js 版本至少为 18，并可运行 npx。首次准备依赖需要访问 npm，无需填写 API 密钥。

本地 stdio 进程默认会把图表数据、标题、标签或坐标发送到 antv-studio.alipay.com，结果可能是可分享的远程链接。使用前确认允许外发，不要提交内部数据、个人信息或密钥。托管服务另受上游条款和可用性限制。也可自行部署兼容渲染端点并另行配置。

发起连接测试前可对照下方配置，无需再手动注册第二份服务。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "@antv/mcp-server-chart@0.9.10",
    "--transport",
    "stdio"
  ]
}
```

连接成功后应能列出 27 个工具。工具发现不验证在线渲染服务。只在获准使用相应服务后用公开样本测试渲染。

如连接失败，先检查运行时版本、包下载网络和服务端错误，再重试连接。不要用浮动版本替代收录版本。

[使用说明](./usage.md) · [制品与许可](./THIRD_PARTY_NOTICES.md)
