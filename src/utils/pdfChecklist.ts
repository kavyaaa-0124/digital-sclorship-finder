import { jsPDF } from 'jspdf';
import type { Scholarship } from '../types/scholarship.ts';

export function downloadScholarshipChecklistPdf(
  scholarship: Scholarship,
  completedDocIds: string[],
  uploadedFileNames: Record<string, string>,
  studentName?: string
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed = 40) => {
    if (y + needed > 790) {
      doc.addPage();
      y = 52;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('ScholarPath India — Document Checklist', margin, y);
  y += 26;

  doc.setFontSize(13);
  doc.setTextColor(29, 78, 216);
  const titleLines = doc.splitTextToSize(scholarship.name, maxWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 17 + 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Provider: ${scholarship.provider}`, margin, y);
  y += 14;
  doc.text(`Amount: ${scholarship.amountDisplay}   |   Income Limit: ${scholarship.incomeLimitDisplay}`, margin, y);
  y += 14;
  doc.text(`Official Portal: ${scholarship.officialWebsiteUrl}`, margin, y);
  y += 14;
  if (studentName) {
    doc.text(`Prepared for: ${studentName}   |   Generated: ${new Date().toLocaleDateString('en-IN')}`, margin, y);
    y += 14;
  }
  doc.text(`Last Verified Guideline Date: ${scholarship.lastVerifiedDate}`, margin, y);
  y += 18;

  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  const renderGroup = (title: string, docs: Scholarship['documents']) => {
    if (docs.length === 0) return;
    ensureSpace(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 18;

    docs.forEach((item) => {
      ensureSpace(64);
      const isDone = completedDocIds.includes(item.id);
      const fileName = uploadedFileNames[item.id];

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(isDone ? 22 : 15, isDone ? 101 : 23, isDone ? 52 : 42);
      doc.text(`${isDone ? '[DONE]' : '[PENDING]'}  ${item.name}`, margin, y);
      y += 14;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      const reasonLines = doc.splitTextToSize(`Why required: ${item.reason}`, maxWidth - 16);
      doc.text(reasonLines, margin + 16, y);
      y += reasonLines.length * 13;

      doc.setTextColor(100, 116, 139);
      const formatLine = `Formats: ${item.acceptedFormats}${fileName ? `   |   Attached: ${fileName}` : ''}`;
      doc.text(formatLine, margin + 16, y);
      y += 18;
    });
    y += 8;
  };

  renderGroup('1. Mandatory Documents', scholarship.documents.filter((d) => d.mandatory));
  renderGroup('2. Optional / Supporting Documents', scholarship.documents.filter((d) => !d.mandatory));

  ensureSpace(60);
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  const noteLines = doc.splitTextToSize(
    `Disclaimer: Always verify final document requirements, accepted file sizes, and current academic cycle deadlines directly on the official portal (${scholarship.officialWebsiteUrl}). Never share Aadhaar OTPs or government passwords with third parties.`,
    maxWidth
  );
  doc.text(noteLines, margin, y);

  const safeFile = scholarship.id.replace(/[^a-z0-9_-]/gi, '_');
  doc.save(`${safeFile}_document_checklist.pdf`);
}
