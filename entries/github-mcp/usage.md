# 使用 GitHub MCP

## 服务描述
代码仓库操作，支持 PR、Issue、代码搜索和仓库管理

## 连接方式
- **传输协议**：stdio
- **启动命令**：`docker run -i --rm -e GITHUB_PERSONAL_ACCESS_TOKEN ghcr.io/github/github-mcp-server`

### 连接配置
```json
{
  "transport": "stdio",
  "command": "docker",
  "args": [
    "run",
    "-i",
    "--rm",
    "-e",
    "GITHUB_PERSONAL_ACCESS_TOKEN",
    "ghcr.io/github/github-mcp-server"
  ]
}
```

## 可用能力
- `repo_read`
- `pr_manage`
- `issue_manage`
- `code_search`

固定 2.1.0 的工具数量有三种核对口径。

- **全部工具组的静态清单**。默认功能开关下，上游生成的清单共有 **93 条分组记录、92 个唯一名称**。`get_label` 同时在 Issues 和 Labels 两组中列出。
- **默认工具组的声明**。未指定工具组时，固定源码选中 `context`、`repos`、`issues`、`pull_requests`、`users`、`copilot` 六组。客户端能力过滤前，可核对 **47 个不同工具声明**。
- **既有发现记录**。官方 2.1.0 Linux 发行二进制在无凭据、stdio、MCP 2025-11-25、`capabilities: {}` 的隔离条件下返回 **46 个唯一工具名**。缺少的 `delete_repository` 要求支持 MCP 2026-07-28 多轮交互及表单 elicitation。

`GITHUB_TOOLSETS` 可以选择工具组，例如 `default,actions`。`all` 选择全部可用工具组，实验功能和互斥的工具变体仍受功能开关控制。实际发现受服务配置和客户端能力筛选，实际操作还取决于凭据权限。目录的 Docker 命令未固定镜像标签，请按运行中的版本核对实际清单。

只需要读取时可加 `-e GITHUB_READ_ONLY=1`，服务只提供只读工具，即使显式指定了写入工具也会跳过。

## 2.0 以来的变化
- 新增结构化输出和输出 Schema，只向声明支持 MCP 2026-07-28 及以上规范的客户端提供；旧版客户端的工具调用方式不变。
- Go 模块路径改为 v2，只影响把它当作 Go 库引用的项目，不影响容器使用。
- 2.0.3 修复了仓库资源 URI 的 UTF-8 编码问题；`get_file_contents` 遇到超过 1 MB 的文件时改为返回资源链接；`list_label` 支持游标分页。
- 2.1.0 新增两个实验性工具 `issue_artifact_read`、`issue_artifact_write`，用于读写 Issue 上附带的工件，需要开启 `issue_artifacts` 功能开关，未计入上面的工具数；另外修正了拉取请求列表中的合并状态，并拒绝不小于 2^63 的整数参数。
