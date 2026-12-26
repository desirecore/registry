# 摄像头采集 0.1.0 发布审阅

## 来源与许可

DesireCore 于 2026-12-26T17:56:32Z 发布 [版本 v0.1.0](https://github.com/desirecore/device-capture-plugins/releases/tag/v0.1.0)。标签指向 [源码提交 2a3763dc1476316dae62f94982fad87a3b7a7ed4](https://github.com/desirecore/device-capture-plugins/commit/2a3763dc1476316dae62f94982fad87a3b7a7ed4)。包内 [MIT 许可证](https://github.com/desirecore/device-capture-plugins/blob/2a3763dc1476316dae62f94982fad87a3b7a7ed4/LICENSE) 与该提交中的许可证逐字节一致，SHA-256 为 `9f57ed98d558804a4c2b08280bff66f2f8ddbc527c1b3f595b8634e6d0cf232d`。

## 材料核对

从已发布的 GitHub Release 下载[归档](https://github.com/desirecore/device-capture-plugins/releases/download/v0.1.0/camera-capture-0.1.0.zip)，与本地构建候选逐字节一致。已验证 ZIP 路径、CRC、全部 7 个载荷文件的大小与摘要，以及内联产品定义、工具名和运行描述。

| 核验项 | 结果 |
| --- | --- |
| 归档长度 | 16788 字节 |
| 归档 SHA-256 | `ce87b4720f7be2634aaf220ef7f7097ad4b2ac31df2221f2a99a968e62ba2da8` |
| app-release-c14n-v1 发布摘要 | `ec547e1163c503b15e634cef6d6ff288951d322b31d86c64fd13c756f87198d6` |
| runtime.json SHA-256 | `3e85f845c11f76313ddc8b6418bf014c65dac5c70d11a41be3571551a74c5de3` |
| tools.json SHA-256 | `9f8ab5d9144c58f00a766c829368e9b1e77b89ab47da53605895a3e6da9f5d11` |

## 运行边界

本插件仅声明 `capture_photo` 工具。启用后由宿主启动 Node.js 进程。摄像头采集插件通过浏览器预览画面。允许摄像头权限后拍照，可在确认前重拍。只采集静态画面，不录音、不录像。工具打开本机临时页面。本人确认后，文件写入当前会话的工作目录。请先核实目录是否共享或同步。相机权限由系统和浏览器管理。若无画面，请检查设备连接、权限和其他应用占用。

目标为具备所需宿主能力的本机桌面，最低客户端版本 10.0.226。目录审核覆盖固定材料，不代表已完成各平台的市场安装或真实设备验收。
