export function exportToCsv(filename, headers, rows) {
  const escapeCell = (cell) => {
    const value = String(cell ?? '').replace(/"/g, '""');
    return `"${value}"`;
  };

  const headerLine = headers.map(escapeCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCell).join(','));
  const csvContent = `\uFEFF${[headerLine, ...dataLines].join('\n')}`;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
