# 代码沙箱 0.1.0 固定发布审阅

## 来源与许可

- 发布者为 DesireCore。公开源码固定到 `f0638e4aef11fa43cbbd2bbedb8355d1561c079f`，采用 MIT 许可证，许可证文件随包附带。
- [发布包](https://github.com/desirecore/code-sandbox-plugin/releases/tag/v0.1.0) 长度为 19,303 字节。归档 SHA-256 为 `448db292559b3b9de5ef69c14b1f44aa2dcb0c81a21072fe713e40eab3b5b7b5`，发布清单摘要为 `3e3e4f3d80b2452d29385af801632875d896d6f00fd63c52f0985ed92b7c4818`。macOS、Linux 和 Windows 三个平台构建的归档一致。
- 包内没有第三方依赖。Python 运行环境不在包里，由用户启用插件后从 [desirecore/monty-builds](https://github.com/desirecore/monty-builds) 的固定 Release 下载，包内 `runtime.json` 固定了各平台文件的长度和摘要。Monty 由 Pydantic 发布，采用 MIT 许可证。

## 验证

- 公开归档经匿名下载核对，与本机构建逐字节一致，并用下载的包完成 MCP 握手和一次 Node.js 运行。
- [CI](https://github.com/desirecore/code-sandbox-plugin/actions/runs/51388196964) 在 macOS 和 Linux 上各通过 17 项测试，在 Windows 上通过 16 项、跳过 1 项，包含真实的 Python 运行环境。
- 在 macOS arm64 的 DesireCore 开发构建里完成过安装、启用、下载、两种语言运行、停用和卸载。当时用的是加入许可证之前的包，运行代码与本版相同。Windows 和 Linux 没有在 DesireCore 里验证。

## 兼容与限制

- 最低客户端版本为 10.0.226。插件依赖按需下载文件和插件自带智能体工具服务两项宿主能力，10.0.225 及更早版本没有这两项能力，启用时会拒绝。客户端 10.0.226 尚未发布；如果发布时不含这两项能力，需要上调此处的最低版本。
- Node.js 沙箱依靠 Node.js 权限模型，防误操作，不防恶意代码。
