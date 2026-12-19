---
title: 安装 康熙字典 MCP
---

# 安装 康熙字典 MCP 0.1.0

在 Windows 上准备 Node.js 和 npm，确认能运行 npx。此版本使用 Node.js 24 验证。首次获取依赖需联网访问 npm，无需配置 API 密钥。

输入简体或繁体汉字，返回中文释义、拼音、注音和多种笔画数。部分工具说明为英文。需 Node.js 20 或更新版本及 npm。通过 stdio 使用随依赖安装的本地字表，查询无需在线字典。结果含上游署名和链接。古籍字形和现代规范可能不同。

从服务市场选择本机，核对以下启动配置后确认安装。已通过市场接入时无需再次手动注册。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "shunshi-kangxi-mcp@0.1.0"
  ]
}
```

连接测试应列出 4 个工具。查询单字“汉”可验证字表是否已加载。 如启动失败，检查 npx、npm 网络及服务错误，保留固定版本重试。

[使用示例](./usage.md) · [来源和许可](./THIRD_PARTY_NOTICES.md)
