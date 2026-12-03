import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, HeadingLevel, PageBreak } from 'docx';
import * as fs from 'fs';
import path from 'path';

const SRC_DIR = 'docs/TUGAS-1';
const FILES = [
  '01-KONTRAK-KERJA-TIM.md',
  '02-CATATAN-OBSERVASI-WAWANCARA-INFORMED-CONSENT.md',
  '03-STAKEHOLDER-MAP-DAN-MASALAH-PRIORITAS.md',
  '04-REFLEKSI-TIM.md',
  'LAPORAN-TUGAS-1.md',
];

function runsFromInline(text, base = {}) {
  const runs = [];
  const parts = text.split(/\*\*(.+?)\*\*/g);
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    const bold = base.bold || i % 2 === 1;
    const italics = base.italics || false;
    runs.push(
      new TextRun({
        text: part,
        bold,
        italics,
        size: base.size ?? 24,
        font: 'Times New Roman',
      })
    );
  }
  return runs;
}

function headingLevel(match) {
  const level = match[1].length;
  if (level === 1) return { level: HeadingLevel.HEADING_1, size: 32 };
  if (level === 2) return { level: HeadingLevel.HEADING_2, size: 28 };
  if (level === 3) return { level: HeadingLevel.HEADING_3, size: 26 };
  return { level: HeadingLevel.HEADING_4, size: 24 };
}

function parseTable(rows) {
  const headerRow = rows[0].split('|').map((c) => c.trim()).filter((_, i, arr) => i > 0 && i < arr.length - 1);
  const bodyRows = rows.slice(2).filter((r) => r.trim() !== '' && r.trim() !== '|---|');
  const cells = (row) => row.split('|').map((c) => c.trim()).filter((_, i, arr) => i > 0 && i < arr.length - 1);

  const children = [];
  children.push(
    new TableRow({
      children: headerRow.map(
        (h) =>
          new TableCell({
            children: [new Paragraph({ children: runsFromInline(h, { bold: true }) })],
          })
      ),
    })
  );
  for (const row of bodyRows) {
    const rowCells = cells(row);
    children.push(
      new TableRow({
        children: rowCells.map(
          (c) =>
            new TableCell({
              children: [new Paragraph({ children: runsFromInline(c) })],
            })
        ),
      })
    );
  }
  return new Table({ rows: children });
}

function buildChildren(lines) {
  const children = [];
  let i = 0;
  let centerMode = false;
  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    if (line.trim() === '[[pagebreak]]') {
      children.push(new Paragraph({ children: [new PageBreak()] }));
      i++;
      continue;
    }

    if (line.trim() === '[[center]]') {
      centerMode = true;
      i++;
      continue;
    }

    if (line.trim() === '[[endcenter]]') {
      centerMode = false;
      i++;
      continue;
    }

    if (/^#{1,4}\s/.test(line)) {
      const m = line.match(/^(#{1,4})\s+(.*)$/);
      const { level, size } = headingLevel(m);
      children.push(
        new Paragraph({
          heading: level,
          alignment: level === HeadingLevel.HEADING_1 && children.length === 0 ? AlignmentType.CENTER : undefined,
          spacing: { before: 240, after: 120 },
          children: [new TextRun({ text: m[2], bold: true, size, font: 'Arial' })],
        })
      );
      i++;
      continue;
    }

    if (/^\|.*\|$/.test(line)) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim() && /^\|/.test(lines[i].trim())) {
        tableLines.push(lines[i].trim());
        i++;
      }
      children.push(parseTable(tableLines));
      children.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
      continue;
    }

    if (line.trim() === '---') {
      i++;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const text = line.replace(/^>\s?/, '');
      children.push(
        new Paragraph({
          children: runsFromInline(text, { italics: true }),
          indent: { left: 360 },
          spacing: { after: 120 },
        })
      );
      i++;
      continue;
    }

    if (/^-\s+/.test(line)) {
      const bullets = [];
      while (i < lines.length && /^-\s+/.test(lines[i])) {
        bullets.push(lines[i].replace(/^-\s+/, ''));
        i++;
      }
      for (const b of bullets) {
        children.push(
          new Paragraph({
            children: runsFromInline(b),
            bullet: { level: 0 },
            spacing: { after: 60 },
          })
        );
      }
      continue;
    }

    children.push(
      new Paragraph({
        children: runsFromInline(line),
        alignment: centerMode ? AlignmentType.CENTER : AlignmentType.JUSTIFIED,
        spacing: { after: 120 },
      })
    );
    i++;
  }
  return children;
}

for (const file of FILES) {
  const mdPath = path.join(SRC_DIR, file);
  const md = fs.readFileSync(mdPath, 'utf8');
  const lines = md.split(/\r?\n/);

  const doc = new Document({
    creator: 'Tim Informatika Terapan',
    title: file.replace('.md', ''),
    sections: [{ children: buildChildren(lines) }],
  });

  const buffer = await Packer.toBuffer(doc);
  const outPath = path.join(SRC_DIR, file.replace('.md', '.docx'));
  fs.writeFileSync(outPath, buffer);
  console.log('Word file created:', outPath);
}
