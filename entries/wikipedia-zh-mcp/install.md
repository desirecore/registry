# 安装 中文维基百科 MCP 2.0.1

在 Windows 上准备 uvx、Python 和访问 PyPI 的网络。市场安装需要选择设备并确认启动配置。该服务无需 API Key。

```json
{
  "transport": "stdio",
  "command": "uvx",
  "args": [
    "--from",
    "wikipedia-mcp==2.0.1",
    "wikipedia-mcp",
    "--language",
    "zh-hans",
    "--transport",
    "stdio"
  ]
}
```

连接完成后应该发现 22 个工具。[使用示例](./usage.md)
