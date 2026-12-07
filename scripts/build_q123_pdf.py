"""Build only Zihang Yu's Q1-Q3 final contribution, for teammate integration.
Requires: pip install reportlab pillow. Uses committed D3-derived PNGs and metrics.
"""
from pathlib import Path
import json
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, PageBreak
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from PIL import Image as PILImage

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs/archive/q1-q3-handoff/Q1_Q3_final_contribution.pdf'
OUT.parent.mkdir(parents=True, exist_ok=True)
DATA=json.loads((ROOT/'docs/final/q123_metrics.json').read_text(encoding='utf-8'))
GREEN=colors.HexColor('#193c34'); MUTED=colors.HexColor('#527264'); LIGHT=colors.HexColor('#edf3df')
W=532
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='TitleQ',fontName='Helvetica-Bold',fontSize=25,leading=29,textColor=GREEN,spaceAfter=14))
styles.add(ParagraphStyle(name='HeadQ',fontName='Helvetica-Bold',fontSize=16,leading=20,textColor=GREEN,spaceBefore=12,spaceAfter=7))
styles.add(ParagraphStyle(name='BodyQ',fontName='Helvetica',fontSize=10.5,leading=15,textColor=GREEN,spaceAfter=9))
styles.add(ParagraphStyle(name='SmallQ',fontName='Helvetica',fontSize=8.5,leading=12,textColor=MUTED,spaceAfter=8))
styles.add(ParagraphStyle(name='CellQ',fontName='Helvetica',fontSize=9,leading=12,textColor=GREEN))
styles.add(ParagraphStyle(name='LabelQ',fontName='Helvetica-Bold',fontSize=9,leading=12,textColor=MUTED,spaceAfter=8))
story=[]
def p(text,style='BodyQ'):
 story.append(Paragraph(text,styles[style]))
def title(text):p(text,'TitleQ')
def head(text):p(text,'HeadQ')
def image(name,width=W):
 file=ROOT/'docs/final/figures'/name
 with PILImage.open(file) as img:height=width*img.height/img.width
 story.append(Image(str(file),width=width,height=height,hAlign='CENTER'))
 story.append(Spacer(1,8))
def table(rows,widths):
 content=[[Paragraph(escape(str(v)),styles['CellQ']) for v in row] for row in rows]
 tab=Table(content,colWidths=widths,hAlign='LEFT')
 tab.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),LIGHT),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.white,colors.HexColor('#f6f8f2')]),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),('LINEBELOW',(0,0),(-1,0),.7,colors.HexColor('#b8cbb0'))]))
 story.append(tab);story.append(Spacer(1,10))
def link(label,url):p(f'<link href="{escape(url)}" color="#25745c">{escape(label)}</link>','SmallQ')
def new():story.append(PageBreak())

p('TEAM 9: GG BOND  /  CS-GY 6313  /  FINAL CONTRIBUTION','LabelQ')
title('Public EV charging:<br/>geography, population and dates')
p('<b>Q1-Q3 | Zihang Yu (zy3493)</b>')
p('This contribution is prepared for a teammate to integrate into the final group summary and poster. It covers only Q1-Q3; the Intro, Q4-Q7, the complete group PDF and the final poster layout remain with their documented team owners.','SmallQ')
head('Problem and motivation')
p('Public charger counts describe different aspects of supply. A station is a location; a port can charge one vehicle at a time. We compare where recorded supply is concentrated, how the ranking changes relative to resident population, and what recorded opening dates can tell us about stations still present in a current snapshot.')
head('Questions and short answers')
table([
 ['Question','Answer from the visualizations'],
 ['Q1. Where are stations and ports concentrated?','The five leading states hold 49.7% of recorded ports. More station locations do not always mean more ports.'],
 ['Q2. How do count and per-capita county ranks differ?','Rankings change sharply. Gilpin County rises from #408 by count to #1 per capita, with only 99 ports and 5,901 residents.'],
 ["Q3. When were today's stations recorded as opening?",'The 2021 peak includes 6,694 stations sharing one date; 2026 is partial. These counts do not reconstruct historical supply.']
 ],[203,329])
head('Snapshot and scope')
p('Frozen AFDC public/available station snapshot: <b>2026-10-30</b>. Scope: 50 states plus DC, 83,666 stations, 263,062 recorded ports and 3,144 counties. Q2 ranks 3,143 eligible counties using ACS 2020-2024 five-year population estimates. Port counts include a documented blank-to-zero assumption and one incomplete station; they are recorded subtotals.')
link('Repository and run instructions','https://github.com/troy-shi/gg-bond-ev-charging')
p('Detailed AI disclosure and owned workload are included on the final page. Figures are D3 exports, not M2 schematic sketches.','SmallQ')
new()

title('Q1 | Where the recorded ports are')
p('<b>Question.</b> Where are public charging stations and ports concentrated across states, and what local patterns appear within states?')
image('q1_county_ports.png',470)
p('<b>Answer.</b> California has 69,630 recorded ports (26.5% of the national subtotal). California, New York, Florida, Texas and Massachusetts together account for 49.7%. Los Angeles County has 18,829 recorded ports, while 795 counties have no stations recorded.')
p('<b>Read the marks.</b> County circle area, not radius, represents recorded ports. No circle means no station in this snapshot; a hollow dashed circle marks incomplete ports. Absolute counts do not establish supply adequacy.','SmallQ')
p('<b>Source.</b> AFDC 2026-10-30; Census 2024 county boundaries, Albers USA. California and the national sum are incomplete recorded subtotals.','SmallQ')
new()

title('Q1 | Locations versus capacity')
p('The same state ordering and separate labeled linear axes allow comparison of station locations and port capacity. The printed figure is the top-ten excerpt; the dashboard retains all 51 state/DC rows.')
image('q1_state_top10.png')
p('<b>Answer.</b> Massachusetts has 4,617 stations and 11,842 ports. Texas has fewer locations (3,867) but more ports (13,160). The number of locations and the capacity they provide answer different questions.')
p('<b>Limits.</b> One California station lacks all port counts. State totals retain AFDC state assignments; county totals use spatial assignment, excluding two unresolved stations and reassigning three cross-border stations. Blank levels are recoded to zero under the team assumption; three records have a blank DC fast count despite listing a DC-only connector. Counts in those counties may be understated.','SmallQ')
link('Live page source and D3 code','https://github.com/troy-shi/gg-bond-ev-charging/blob/q1-q3-final/src/components/q1.js')
new()

title('Q2 | Count people, too')
p('<b>Question.</b> How do county rankings differ between total ports and ports per 100,000 residents?')
image('q2_county_rates.png',442)
rows=[['County','Ports','Population','Ports / 100k','Count rank','Rate rank']]
for d in DATA['rank_examples']:rows.append([f"{d['name']}, {d['state']}",f"{d['ports']:,}",f"{d['population']:,}",f"{d['rate']:,.2f}",f"#{d['count_rank']:,}",f"#{d['rate_rank']:,}"])
table(rows,[159,47,73,87,82,84])
p('<b>Answer.</b> Los Angeles drops from #1 by count to #150 per capita; Gilpin and Thomas rise despite modest raw counts. The map, ranked dots and profile share one persistent selected county, with both ranks and the denominator visible.','SmallQ')
p('<b>Uncertainty.</b> For positive ACS population MOE, the profile reports a population-only rate range with ports fixed. Denali Borough: 1,969 +/- 81 residents, 18 ports, rate 878.05-953.39 (point estimate 914.17). Ranks remain point estimates. The measure does not account for EVs, traffic, visitors, reliability or demand.','SmallQ')
new()

title("Q3 | Read the recorded dates")
p('<b>Question.</b> Among stations present in our snapshot, how many have recorded opening dates in each year since 2015?')
image('q3_opening_years.png')
table([['Group','Stations','On flagged dates','Interpretation'],['2020','5,281','1,935','Includes 2020-06-12 shared date'],['2021','12,990','6,694','Includes 2021-01-27 shared date'],['2026','10,115','0','Partial through 2026-10-30']],[80,85,110,257])
p('<b>Answer.</b> Two dates account for 8,629 stations, or 10.3% of the current snapshot. Their concentration suggests possible bulk entries, rather than proving simultaneous physical openings. Hatched segments are included in annual totals. The 1,932 pre-2015 stations and zero missing/invalid records remain visible; all 14 groups total 83,666.')
p('<b>Limits.</b> Closed stations are absent, and recorded dates can be approximate or reflect database entry. The 2026 bar is not a full calendar year. This chart does not reconstruct historical charging supply, and current port counts are not assigned to past years.','SmallQ')
new()

title('Contribution, AI disclosure and access')
head('Owned workload')
p('Zihang Yu is assigned Q1-Q3. This contribution covers the D3 pages/shared helpers developed with AI assistance, final answers and limits, Q2 population-MOE sensitivity, copied-data preparation and regression checks, the M3/final Q1-Q3 prose, five D3-derived poster figures and captions, and this modular PDF. The team pipeline and Q4-Q7 remain with their owners; a teammate assembles the final group PDF and poster.')
head('AI-use statement')
p('<b>Model and purposes.</b> OpenAI Codex (a GPT-6-based coding agent) assisted with coding, debugging, data checks, writing and figure/PDF generation. AI assisted the earlier M2 Q1-Q3 sketches/prose and the M3 implementation/report, as recorded in those milestone files.')
p('<b>Generated or assisted segments.</b> The initial Q1-Q3 component code; final question/answer and limitation text; Q2 population-MOE code and tests; metric, export and PDF scripts; exported D3 figures and proposed poster captions; and this disclosure. The assistant operated tests/browser QA and produced the screenshots. The final poster layout is outside this contribution.')
p('<b>Human/project inputs.</b> The team supplied the question ownership, frozen dataset, prior M2 specifications and site design. Zihang supplied the assignment and requested scope/revisions, including delivery of Q1-Q3 for teammate integration. The new implementation and first prose draft were substantially AI-generated; no measured percentage is available. Automated checks do not imply a completed independent human audit. Subsequent human edits or additional AI use belong in the final team disclosure.')
head('Access and reproducibility')
p('Run <b>npm ci</b>, then <b>npm run dev</b>; open /questions/q1, /questions/q2 and /questions/q3 at the printed Local address. Run <b>npm test</b> and <b>npm run build</b> for validation. Frozen browser data is committed; no AFDC/ACS re-download or key is required for viewing. Full raw-data reconstruction is documented in the README.','SmallQ')
link('Q1-Q3 final contribution branch','https://github.com/troy-shi/gg-bond-ev-charging/tree/q1-q3-final')
link('Final team report and detailed member disclosures','https://github.com/troy-shi/gg-bond-ev-charging/blob/q1-q3-final/docs/M4_report.md')
link('Poster figures, ready-to-use captions and source/AI notice','https://github.com/troy-shi/gg-bond-ev-charging/blob/q1-q3-final/docs/final/Q1_Q3_poster_text.md')
p('Archived versions: M2 commit 4c02c50049ac57b21d004c7d83e5f8119b7d3e47; M3 retained record, including Nov 18 corrections, a94db6e872da845a58b4e0651a4bb2f6f0434b4f. The final contribution is on branch q1-q3-final.','SmallQ')

def footer(c,doc):
 c.saveState();width,height=letter
 c.setStrokeColor(colors.HexColor('#d6dfcf'));c.setLineWidth(.5);c.line(40,36,width-40,36)
 c.setFont('Helvetica',8);c.setFillColor(MUTED)
 c.drawString(40,24,'GG BOND | Q1-Q3 contribution | Zihang Yu | AFDC snapshot 2026-10-30')
 c.drawRightString(width-40,24,str(doc.page));c.restoreState()

doc=SimpleDocTemplate(str(OUT),pagesize=letter,leftMargin=40,rightMargin=40,topMargin=40,bottomMargin=49,title='Q1-Q3 Final Contribution - Public EV Charging',author='Team 9: GG BOND - Zihang Yu; AI assistance disclosed')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(OUT)
