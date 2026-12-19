# 安装 高德地图官方 MCP 0.0.8

按[高德指引](https://lbs.amap.com/api/mcp-server/create-project-and-key)为自己的应用申请 Web 服务 Key。在目标设备的 DesireCore 账号管理配置可由 `{{secrets.amap_maps_api_key}}` 解析的凭据，并授权服务访问。Key 留在本地凭据管理，目录只保存引用。缺少或拒绝凭据时先修正授权，再重试连接。Windows 使用 Node.js 24 验证。

在 Windows 的 DesireCore 服务市场选择本机，核对以下固定配置后安装。首次获取依赖需访问 npm。

```json
{
  "transport": "stdio",
  "command": "npx",
  "args": [
    "--yes",
    "--ignore-scripts",
    "@amap/amap-maps-mcp-server@0.0.8"
  ],
  "env": {
    "AMAP_MAPS_API_KEY": "{{secrets.amap_maps_api_key}}"
  }
}
```

配置成功后应发现 12 个工具。[使用说明](./usage.md) · [制品与许可](./THIRD_PARTY_NOTICES.md)
