# 使用 康熙字典 MCP

试问“汉的繁体、拼音和部首是什么？”用 `lookupChar` 查询单字。

```json
{"char":"汉"}
```

核对返回的“漢”、拼音 hàn 和部首氵。报告笔画时标明采用哪一种字形和计数方法。按部首等条件检索用 `searchChars`。查询未收录的字时不要推断释义。

`lookupChar` 每次输入一个独立汉字。固定版 `0.1.0` 收到多字输入时仍可能报告成功，但只查首字。多个字用 `analyzeText`，并核对其中的缺字提示。有未收录的字符时，请说明结果实际覆盖哪些字。遇到字形变体，请核对实际返回的字形，避免预设等价。边界复现见 [#58](https://github.com/desirecore/registry/issues/58)。

## 工具名称

目录按小写下划线格式登记能力。调用时使用实际发现的工具名。

| 目录能力 | MCP 工具 |
| --- | --- |
| `lookup_char` | `lookupChar` |
| `search_chars` | `searchChars` |
| `analyze_text` | `analyzeText` |
| `dict_stats` | `dictStats` |
