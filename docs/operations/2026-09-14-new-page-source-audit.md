# 两个新页面：来源补核与发布门禁

日期：2026-09-14。状态：CONTENT_IMPLEMENTED / SEO_AUDIT_PARTIAL / GAME_ACCEPTANCE_PENDING / NOT_DEPLOYED。

## 数据口径

复用当天成功脚本产物：`D:/AILHJH/growth-console/analysis/2026-09-14-cs2-weekly-review/external.json`，采集时间 04:00 UTC 左右，Semrush US，2026-08 词指标；平台历史 SERP 不是实时 Google。来源脚本 `refresh.py` 复用 `sw_common` 的会话、锁和低频请求；本轮未重复采集同日 Semrush/Similarweb，未使用浏览器替代。

已有证据：funny 词月量 50（US）；practice config 月量 170（US）。GSC 全球多设备 9/6–9/12：funny 16 点击/84 展示、6.27 位；practice config 0/26、9.23 位。它们是候选获客任务，不是主商业词，也不证明 Pro 付费。

本轮新增 web 搜索：`CS2 funny crosshair codes`、`CS2 autoexec config not working exec cannot read file`。搜索工具没有保证固定 US/桌面/无个性化第一页，因此结果仅作实时补核，不能冒充正式同市场排名清单。autoexec 排错词的独立月量、稳定排名、域龄及逐域外链仍 UNKNOWN。没有因为缺失就宣布无需求，也没有因此删除页面。

## 平台历史前十逐页补核

位置沿用上述 Semrush 文件的自然主结果（`kind=null`），排除视频轮播/重复功能项。该文件保留所有精确 URL。下面记录本轮实际访问，而不是重新排列实时排名。各站真实营收、转化率均 UNKNOWN。版权日期/文章日期不作为域名注册时间。

### Funny

| 位置 | 页面 | 本轮产品/内容事实 | 可见变现或状态 |
|---|---|---|---|
| 1 | Hotspawn funny guide | HTTP 403，停止访问 | UNKNOWN |
| 2 | Steam guide 3277309185 | 作者娱乐准星参数和说明；发布 2024-06-28，显示更新 2/10；不是游戏实测替代 | 未见明确购买入口，UNKNOWN |
| 3 | cscdb.net | 社区提交、不同背景、复制/编辑/生成器；声明精确预览未由我们验证 | 提供 Twitter/Discord 分发；收入 UNKNOWN |
| 4 | Reddit 1sydr2o | 玩家分享夸张准星，需求表达，不是服务销售证明 | UNKNOWN |
| 5 | csgocrosshairs.com/generator | 可调样式、间隙、颜色、绑定，旧 CS:GO 标签；显示 Skarbo 2012 版本 | 页脚博彩外跳/Disclosure 可见，分成 UNKNOWN；不复制该变现路径 |
| 6 | YouTube nYUhYSXwK5g | 无法读取 | UNKNOWN |
| 7 | DaddySkins crosshair article | HTTP 403，停止访问 | UNKNOWN，不能从品牌猜测页面收入 |
| 8 | DMarket crosshair commands | 参数/设置与专业玩家入口；2024-04-09 文章 | 明确皮肤市场导流，不证明准星工具收费 |
| 9 | ProSettings crosshair database | 准星数据库及相关硬件/设置入口 | Amazon affiliate 和 targeted ads 自披露，不代表核实收入 |
| 10 | Instagram popular/cs2-crosshairs | 无法读取 | UNKNOWN |

### Practice config（排错页的相邻任务，不冒充排错词本身的前十）

| 位置 | 页面 | 本轮产品/内容事实 | 可见变现或状态 |
|---|---|---|---|
| 1 | Reddit 167w3rr | 用户请求/分享训练 cfg，页面可读 | UNKNOWN |
| 2 | boye-s Gist 8330a32b46cedcf26db5befb8860a311 | 2023-11-03 创建；公开 cfg、echo 加载标记 | 无明确收费，UNKNOWN |
| 3 | Steam guide 3043689111 | 配置正文可读，同时响应有移除/不兼容提示；不能认证其安全或当前有效 | UNKNOWN |
| 4 | YouTube p2h6i-UIFfw | 无法读取 | UNKNOWN |
| 5 | Ghostcap practice config | 复制配置、练习说明，页面标记 2026-06-10 | 明确服务器托管优惠入口，非已核实销售 |
| 6 | Tradeit practice commands | 私人练习配置文章，2026-06-15 | 明确皮肤交易/购买入口，非训练订阅 |
| 7 | FPSHeaven cs2_pracc_cfg | 重定向到 blogs/news；配置/FAQ，自称 2026-07-13 测试 | €5 评估报价与 PC optimization 入口，未测支付/销量 |
| 8 | Leetify practice commands | 配置/机器人说明，末尾连接高级练习服务器 | Pro 注册导流，文章本身不证明当前套餐全部能力或我方转化 |
| 9 | DMarket practice config | 配置与练习文章 | 明确皮肤市场导流，训练收入 UNKNOWN |
| 10 | Hotspawn practice commands | 获取失败 | UNKNOWN |

## 来源如何改变实现

1. 不复制社区夸张参数或竞品正文；本站仍为五个原创可编码参数组合。增加遮挡/可见性取舍、备份恢复和独立编码器样例测试，不能把自身编解码回环当成游戏兼容证明。
2. 排错区别“文件未读”“某条指令失败”“后续覆盖”，补只打印 marker 的独立最小文件，不自动改 autoexec、不关闭安全软件、不以注入/宏绕过权限。不会把论坛的临时修复结论推广成当前版本事实。
3. 将准星页导向编辑器/点准星，将排错页导回配置工作台。浏览器训练另列任务，并明确不会继承游戏分享码；不把所有流量硬推到 Pro。
4. 内容来源：[公开编码器文档](https://github.com/akiver/csgo-sharecode#crosshair)、[作者 cfg](https://gist.github.com/boye-s/8330a32b46cedcf26db5befb8860a311)。Valve Developer Community 的 Bind/CFG 页面均返回 403，停止该访问方式，没有绕过，也没有冒称已读官方指令依据。

## 尚未通过的索引门禁

- 固定地区/语言/设备、无个性化实时自然第一页；排错词应单独建清单，不能用 practice config 替代。
- 无法访问页面的变现/功能核验；逐域年龄、排名稳定性、相关页外链/分发及缺口证据。
- 用户当前游戏版本的导入、最小 cfg 和恢复验收。

因此本轮增强内容、标题、描述、任务内链，但不解除 `noindex`，不加入 sitemap，不声称第 3 项全部完成。解锁时同时修改 robots 与 sitemap 并做 HTTP/canonical/内链核对；无需再新造同义页面。
