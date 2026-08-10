import { jsPDF } from "jspdf";

interface PDFData {
  platform: string;
  scale: string;
  standards: string[];
  customs: Array<{ name: string; minPrice: number; maxPrice: number }>;
  totalMin: number;
  totalMax: number;
}

export function generateEstimatePDF(data: PDFData) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  // Page Dimensions
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Color Palette
  const darkBg = "#020408";
  const gold = "#f5c518";
  const textWhite = "#ffffff";
  const textDim = "#8a99ad";
  const borderCol = "#1e293b";

  // 1. Draw Page Background
  doc.setFillColor(2, 4, 8); // #020408
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  // 2. Draw Top Gold Accent Line
  doc.setFillColor(245, 197, 24); // #f5c518
  doc.rect(0, 0, pageWidth, 4, "F");

  let y = 20;

  // 3. Header Section (Vishkaraa Branding)
  doc.setTextColor(255, 255, 255);
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(28);
  doc.text("VISH", 20, y);
  
  // Highlight "KARAA" in gold
  doc.setTextColor(245, 197, 24);
  doc.text("KARAA", 48, y);

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(138, 153, 173);
  doc.text("ENGINEERING DIGITAL GROWTH", 20, y + 6);

  // Quote Metadata (Right Side)
  doc.setFontSize(9);
  doc.setTextColor(138, 153, 173);
  const today = new Date().toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  doc.text(`Date: ${today}`, pageWidth - 20, y, { align: "right" });
  doc.text(`Type: Project Budget Estimate`, pageWidth - 20, y + 5, { align: "right" });
  doc.text(`Ref: VK-${Math.floor(100000 + Math.random() * 900000)}`, pageWidth - 20, y + 10, { align: "right" });

  // Divider Line
  y += 18;
  doc.setDrawColor(30, 41, 59); // borderCol
  doc.setLineWidth(0.5);
  doc.line(20, y, pageWidth - 20, y);

  // 4. Section: Base Project Setup
  y += 12;
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(245, 197, 24);
  doc.text("1. CORE PLATFORM", 20, y);

  y += 8;
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`Platform Selected:`, 20, y);
  doc.setFont("Helvetica", "bold");
  doc.text(`${data.platform || "Custom System"}`, 60, y);

  doc.setFont("Helvetica", "normal");
  doc.text(`Operational Scale:`, 120, y);
  doc.setFont("Helvetica", "bold");
  doc.text(`${data.scale || "Standard Scale"}`, 160, y);

  // Divider
  y += 8;
  doc.line(20, y, pageWidth - 20, y);

  // 5. Section: Selected Modules (Standard Checkbox Features)
  y += 12;
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(245, 197, 24);
  doc.text("2. INTEGRATED MODULES (STANDARD)", 20, y);

  y += 4;
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(10);
  
  if (data.standards && data.standards.length > 0) {
    data.standards.forEach(item => {
      y += 6;
      // Page break check
      if (y > pageHeight - 30) {
        doc.addPage();
        y = 20;
      }
      doc.setTextColor(245, 197, 24);
      doc.text("-", 24, y);
      doc.setTextColor(255, 255, 255);
      doc.text(item, 30, y);
    });
  } else {
    y += 6;
    doc.setTextColor(138, 153, 173);
    doc.text("No standard modules selected.", 24, y);
  }

  // Divider
  y += 8;
  doc.line(20, y, pageWidth - 20, y);

  // 6. Section: Custom Features (AI Discussed Items)
  y += 12;
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(245, 197, 24);
  doc.text("3. CUSTOM SCOPE DETAILS (AI CONVERSATION)", 20, y);

  y += 4;
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(10);

  if (data.customs && data.customs.length > 0) {
    data.customs.forEach(item => {
      y += 6;
      if (y > pageHeight - 30) {
        doc.addPage();
        y = 20;
      }
      doc.setTextColor(245, 197, 24);
      doc.text("*", 24, y);
      doc.setTextColor(255, 255, 255);
      doc.text(item.name, 30, y);
      
      const priceStr = `(Est: Rs. ${item.minPrice.toLocaleString("en-IN")} - Rs. ${item.maxPrice.toLocaleString("en-IN")})`;
      doc.setTextColor(138, 153, 173);
      doc.text(priceStr, 120, y);
    });
  } else {
    y += 6;
    doc.setTextColor(138, 153, 173);
    doc.text("No custom features added.", 24, y);
  }

  // Divider
  y += 8;
  doc.line(20, y, pageWidth - 20, y);

  // 7. Section: Estimated Budget Pricing
  y += 14;
  doc.setFillColor(13, 17, 23); // slightly lighter panel background
  doc.rect(20, y, pageWidth - 40, 22, "F");

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(245, 197, 24);
  doc.text("ESTIMATED PROJECT BUDGET RANGE:", 25, y + 8);

  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  const minStr = `Rs. ${data.totalMin.toLocaleString("en-IN")}`;
  const maxStr = `Rs. ${data.totalMax.toLocaleString("en-IN")}`;
  doc.text(`${minStr} - ${maxStr}*`, 25, y + 16);

  // 8. Legal Disclaimer
  y += 32;
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(239, 68, 68); // Red color for highlight
  doc.text("IMPORTANT ESTIMATION NOTICE:", 20, y);

  y += 5;
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(138, 153, 173);
  
  const disclaimerText = [
    "This document represents a preliminary cost estimation calculated automatically based on your initial selections.",
    "It is NOT a final bill or a binding contract. Vishkaraa reserves the right to increase or decrease the final project budget",
    "following detailed project scoping and a human review of your specific source requirements."
  ];

  disclaimerText.forEach(line => {
    doc.text(line, 20, y);
    y += 4;
  });

  // 9. Contact / Footer Details
  y += 12;
  doc.setDrawColor(245, 197, 24);
  doc.setLineWidth(0.3);
  doc.line(20, y, pageWidth - 20, y);

  y += 6;
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(245, 197, 24);
  doc.text("Vishkaraa Web Services", 20, y);

  doc.setFont("Helvetica", "normal");
  doc.setTextColor(138, 153, 173);
  doc.text("Phone: +91 9502008950", 20, y + 5);
  doc.text("Email: vishkaraaweb@gmail.com", 80, y + 5);
  doc.text("Web: https://vishkaraa.vercel.app/", 140, y + 5);

  // Save the PDF
  doc.save(`Vishkaraa_Estimate_${Date.now()}.pdf`);
}
