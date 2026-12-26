(()=>{'use strict';
const style=document.createElement('style');
style.textContent='.toolio-output-preview{margin:16px 0 8px;padding:16px;border:1px solid #dce4ef;border-radius:14px;background:#f8faff}.toolio-output-preview h3{margin:0 0 10px;font-size:16px}.toolio-output-preview iframe{display:block;width:100%;height:min(68vh,720px);min-height:420px;border:1px solid #dce4ef;border-radius:9px;background:#fff}.toolio-preview-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:10px}.toolio-preview-grid figure{margin:0;padding:8px;border:1px solid #e1e7f0;border-radius:9px;background:#fff}.toolio-preview-grid img{display:block;width:100%;height:150px;object-fit:contain}.toolio-preview-grid figcaption{font-size:12px;overflow-wrap:anywhere;margin-top:6px;color:#536176}.toolio-preview-note{font-size:13px;color:#536176;margin:8px 0 0}';
document.head.append(style);
const seen=new WeakMap(), observed=new WeakSet();
async function render(anchor){
 if(!anchor||!anchor.isConnected)return;
 const href=anchor.href||'';
 if(!href.startsWith('blob:')||anchor.hidden||anchor.style.display==='none'){const old=seen.get(anchor);if(old)old.hidden=true;return}
 if(seen.get(anchor)?.dataset.href===href)return;
 let panel=seen.get(anchor);
 if(!panel){panel=document.createElement('section');panel.className='toolio-output-preview';panel.setAttribute('aria-live','polite');anchor.insertAdjacentElement('afterend',panel);seen.set(anchor,panel)}
 panel.hidden=false;panel.dataset.href=href;panel.innerHTML='<h3>Preview before download</h3><p class="toolio-preview-note">Review your generated file below before saving it.</p>';
 const name=(anchor.download||'').toLowerCase();
 if(name.endsWith('.pdf')||anchor.textContent.toLowerCase().includes('pdf')&&!name.endsWith('.zip')){
  const frame=document.createElement('iframe');frame.title='Generated PDF preview';frame.src=href;panel.append(frame);return;
 }
 if(name.endsWith('.zip')){
  if(!window.JSZip){panel.insertAdjacentHTML('beforeend','<p class="toolio-preview-note">Archive ready. The file list preview requires the ZIP library.</p>');return}
  try{
   const zip=await JSZip.loadAsync(await (await fetch(href)).blob());
   const entries=Object.values(zip.files).filter(f=>!f.dir);
   const list=document.createElement('ul');list.style.cssText='margin:10px 0;padding-left:22px';
   entries.slice(0,100).forEach(f=>{const li=document.createElement('li');li.textContent=f.name;list.append(li)});
   panel.append(list);
   const images=entries.filter(f=>/\.(png|jpe?g|webp|gif)$/i.test(f.name)).slice(0,24);
   if(images.length){const grid=document.createElement('div');grid.className='toolio-preview-grid';panel.append(grid);for(const f of images){const blob=await f.async('blob');const url=URL.createObjectURL(blob);const fig=document.createElement('figure'),img=document.createElement('img'),cap=document.createElement('figcaption');img.src=url;img.alt=f.name;cap.textContent=f.name;fig.append(img,cap);grid.append(fig)}}
   const pdfs=entries.filter(f=>/\.pdf$/i.test(f.name)).slice(0,12);
   if(pdfs.length&&window.pdfjsLib){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';const grid=document.createElement('div');grid.className='toolio-preview-grid';panel.append(grid);for(const f of pdfs){try{const blob=await f.async('blob'),data=new Uint8Array(await blob.arrayBuffer()),pdf=await pdfjsLib.getDocument({data}).promise,page=await pdf.getPage(1),viewport=page.getViewport({scale:.45}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;const fig=document.createElement('figure'),img=document.createElement('img'),cap=document.createElement('figcaption');img.src=canvas.toDataURL('image/png');img.alt='First page of '+f.name;cap.textContent=f.name+' · page 1';fig.append(img,cap);grid.append(fig)}catch(e){}}}
   if(entries.length>100)panel.insertAdjacentHTML('beforeend','<p class="toolio-preview-note">Showing the first 100 of '+entries.length+' files.</p>');
  }catch(e){panel.insertAdjacentHTML('beforeend','<p class="toolio-preview-note">Could not read the archive preview. You can still download the ZIP file.</p>')}
  return;
 }
 if(/\.(png|jpe?g|webp|gif)$/i.test(name)){
  const img=document.createElement('img');img.src=href;img.alt='Generated image preview';img.style.cssText='display:block;max-width:100%;max-height:65vh;object-fit:contain;margin:auto;border-radius:8px';panel.append(img);return;
 }
 panel.insertAdjacentHTML('beforeend','<p class="toolio-preview-note">Your output is ready. Check the file name and settings before downloading.</p>');
}
function scan(){document.querySelectorAll('a[download]').forEach(a=>{render(a);if(!observed.has(a)){const observer=new MutationObserver(()=>render(a));observer.observe(a,{attributes:true,attributeFilter:['href','style','download']});observed.add(a)}})}
const rootObserver=new MutationObserver(scan);rootObserver.observe(document.documentElement,{childList:true,subtree:true});scan();
})();