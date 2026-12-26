# 使用 AntV Chart MCP

选择 `generate_bar_chart` 对比分类，或用 `generate_line_chart` 展示趋势。以下是合成的条形图样本。

```json
{"data":[{"category":"A","value":1},{"category":"B","value":2}]}
```

默认渲染端点为 `https://antv-studio.alipay.com/api/gpt-vis`。仅向它提交获准公开的数据。不要将返回的链接视为私有存储。

需要私有渲染时，按[固定版本的部署说明](https://github.com/antvis/mcp-server-chart/blob/2ed4a03b12e2fd82f6d2d0ece337f6ddb12966b9/README.md#L191-L201)部署 GPT-Vis-SSR，在本地连接环境中设置 `VIS_REQUEST_SERVER`，重启后用合成数据核对实际接收端。这一私有部署方案不支持 `generate_district_map`、`generate_path_map` 和 `generate_pin_map`。地图与其他图表使用同一个渲染地址。接收端或工具支持范围无法确认时请停止，不要自动改用托管服务。

调用前按当前工具声明校验必填项和类型。固定包的部分无效输入仍可能到达渲染端，勿用 `null` 或缺少必填字段的请求试探校验。渲染失败时不能将图表视为已生成。

核对安装版本时查固定 npm 包 `@antv/mcp-server-chart@0.9.10` 和目录记录的制品摘要。该包握手可能自报 `0.8.x`，此值不足以判断装错版本。复现范围见 [#55](https://github.com/desirecore/registry/issues/55)。
