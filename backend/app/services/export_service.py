import re
import base64
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors

class ExportService:
    def export_markdown(self, title: str, markdown_content: str) -> bytes:
        return markdown_content.encode("utf-8")

    def export_html(self, title: str, markdown_content: str) -> bytes:
        # Encode markdown as base64 to avoid escaping bugs in HTML templates
        b64_md = base64.b64encode(markdown_content.encode("utf-8")).decode("utf-8")
        
        html_template = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
    <style>
        body {{
            font-family: 'Inter', sans-serif;
            background-color: #f9f9fb;
            color: #1f2937;
            margin: 0;
            padding: 60px 20px;
            line-height: 1.7;
        }}
        .container {{
            max-width: 800px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 56px;
            border-radius: 16px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.02);
            border: 1px solid rgba(0, 0, 0, 0.04);
        }}
        h1, h2, h3, h4 {{
            color: #111827;
            font-weight: 700;
            line-height: 1.3;
        }}
        h1 {{
            font-size: 2.6em;
            margin-bottom: 24px;
            border-bottom: 2px solid #f3f4f6;
            padding-bottom: 20px;
        }}
        h2 {{
            font-size: 1.8em;
            margin-top: 40px;
            margin-bottom: 16px;
        }}
        h3 {{
            font-size: 1.4em;
            margin-top: 32px;
            margin-bottom: 12px;
        }}
        p {{
            margin-bottom: 24px;
            font-size: 1.1em;
            color: #374151;
        }}
        ul, ol {{
            margin-bottom: 24px;
            padding-left: 24px;
        }}
        li {{
            margin-bottom: 8px;
            font-size: 1.1em;
            color: #374151;
        }}
        img {{
            max-width: 100%;
            height: auto;
            border-radius: 12px;
            margin: 32px 0;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }}
        blockquote {{
            border-left: 4px solid #111827;
            background-color: #f9fafb;
            padding: 20px 28px;
            margin: 32px 0;
            border-radius: 4px;
            font-style: italic;
            color: #4b5563;
        }}
        code {{
            font-family: monospace;
            background-color: #f3f4f6;
            padding: 3px 6px;
            border-radius: 4px;
            font-size: 0.9em;
            color: #ef4444;
        }}
        pre {{
            background-color: #f9fafb;
            border: 1px solid #e5e7eb;
            padding: 24px;
            border-radius: 8px;
            overflow-x: auto;
            margin: 32px 0;
        }}
        pre code {{
            padding: 0;
            background: none;
            color: #1f2937;
        }}
        .badge {{
            display: inline-block;
            background-color: #e5e7eb;
            color: #374151;
            font-size: 0.85em;
            padding: 4px 10px;
            border-radius: 9999px;
            margin-bottom: 20px;
            font-weight: 500;
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="badge">SEO-Optimized AI Article</div>
        <div id="content"></div>
    </div>
    <script>
        const base64Markdown = "{b64_md}";
        const rawMarkdown = decodeURIComponent(escape(atob(base64Markdown)));
        document.getElementById('content').innerHTML = marked.parse(rawMarkdown);
    </script>
</body>
</html>
"""
        return html_template.encode("utf-8")

    def export_pdf(self, title: str, markdown_content: str) -> bytes:
        buffer = BytesIO()
        
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=54,
            leftMargin=54,
            topMargin=54,
            bottomMargin=54
        )
        
        styles = getSampleStyleSheet()
        
        styles['Normal'].textColor = colors.HexColor('#374151')
        styles['Normal'].fontSize = 11
        styles['Normal'].leading = 16
        
        title_style = ParagraphStyle(
            name='BlogTitle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=24,
            leading=28,
            textColor=colors.HexColor('#111827'),
            spaceAfter=20
        )
        
        h2_style = ParagraphStyle(
            name='BlogH2',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=16,
            leading=20,
            textColor=colors.HexColor('#111827'),
            spaceBefore=18,
            spaceAfter=10,
            keepWithNext=True
        )
        
        h3_style = ParagraphStyle(
            name='BlogH3',
            parent=styles['Heading3'],
            fontName='Helvetica-Bold',
            fontSize=13,
            leading=16,
            textColor=colors.HexColor('#111827'),
            spaceBefore=14,
            spaceAfter=8,
            keepWithNext=True
        )
        
        body_style = ParagraphStyle(
            name='BlogBody',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=11,
            leading=17,
            spaceAfter=12
        )
        
        bullet_style = ParagraphStyle(
            name='BlogBullet',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=11,
            leading=16,
            leftIndent=20,
            firstLineIndent=-10,
            spaceAfter=6
        )
        
        quote_style = ParagraphStyle(
            name='BlogQuote',
            parent=styles['Normal'],
            fontName='Helvetica-Oblique',
            fontSize=11,
            leading=16,
            textColor=colors.HexColor('#4B5563'),
            backColor=colors.HexColor('#F3F4F6'),
            borderColor=colors.HexColor('#E5E7EB'),
            borderWidth=1,
            borderPadding=12,
            spaceBefore=12,
            spaceAfter=12,
            leftIndent=10
        )

        flowables = []
        
        # Split markdown content by double newlines into blocks
        blocks = markdown_content.split("\n\n")
        
        for block in blocks:
            block = block.strip()
            if not block:
                continue
                
            # H1
            if block.startswith("# "):
                text = block.replace("# ", "").strip()
                flowables.append(Paragraph(f"<b>{text}</b>", title_style))
                flowables.append(Spacer(1, 10))
            # H2
            elif block.startswith("## "):
                text = block.replace("## ", "").strip()
                flowables.append(Paragraph(f"<b>{text}</b>", h2_style))
            # H3
            elif block.startswith("### "):
                text = block.replace("### ", "").strip()
                flowables.append(Paragraph(f"<b>{text}</b>", h3_style))
            # List items
            elif block.startswith("- ") or block.startswith("* "):
                lines = block.split("\n")
                for line in lines:
                    line = line.strip()
                    if line.startswith("- ") or line.startswith("* "):
                        text = line[2:].strip()
                        text = re.sub(r"\*\*(.*?)\*\*", r"<b>\1</b>", text)
                        text = re.sub(r"\*(.*?)\*", r"<i>\1</i>", text)
                        flowables.append(Paragraph(f"&bull; {text}", bullet_style))
                flowables.append(Spacer(1, 8))
            # Blockquote
            elif block.startswith("> "):
                text = block.replace("> ", "").strip()
                text = re.sub(r"\*\*(.*?)\*\*", r"<b>\1</b>", text)
                text = re.sub(r"\*(.*?)\*", r"<i>\1</i>", text)
                flowables.append(Paragraph(text, quote_style))
            # Image Markdown - draw structured container beautifully
            elif block.startswith("!["):
                match = re.search(r"!\[(.*?)\]", block)
                img_title = match.group(1) if match else "Image Block"
                box_data = [[Paragraph(f"<font color='#4b5563'><b>[ Visual Asset: {img_title} ]</b></font>", body_style)]]
                box_table = Table(box_data, colWidths=[480])
                box_table.setStyle(TableStyle([
                    ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F9FAFB')),
                    ('ALIGN', (0,0), (-1,-1), 'CENTER'),
                    ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
                    ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#E5E7EB')),
                    ('PADDING', (0,0), (-1,-1), 16),
                ]))
                flowables.append(Spacer(1, 8))
                flowables.append(box_table)
                flowables.append(Spacer(1, 8))
            # Regular Text
            else:
                text = block
                text = re.sub(r"\*\*(.*?)\*\*", r"<b>\1</b>", text)
                text = re.sub(r"\*(.*?)\*", r"<i>\1</i>", text)
                flowables.append(Paragraph(text, body_style))
                
        doc.build(flowables)
        
        pdf_bytes = buffer.getvalue()
        buffer.close()
        
        return pdf_bytes

export_service = ExportService()
