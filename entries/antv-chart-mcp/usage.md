# 使用 AntV Chart MCP

选择 `generate_bar_chart` 对比分类，或用 `generate_line_chart` 展示趋势。以下是合成的条形图样本。

```json
{"data":[{"category":"A","value":1},{"category":"B","value":2}]}
```

默认渲染端点为 `https://antv-studio.alipay.com/api/gpt-vis`。仅向它提交获准公开的数据。不要将返回的链接视为私有存储。

需要使用自己的服务时，先部署[兼容的图表渲染服务](https://github.com/antvis/mcp-server-chart#-private-deployment)，另行在本地连接环境中设置 `VIS_REQUEST_SERVER`，重启后用合成数据确认实际接收端。未确认端点前请勿发送业务数据。请求失败不能当作图表已生成。
