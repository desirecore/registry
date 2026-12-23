# Claude 订阅插件 0.1.3 固定发布审阅

## 来源与许可

- 发布者为 DesireCore。公开源码固定到 `081dbef16632b74ad4db7df68a7f28cfe9f6b688`。运行代码来自 DesireCore 主仓 #6991 的合并提交 `244ac4469355cd4feb597ee94c85b81fab995db4`，与 0.1.2 相同。依赖锁来自 #9646 的合并提交 `b60b14ebddce71d1d49612a5bf3a9203ed2ef6dd`，升级 cross-spawn 7.1.2、zod 4.6.7 和 hono 4.13.27 以修复安全公告。独立发布包增加 DesireCore 原始许可，保留上游 MIT 许可和署名。
- 上架经发布方确认。Claude Code 名称用来指明运行依赖，条目不使用上游图标。插件归档只含源码、说明及依赖锁。安装者从锁定来源准备 Anthropic 发布的运行依赖，并由原版 CLI 读取所选登录。
- [发布包](https://github.com/desirecore/claude-subscription-plugin/releases/tag/v0.1.3) 长度为 52,263 字节。归档 SHA-256 为 `ac6a41a5aabc8d6112e09d8c46bdc3b78fbe5dbe365318759e706d9c78665490`，发布清单摘要为 `1498f0e56191d5f843c5fec50ac9d211eacc966f0eca0f2b6a6156ec58a9fd16`。两次构建归档一致。

## 验证

- 公开归档经匿名下载核对，与验证所用归档逐字节一致。macOS arm64 和 Windows x64 使用同一归档，逐项核验 28 个文件和两份许可，在隔离目录准备原版运行时，并经 `launcher.mjs` 完成 MCP 握手。两平台各通过三项回环假上游测试。运行依赖审计为 0 个漏洞。
- 产品需要支持 `compute.providers`、`app-authoring-v1` 和 `release` 的宿主。正式目录只登记到安装入口，用户完成安装后在插件设置启用。
- 本次验收覆盖公开下载、摘要、依赖准备、启动握手与合成回环。真实订阅登录、模型请求和过期恢复没有执行。
