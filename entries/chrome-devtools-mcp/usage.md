# 使用 Chrome DevTools MCP

先用 `list_pages` 检查临时浏览器能否启动。对获授权的测试页面，可用 `new_page` 打开网址，再用 `take_snapshot` 检查结构或用 `list_console_messages` 查看错误。

性能分析可配对使用 `performance_start_trace` 和 `performance_stop_trace`。网络记录可能带有 Cookie 或令牌，分享前先脱敏。不要把私密登录会话、个人浏览器配置或无关文件交给服务。独立配置不能撤销已发送的网络请求。
