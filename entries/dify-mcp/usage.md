# 使用 Dify MCP Bridge

## 服务描述

将一个已发布且启用 MCP 的 Dify 应用作为单个工具提供。调用该工具会执行对应应用。

## 连接方式

1. 在 Dify 发布目标应用，并在该应用的 MCP Server 卡片中启用服务。
2. 从卡片复制生成的完整地址，填入 MCP 客户端的服务 URL，传输方式选 `streamable-http`。

Dify 1.13.0 的应用级路径为 `/mcp/server/<server_code>/mcp`，主机和端口以卡片生成的地址为准。完整地址包含应用专属代码，请像保护 API 密钥一样保管。

## 目录能力

`tool_invoke`、`workflow_trigger`、`knowledge_query` 表示应用配置可实现的能力。工作流、应用内工具和知识检索是否生效，取决于该应用的配置。每个应用端点公开一个应用工具。
