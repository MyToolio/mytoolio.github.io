(()=>{'use strict';
const $=id=>document.getElementById(id),input=$('fileInput'),drop=$('dropzone'),format=$('format'),quality=$('quality'),results=$('results');
const accepted=['image/jpeg','image/png','image/webp'],ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
let files=[],converted=[],busy=false;const MAX_OUTPUT=250*1024*1024;
const size=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
function message(s,error=false){$('message').textContent=s;$('message').classList.toggle('error',error)}
function revoke(){converted.forEach(x=>{if(x.url){URL.revokeObjectURL(x.url);x.url=null}})}
function refresh(){
  revoke();converted=[];$('fileCount').textContent=files.length?files.length+' image'+(files.length===1?'':'s')+' selected':'No images selected';
  $('convertAll').disabled=!files.length;$('clearAll').disabled=!files.length;results.innerHTML='';
  files.forEach(f=>{
    const card=document.createElement('div');card.className='convert-card';const img=document.createElement('img');img.alt='Original image preview';
    const previewUrl=URL.createObjectURL(f);img.src=previewUrl;const releasePreview=()=>URL.revokeObjectURL(previewUrl);img.onload=releasePreview;img.onerror=releasePreview;
    const meta=document.createElement('div');meta.className='convert-meta';const name=document.createElement('strong');name.textContent=f.name;
    const info=document.createElement('small');info.textContent=size(f.size)+' · '+f.type.split('/')[1].toUpperCase();meta.append(name,info);
    const btn=document.createElement('button');btn.textContent='Waiting';btn.disabled=true;card.append(img,meta,btn);results.append(card);
    converted.push({card,btn,info,blob:null,url:null,name:f.name,outputExt:null});
  });
}
function add(list){
  if(busy)return;let added=0,notice='';
  for(const f of list){
    if(!accepted.includes(f.type)){notice='Skipped '+f.name+': use JPG, PNG or WebP files.';continue}
    if(f.size>20*1024*1024){notice='Skipped '+f.name+': file is larger than 20 MB.';continue}
    if(files.length>=20){notice='Maximum 20 images per batch.';break}
    files.push(f);added++;
  }
  if(added){refresh();message(added+' image'+(added===1?'':'s')+' added. Choose a format and convert.',!!notice)}
  if(notice)message(notice,true);
}
function convertOne(file,outputType,qualityValue){
  return new Promise(resolve=>{
    const url=URL.createObjectURL(file),img=new Image();let settled=false;
    const finish=value=>{if(settled)return;settled=true;URL.revokeObjectURL(url);resolve(value)};
    img.onload=()=>{
      try{
        if(img.naturalWidth*img.naturalHeight>40000000){finish(new Error('This image exceeds the 40-megapixel safety limit.'));return}
        const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
        const ctx=canvas.getContext('2d');if(!ctx){finish(new Error('Canvas is unavailable'));return}
        if(outputType==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)}
        ctx.drawImage(img,0,0);
        canvas.toBlob(blob=>{if(!blob){finish(new Error('This output format is not supported in this browser'));return}finish(blob)},outputType,outputType==='image/png'?undefined:qualityValue);
      }catch(error){finish(error instanceof Error?error:new Error('Could not convert this image.'))}
    };
    img.onerror=()=>finish(new Error('Could not read image'));img.src=url;
  });
}
function download(item){
  if(!item.blob||!item.url)return;const a=document.createElement('a'),stem=item.name.replace(/\\.[^.]+$/,'');
  a.href=item.url;a.download=stem+'-converted.'+item.outputExt;document.body.appendChild(a);a.click();a.remove();
}
async function convert(){
  if(busy||!files.length)return;busy=true;let totalOutput=0,failed=0;
  const outputType=format.value,qualityValue=Number(quality.value)/100;
  revoke();$('convertAll').disabled=true;$('clearAll').disabled=true;input.disabled=true;format.disabled=true;quality.disabled=true;message('Converting images…');
  converted.forEach(item=>{item.blob=null;item.outputExt=null;item.btn.textContent='Waiting';item.btn.disabled=true;item.btn.onclick=null;item.info.classList.remove('convert-status')});
  try{
    for(let i=0;i<files.length;i++){
      const f=files[i],item=converted[i];item.btn.textContent='Converting…';
      try{
        const blob=await convertOne(f,outputType,qualityValue);
        if(blob instanceof Error)throw blob;
        if(totalOutput+blob.size>MAX_OUTPUT)throw new Error('The batch output would exceed the 250 MB safety limit. Convert fewer images at once.');
        totalOutput+=blob.size;item.blob=blob;item.outputExt=ext[outputType];item.url=URL.createObjectURL(blob);
        item.btn.textContent='Download ↓';item.btn.disabled=false;item.info.textContent=size(f.size)+' → '+size(blob.size)+' · '+ext[outputType].toUpperCase();
        item.info.classList.add('convert-status');item.btn.onclick=()=>download(item);
      }catch(error){failed++;item.btn.textContent='Failed';item.info.textContent=error?.message||'Could not convert this image.';item.info.classList.remove('convert-status')}
    }
    message(failed? 'Finished with '+failed+' failed image'+(failed===1?'':'s')+'. You can download the successful conversions or try again.':'Conversion finished. Download the files you need.',failed>0);
  }catch(error){message(error?.message||'Conversion stopped unexpectedly. Please try again.',true)}
  finally{
    busy=false;input.disabled=false;format.disabled=false;quality.disabled=format.value==='image/png';
    $('convertAll').disabled=!files.length;$('clearAll').disabled=!files.length;
  }
}
$('chooseFiles').addEventListener('click',()=>input.click());
input.addEventListener('change',()=>{add(input.files);input.value=''});
drop.addEventListener('click',e=>{if(e.target!==$('chooseFiles'))input.click()});
['dragenter','dragover'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.add('drag')}));
['dragleave','drop'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.remove('drag')}));
drop.addEventListener('drop',e=>add(e.dataTransfer.files));
$('convertAll').addEventListener('click',convert);
$('clearAll').addEventListener('click',()=>{if(busy)return;files=[];revoke();refresh();message('List cleared.')});
quality.addEventListener('input',()=>{$('qualityValue').textContent=quality.value+'%';if(files.length&&!busy){refresh();message('Quality changed. Convert again to apply the new setting.')}});
format.addEventListener('change',()=>{
  const png=format.value==='image/png';$('qualityWrap').style.opacity=png?'.45':'1';quality.disabled=png;
  $('formatHelp').textContent=png?'PNG keeps image detail and supports transparent backgrounds. The quality slider does not apply to PNG.':format.value==='image/jpeg'?'JPG is widely supported and works well for photos. Transparent areas become white.':'Recommended for most websites: WebP offers a good balance of quality and file size.';
  if(files.length&&!busy){refresh();message('Output format changed. Convert again to apply the new setting.')}
});
format.dispatchEvent(new Event('change'));window.addEventListener('beforeunload',revoke);
})();