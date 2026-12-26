# 使用 Database MCP

## 服务描述
在授权的 PostgreSQL 连接上执行只读 SQL 查询，并浏览表结构。

## 连接方式
- **传输协议**：stdio
- **启动命令**：`npx -y @modelcontextprotocol/server-postgres postgresql://localhost/mydb`

### 连接配置
```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "-y",
    "@modelcontextprotocol/server-postgres",
    "postgresql://localhost/mydb"
  ]
}
```

## 工具与资源
收录版本 `0.6.2` 声明 **1** 个工具。

- `query`：在只读事务中执行 SQL，返回查询结果。

表结构通过 MCP 资源列出和读取。`sql_query`、`schema_browse` 和 `data_export` 是目录能力标签。需要导出时，可由客户端另行处理查询结果。
