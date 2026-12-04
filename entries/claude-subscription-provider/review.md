# Claude 订阅插件 0.1.2 固定发布审阅

## 来源与许可

- 发布者为 DesireCore。公开源码固定到 `bd10f037a857f0abba1379ffc0a4b69a272bd2ae`。运行代码来自 DesireCore 主仓 #6991 的合并提交 `244ac4469355cd4feb597ee94c85b81fab995db4`。独立发布包增加 DesireCore 原始许可，保留上游 MIT 许可和署名。
- 上架经发布方确认。Claude Code 名称用来指明运行依赖，条目不使用上游图标。插件归档只含源码、说明及依赖锁。安装者从锁定来源准备 Anthropic 发布的运行依赖，并由原版 CLI 读取所选登录。
- [发布包](https://github.com/desirecore/claude-subscription-plugin/releases/tag/v0.1.2) 长度为 52,203 字节。归档 SHA-256 为 `3a65a03bb8b4b419a0878aae4ea02dacb85520c1b2be2755e7450cf1b2f6c6e5`，发布清单摘要为 `0c7597bbbedb10fd37ec707a93e587eb943e8e0fdd9542cf087bb3ccbaff4b43`。两次构建归档一致。

## 验证

- macOS arm64 和 Windows 11 x64 均可匿名下载同一归档。逐项核验 28 个文件和两份许可，在隔离目录准备原版运行时。两平台各通过三项回环假上游测试。
- 产品需要支持 `compute.providers`、`app-authoring-v1` 和 `release` 的宿主。正式目录只登记到安装入口，用户完成安装后在插件设置启用。
- 本次验收覆盖公开下载、摘要、依赖准备与合成回环。真实订阅登录、模型请求和过期恢复没有执行。
