# 使用 中文维基百科 MCP

可用 `search_wikipedia` 检索“故宫博物院”，再用 `get_summary` 获取摘要并核对出处。网络请求失败时，应说明无法检索。目录所列工具数包含上游兼容别名。

固定版 `2.0.1` 的 `search_wikipedia` 可能把网络或 API 失败与没有匹配项都报为 `no_results`。仅凭空结果无法确认有没有对应条目。遇到限流时，按服务端给出的时间等待，无法等待时停止本次尝试，避免反复重试。

`get_summary` 返回的非空 `summary` 可能只是缺页提示。请确认条目存在后再引用摘要。`extract_key_facts` 可能把多个中文句子合并。输出条数和摘要长度仅供参考，引用前请对照可核实的原文核对中文断句和关键事实。复现与适用范围见 [#53](https://github.com/desirecore/registry/issues/53)。
