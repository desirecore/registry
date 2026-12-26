# 摄像头采集 0.1.1 发布审阅

## 来源与许可

DesireCore 于 2026-12-26T18:38:49Z 发布 [版本 v0.1.1](https://github.com/desirecore/device-capture-plugins/releases/tag/v0.1.1)。标签指向 [源码提交 60e8a2b21149e8243d6756f1b7e44e42a4699187](https://github.com/desirecore/device-capture-plugins/commit/60e8a2b21149e8243d6756f1b7e44e42a4699187)。包内 [MIT 许可证](https://github.com/desirecore/device-capture-plugins/blob/60e8a2b21149e8243d6756f1b7e44e42a4699187/LICENSE) 与该提交中的许可证逐字节一致，SHA-256 为 `9f57ed98d558804a4c2b08280bff66f2f8ddbc527c1b3f595b8634e6d0cf232d`。

## 材料核对

与 0.1.0 相比，插件 ID、服务启动声明和工具权限保持不变。新版本重新核验了归档和应用清单，已分别比对发布的校验文件和未登录访问的下载内容。

从已发布的 GitHub Release 下载[归档](https://github.com/desirecore/device-capture-plugins/releases/download/v0.1.1/camera-capture-0.1.1.zip)，与本地构建候选逐字节一致。已验证 ZIP 路径、CRC、全部 7 个载荷文件的大小与摘要，以及内联产品定义、工具名和运行描述。

| 核验项 | 结果 |
| --- | --- |
| 归档长度 | 18441 字节 |
| 归档 SHA-256 | `ebc4a88156eb6a4a925448b3c665fb75b9db3fe492dcec66979afc1d0477fe38` |
| app-release-c14n-v1 发布摘要 | `029b46523e125e4c5da9bf6ed64333f8fb9ec9d699319fefc6b447fdb6b53da0` |
| runtime.json SHA-256 | `3e85f845c11f76313ddc8b6418bf014c65dac5c70d11a41be3571551a74c5de3` |
| tools.json SHA-256 | `9f8ab5d9144c58f00a766c829368e9b1e77b89ab47da53605895a3e6da9f5d11` |

## 运行边界

本插件仅声明 `capture_photo` 工具。启用后由宿主启动 Node.js 进程。摄像头采集插件通过浏览器预览画面。允许摄像头权限后拍照，可在确认前重拍。只采集静态画面，不录音、不录像。工具打开本机临时页面。本人确认后，文件写入当前会话的工作目录。请先核实目录是否共享或同步。相机权限由系统和浏览器管理。若无画面，请检查设备连接、权限和其他应用占用。

目标为具备所需宿主能力的本机桌面，最低客户端版本 10.0.226。目录审核覆盖固定材料，不代表已完成各平台的市场安装或真实设备验收。
