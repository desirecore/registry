# 使用 HowToCook 中文菜谱 MCP

试问“蒸水蛋需要哪些食材，怎么做？”使用 `mcp_howtocook_getRecipeById` 查询。

```json
{"query":"蒸水蛋"}
```

确认结果包含菜名、食材与步骤。未命中时换用短关键词或改按分类查询。只需要一道菜时避免读取整库。可以用 `mcp_howtocook_whatToEat` 按人数获取菜单建议，使用前自行核对食材和忌口。

## 工具名称

目录按小写下划线格式登记能力。调用时使用实际发现的工具名。

| 目录能力 | MCP 工具 |
| --- | --- |
| `mcp_howtocook_get_all_recipes` | `mcp_howtocook_getAllRecipes` |
| `mcp_howtocook_get_recipes_by_category` | `mcp_howtocook_getRecipesByCategory` |
| `mcp_howtocook_recommend_meals` | `mcp_howtocook_recommendMeals` |
| `mcp_howtocook_what_to_eat` | `mcp_howtocook_whatToEat` |
| `mcp_howtocook_get_recipe_by_id` | `mcp_howtocook_getRecipeById` |
