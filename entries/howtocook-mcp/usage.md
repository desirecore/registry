# 使用 HowToCook 中文菜谱 MCP

试问“蒸水蛋需要哪些食材，怎么做？”使用 `mcp_howtocook_getRecipeById` 查询。

```json
{"query":"蒸水蛋"}
```

确认结果包含菜名、食材与步骤。未命中时换用短关键词或改按分类查询。只需要一道菜时避免读取整库。

`mcp_howtocook_whatToEat` 只接收人数（`peopleCount`）。固定版 `0.2.2` 可能把含肉菜算入素菜名额。根据具体食材和过敏原信息判断能否选用，勿把荤素标签当作纯素或无过敏原的确认。

用 `mcp_howtocook_recommendMeals` 规划菜单时，没有对应忌口可省略 `avoidItems` 或 `allergies`，也可传空数组 `[]`。有实际限制时填写相应的非空内容。请勿用 `[""]` 代替空数组，固定版可能因此滤掉菜谱。即使工具报告成功，出现空餐位或空购物清单也要将菜单标为不完整。复现范围见 [#52](https://github.com/desirecore/registry/issues/52)。

## 工具名称

目录按小写下划线格式登记能力。调用时使用实际发现的工具名。

| 目录能力 | MCP 工具 |
| --- | --- |
| `mcp_howtocook_get_all_recipes` | `mcp_howtocook_getAllRecipes` |
| `mcp_howtocook_get_recipes_by_category` | `mcp_howtocook_getRecipesByCategory` |
| `mcp_howtocook_recommend_meals` | `mcp_howtocook_recommendMeals` |
| `mcp_howtocook_what_to_eat` | `mcp_howtocook_whatToEat` |
| `mcp_howtocook_get_recipe_by_id` | `mcp_howtocook_getRecipeById` |
