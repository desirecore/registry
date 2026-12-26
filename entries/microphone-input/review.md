# 麦克风输入 0.1.1 发布审阅

## 来源与许可

DesireCore 于 2026-12-26T18:38:49Z 发布 [版本 v0.1.1](https://github.com/desirecore/device-capture-plugins/releases/tag/v0.1.1)。标签指向 [源码提交 60e8a2b21149e8243d6756f1b7e44e42a4699187](https://github.com/desirecore/device-capture-plugins/commit/60e8a2b21149e8243d6756f1b7e44e42a4699187)。包内 [MIT 许可证](https://github.com/desirecore/device-capture-plugins/blob/60e8a2b21149e8243d6756f1b7e44e42a4699187/LICENSE) 与该提交中的许可证逐字节一致，SHA-256 为 `9f57ed98d558804a4c2b08280bff66f2f8ddbc527c1b3f595b8634e6d0cf232d`。

## 材料核对

与 0.1.0 相比，插件 ID、服务启动声明和工具权限保持不变。新版本重新核验了归档和应用清单，已分别比对发布的校验文件和未登录访问的下载内容。

从已发布的 GitHub Release 下载[归档](https://github.com/desirecore/device-capture-plugins/releases/download/v0.1.1/microphone-input-0.1.1.zip)，与本地构建候选逐字节一致。已验证 ZIP 路径、CRC、全部 7 个载荷文件的大小与摘要，以及内联产品定义、工具名和运行描述。

| 核验项 | 结果 |
| --- | --- |
| 归档长度 | 19133 字节 |
| 归档 SHA-256 | `ebab7f7cf25ee93e8224df9e8b46c0e66eee9ed6ae6138c812325f3503f9875f` |
| app-release-c14n-v1 发布摘要 | `0d538178238d7610a69256c64df2cfd9c2357b9d6432d1f5b98ebe0e912690b6` |
| runtime.json SHA-256 | `92f4f050bc17c8601d2115bf570baa1f3fd89d897207588e98bd3b9dbb3c25f8` |
| tools.json SHA-256 | `a935d523cee3177512fa6b77f2ece4171d479078a80ea3624afa97e9bb75f2a6` |

## 运行边界

本插件仅声明 `record_audio` 工具。启用后由宿主启动 Node.js 进程。麦克风接入使用本机浏览器录音。允许麦克风权限后手动开始，停止后可以试听或重录。输出 16 kHz 单声道 PCM WAV，不自动转写。工具打开本机临时页面。本人确认后，文件写入当前会话的工作目录。请先核实目录是否共享或同步。只录制获准采集的声音。若听不到录音，请检查输入设备、麦克风权限和系统静音状态。

目标为具备所需宿主能力的本机桌面，最低客户端版本 10.0.226。目录审核覆盖固定材料，不代表已完成各平台的市场安装或真实设备验收。
