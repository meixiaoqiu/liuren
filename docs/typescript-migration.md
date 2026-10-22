# Public TypeScript 迁移

冻结对照为 `php-final`（`ccb044788c2a7903378ab85d53d5054ced625e79`）。

## 本地入口

使用 Node.js 22。依赖由 `package-lock.json` 锁定。

```sh
npm ci
npm test
npm run test:moon-palace
npm run build
npm start
```

`npm run build:core` 单独编译 `src/core` 至 `dist/core`。通过 ESM
导入 `calculatePan` 可在进程内直接排盘。核心与页面之间没有网络调用。
月宿查询接收现有的 manifest 与世纪分片，数据载入由调用方负责。
`stablePanHash` 使用标准 Web Crypto SHA-256，支持 Node.js 22 和标准 Web 运行时。

起课字符串为四位年份的 ISO 风格日期及时间，支持空格或 `T`、可选秒和数字偏移或
`Z`。无偏移时间按 `Asia/Shanghai` 解释，显式偏移先转换为上海民用时间。
贵人昼夜判定独立使用北京固定 UTC+8。自由文本式 PHP `strtotime` 参数不属于此入口。
持久化记录哈希的兼容范围为原排盘记录的 ASCII 字段和整数／字符串值。

## 冻结对照

`tests/Fixtures/pan_regression_720.json` 和原有哈希、月宿、天文及毕法预期均保留。
新增 `php-final-pans.ndjson.gz` 由只读 PHP 8.5.9 容器执行冻结版排盘取得，
包含 1,554 个不同输入。范围包括全部 720 个原输入、11 个年份的交节前后秒点，
以及昼夜贵人、跨日、闰日、历史时区和显式偏移样例。每行保存完整盘面、
持久化哈希、旺衰时段、旬空及神煞结果。

复现时，从冻结提交创建独立参考目录，在项目 PHP Docker 环境使用锁定的依赖，
将 `tests/oracle/export-pans.php` 通过 stdin 交给容器中的 `php`。
容器工作目录为 `/var/www/html/liuren`，stdout 为 NDJSON。该脚本只用于生成
对照，TypeScript 应用和 CI 使用已保存的对照输出。

## 迁移边界

当前应用提供无状态排盘入口 `/` 和 `/pan/create`。旧运行入口、Composer、
Artisan、Blade、Livewire、Filament 资产、旧 Vite 接线和 Pest 框架入口已退役。
原古籍语料、独立测试预期、历史数据库迁移及天文交宫表继续保留。已被替代的 PHP 规则、事实类与对应单元测试已移除。旧页面适配器和页面测试仍供后续迁移参考，相关 PHP 运行依赖应在 php-final 参考目录解析。

## Public 课经、毕法与速查

核心入口提供 PanFacts、evaluateKeJing、evaluateBiFa、keJingRuleDefinitions、
keJingCatalog、biFaCatalog 和 quickReference。这些接口在本地运行，无需加载扩展或页面。

冻结 Public 的课经注册表有 28 条确定性规则，其中 10 条为主课，其余为格局与取传解释。
冻结课经目录保留第 11–64 课的 54 个编号身份，编号、顺序与资料缺失状态均按原样保存。
这 54 个目录条目在关闭扩展时没有已登记的判定规则。百法有 100 个目录条目，
关闭扩展后的毕法注册表为空，评估结果沿用空列表。课经的未评估列表与未覆盖提示独立保留。
公开涉害古籍语料继续保存在 docs/research/shehai-classic-corpus.md。

tests/oracle/export-knowledge.php 在冻结版本独立生成目录及规则差分。
运行条件与排盘对照相同，并将现有 tests/Fixtures 只读挂载为 /fixtures。
第一行是冻结的规则元数据、目录和速查表，后续行为差分包括 1,554 个真实起盘
和 2,554 个合成盘面。合成测试覆盖初传方法、天地盘模式、已记录标记、
中末传组合以及三传和天将的全部 12³ 个组合。真实盘覆盖全部 28 条已注册规则，
并另行比较民用日期、农历、四立、分至及贵人相关事实。生产代码使用明确移植的
判定条件。差分语料由冻结 PHP 生成并保存在 tests/Fixtures/php-final-knowledge.ndjson.gz。
## 日出日落计算署名

北京日出日落时间沿用 PHP timelib 中 Paul Schlyter 的公共领域天文算法。
TypeScript 转写参考 PHP 8.5 的 `ext/date/lib/astro.c` 与
`ext/date/php_date.c` 的 `date_sun_info` 调用参数。

[PHP timelib 源码](https://github.com/php/php-src/blob/PHP-8.5/ext/date/lib/astro.c)

Copyright (c) 2015-2019 Derick Rethans

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## 昼夜固定盘覆盖

tests/oracle/export-fixed-pans.php 从冻结 Public 排盘实现取得真实时间见证，
然后直接导出完整盘面及课经命中与证据。运行方式和 /fixtures 挂载同规则对照。
tests/core/fixed-pans.test.mjs 要求 12 种天地盘指针的昼、夜各覆盖全部 60 个日柱，
拒绝缺失或重复的组合。每个见证时间均由 TypeScript 重新排盘并逐字段比较。
