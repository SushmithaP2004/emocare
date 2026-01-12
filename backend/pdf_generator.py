from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from datetime import datetime
import io

def generate_mental_health_pdf(user_data, entries, insights):
    """
    Generate a comprehensive PDF report of mental health progress
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter,
                           rightMargin=72, leftMargin=72,
                           topMargin=72, bottomMargin=18)
    
    elements = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#2C5F4F'),
        spaceAfter=30,
        alignment=TA_CENTER
    )
    
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading2'],
        fontSize=16,
        textColor=colors.HexColor('#4A7C59'),
        spaceAfter=12
    )
    
    # Title
    title = Paragraph("EmoCare Mental Health Report", title_style)
    elements.append(title)
    elements.append(Spacer(1, 12))
    
    # User info
    user_info = Paragraph(f"<b>User:</b> {user_data.get('name', user_data.get('username', 'N/A'))}", styles['Normal'])
    elements.append(user_info)
    
    report_date = Paragraph(f"<b>Report Generated:</b> {datetime.now().strftime('%B %d, %Y')}", styles['Normal'])
    elements.append(report_date)
    elements.append(Spacer(1, 20))
    
    # Summary Section
    summary_heading = Paragraph("Summary", heading_style)
    elements.append(summary_heading)
    
    summary_data = [
        ['Total Check-ins:', str(insights.get('total_entries', 0))],
        ['Average Score:', f"{insights.get('average_score', 0):.1f}/10"],
        ['Report Period:', '30 Days']
    ]
    
    summary_table = Table(summary_data, colWidths=[2*inch, 3*inch])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#E6F4F1')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.HexColor('#2D3748')),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 11),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#4A7C59'))
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 20))
    
    # Category Averages
    category_heading = Paragraph("Category Averages", heading_style)
    elements.append(category_heading)
    
    category_averages = insights.get('category_averages', {})
    if category_averages:
        category_data = [['Category', 'Average Score', 'Status']]
        
        for category, avg in category_averages.items():
            status = 'Good' if avg >= 7 else 'Needs Attention' if avg < 4 else 'Moderate'
            status_color = colors.green if avg >= 7 else colors.red if avg < 4 else colors.orange
            category_data.append([category.capitalize(), f"{avg:.1f}/10", status])
        
        category_table = Table(category_data, colWidths=[2*inch, 1.5*inch, 1.5*inch])
        category_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4A7C59')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#2C5F4F'))
        ]))
        elements.append(category_table)
    elements.append(Spacer(1, 20))
    
    # Trends & Insights
    trends = insights.get('trends', [])
    if trends:
        trends_heading = Paragraph("AI-Powered Insights", heading_style)
        elements.append(trends_heading)
        
        for trend in trends:
            bullet = Paragraph(f"• {trend}", styles['Normal'])
            elements.append(bullet)
            elements.append(Spacer(1, 6))
    
    elements.append(Spacer(1, 20))
    
    # Weekly Progress
    weekly_data = insights.get('weekly_progress', [])
    if weekly_data:
        weekly_heading = Paragraph("Weekly Progress", heading_style)
        elements.append(weekly_heading)
        
        weekly_table_data = [['Week', 'Average Score', 'Check-ins']]
        for week in weekly_data:
            weekly_table_data.append([
                week.get('week', ''),
                f"{week.get('average_score', 0):.1f}/10",
                str(week.get('entry_count', 0))
            ])
        
        weekly_table = Table(weekly_table_data, colWidths=[2*inch, 1.5*inch, 1.5*inch])
        weekly_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4A7C59')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 12),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#E6F4F1')),
            ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#2C5F4F'))
        ]))
        elements.append(weekly_table)
    
    elements.append(Spacer(1, 30))
    
    # Footer
    footer = Paragraph(
        "<i>This report is generated by EmoCare AI. For professional medical advice, please consult a healthcare provider.</i>",
        styles['Normal']
    )
    elements.append(footer)
    
    # Build PDF
    doc.build(elements)
    buffer.seek(0)
    return buffer
