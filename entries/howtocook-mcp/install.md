---
title: 安装 HowToCook 中文菜谱 MCP
---

# 安装 HowToCook 中文菜谱 MCP 0.2.2

在 Windows 上准备 Node.js 和 npm，确认能运行 npx。此版本使用 Node.js 24 验证。首次获取依赖需联网访问 npm，无需配置 API 密钥。

支持中文菜名和分类查询，提供中文工具说明。Node.js 和 npm 获取依赖后，通过 stdio 在本地读取随包菜谱。结果会返回给调用方，建议只提供人数和必要偏好。固定发布包声明 ISC，上游 README 标注 MIT，差异见许可说明。

从服务市场选择本机，核对以下启动配置后确认安装。已通过市场接入时无需再次手动注册。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "howtocook-mcp@0.2.2",
    "--transport",
    "stdio"
  ]
}
```

连接测试应列出 5 个工具。试查“蒸水蛋”，确认返回具体食谱。 如启动失败，检查 npx、npm 网络及服务错误，保留固定版本重试。

[使用示例](./usage.md) · [来源和许可](./THIRD_PARTY_NOTICES.md)
