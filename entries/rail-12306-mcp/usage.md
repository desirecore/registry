# 使用 12306 火车票查询 MCP

试问“北京南和上海虹桥的站码是什么？”向 `get-station-code-by-names` 传入以下参数。

```json
{"stationNames":"北京南|上海虹桥"}
```

应能查到北京南 VNP 和上海虹桥 AOH。只有城市名时先用 `get-stations-code-in-city` 核对车站。确认日期和出发、到达站后用 `get-tickets` 查直达，用 `get-interline-tickets` 查中转。启动和查询会访问 12306。遇到限流或连接失败，应说明暂时无法查询，不能据此推断无票。购票请使用铁路官方渠道。

- 查询前确认 `YYYY-MM-DD` 对应真实公历日期。日期无效时请更正原输入，不要自动顺延或根据空结果推断无票。
- 用 `get-train-route-stations` 查询经停站，按完整车次号和乘车日期核对结果。固定版 `0.3.10` 可能选中前缀相同的车次。结果缺少可核对信息或与输入不符时，请向铁路官方渠道复核，暂不确认经停站。
- 需要结构化结果且工具提供格式选择时，优先用小写 `format: "json"`。固定版的直达票 CSV 在包含多种席别时可能错列。先核对 JSON，再用标准 CSV 转换工具导出，疑似错列的报价不应采用。

复现范围见 [#54](https://github.com/desirecore/registry/issues/54)。

## 工具名称

目录按小写下划线格式登记能力。调用时使用实际发现的工具名。

| 目录能力 | MCP 工具 |
| --- | --- |
| `get_current_date` | `get-current-date` |
| `get_stations_code_in_city` | `get-stations-code-in-city` |
| `get_station_code_of_citys` | `get-station-code-of-citys` |
| `get_station_code_by_names` | `get-station-code-by-names` |
| `get_station_by_telecode` | `get-station-by-telecode` |
| `get_tickets` | `get-tickets` |
| `get_interline_tickets` | `get-interline-tickets` |
| `get_train_route_stations` | `get-train-route-stations` |
