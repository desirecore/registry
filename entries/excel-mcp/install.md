---
title: 安装 Excel MCP
---

# 安装 Excel MCP 2.3.7

在支持 MCP 数据目录选择的 DesireCore 本机桌面窗口发起安装。需要 Python ≥3.11 和 uvx。当前记录覆盖 macOS。

选择存放工作簿的目录。使用 `--allow-dir .` 限定工作簿路径，默认只读。 路径由 DesireCore 绑定到本次安装，作为服务的启动工作目录。目录清单和安装信封不保存用户数据目录。取消选择即停止本次安装。

使用附带的固定目录获取信封执行 MCP 安装和连接测试，再用带同一 `catalogAcquisition` 的接口登记。后端使用用户已选目录。连接成功后再结算。

代表性验证为 `read_range` 读取合成工作簿中的指定单元格。

制品身份与许可见 [第三方使用说明](./THIRD_PARTY_NOTICES.md)。
