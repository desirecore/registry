---
title: 安装 Sequential Thinking MCP
---

# 安装 Sequential Thinking MCP 2.2.2

在 Windows 的 DesireCore 服务市场中选择本条目，核对版本和下列范围后发起安装。确认 Node.js 版本至少为 24，并可运行 npx。首次准备依赖需要访问 npm，无需填写 API 密钥。

通过本地 stdio 运行，步骤历史保存在服务进程中。已关闭服务端步骤日志，客户端仍可记录工具参数。只提交适合共享的任务摘要，不要写入密钥或个人信息。

发起连接测试前可对照下方配置，无需再手动注册第二份服务。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "@modelcontextprotocol/server-sequential-thinking@2.2.2"
  ],
  "env": {
    "DISABLE_THOUGHT_LOGGING": "true"
  }
}
```

连接成功后应能列出 1 个工具。发送一条非敏感测试步骤，检查返回的 `thoughtNumber` 为 1。

如连接失败，先检查运行时版本、包下载网络和服务端错误，再重试连接。不要用浮动版本替代收录版本。

[使用说明](./usage.md) · [制品与许可](./THIRD_PARTY_NOTICES.md)
