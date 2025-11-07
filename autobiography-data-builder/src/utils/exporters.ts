import jsPDF from 'jspdf';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { AutobiographySections, CustomizationPreferences, StoryDraft } from '@/types/autobiography';

export async function exportAutobiographyToPdf({
  draft,
  customization,
}: {
  draft: StoryDraft;
  customization: CustomizationPreferences;
}) {
  const doc = new jsPDF('p', 'pt', 'letter');
  const margin = 60;
  const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
  const lineHeight = 18;
  let cursor = margin;

  const addTextBlock = (text: string, options?: { bold?: boolean; fontSize?: number }) => {
    if (!text) return;
    const { bold, fontSize } = options ?? {};
    if (fontSize) {
      doc.setFontSize(fontSize);
    }
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, maxWidth);
    lines.forEach((line: string) => {
      if (cursor > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        cursor = margin;
      }
      doc.text(line, margin, cursor);
      cursor += lineHeight;
    });
    doc.setFontSize(12);
  };

  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.setFillColor(customization.accentColor ?? '#1d4ed8');
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 120, 'F');
  doc.text(customization.title ?? 'My Autobiography', margin, 70);
  doc.setFontSize(12);
  doc.text(customization.subtitle ?? '', margin, 95);
  doc.setTextColor(33, 33, 33);

  cursor = 140;
  addTextBlock(draft.content, { fontSize: 12 });
  doc.save(`${customization.title?.replace(/\s+/g, '_') ?? 'autobiography'}.pdf`);
}

export async function exportAutobiographyToDocx({
  draft,
  customization,
}: {
  draft: StoryDraft;
  customization: CustomizationPreferences;
}) {
  const paragraphs = [];

  paragraphs.push(
    new Paragraph({
      text: customization.title ?? 'My Autobiography',
      heading: HeadingLevel.HEADING_1,
    }),
  );

  if (customization.subtitle) {
    paragraphs.push(
      new Paragraph({
        text: customization.subtitle,
        heading: HeadingLevel.HEADING_3,
      }),
    );
  }

  const contentParagraphs = draft.content.split('\n').filter((line) => line.trim().length > 0);
  contentParagraphs.forEach((line) => {
    paragraphs.push(
      new Paragraph({
        children: [new TextRun({ text: line, size: 24 })],
      }),
    );
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: paragraphs,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName = `${customization.title?.replace(/\s+/g, '_') ?? 'autobiography'}.docx`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function compileSectionSummary(sections: AutobiographySections) {
  return Object.entries(sections)
    .map(([key, content]) => {
      const formattedKey = key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (char) => char.toUpperCase());
      const body = Object.entries(content)
        .map(([field, value]) => `${field.replace(/([A-Z])/g, ' $1')}: ${value}`)
        .join('\n');
      return `${formattedKey}\n${body}`;
    })
    .join('\n\n');
}
