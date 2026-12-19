# 使用 康熙字典 MCP

试问“汉的繁体、拼音和部首是什么？”用 `lookupChar` 查询单字。

```json
{"char":"汉"}
```

核对返回的“漢”、拼音 hàn 和部首氵。报告笔画时标明采用哪一种字形和计数方法。多个字用 `analyzeText`，按部首等条件检索用 `searchChars`。查询未收录的字时不要推断释义。

## 工具名称

目录按小写下划线格式登记能力。调用时使用实际发现的工具名。

| 目录能力 | MCP 工具 |
| --- | --- |
| `lookup_char` | `lookupChar` |
| `search_chars` | `searchChars` |
| `analyze_text` | `analyzeText` |
| `dict_stats` | `dictStats` |
