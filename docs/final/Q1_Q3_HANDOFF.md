# Q1–Q3 最终交付：给团队整合者

负责人：Zihang Yu（zy3493）。本分支只完成 Q1–Q3；根据分工，最终整组 PDF 和海报由队友统一制作。本次没有修改 M2/M3 报告、队友图表代码或冻结后的源数据。

## 直接使用哪些文件

- 六页英文 PDF：[`../../output/pdf/Q1_Q3_final_contribution.pdf`](../../output/pdf/Q1_Q3_final_contribution.pdf)。包含背景、三道问题的图表答案、限制、个人分工、AI 披露和链接。这是个人部分，不是整组 Brightspace 最终 PDF。
- 团队 M4 报告：[`../M4_report.md`](../M4_report.md)，已插入 Q1、Q2、Q3 和个人贡献/AI 小标题，保留队友原文。
- 可复制的个人报告段落：[`Q1_Q3_report_text.md`](Q1_Q3_report_text.md)。
- 海报文案、图注和 AI/来源脚注：[`Q1_Q3_poster_text.md`](Q1_Q3_poster_text.md)。
- 五张图：[`figures/`](figures/)，每张有 SVG 和 2400 像素宽 PNG。优先用 SVG；PNG 以 300 DPI 放置时最多约 8 英寸宽。整张海报的 CMYK 转换、尺寸和硬板由整合者处理。
- 网页实际截图：[`screenshots/`](screenshots/)。截图供说明页面效果；海报建议用独立图表，文字更清楚。

## 最终版做了哪些改进

1. 三个页面都直接写出研究问题、结论和限制，底部链接改为最终 M4 报告。
2. Q1 的地图和大小参照圆使用一致缩放；区分记录端口小计与完整供给。
3. Q2 显示选中县的人口 ACS 90% margin of error 和仅由人口误差引起的比率范围，保留原始点估计排名。Denali Borough：1,969 ± 81 人、18 个端口，点估计 914.17，比率范围 878.05–953.39。
4. Q1/Q2 明确说明空白端口归零只是团队假设。Wake, NC、McLean, IL、Pima, AZ 的三个异常记录已由团队流水线标记；本次没有偷偷补数或改排名。
5. Q3 强调 2020/2021 共享日期段已包含在年度总数内；2026 年只到 10 月 30 日，不能被描述成完整历史增长图。
6. 数值从冻结表复算，写在 `q123_metrics.json`；PDF 与海报图都由代码导出。

## 运行、检查、重建

```text
npm ci
npm run dev
```

打开打印出的 Local 地址，进入 Q1、Q2、Q3。也可双击根目录 `start-q1-q3.cmd`。不要直接双击 Markdown 来运行图表。

```text
npm test
npm run build
npm run export:q123
python -m pip install reportlab pillow
python scripts/build_q123_pdf.py
```

PDF 使用已提交的 PNG；无需重新下载 AFDC/ACS。若改了图表要刷新 PNG，按海报素材文档执行可选 Playwright 导出步骤。

## 现场演示建议（约 90 秒英文）

“Our first three questions compare location, population and recorded dates. For Q1, five states hold 49.7 percent of recorded ports. Stations and ports are different: Massachusetts has more locations than Texas but fewer ports. The totals are recorded subtotals, since one California station has incomplete counts.

For Q2, I switch from total ports to ports per 100,000 residents. The selected county stays the same. Los Angeles is first by count but 150th per capita; Gilpin is first per capita with only 99 ports and 5,901 residents. This is why we keep the denominator visible. The final version also shows a population-only rate range when ACS reports a positive population margin of error. It is not a rank confidence interval or a measure of charging demand.

For Q3, the 2021 peak contains 6,694 stations sharing one recorded date. That suggests possible bulk entries, not a proven construction surge. The hatched segments are already inside the annual totals, and 2026 is partial. A current snapshot does not reconstruct the complete history of charging.”

## 整合者仍需做的团队事项

审核并合并本分支；将三题内容与队友部分组合成最终整组 PDF/海报；补齐团队仍缺的 M1 原始记录/版本对应、Zhangzhuoyue 的 M4 AI 披露，以及最终提交 commit/tag。海报若使用本次图表和文案，保留指向个人 AI 披露的脚注，并补充整张海报制作中的新增 AI 使用。

以上团队缺口记录自本分支的起点 `17480ea`；若队友已在别处分工完成，请合并其真实文件，不要以本次个人交付代替。
