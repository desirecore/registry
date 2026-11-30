---
title: 安装 Repomix MCP
---

# 安装 Repomix MCP 1.19.0

在支持 MCP 数据目录选择的 DesireCore 本机桌面窗口发起安装。需要 Node.js ≥22 和 npm。当前记录覆盖 macOS。

选择要读取或打包的代码目录。使用 `--sandbox .` 将可用文件工具限制在该目录。 路径由 DesireCore 绑定到本次安装，作为服务的启动工作目录。目录清单和安装信封不保存用户数据目录。取消选择即停止本次安装。

使用附带的固定目录获取信封执行 MCP 安装和连接测试，再用带同一 `catalogAcquisition` 的接口登记。后端使用用户已选目录。连接成功后再结算。

代表性验证为 `file_system_read_file` 读取合成项目中的文本文件。

制品身份与许可见 [第三方使用说明](./THIRD_PARTY_NOTICES.md)。
