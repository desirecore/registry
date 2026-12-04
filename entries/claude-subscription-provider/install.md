# Claude 订阅 0.1.2

目录材料对应固定应用release，上传、目录审阅和实例安装分别核验。

- 来源：https://github.com/desirecore/claude-subscription-plugin/releases/download/v0.1.2/claude-subscription-0.1.2-desktop.zip
- 固定来源ref：bd10f037a857f0abba1379ffc0a4b69a272bd2ae
- 归档响应体SHA-256：3a65a03bb8b4b419a0878aae4ea02dacb85520c1b2be2755e7450cf1b2f6c6e5
- releaseDigest：0c7597bbbedb10fd37ec707a93e587eb943e8e0fdd9542cf087bb3ccbaff4b43
- 作者定义：app-release.json#/definition（内联）
- 所需能力：app-authoring-v1, release

先读取应用安装管理技能 app-install-manager，解析当前请求、精确目标与占用。实际能力握手必须满足以上要求，版本号不能代替握手。

使用用户已授权的Git/HTTP工具取得此固定材料，核对归档原始字节摘要；安全解包后核读app-release.json和全部文件摘要、作者定义与版本。releaseDigest按app-release-c14n-v1计算，不能换成归档摘要。

核对 target.json 中的 macOS arm64 或 Windows x64。使用 Node.js 24.15 或更新版本在已核验目录执行 `node scripts/provision.mjs`，等待 `CLAUDE_RUNTIME_READY`。准备原版依赖前请阅读包内许可。

通过已有release prepare接口取得owned固定候选与来源物化descriptor，分别核验descriptor原始字节；沿唯一安装writer提交CAS，登记成功后再检查启动和功能，不能把材料存在或端口响应说成已完成安装。

运行和依赖说明位于install.md；Agent选择实际执行方式并走已有执行owner。网页直接打开须取得真实运行身份与代际绑定，不能用旧PID/端口/核验记录代替。

这是插件：安装登记成功后不自动启用。用户在插件设置中启用即同意按包内受核验运行描述接入贡献；运行描述声明了常驻服务时，宿主在启用后按声明启动并管理该进程，停用、卸载或宿主退出时回收。不要另行手动启动服务进程、注册开机启动，也不要把它登记为 Agent 的 MCP 服务。升级后运行描述有变化的，需要用户重新启用。

此release未声明平台业务文件合同；安装说明不授予宿主文件或共享数据库权限。持久数据和备份要求须在实际应用中核读。

同版本异内容必须创建新修订。目录更新只产生候选，不能改写已安装快照。目录撤回阻止新获取，不自动卸载或删除本机数据；离线只能继续使用已经核验且本地依赖完整的版本。

私有来源由真实Git/Gitea ACL和连接鉴权；凭据不写入本目录、归档或URL。团队成员移除不会自动撤销来源端访问，需源管理员处理；已下载字节不能收回。
