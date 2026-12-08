"""Refine Q1 wording in the existing poster without rebuilding teammates' panels.

Dependencies: pip install pymupdf reportlab
Default input: the exact original poster in Git (66f71b5).
Use --input to select a local copy of that layout; --output defaults to the stable poster path.
If the poster is re-exported from an external design file, mirror these Q1 changes there.
"""
from pathlib import Path
from collections import Counter
import argparse,csv,io,subprocess,sys
from datetime import datetime,timezone

# Optional isolated dependency location for the local review environment.
root=Path(__file__).resolve().parents[1]
local_deps=root/'src/.observablehq/cache/poster-q1-edit/deps'
if local_deps.exists():sys.path.insert(0,str(local_deps))
import pymupdf
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor

BASE='66f71b5f5c2d0c73748581d9a05c57be60e7ea31'
REGIONS=[(120,452,795,498),(63,1102,790,1146),(45,1149,790,1283)]
TITLE='Where are public charging ports concentrated?'

def font_pair():
    pairs=[
      ('C:/Windows/Fonts/arial.ttf','C:/Windows/Fonts/arialbd.ttf'),
      ('/System/Library/Fonts/Supplemental/Arial.ttf','/System/Library/Fonts/Supplemental/Arial Bold.ttf'),
      ('/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf','/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf')]
    for regular,bold in pairs:
      if Path(regular).exists() and Path(bold).exists():return regular,bold
    raise RuntimeError('Arial or Liberation Sans is required; pass --regular-font and --bold-font.')

def outside_words(page):
    regions=[pymupdf.Rect(r) for r in REGIONS]
    return Counter((*(round(float(v),2) for v in word[:4]),word[4])
       for word in page.get_text('words') if not any(pymupdf.Rect(word[:4]).intersects(r) for r in regions))

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input',type=Path)
    parser.add_argument('--output',type=Path,default=root/'docs/final/poster.pdf')
    parser.add_argument('--regular-font',type=Path)
    parser.add_argument('--bold-font',type=Path)
    args=parser.parse_args()
    source=args.input.read_bytes() if args.input else subprocess.check_output(['git','show',BASE+':docs/final/poster.pdf'],cwd=root)
    document=pymupdf.open(stream=source,filetype='pdf')
    assert len(document)==1 and document[0].rect.width==2592 and document[0].rect.height==1728,'Expected the original one-page 36 x 24 inch layout.'
    page=document[0]
    assert 'Where are the chargers?' in page.get_text(),'Input does not have the expected original Q1 layout.'
    assert 'Half the ports are in five states.' in page.get_text()
    untouched=outside_words(page)

    states=list(csv.DictReader((root/'data/processed/state_summary.csv').open(encoding='utf-8',newline='')))
    counties=list(csv.DictReader((root/'data/processed/county_summary.csv').open(encoding='utf-8',newline='')))
    total=sum(float(d['total_ports']) for d in states)
    top=sorted(states,key=lambda d:float(d['total_ports']),reverse=True)[:5]
    assert [d['state'] for d in top]==['CA','NY','FL','TX','MA']
    ca=top[0]
    assert ca['ports_complete']=='False'
    ca_share=100*float(ca['total_ports'])/total
    combined=100*sum(float(d['total_ports']) for d in top)/total
    zeros=sum(d['stations']=='0' for d in counties)
    assert round(ca_share,1)==26.5 and round(combined,1)==49.7 and zeros==795
    caption=(f'<b>Nearly half of recorded public charging ports are in five states.</b> '
      f'California accounts for {ca_share:.1f}%; together with New York, Florida, Texas and Massachusetts, '
      f'these states account for {combined:.1f}%. In this snapshot, {zeros:,} counties have no recorded public charging station.')
    notes=[
      'No circle: no public stations recorded (795 counties). Dashed hollow circle: incomplete ports.',
      'Port totals are recorded subtotals; one California station has no reported port counts.',
      'Sources: AFDC 2026-10-30 (state totals); Census 2024 boundaries. Counts do not measure demand.'
    ]
    regular,bold=font_pair() if not (args.regular_font and args.bold_font) else (str(args.regular_font),str(args.bold_font))
    pdfmetrics.registerFont(TTFont('PosterQ1Arial',regular))
    pdfmetrics.registerFont(TTFont('PosterQ1ArialBold',bold))
    pdfmetrics.registerFontFamily('PosterQ1Arial',normal='PosterQ1Arial',bold='PosterQ1ArialBold')
    title_size=29
    assert pdfmetrics.stringWidth(TITLE,'PosterQ1ArialBold',title_size)<666
    style=ParagraphStyle('Q1Caption',fontName='PosterQ1Arial',fontSize=24,leading=31.2,textColor=HexColor('#193c34'))
    paragraph=Paragraph(caption,style)
    width,height=paragraph.wrap(732,132)
    assert height<=132,'Q1 caption must fit above the existing conclusions panel.'
    for line in notes:assert pdfmetrics.stringWidth(line,'PosterQ1Arial',11.3)<=720

    # Remove only text in the three measured Q1 rectangles. Keep vector paths/images intact.
    for region in REGIONS:page.add_redact_annot(pymupdf.Rect(region),fill=(1,1,1),cross_out=False)
    page.apply_redactions(images=0,graphics=0,text=0)
    clean=document.tobytes(garbage=4,deflate=True)
    document.close()

    overlay=io.BytesIO()
    c=canvas.Canvas(overlay,pagesize=(2592,1728))
    c.setFillColor(HexColor('#193c34'))
    c.setFont('PosterQ1ArialBold',title_size)
    c.drawString(124,1728-487.2,TITLE)
    c.setFont('PosterQ1Arial',11.3)
    for index,line in enumerate(notes):c.drawString(66.79,1728-(1114+index*13.3),line)
    paragraph.drawOn(c,48,1728-1151-height)
    c.showPage();c.save();overlay.seek(0)
    edited=pymupdf.open(stream=clean,filetype='pdf')
    added=pymupdf.open(stream=overlay.getvalue(),filetype='pdf')
    edited[0].show_pdf_page(edited[0].rect,added,0,overlay=True)
    metadata=edited.metadata
    metadata['title']='Who Gets Public EV Charging? - Team 9: GG BOND'
    metadata['modDate']=datetime.now(timezone.utc).strftime("D:%Y%m%d%H%M%S+00'00'")
    edited.set_metadata(metadata)
    final_bytes=edited.tobytes(garbage=4,deflate=True)
    added.close();edited.close()
    check=pymupdf.open(stream=final_bytes,filetype='pdf')
    final_text=check[0].get_text()
    assert len(check)==1 and tuple(check[0].rect)==(0,0,2592,1728)
    assert TITLE in final_text and 'Nearly half of recorded public charging ports' in final_text
    assert 'Half the ports are in five states.' not in final_text
    assert 'Where are the chargers?' not in final_text
    assert 'one California station has no reported port counts' in final_text
    assert outside_words(check[0])==untouched,'Text outside the three Q1 edits must remain unchanged.'
    check.close()
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_bytes(final_bytes)
    print('Updated Q1 heading, recorded-port caption and incomplete-count note; all outside text preserved.')
    print(f'Verified data: CA {ca_share:.1f}%; five states {combined:.1f}%; {zeros} counties with no public stations recorded.')
    print(args.output)

if __name__=='__main__':main()
