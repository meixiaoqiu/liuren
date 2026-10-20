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
原古籍语料、知识目录与未迁移课经／毕法规则资料、测试预期、历史 migrations、
原测试语义及天文交宫表继续保留供后续迁移参考。遗留 PHP 资料中的运行依赖应在
`php-final` 参考目录解析。下一步将未迁移规则和课程页面逐项替换为 TS。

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
