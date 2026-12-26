# 手写签章 0.1.0 发布审阅

## 来源与许可

DesireCore 于 2026-12-26T17:56:32Z 发布 [版本 v0.1.0](https://github.com/desirecore/device-capture-plugins/releases/tag/v0.1.0)。标签指向 [源码提交 2a3763dc1476316dae62f94982fad87a3b7a7ed4](https://github.com/desirecore/device-capture-plugins/commit/2a3763dc1476316dae62f94982fad87a3b7a7ed4)。包内 [MIT 许可证](https://github.com/desirecore/device-capture-plugins/blob/2a3763dc1476316dae62f94982fad87a3b7a7ed4/LICENSE) 与该提交中的许可证逐字节一致，SHA-256 为 `9f57ed98d558804a4c2b08280bff66f2f8ddbc527c1b3f595b8634e6d0cf232d`。

## 材料核对

从已发布的 GitHub Release 下载[归档](https://github.com/desirecore/device-capture-plugins/releases/download/v0.1.0/handwritten-signature-0.1.0.zip)，与本地构建候选逐字节一致。已验证 ZIP 路径、CRC、全部 7 个载荷文件的大小与摘要，以及内联产品定义、工具名和运行描述。

| 核验项 | 结果 |
| --- | --- |
| 归档长度 | 18104 字节 |
| 归档 SHA-256 | `6c7e46f26888811969297c680fb05810545c27715662266e77e8909e2088076d` |
| app-release-c14n-v1 发布摘要 | `929e22149d093c0a290f353c6d98e04da2651f8c5543c10742c6e97aa954916d` |
| runtime.json SHA-256 | `cc29a3856693eca76173d455f741662827e1ec98af05c7d14390b68463d38411` |
| tools.json SHA-256 | `cf9d605b7aedaaa93ca55655c301914064323f4bacc9b244958d4ed1c69600b3` |

## 运行边界

本插件仅声明 `draw_signature` 工具。启用后由宿主启动 Node.js 进程。手绘签章使用本机浏览器画板，支持撤销、清除和重新书写。只生成手写图像，不代签、不在文档中盖章，也不签发证书或验证身份。工具打开本机临时页面。本人确认后，文件写入当前会话的工作目录。请先核实目录是否共享或同步。请用测试笔迹验收。签名图片可以被复制，请核对保存位置，勿将真实签名留在共享目录。

目标为具备所需宿主能力的本机桌面，最低客户端版本 10.0.226。目录审核覆盖固定材料，不代表已完成各平台的市场安装或真实设备验收。
