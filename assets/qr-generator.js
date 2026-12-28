(() => {
  const $ = id => document.getElementById(id);
  const input = $('qrInput'), result = $('qrResult'), preview = $('qrPreview'), status = $('qrStatus');
  let currentSvg = '', currentPng = '';let busy=false;
  const setStatus = message => { status.textContent = message; };
  function makeSvgDataUrl(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  async function svgToPng(svg, size) {
    const blob = new Blob([svg], {type:'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = url; });
      const canvas = document.createElement('canvas');
      canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      return canvas.toDataURL('image/png');
    } finally { URL.revokeObjectURL(url); }
  }
  function clearResult(){currentSvg='';currentPng='';result.hidden=true;preview.replaceChildren();$('downloadPng').disabled=true;$('downloadSvg').disabled=true;}
  [input,$('qrLevel'),$('qrSize'),$('qrMargin')].forEach(el=>{el.addEventListener('input',clearResult);el.addEventListener('change',clearResult)});
  $('sample').addEventListener('click', () => { clearResult();input.value = 'https://example.com'; input.focus(); setStatus('Sample added. Generate your QR code.'); });
  $('clear').addEventListener('click', () => { input.value = ''; clearResult(); setStatus('Cleared.'); input.focus(); });
  $('generate').addEventListener('click', async () => {
    if(busy)return;const value = input.value.trim();
    if (!value) { setStatus('Enter a link or some text first.'); input.focus(); return; }
    if(value.length>2000){setStatus('Please keep QR content to 2,000 characters or fewer.');return;}
    if (typeof qrcode !== 'function') { setStatus('QR library could not load. Check your connection and refresh.'); return; }
    const button = $('generate'); const locked = [input,$('qrLevel'),$('qrSize'),$('qrMargin'),$('sample'),$('clear'),$('downloadPng'),$('downloadSvg')]; const previous = locked.map(el=>el.disabled); clearResult(); busy=true;locked.forEach(el=>el.disabled=true);button.disabled = true; setStatus('Generating your QR code…');
    try {
      const qr = qrcode(0, $('qrLevel').value);
      qr.addData(value, 'Byte'); qr.make();
      const requested = Number($('qrSize').value);
      const margin = Number($('qrMargin').value);
      const moduleCount = qr.getModuleCount();
      const cell = Math.max(1, Math.floor(requested / (moduleCount + margin * 2)));
      const actualSize = (moduleCount + margin * 2) * cell;
      currentSvg = qr.createSvgTag(cell, margin, 'QR code', 'Generated QR code');
      currentPng = await svgToPng(currentSvg, actualSize);
      preview.replaceChildren();
      const img = document.createElement('img');
      img.alt = 'Generated QR code'; img.src = currentPng; img.width = actualSize; img.height = actualSize;
      preview.appendChild(img);
      result.hidden = false;
      setStatus('QR code ready · ' + moduleCount + ' × ' + moduleCount + ' modules');
    } catch (error) {
      setStatus(error && error.message ? error.message : 'Could not generate this QR code. Try shorter text.');
      result.hidden = true;
    } finally { busy=false;locked.forEach((el,i)=>el.disabled=previous[i]);button.disabled = false; }
  });
  $('downloadPng').addEventListener('click', () => {
    if (!currentPng) return;
    const a = document.createElement('a'); a.href = currentPng; a.download = 'toolio-qr-code.png'; a.click();
  });
  $('downloadSvg').addEventListener('click', () => {
    if (!currentSvg) return;
    const url = URL.createObjectURL(new Blob([currentSvg], {type:'image/svg+xml;charset=utf-8'}));
    const a = document.createElement('a'); a.href = url; a.download = 'toolio-qr-code.svg'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();