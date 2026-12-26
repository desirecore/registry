# 使用 中国节假日与调休 MCP

用 `holiday_info` 查询指定日期。周六也可能补班，例如 `2026-02-14`。排班时请对照正式公布的年度安排。[国务院办公厅 2026 年节假日通知](https://www.beijing.gov.cn/fuwu/bmfw/sy/jrts/202511/t20251104_4258838.html)

- 固定版 `0.1.14` 的 `next_holiday` 在受控测试的当年两路数据均不可用时，可能直接返回下一年的假期。这项测试未证明线上数据源故障。遇到跨年结果，请先查当年公告，不能据此判断当年已无后续假期。
- 查公历对应农历可用 `gregorian_to_lunar`。反向换算时，`lunar_to_gregorian` 可能把合法农历日期误报为格式错误。请保留原日期，查历表复核。例如，2026 年非闰二月廿九对应公历 `2026-04-16`。[香港天文台 2026 年公历与农历日期对照表](https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2026.pdf)
- 换算返回越界或内部错误时，不采用该结果。`get_8zi` 的月柱可能未按节令换月，涉及节气或节令边界时请查权威历表。复现范围见 [#51](https://github.com/desirecore/registry/issues/51)。
