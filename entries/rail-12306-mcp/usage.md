# 使用 12306 火车票查询 MCP

试问“北京南和上海虹桥的站码是什么？”向 `get-station-code-by-names` 传入以下参数。

```json
{"stationNames":"北京南|上海虹桥"}
```

应能查到北京南 VNP 和上海虹桥 AOH。只有城市名时先用 `get-stations-code-in-city` 核对车站。确认日期和出发、到达站后用 `get-tickets` 查直达，用 `get-interline-tickets` 查中转。遇到限流或连接失败，应说明暂时无法查询，不能据此推断无票。购票请使用铁路官方渠道。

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
