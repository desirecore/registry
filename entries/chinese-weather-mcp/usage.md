# 使用 中文天气 MCP（Open-Meteo）

用 `geocoding` 输入 `{"name":"北京","language":"zh","countryCode":"CN"}` 查坐标。若有同名地点，先核对城市和省区，再把坐标传给 `weather_forecast`。查询失败时核对 Open-Meteo 的网络可达性与接口限制。
