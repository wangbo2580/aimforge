# Sensitivity Coach 闭环计划

Date: 2026-09-13
State: `LOCAL_VERIFIED / PRODUCTION_NOT_AUTHORIZED`

## 用户信号

2026-09-05 版本上线后的 3 条新反馈来自 3 个不同匿名会话，全部选择 `Sensitivity & cm/360`。该维度累计 5 个不同反馈会话，已超过其他 Coach 分析维度。记录没有点赞/点踩、自由文本、使用频次或付费意愿，因此它证明方向性需求，不证明 Bug 或 WTP。

## 产品任务

用户不是缺少一个 cm/360 计算器；站点已经具备 sensitivity、DPI、eDPI、cm/360 和浏览器校准。真正缺口是这些设置没有成为训练结果和 Coach 诊断的同一份证据。

闭环定义：

1. 每轮训练保存不可变 sensitivity profile。
2. 本地 Coach、AI 初诊、追问和反馈读取同一快照。
3. 结果页解释当前档位和证据边界。
4. 用户可选择慢 5% / 快 5% 的单变量对照，再重跑同一套热身。
5. 只有模式、难度、时长、输入层级、引擎和评分版本一致时才列为可比历史。
6. 免费用户获得输入正确性、基础校准和单次实验；Pro 承接跨日、跨设备历史与长期方案。

## 不做

- 不从一轮训练宣称“最佳 CS2 灵敏度”。
- 不把浏览器训练成绩映射为 CS2 排名、实战命中率或后坐力能力。
- 不同时改变灵敏度、难度和校准。
- 不把基础输入修复和校准放进付费墙。
- 不在本轮部署或应用生产迁移。

## 数据合同

每轮保存：`sensitivity_game`、`sensitivity_value`、`sensitivity_dpi`、`sensitivity_edpi`、`sensitivity_cm360`、`calibration_multiplier`，并保留已有 `sensitivity_factor`。历史记录没有新字段时保持未知，不根据当前设置回填。

## 事件

- `sensitivity_coach_variant_apply`：方向、前后 cm/360/eDPI、弱项、入口。
- 现有 `warmup_restart` 与 `warmup_complete` 用于判断是否完成对照。
- `sensitivity_comparison_view` 和 `sensitivity_test_complete`：只有检测到不同灵敏度且合同相同的有效训练时触发。

## 验收

- 类型、lint、build 和纯函数测试通过。
- 一轮结果显示实际产生该结果的快照，修改设置后历史卡片不漂移。
- ±5% 只改变一个灵敏度变量；DPI、校准和训练合同保持不变。
- low-confidence、不同难度、不同输入层级或不同评分版本不进入对比计数。
- AI prompt 明确禁止单轮最佳灵敏度结论。
- 生产发布顺序必须是数据库迁移 → 应用发布 → 生产训练/同步/Coach 回归。

## 产品验证

- D7：至少 20 次合格卡片曝光；观察选择实验、重跑和完成对照的比例。
- 进入自动建议前：至少 10 个用户各完成两组有效同合同测试；观察结论是否稳定及是否引发更多 `aim_feels_off`。
- Pro 商业判断继续要求独立的 `would_pay`、报价 CTA、checkout 或支付证据。
