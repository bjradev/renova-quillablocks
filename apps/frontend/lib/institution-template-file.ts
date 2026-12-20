import {
  getTemplateFileName,
  type InstitutionTemplate,
} from "@/lib/institution-templates";

const WINANSI_EXTRA: Record<string, number> = {
  "\u2013": 0x96,
  "\u2014": 0x97,
  "\u2018": 0x91,
  "\u2019": 0x92,
  "\u201c": 0x93,
  "\u201d": 0x94,
  "\u2022": 0x95,
};

export function getTemplateSizeBytes(template: InstitutionTemplate) {
  return buildTemplateBlob(template).size;
}

export function formatTemplateSize(bytes: number) {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${mb >= 10 ? Math.round(mb) : Math.round(mb * 10) / 10} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function buildTemplateBlob(template: InstitutionTemplate) {
  if (template.format === "csv") {
    return new Blob(["\uFEFF", buildCsv(template)], {
      type: "text/csv;charset=utf-8",
    });
  }
  return new Blob([buildPdf(template)], { type: "application/pdf" });
}

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadInstitutionTemplate(template: InstitutionTemplate) {
  triggerDownload(buildTemplateBlob(template), getTemplateFileName(template));
}

export function downloadCampaignDocumentFile(options: {
  fileName: string;
  campaignTitle: string;
  category: string;
  details: string[];
}) {
  const ext = options.fileName.split(".").pop()?.toLowerCase() ?? "pdf";

  if (ext === "csv") {
    const csv = [
      `# ${options.campaignTitle} · Renova`,
      `# ${options.category}`,
      "Campo,Detalle",
      ...options.details.map((line, index) =>
        [csvCell(`Dato ${index + 1}`), csvCell(line)].join(","),
      ),
      "",
    ].join("\n");
    triggerDownload(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
      options.fileName,
    );
    return;
  }

  const lines = [
    "Renova · Soporte de campaña",
    options.campaignTitle,
    `${options.category} · ${options.fileName}`,
    "",
    ...options.details,
  ];
  triggerDownload(
    new Blob([buildPdfFromLines(lines)], { type: "application/pdf" }),
    ext === "pdf" ? options.fileName : `${options.fileName}.pdf`,
  );
}

function csvCell(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

function buildCsv(template: InstitutionTemplate) {
  const header = template.fields.map(csvCell).join(",");
  const emptyRow = template.fields.map(() => "").join(",");
  return [
    `# ${template.title} · mockup Renova`,
    `# ${template.utility}`,
    header,
    emptyRow,
    emptyRow,
    emptyRow,
    "",
  ].join("\n");
}

function toWinAnsi(text: string) {
  const bytes: number[] = [];
  for (const char of text) {
    const code = char.charCodeAt(0);
    if (code === 0x5c || code === 0x28 || code === 0x29) {
      bytes.push(0x5c, code);
      continue;
    }
    if (code < 128) {
      bytes.push(code);
      continue;
    }
    if (code >= 0xa0 && code <= 0xff) {
      bytes.push(code);
      continue;
    }
    bytes.push(WINANSI_EXTRA[char] ?? 0x3f);
  }
  return bytes;
}

function pdfLine(text: string, size: number, leading: number) {
  return [
    0x2f,
    0x46,
    0x31,
    0x20,
    ...asciiBytes(String(size)),
    0x20,
    0x54,
    0x66,
    0x0a,
    0x30,
    0x20,
    ...asciiBytes(String(-leading)),
    0x20,
    0x54,
    0x64,
    0x0a,
    0x28,
    ...toWinAnsi(text),
    0x29,
    0x20,
    0x54,
    0x6a,
    0x0a,
  ];
}

function asciiBytes(text: string) {
  return [...text].map((char) => char.charCodeAt(0));
}

function buildPdf(template: InstitutionTemplate) {
  const lines = [
    "Renova · Plantilla mockup",
    template.title,
    template.utility,
    "",
    ...template.fields.flatMap((field) => [field, " ", ""]),
  ];
  return buildPdfFromLines(lines);
}

function buildPdfFromLines(lines: string[]) {
  const stream = [
    ...asciiBytes("BT\n72 740 Td\n"),
    ...pdfLine(lines[0] ?? "", 11, 18),
    ...pdfLine(lines[1] ?? "", 18, 24),
    ...pdfLine(lines[2] ?? "", 11, 20),
    ...lines.slice(3).flatMap((line) =>
      line === " "
        ? pdfLine("________________________________", 11, 16)
        : pdfLine(line, 11, line ? 16 : 10),
    ),
    ...asciiBytes("ET\n"),
  ];

  const objects = [
    asciiBytes("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n"),
    asciiBytes("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n"),
    asciiBytes(
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    ),
    [
      ...asciiBytes(`4 0 obj\n<< /Length ${stream.length} >>\nstream\n`),
      ...stream,
      ...asciiBytes("endstream\nendobj\n"),
    ],
    asciiBytes(
      "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
    ),
  ];

  const header = asciiBytes("%PDF-1.4\n");
  const offsets = [0];
  let cursor = header.length;
  for (const object of objects) {
    offsets.push(cursor);
    cursor += object.length;
  }

  const xrefStart = cursor;
  const xref = [
    ...asciiBytes(`xref\n0 6\n0000000000 65535 f \n`),
    ...offsets
      .slice(1)
      .flatMap((offset) =>
        asciiBytes(`${String(offset).padStart(10, "0")} 00000 n \n`),
      ),
    ...asciiBytes(
      `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`,
    ),
  ];

  return Uint8Array.from([...header, ...objects.flat(), ...xref]);
}
