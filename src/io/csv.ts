export interface CSVOptions {
  delimiter?: string;
  includeHeader?: boolean;
}

export function simulationToCSV(
  t: number[],
  species: string[],
  states: number[][],
  options: CSVOptions = {}
): string {
  const { delimiter = ',', includeHeader = true } = options;
  const lines: string[] = [];

  if (includeHeader) {
    lines.push(['t', ...species].join(delimiter));
  }

  for (let i = 0; i < t.length; i++) {
    const row = [t[i].toFixed(6), ...states[i].map((v) => v.toFixed(6))];
    lines.push(row.join(delimiter));
  }

  return lines.join('\n');
}

export function downloadCSV(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadText(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8;` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
