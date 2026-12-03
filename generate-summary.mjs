import { Document, Packer, Paragraph, TextRun, ImageRun } from 'docx';
const Alignment = { CENTER: 'center' };
import * as fs from 'fs';

const imageBuffer = fs.readFileSync('./public/revo/factory-preview.png');

const doc = new Document({
  sections: [{
    properties: {},
    children: [
      new Paragraph({
        children: [new TextRun({ text: 'Rangkuman Project HoesCodes Studio (REVO LAB)', bold: true, size: 28, font: 'Arial' })],
        alignment: Alignment.CENTER,
        spacing: { after: 200 },
      }),
      new Paragraph({
        children: [new TextRun({ text: 'Prototipe AI-powered digital studio untuk Founder pribadi.', size: 16, italic: true })],
        alignment: Alignment.CENTER,
        spacing: { after: 400 },
      }),

      new Paragraph({
        children: [new TextRun({ text: 'Teknologi', bold: true, size: 20, font: 'Arial' })],
        spacing: { before: 200, after: 100 },
      }),
      new Paragraph({
        children: [new TextRun({ text: '• Next.js 16 (App Router)\n• React 19 + TypeScript\n• Tailwind CSS 4\n• Prisma (SQLite)\n• TanStack Query\n• Three.js / React Three Fiber\n• Vitest + Playwright', size: 12 })],
        spacing: { after: 200 },
      }),

      new Paragraph({
        children: [new TextRun({ text: 'Fitur Utama', bold: true, size: 20, font: 'Arial' })],
        spacing: { before: 200, after: 100 },
      }),
      new Paragraph({
        children: [new TextRun({ text: '• 4 AI Agent: Chief of Staff, Engineer, Research & Learning, Growth & Business\n• Office 3D interaktif (WebGL)\n• Chat AI dengan attachment & voice input\n• Manajemen goals, projects, tasks, skills, finance, content\n• AI Provider: OpenAI, OpenRouter, Ollama, Custom', size: 12 })],
        spacing: { after: 200 },
      }),

      new Paragraph({
        children: [new TextRun({ text: 'Preview Office', bold: true, size: 16, font: 'Arial' })],
        spacing: { before: 200, after: 100 },
        alignment: Alignment.CENTER,
      }),
      new Paragraph({
        children: [new ImageRun({ data: imageBuffer, transformation: { width: 400, height: 225 } })],
        alignment: Alignment.CENTER,
      }),

      new Paragraph({
        children: [new TextRun({ text: 'Cara Menjalankan', bold: true, size: 16, font: 'Arial' })],
        spacing: { before: 200, after: 100 },
      }),
      new Paragraph({
        children: [new TextRun({ text: '1. cp .env.example .env\n2. npm install\n3. npm run db:migrate\n4. npm run dev\n5. Buka http://localhost:3000', size: 12 })],
        spacing: { after: 200 },
      }),
    ],
  }],
});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync('./Rangkuman-Project-HoesCodes-Studio.docx', buffer);
console.log('Word file created: Rangkuman-Project-HoesCodes-Studio.docx');
