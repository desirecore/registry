---
title: 安装 Repomix MCP
---

# 安装 Repomix MCP 1.19.0

在支持 MCP 数据目录选择的 DesireCore 本机桌面窗口发起安装。需要 Node.js ≥22 和 npm。当前记录覆盖 macOS。

勾选 Agent 工作目录后，DesireCore 为每个当前已授权的目录建立独立的 Repomix 连接。--sandbox . 限定文件访问。相对路径从选中的连接目录解析。需要读取或搜索打包结果时，继续使用生成该结果的连接。 也可以明确选择一个固定目录。安装记录确认所选范围，目录清单和安装信封不保存用户的本机路径。新注册的工作目录需要另行确认。

使用当前目录版本的信封执行 MCP 安装和连接测试，再用带同一 catalogAcquisition 的接口登记。连接成功后结算。

代表性验证为 `file_system_read_file` 读取合成项目中的文本文件。

制品身份与许可见 [第三方使用说明](./THIRD_PARTY_NOTICES.md)。
