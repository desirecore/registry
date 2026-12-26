# 代码沙箱 0.1.1 固定发布审阅

## 来源与许可

- 发布者为 DesireCore。[公开发行 v0.1.1](https://github.com/desirecore/code-sandbox-plugin/releases/tag/v0.1.1) 于 2026-12-26T13:32:39Z 发布，固定源码为 `1a7b083fcd12ac0a2c5ba919154b4749583ca751`。采用 MIT 许可证；包内 `LICENSE` 与该提交字节一致，SHA-256 为 `9f57ed98d558804a4c2b08280bff66f2f8ddbc527c1b3f595b8634e6d0cf232d`。
- [发布包](https://github.com/desirecore/code-sandbox-plugin/releases/download/v0.1.1/code-sandbox-0.1.1.zip) 长度为 19,789 字节，归档 SHA-256 为 `26e690b75c11fac5135f771ad2326afebf19250df21dac90bca74231a6080028`；按 `app-release-c14n-v1` 计算的发布清单规范摘要为 `5fcc54e6737f8379dd309cb4a2a886e1283b44a7694eed10d7755b4ce53b641e`。两者是不同的材料身份。
- 在隔离的固定源码材料上，以 Node.js 26.15.1 和锁定的 fflate 0.8.2 通过仓库发布脚本打包。审核时从公开发行页使用已授权的登录会话下载 ZIP 和校验文件，均与已核验候选逐字节一致；[公开资产摘要](https://github.com/desirecore/code-sandbox-plugin/releases/expanded_assets/v0.1.1) 亦一致。独立解码、核对归档路径和 CRC 后，17 个条目（含发布清单）均通过检查，16 个有效载荷文件与固定源码的字节及清单中记录的大小、摘要一致。
- 包内无第三方运行时依赖。Python 运行环境不在包里，由用户启用后从 [desirecore/monty-builds](https://github.com/desirecore/monty-builds) 的固定 Release 下载；Monty 由 Pydantic 发布，采用 MIT 许可证。此次未改变 `runtime.json` 和 `tools.json`，其 SHA-256 分别为 `fdd0a1d33a4bfea444c88366f3784c240e4350cadcc0a54e9e00cfb88f5e435d`、`8c6ff6257d2590a40e21677e6036fdc1e678c4095e16c7f2b7bf87e634639aed`。

## 修复与验证

- [路径检查修复](https://github.com/desirecore/code-sandbox-plugin/pull/1) 改为先逐级核验沙箱目录再创建；已有目录链接和悬空的 `.gitignore` 链接不再导致准备阶段向工作目录外误写，原有普通 ignore 文件及沙箱数据仍可复用。回归使用独立临时合成目录，未访问真实用户工作区。
- 固定提交的 [自动 CI](https://github.com/desirecore/code-sandbox-plugin/actions/runs/51950160212) 实际运行：macOS（Node 26.15.1）27/27 通过，Linux（Node 26.13.1）27/27 通过，Windows（Node 26.15.1）26 项通过、1 项跳过。Windows 唯一跳过的是原有内部/外部链接用例（symlink 权限），本版新增的父路径 junction、悬空及既有 ignore 文件链接回归均通过。三平台发布打包日志均报告 19,789 字节、相同的归档 SHA-256；这不是三平台分别下载或安装发行包的证明。[CodeQL 工作流](https://github.com/desirecore/code-sandbox-plugin/actions/runs/51950159118) 的 Actions 分析通过，对象是 GitHub Actions 工作流，不代表插件 Node.js 运行时代码的安全扫描。
- 本次审核包含真实发行材料核对、源码审核和自动 CI；没有在 DesireCore 内对 0.1.1 执行安装、启用、运行或卸载验收，亦未运行产品清单校验器。此前版本的客户端安装记录不作为本版实测证据。

## 兼容与限制

- 最低客户端版本声明仍为 10.0.226，依赖按需下载文件和插件自带智能体工具服务两项宿主能力；须以真实客户端能力握手为准。Node.js 需 25 或更新版本，Python 使用单独下载的固定运行环境。
- Node.js 沙箱依靠 Node.js 权限模型，防误操作，不防恶意代码。本次路径修复针对预先存在的链接，不保证抵抗恶意并发替换目录。
