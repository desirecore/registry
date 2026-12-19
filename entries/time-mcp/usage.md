# 使用 Time MCP

使用 IANA 时区名，例如 `Asia/Shanghai` 和 `Europe/London`。用 `get_current_time` 查询当前时间，或用 `get_time_ago` 回推一段实际经过的时间。

安排跨时区会议时，向 `convert_time` 提供来源日期、时间和两个时区。以下参数应得到上海时间 20:00。

```json
{"date":"2026-01-01","time":"12:00","source_timezone":"UTC","target_timezone":"Asia/Shanghai"}
```

夏令时结束时，同一个钟面时间可能对应两个时刻。若返回 `later_occurrence`，请先确认采用哪个时刻。遇到不存在的时间，需换一个有效时间再试。
