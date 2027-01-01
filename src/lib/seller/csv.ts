import { collectionLimits, validateCollectionFile } from "./collection.ts";
import { SubmissionError } from "./errors.ts";

const invalid = "Use consistent comma-separated columns or a single list with at least two entries.";
const unsafe = "Remove spreadsheet formulas and cells starting with =, +, - or @. Plain negative numbers are allowed.";
const limits = "Use up to 100,000 rows, 512 columns, 500,000 cells and 32,767 characters per cell.";

// Reject ambiguous or dangerous values instead of altering the customer's data.
function checkCell(cell: string) {
  // Only a complete ASCII decimal literal is safe. Never exempt expressions,
  // whitespace-prefixed values, Unicode variants or portions of a multiline cell.
  if (/^-\d{1,15}(?:\.\d{1,15})?$/.test(cell)) return;
  if (/^[\t\r\n]/.test(cell)) throw new SubmissionError(unsafe);
  for (const part of cell.normalize("NFKC").split(/[\r\n\t;]/)) {
    if (/^[\s\p{Cf}]*[=+\-@]/u.test(part)) throw new SubmissionError(unsafe);
  }
}

export function validateCsv(name: string, encoded: string) {
  if (encoded.length > 4 * Math.ceil(collectionLimits.fileBytes / 3)) {
    throw new SubmissionError("Choose a CSV file no larger than 3 MiB.");
  }
  const bytes = Buffer.from(encoded, "base64");
  const error = validateCollectionFile({ name, size: bytes.length });
  if (error) throw new SubmissionError(error);
  if (bytes.toString("base64") !== encoded) throw new SubmissionError(invalid);
  const encoding = bytes[0] === 255 && bytes[1] === 254 ? "utf-16le"
    : bytes[0] === 254 && bytes[1] === 255 ? "utf-16be" : "utf-8";
  let text: string;
  try {
    text = new TextDecoder(encoding, { fatal: true }).decode(bytes);
  } catch {
    throw new SubmissionError("Export the CSV as UTF-8 or UTF-16 with a byte order mark.");
  }
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(text) ||
      /^[\s\p{Cf}]*(?:MZ(?=[,\s]|$)|%PDF-|#!|<\?xml|<!doctype|<html|<script|sep=|ID;P)/iu.test(text)) {
    throw new SubmissionError("Choose a plain text CSV file.");
  }

  const rows: string[] = [];
  let fields: string[] = [];
  let columns = 0;
  let position = 0;
  let populated = 0;
  let cells = 0;
  let outputBytes = 3;
  let alternateDelimiter = false;
  while (position < text.length) {
    const start = position;
    let cell: string;
    if (text[position] === '"') {
      position++;
      while (true) {
        const quote = text.indexOf('"', position);
        if (quote < 0) throw new SubmissionError(invalid);
        position = quote + 1;
        if (text[position] !== '"') break;
        position++;
      }
      cell = text.slice(start + 1, position - 1).replaceAll('""', '"');
    } else {
      while (position < text.length && !",\r\n".includes(text[position])) position++;
      cell = text.slice(start, position);
      if (cell.includes('"')) throw new SubmissionError(invalid);
      if (/[;\t]/.test(cell)) alternateDelimiter = true;
    }
    if (cell.length > 32767 || fields.length >= 512 || rows.length >= 100000 || cells >= 500000) throw new SubmissionError(limits);
    cells++;
    checkCell(cell);
    if (/[^\s\p{Cf}]/u.test(cell)) populated++;
    fields.push('"' + cell.replaceAll('"', '""') + '"');
    if (text[position] === ",") {
      position++;
      if (position < text.length) continue;
      if (fields.length >= 512 || cells >= 500000) throw new SubmissionError(limits);
      cells++;
      fields.push('""');
    } else if (position < text.length) {
      if (!"\r\n".includes(text[position])) throw new SubmissionError(invalid);
      if (text[position++] === "\r" && text[position] === "\n") position++;
    }
    if (fields.length === 1 && fields[0] === '""' && text[start] !== '"') {
      fields = [];
      continue;
    }
    columns ||= fields.length;
    if (fields.length !== columns) throw new SubmissionError(invalid);
    const row = fields.join(",");
    outputBytes += Buffer.byteLength(row) + 2;
    if (outputBytes > 10 * 1024 * 1024) throw new SubmissionError("Choose a smaller collection CSV.");
    rows.push(row);
    fields = [];
  }
  if (!populated || (columns === 1 && (populated < 2 || alternateDelimiter))) throw new SubmissionError(invalid);
  return Buffer.from("\uFEFF" + rows.join("\r\n") + "\r\n");
}
