---
title: 安装 Time MCP
---

# 安装 Time MCP 2026.12.18

在 Windows 的 DesireCore 服务市场中选择本条目，核对版本和下列范围后发起安装。确认可运行 uvx 和 Python 3.10 或更高版本。首次准备依赖需要访问 PyPI，无需填写 API 密钥。

通过本地 stdio 读取系统时钟和时区数据，不连接日历，也不需要把时间查询发送到远程服务。省略时区时采用本机时区。

发起连接测试前可对照下方配置，无需再手动注册第二份服务。

```json
{
  "transport": "stdio",
  "command": "uvx",
  "args": [
    "--from",
    "mcp-server-time==2026.12.18",
    "mcp-server-time"
  ]
}
```

连接成功后应能列出 3 个工具。用 `convert_time` 将 2026-01-01 的 UTC 12:00 换算到 Asia/Shanghai，预期为当天 20:00。

如连接失败，先检查运行时版本、包下载网络和服务端错误，再重试连接。不要用浮动版本替代收录版本。

[使用说明](./usage.md) · [制品与许可](./THIRD_PARTY_NOTICES.md)
