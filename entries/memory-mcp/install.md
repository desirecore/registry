# 安装 Memory MCP

## 环境要求
- 需要 Node.js 和 npx。目录启动命令未固定 npm 版本，请按实际解析的制品检查 `engines.node` 和依赖要求。例如 `@modelcontextprotocol/server-memory@2.2.4` 声明需要 Node.js `>=24`。
- 收录制品 `2026.1.26` 的 npm 元数据未声明 `engines.node`。

## 安装步骤
在 MCP 客户端按[使用说明](usage.md)配置 stdio 连接。可用 `npm view @modelcontextprotocol/server-memory@latest version engines.node` 查看当前公开标签的版本及其 Node.js 要求。

## 固定版本验证
将 MCP 客户端的 `MEMORY_FILE_PATH` 指向临时目录中的合成图谱文件，并使用以下 stdio 启动命令。

```bash
npx -y @modelcontextprotocol/server-memory@2026.1.26
```

通过客户端完成 `initialize` 后调用 `tools/list`，核对该版本的 9 个工具名称。
