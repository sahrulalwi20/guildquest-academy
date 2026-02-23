import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/**
 * Export data as a styled PDF table.
 */
export function downloadPdf(filename: string, title: string, headers: string[], rows: string[][], subtitle?: string) {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(title, 14, 18);

  // Subtitle (e.g. timestamp)
  if (subtitle) {
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(subtitle, 14, 25);
    doc.setTextColor(0);
  }

  const startY = subtitle ? 30 : 24;

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [194, 154, 76], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [252, 248, 240] },
    margin: { left: 14, right: 14 },
  });

  doc.save(`${filename}.pdf`);
}
