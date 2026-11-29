export async function readProjectWorkbook(blob: Blob) {
  const { default: ExcelJS } = await import('exceljs');
  const bytes = await blob.arrayBuffer();
  const workbook = new ExcelJS.Workbook();

  try {
    await workbook.xlsx.load(bytes);
    return workbook;
  } catch {
    const { default: JSZip } = await import('jszip');
    const archive = await JSZip.loadAsync(bytes);

    // These parts are unnecessary for a cell preview and can break ExcelJS reconciliation.
    archive.remove('xl/drawings');
    const previewBytes = await archive.generateAsync({ type: 'arraybuffer' });
    const previewWorkbook = new ExcelJS.Workbook();
    await previewWorkbook.xlsx.load(previewBytes, { ignoreNodes: ['drawing', 'tableParts'] });
    return previewWorkbook;
  }
}
