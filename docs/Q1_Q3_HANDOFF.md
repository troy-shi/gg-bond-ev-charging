# Q1、Q2、Q3：本地验收与提交说明

负责人：Zihang Yu（zy3493）。这是在原仓库基础上完成的 Milestone 3 初稿，使用原 M2 研究问题与 2026-10-30 固定数据快照。

## 运行

需要 Node.js 18 或以上版本。在仓库目录打开终端：

```powershell
npm ci
npm run dev
```

打开终端显示的 Local 地址。主页提供 Q1–Q6 导航；Windows 也可以双击根目录的 `start-q1-q3.cmd`。不要直接双击网页或 Markdown 文件运行图表。

- Q1：`/questions/q1`，县级端口数量比例圆地图和 51 个州/DC 的双条形图。
- Q2：`/questions/q2`，总量/人均指标切换，县地图、全部县排名点图和详情联动。
- Q3：`/questions/q3`，现有站点记录开放年份，含批量日期旗标和部分年份说明。

数据已随仓库提交到 `src/data/`；不需要重新下载 AFDC，也不需要 API key。第一次安装/构建仍需要 npm 网络连接。

## 你要理解并检查的内容

1. Q1：California 的 69,630 是已记录小计，并不完整；795 个县没有记录到站点。Massachusetts 站点比 Texas 多，端口反而少。站点表示地点，端口表示可同时服务一辆车的充电位置。
2. Q2：默认选中 Gilpin County。点击 `Total ports`，应仍保留同一个县；它的总量排名 #408、人均排名 #1。从菜单选择 Los Angeles County, CA，应看到 #1 与 #150；Thomas County, NE 应看到 2 个端口、564 人口、#2,059 与 #49。小人口警告不等于数据错误。
3. Q2：选择 Solano County, CA，应显示端口缺失、不参与排名，而不是 0。选择 Blount County, AL，应显示 0 端口且参与排名。点击地图、点图或使用下拉菜单会更新同一个县的详情。
4. Q3：2021 年总数 12,990 包含 6,694 条共享日期记录；2020 年总数 5,281 包含 1,935 条共享日期记录。斜线段不是额外增加的站点。2026 年只到 10 月 30 日，不能当作完整年度比较；这个图也不能还原全部充电建设历史。
5. 阅读 `docs/M3_report.md` 的 §3.1–§3.3 与 AI-use statement 小标题。AI 说明如实披露本次代码、报告、测试和截图的 AI 辅助程度；你完成个人检查或修改之后，应按实际情况更新自己的贡献描述。

## 已准备的提交内容

- 英文 M3 报告：`docs/M3_report.md`，已补齐 Q1–Q3 的问题、截图、代码入口、解释和限制。
- 实际运行截图：`docs/m3_images/q1.png`、`q2.png`、`q3.png`。
- 源代码：`src/components/q1.js`、`q2.js`、`q3.js`，以及共享的 `q123-data.js`、`q123-ui.js`。
- 页面：`src/questions/q1.md`、`q2.md`、`q3.md`。
- 数据准备：`scripts/build_q123_data.js`，运行 `npm run data:q123` 可验证并从固定快照重建浏览器数据副本。
- 测试：`npm test`；生产构建：`npm run build`。

M2 报告和草图保持原样。Q4–Q6 仅加入共用页面导航，图表代码保持原样。

## 团队合并及课程平台提交

把本分支合并到团队仓库后，在 GitHub 上确认 M3 报告能显示三张截图，且代码链接能打开。如果使用 ZIP 交付，把 ZIP 解压到新目录后运行，不要直接覆盖队友尚未提交的文件。

课程平台的文字提交可使用下列格式（先将方括号替换成实际内容）：

```text
Team 9: GG BOND — Final Project Milestone 3: First Draft
Repository: https://github.com/troy-shi/gg-bond-ev-charging
Report: [已合并分支上的 docs/M3_report.md 链接]
Run instructions: repository README, “How to run the D3 visualizations”
Q1–Q3 implementation and write-up: Zihang Yu (zy3493)
AI-use disclosure: report “AI-use statement” subsection
```

这是 Q1–Q3 的交付，不能据此宣称整个团队作业已经完成。Q7 实现与其负责人的 M3 AI-use statement 仍需由对应成员补齐。截图所示截止时间为 2026-11-16 23:59；页面可访问到 12 月 11 日不表示截止日延期。提交前确认课程的迟交安排，最后点击课程平台的 Submit 并检查成功回执。
