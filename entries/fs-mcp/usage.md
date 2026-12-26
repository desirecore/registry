# 使用 Filesystem MCP

## 服务描述
在允许的本地目录中读写文件、列出目录和搜索文件。

## 连接方式
- **传输协议**：stdio
- **启动命令**：`npx -y @modelcontextprotocol/server-filesystem /path/to/allowed/dir`

### 连接配置
```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "-y",
    "@modelcontextprotocol/server-filesystem",
    "/path/to/allowed/dir"
  ]
}
```

## 可用能力
- `file_read`
- `file_write`
- `file_search`

收录版本 `2026.1.14` 的 `tools/list` 返回 **14** 个工具名称，其中 `read_file` 是仍登记的弃用兼容名。读取文本时请使用 `read_text_file`。
