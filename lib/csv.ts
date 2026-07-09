type ParsedRow = Record<string, string>;

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];
    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCsv(text: string): ParsedRow[] {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];
  const headers = splitCsvLine(lines[0]).map(h => h.trim().toLowerCase());
  return lines.slice(1).map(line => {
    const values = splitCsvLine(line);
    const row: ParsedRow = {};
    headers.forEach((header, index) => {
      row[header] = values[index]?.trim() ?? '';
    });
    return row;
  });
}

export function parseResultListCsv(text: string) {
  const rows = parseCsv(text);
  const valid: Array<{ studentCode: string; studentName: string }> = [];
  const errors: Array<{ row: number; reason: string }> = [];

  const seen = new Set<string>();
  rows.forEach((row, index) => {
    const studentCode = row.mssv || row.studentcode || row.student_code || row['student code'];
    const studentName = row.ho_ten || row.hotên || row.name || row.studentname || row.student_name || row['họ tên'];
    if (!studentCode) {
      errors.push({ row: index + 2, reason: 'Thiếu MSSV' });
      return;
    }
    const normalizedCode = studentCode.trim();
    if (seen.has(normalizedCode)) {
      errors.push({ row: index + 2, reason: `Trùng MSSV ${normalizedCode}, bỏ qua dòng này` });
      return;
    }
    seen.add(normalizedCode);
    valid.push({ studentCode: normalizedCode, studentName: (studentName || '').trim() });
  });

  return {
    totalRows: rows.length,
    validRows: valid.length,
    errorRows: errors.length,
    entries: valid,
    errors
  };
}
