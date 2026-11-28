export async function renderDocxPreview(blob: Blob): Promise<string> {
  const { renderAsync } = await import('docx-preview');
  const body = document.createElement('div');
  await renderAsync(blob, body, undefined, {
    useBase64URL: true, renderAltChunks: false, ignoreWidth: true, ignoreHeight: true,
  });
  return `<!doctype html><html lang="es"><head>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
    <style>body{margin:0} .docx-wrapper{padding:8px!important} .docx-wrapper>section.docx{box-sizing:border-box;max-width:100%;padding-inline:clamp(16px,8vw,64px)!important;overflow-wrap:anywhere} img{max-width:100%;height:auto}</style>
    </head><body>${body.innerHTML}</body></html>`;
}
