import os
from fpdf import FPDF

real_dir = "data/real"
for filename in os.listdir(real_dir):
    if filename.endswith(".txt"):
        txt_path = os.path.join(real_dir, filename)
        pdf_path = os.path.join(real_dir, filename.replace(".txt", ".pdf"))
        
        pdf = FPDF()
        pdf.add_page()
        pdf.set_font("Arial", size=12)
        
        with open(txt_path, "r", encoding="utf-8") as f:
            for line in f:
                # Basic cleanup to avoid unicode errors in fpdf 1.7.2
                safe_line = line.encode('latin-1', 'replace').decode('latin-1').replace('\n', '')
                pdf.cell(200, 10, txt=safe_line, ln=1)
                
        pdf.output(pdf_path)
        print(f"Created {pdf_path}")
