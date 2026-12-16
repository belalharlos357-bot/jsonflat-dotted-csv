# Nested JSON Flattener to Dotted CSV

[![make.fun · Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/belalharlos357-bot/jsonflat-dotted-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/belalharlos357-bot/jsonflat-dotted-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

比赛链接：https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce

## 说明

Node 22 程序，入口 `main.ts`（一行 import 跳到 `main.mjs`）。读 `/input/<id>.in` 的 JSON 对象数组，把嵌套对象按点号路径展平为 CSV 写到 `/output/<id>.out`：列名按 JS 默认字符串序排序，单元格按 JSON.stringify 形式，CSV 仅在含逗号/引号/换行时加引号，LF 行尾。

两遍扫描：第一遍收集全部叶子列名并排序建索引；第二遍逐行收集 (列索引, 格式化值) 对，插入排序后用逗号串切片补空隙输出，64KB 缓冲刷盘。列名表用无原型对象，`__proto__` 等键安全。

验证：5/5 公开例子逐字节一致；304 个对抗随机用例对独立参考实现 0 失败。
