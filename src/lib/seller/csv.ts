import { validateCollectionFile } from "./collection.ts";

const invalid = "Choose a CSV with at least two comma-separated columns and the same number of fields on each row.";
const unsafe = "Remove spreadsheet formulas and cells starting with =, +, - or @, then export the CSV again.";

// Reject ambiguous or dangerous values instead of altering the customer's data.
function checkCell(cell: string) {
  if (/^[\t\r\n]/.test(cell)) throw new Error(unsafe);
  for (const line of cell.normalize("NFKC").split(/[\r\n]/)) {
    if (/^[\s\p{Cf}]*[=+\-@]/u.test(line)) throw new Error(unsafe);
  }
}

export function validateCsv(name: string, encoded: string) {
  const bytes = Buffer.from(encoded, "base64");
  const error = validateCollectionFile({ name, size: bytes.length });
  if (error) throw new Error(error);
  if (bytes.toString("base64") !== encoded) throw new Error(invalid);
  const encoding = bytes[0] === 255 && bytes[1] === 254 ? "utf-16le"
    : bytes[0] === 254 && bytes[1] === 255 ? "utf-16be" : "utf-8";
  let text: string;
  try {
    text = new TextDecoder(encoding, { fatal: true }).decode(bytes);
  } catch {
    throw new Error("Export the CSV as UTF-8 or UTF-16 with a byte order mark.");
  }
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(text) ||
      /^\s*(?:MZ|%PDF-|#!|<\?xml|<!doctype|<html|<script|PK\x03|sep=|ID;P)/i.test(text)) {
    throw new Error("Choose a plain text CSV file.");
  }

  const rows: string[] = [];
  let fields: string[] = [];
  let columns = 0;
  let position = 0;
  let hasValue = false;
  while (position < text.length) {
    const start = position;
    let cell: string;
    if (text[position] === '"') {
      position++;
      while (true) {
        const quote = text.indexOf('"', position);
        if (quote < 0) throw new Error(invalid);
        position = quote + 1;
        if (text[position] !== '"') break;
        position++;
      }
      cell = text.slice(start + 1, position - 1).replaceAll('""', '"');
    } else {
      while (position < text.length && !",\r\n".includes(text[position])) position++;
      cell = text.slice(start, position);
      if (cell.includes('"')) throw new Error(invalid);
    }
    if (cell.length > 32767 || fields.length >= 512 || rows.length >= 100000) throw new Error("Use up to 100,000 rows, 512 columns and 32,767 characters per cell.");
    checkCell(cell);
    if (cell.trim()) hasValue = true;
    fields.push('"' + cell.replaceAll('"', '""') + '"');
    if (text[position] === ",") {
      position++;
      if (position < text.length) continue;
      fields.push('""');
    } else if (position < text.length) {
      if (!"\r\n".includes(text[position])) throw new Error(invalid);
      if (text[position++] === "\r" && text[position] === "\n") position++;
    }
    if (fields.length === 1 && fields[0] === '""' && text[start] !== '"') {
      fields = [];
      continue;
    }
    columns ||= fields.length;
    if (fields.length !== columns || columns > 512) throw new Error(invalid);
    rows.push(fields.join(","));
    fields = [];
  }
  if (!hasValue || columns < 2) throw new Error(invalid);
  const attachment = Buffer.from("\uFEFF" + rows.join("\r\n") + "\r\n");
  if (attachment.length > 10 * 1024 * 1024) throw new Error("Choose a smaller collection CSV.");
  return attachment;
}
