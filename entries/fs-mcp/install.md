# 安装 Filesystem MCP

## 环境要求
- 需要 Node.js 和 npx。目录启动命令未固定 npm 版本，请按实际解析的制品检查 `engines.node` 和依赖要求。例如 `@modelcontextprotocol/server-filesystem@2.6.0` 声明需要 Node.js `>=24`。
- 收录制品 `2026.1.14` 的 npm 元数据未声明 `engines.node`，已在 Linux / Node.js 24.24.0 上完成 stdio 握手与工具枚举。

## 安装步骤
在 MCP 客户端按[使用说明](usage.md)配置 stdio 连接，只传入允许访问的目录。可用 `npm view @modelcontextprotocol/server-filesystem@latest version engines.node` 查看当前公开标签的版本及其 Node.js 要求。

## 固定版本验证
使用隔离的 MCP 客户端或独立测试配置，准备只含合成文件的临时目录。该版本收到有效 MCP Roots 后会用它替换命令行目录。客户端若声明 Roots，启动前须确认它只提供同一个合成目录。无法确认时暂停启动，或改用不声明 Roots 的隔离客户端。将以下命令配置为 stdio 启动命令。

```bash
npx -y @modelcontextprotocol/server-filesystem@2026.1.14 /path/to/test-directory
```

完成 `initialize` 后，用 `tools/list` 核对 14 个声明名称，其中含兼容名 `read_file`。先调用 `list_allowed_directories`，确认实际许可范围只有该临时目录，再运行其他文件工具。Roots 发生变化时，暂停文件操作并重新核对。范围不符或无法确认时停止验证。
