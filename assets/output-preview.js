(()=>{'use strict';
const style=document.createElement('style');
style.textContent='.toolio-output-preview{margin:16px 0 8px;padding:16px;border:1px solid #dce4ef;border-radius:14px;background:#f8faff}.toolio-output-preview h3{margin:0 0 10px;font-size:16px}.toolio-output-preview iframe{display:block;width:100%;height:min(68vh,720px);min-height:420px;border:1px solid #dce4ef;border-radius:9px;background:#fff}.toolio-preview-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:10px}.toolio-preview-grid figure{margin:0;padding:8px;border:1px solid #e1e7f0;border-radius:9px;background:#fff}.toolio-preview-grid img{display:block;width:100%;height:150px;object-fit:contain}.toolio-preview-grid figcaption{font-size:12px;overflow-wrap:anywhere;margin-top:6px;color:#536176}.toolio-preview-note{font-size:13px;color:#536176;margin:8px 0 0}';
document.head.append(style);
const seen=new WeakMap(),observed=new WeakSet(),MAX_ZIP=100*1024*1024,MAX_EXPANDED=300*1024*1024,MAX_ENTRY=100*1024*1024;
function revoke(panel){(panel._previewUrls||[]).forEach(URL.revokeObjectURL);panel._previewUrls=[]}
function note(panel,message){const p=document.createElement('p');p.className='toolio-preview-note';p.textContent=message;panel.append(p)}
async function render(anchor){
 if(!anchor||!anchor.isConnected)return;
 const href=anchor.href||'';
 let panel=seen.get(anchor);
 if(!href.startsWith('blob:')||anchor.hidden||anchor.style.display==='none'){if(panel){revoke(panel);panel.hidden=true;panel.dataset.href=''}return}
 if(panel?.dataset.href===href)return;
 if(!panel){panel=document.createElement('section');panel.className='toolio-output-preview';panel.setAttribute('aria-live','polite');anchor.insertAdjacentElement('afterend',panel);seen.set(anchor,panel)}
 revoke(panel);panel.hidden=false;panel.dataset.href=href;panel.replaceChildren();
 const heading=document.createElement('h3');heading.textContent='Preview before download';panel.append(heading);note(panel,'Review your generated file below before saving it.');
 const current=()=>anchor.isConnected&&anchor.href===href&&panel.dataset.href===href;
 const name=(anchor.download||'').toLowerCase();
 if(name.endsWith('.pdf')||anchor.textContent.toLowerCase().includes('pdf')&&!name.endsWith('.zip')){
  const frame=document.createElement('iframe');frame.title='Generated PDF preview';frame.src=href;panel.append(frame);return;
 }
 if(name.endsWith('.zip')){
  if(!window.JSZip){note(panel,'Archive ready. The file list preview requires the ZIP library.');return}
  try{
   const response=await fetch(href);if(!response.ok)throw Error('Could not read archive preview.');
   const archiveBlob=await response.blob();if(archiveBlob.size>MAX_ZIP)throw Error('Archive preview is limited to ZIP files under 100 MB.');
   const zip=await JSZip.loadAsync(archiveBlob);if(!current())return;
   const entries=Object.values(zip.files).filter(f=>!f.dir);if(entries.length>1000)throw Error('Archive preview is limited to 1,000 files.');
   let expanded=0;for(const f of entries){const bytes=f._data?.uncompressedSize;if(!Number.isFinite(bytes)||bytes>MAX_ENTRY)throw Error('Archive contains an entry that exceeds the preview safety limit.');expanded+=bytes;if(expanded>MAX_EXPANDED)throw Error('Expanded archive exceeds the 300 MB preview limit.')}
   const list=document.createElement('ul');list.style.cssText='margin:10px 0;padding-left:22px';
   entries.slice(0,100).forEach(f=>{const li=document.createElement('li');li.textContent=f.name;list.append(li)});panel.append(list);
   let imageBytes=0;const images=entries.filter(f=>/\.(png|jpe?g|webp|gif)$/i.test(f.name)&&f._data.uncompressedSize<=5*1024*1024).slice(0,24);
   if(images.length){const grid=document.createElement('div');grid.className='toolio-preview-grid';panel.append(grid);for(const f of images){const n=f._data.uncompressedSize;if(imageBytes+n>25*1024*1024)continue;const blob=await f.async('blob');if(!current())return;imageBytes+=n;const url=URL.createObjectURL(blob);panel._previewUrls.push(url);const fig=document.createElement('figure'),img=document.createElement('img'),cap=document.createElement('figcaption');img.src=url;img.alt=f.name;cap.textContent=f.name;fig.append(img,cap);grid.append(fig)}}
   const pdfs=entries.filter(f=>/\.pdf$/i.test(f.name)&&f._data.uncompressedSize<=15*1024*1024).slice(0,3);
   if(pdfs.length&&window.pdfjsLib){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';const grid=document.createElement('div');grid.className='toolio-preview-grid';panel.append(grid);let pdfBytes=0;for(const f of pdfs){if(pdfBytes+f._data.uncompressedSize>30*1024*1024)continue;try{const blob=await f.async('blob');if(!current())return;pdfBytes+=blob.size;const data=new Uint8Array(await blob.arrayBuffer()),pdf=await pdfjsLib.getDocument({data}).promise,page=await pdf.getPage(1),viewport=page.getViewport({scale:.45}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;if(!current())return;const fig=document.createElement('figure'),img=document.createElement('img'),cap=document.createElement('figcaption');img.src=canvas.toDataURL('image/png');img.alt='First page of '+f.name;cap.textContent=f.name+' · page 1';fig.append(img,cap);grid.append(fig)}catch(e){}}}
   if(entries.length>100)note(panel,'Showing the first 100 of '+entries.length+' files.');
  }catch(e){if(current())note(panel,e.message||'Could not read the archive preview. You can still download the ZIP file.')}
  return;
 }
 if(/\.(png|jpe?g|webp|gif)$/i.test(name)){
  const img=document.createElement('img');img.src=href;img.alt='Generated image preview';img.style.cssText='display:block;max-width:100%;max-height:65vh;object-fit:contain;margin:auto;border-radius:8px';panel.append(img);return;
 }
 note(panel,'Your output is ready. Check the file name and settings before downloading it.');
}
function scan(){document.querySelectorAll('a[download]').forEach(a=>{render(a);if(!observed.has(a)){const observer=new MutationObserver(()=>render(a));observer.observe(a,{attributes:true,attributeFilter:['href','style','download']});observed.add(a)}})}
const rootObserver=new MutationObserver(scan);rootObserver.observe(document.documentElement,{childList:true,subtree:true});scan();
})();