# 安装 Filesystem MCP

## 环境要求
- 需要 Node.js 和 npx。目录启动命令未固定 npm 版本，请按实际解析的制品检查 `engines.node` 和依赖要求。例如 `@modelcontextprotocol/server-filesystem@2.6.0` 声明需要 Node.js `>=24`。
- 收录制品 `2026.1.14` 的 npm 元数据未声明 `engines.node`，已在 Linux / Node.js 24.24.0 上完成 stdio 握手与工具枚举。

## 安装步骤
在 MCP 客户端按[使用说明](usage.md)配置 stdio 连接，只传入允许访问的目录。可用 `npm view @modelcontextprotocol/server-filesystem@latest version engines.node` 查看当前公开标签的版本及其 Node.js 要求。

## 固定版本验证
使用只含合成文件的临时目录，并将以下命令配置为 MCP 客户端的 stdio 启动命令。

```bash
npx -y @modelcontextprotocol/server-filesystem@2026.1.14 /path/to/test-directory
```

通过客户端完成 `initialize` 后调用 `tools/list`，核对 14 个声明名称，其中含兼容名 `read_file`。
