# 使用 Sequential Thinking MCP

用 `sequentialthinking` 记录可以公开的工作步骤。例如，为一个演示项目登记完成状态。

```json
{"thought":"示例清单已核对","thoughtNumber":1,"totalThoughts":1,"nextThoughtNeeded":false}
```

需要调整已有步骤时，使用 `isRevision` 和 `revisesThought` 指明修订对象。分支可用 `branchFromThought` 和 `branchId` 区分。不要混用不同项目的连接。断开连接后历史可能丢失，需保留的成果应另行保存。
