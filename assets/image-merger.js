(()=>{'use strict';
const $=id=>document.getElementById(id),input=$('fileInput'),drop=$('dropzone'),list=$('imageList'),canvas=$('preview'),ctx=canvas.getContext('2d');
const types=['image/jpeg','image/png','image/webp'];const MAX_OUTPUT=250*1024*1024;let items=[],busy=false,resultBlob=null,resultURL=null,resultExt='png',autoDimensions=true,formatTouched=false;
const selected=id=>document.querySelector('.merge-choice[data-choice="'+id+'"] .active')?.dataset.value;let previewTimer=null;const scheduleMerge=()=>{clearTimeout(previewTimer);if(items.length>=2&&items.every(x=>x.image)){revokeResult();$('previewWrap').hidden=false;$('previewPlaceholder').hidden=false;$('previewPlaceholder').textContent='Updating live preview…';$('outputInfo').textContent='Updating…';previewTimer=setTimeout(()=>{if(busy){scheduleMerge();return}merge()},300)}};const say=(s,bad=false)=>{$('message').textContent=s;$('message').classList.toggle('error',bad);$('mergeStatus').textContent=s};
function revokeResult(){if(resultURL)URL.revokeObjectURL(resultURL);resultURL=null;resultBlob=null;$('download').disabled=true}
function resetPreview(){revokeResult();$('previewWrap').hidden=true;$('previewPlaceholder').hidden=false;$('previewPlaceholder').textContent='Your merged preview will appear here automatically.';$('outputInfo').textContent='Waiting for images…';canvas.width=1;canvas.height=1}
function add(files){if(busy)return;let skipped=0;for(const f of Array.from(files||[])){const totalBytes=items.reduce((n,x)=>n+x.file.size,0);if(!types.includes(f.type)||f.size>20*1024*1024||items.length>=20||totalBytes+f.size>100*1024*1024){skipped++;continue}if(items.some(x=>x.file.name===f.name&&x.file.size===f.size&&x.file.lastModified===f.lastModified)){skipped++;continue}if(!formatTouched&&items.length===0){const fmt=document.querySelector('.merge-choice[data-choice="format"]');fmt.querySelectorAll('button').forEach(b=>{const active=b.dataset.value===f.type;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))})}const url=URL.createObjectURL(f);const img=new Image();img.onload=()=>{const item=items.find(x=>x.url===url);if(!item)return;const pixels=img.naturalWidth*img.naturalHeight,loadedPixels=items.reduce((n,x)=>n+(x.image?x.image.naturalWidth*x.image.naturalHeight:0),0);if(pixels>40000000||loadedPixels+pixels>100000000){URL.revokeObjectURL(url);items=items.filter(x=>x.url!==url);renderList();say(pixels>40000000?'One image exceeds the 40-megapixel limit and was skipped.':'The combined image resolution exceeds 100 megapixels. Remove images or choose smaller files.',true);return}item.image=img;if(autoDimensions){const loaded=items.filter(x=>x.image);$('cellWidth').value=Math.max(100,Math.min(3000,Math.max(...loaded.map(x=>x.image.naturalWidth))));$('cellHeight').value=Math.max(100,Math.min(3000,Math.max(...loaded.map(x=>x.image.naturalHeight))));}$('quality').value='100';$('qualityValue').textContent='100%';renderList();scheduleMerge()};img.onerror=()=>{URL.revokeObjectURL(url);items=items.filter(x=>x.url!==url);renderList();say('Could not read one of the selected images.',true)};img.src=url;items.push({file:f,url,image:null})}renderList();resetPreview();scheduleMerge();say(skipped?'Some files were skipped (unsupported, duplicate, over 20 MB, over 100 MB total or over 20 images).':items.length+' image(s) added.')}
function renderList(){list.innerHTML='';$('fileCount').textContent=items.length+' image'+(items.length===1?'':'s')+' added · maximum 20';$('clearAll').disabled=!items.length;$('makeMerge').disabled=items.length<2||busy;if(!items.length){list.innerHTML='<div class="merge-empty">Your selected images will appear here. Add at least two to get started.</div>';return}items.forEach((it,i)=>{const card=document.createElement('div');card.className='merge-image-item';const img=document.createElement('img');img.src=it.url;img.alt=it.file.name;const info=document.createElement('div');info.className='merge-image-info';const name=document.createElement('strong');name.textContent=it.file.name;const meta=document.createElement('small');meta.textContent=it.image?it.image.naturalWidth+' × '+it.image.naturalHeight+' px · '+(it.file.size/1024).toFixed(1)+' KB':'Loading preview…';info.append(name,meta);const actions=document.createElement('div');actions.className='merge-item-actions';[['↑','Move up',i>0,()=>move(i,-1)],['↓','Move down',i<items.length-1,()=>move(i,1)],['×','Remove image',true,()=>remove(i)]].forEach(([label,title,enabled,fn])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.title=title;b.setAttribute('aria-label',title);b.disabled=!enabled||busy;b.addEventListener('click',fn);actions.append(b)});card.append(img,info,actions);list.append(card)})}
function move(i,d){if(busy)return;const n=i+d;if(n<0||n>=items.length)return;[items[i],items[n]]=[items[n],items[i]];renderList();resetPreview();scheduleMerge()}
function remove(i){if(busy)return;URL.revokeObjectURL(items[i].url);items.splice(i,1);if(!items.length)formatTouched=false;else if(!formatTouched){const fmt=items[0].file.type;document.querySelectorAll('.merge-choice[data-choice="format"] button').forEach(b=>{const active=b.dataset.value===fmt;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))})}renderList();resetPreview();say('Image removed.');scheduleMerge()}
function val(id,min,max){const n=Number($(id).value);if(!Number.isInteger(n)||n<min||n>max)throw Error($(id).previousElementSibling.textContent+' must be between '+min+' and '+max+'.');return n}
function roundedRect(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drawCell(c,img,x,y,w,h,mode,r){c.save();roundedRect(c,x,y,w,h,r);c.clip();if(mode==='cover'){const s=Math.max(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*s,dh=img.naturalHeight*s;c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}else{const s=Math.min(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*s,dh=img.naturalHeight*s;c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}c.restore()}
function layoutDimensions(layout,w,h,gap,cols){if(layout==='horizontal')return {width:items.length*w+(items.length-1)*gap,height:h,cols:items.length};if(layout==='vertical')return {width:w,height:items.length*h+(items.length-1)*gap,cols:1};const rows=Math.ceil(items.length/cols);return {width:cols*w+(cols-1)*gap,height:rows*h+(rows-1)*gap,cols}}
function originalLayout(layout,gap,pad,cols){const count=items.length,rows=layout==='vertical'?count:Math.ceil(count/cols),ncols=layout==='horizontal'?count:layout==='vertical'?1:cols;const cw=Array(ncols).fill(0),rh=Array(rows).fill(0);items.forEach((it,i)=>{const col=layout==='horizontal'?i:layout==='vertical'?0:i%ncols,row=layout==='horizontal'?0:layout==='vertical'?i:Math.floor(i/ncols);cw[col]=Math.max(cw[col],it.image.naturalWidth);rh[row]=Math.max(rh[row],it.image.naturalHeight)});const xs=[],ys=[];let acc=pad;cw.forEach((v,i)=>{xs[i]=acc;acc+=v+gap});const width=acc-gap+pad;acc=pad;rh.forEach((v,i)=>{ys[i]=acc;acc+=v+gap});const height=acc-gap+pad;const positions=items.map((it,i)=>{const col=layout==='horizontal'?i:layout==='vertical'?0:i%ncols,row=layout==='horizontal'?0:layout==='vertical'?i:Math.floor(i/ncols);return {x:xs[col]+Math.round((cw[col]-it.image.naturalWidth)/2),y:ys[row]+Math.round((rh[row]-it.image.naturalHeight)/2)}});return {width,height,positions}}
async function encodeCanvas(source,type,quality){
 return new Promise((resolve,reject)=>source.toBlob(blob=>blob?resolve(blob):reject(Error('Could not export the image. Try another format or smaller dimensions.')),type,quality));
}
async function merge(){
 if(busy||items.length<2)return;
 try{
  const gap=val('gap',0,100),pad=val('padding',0,200),mode=selected('fit'),original=mode==='original',w=original?0:val('cellWidth',100,3000),h=original?0:val('cellHeight',100,3000),radius=original?0:val('radius',0,100),scale=original?1:Number(selected('scale')),layout=selected('layout'),cols=Number(selected('columns'));
  if(items.some(x=>!x.image))throw Error('Please wait until all image previews finish loading.');
  const d=original?originalLayout(layout,gap,pad,cols):layoutDimensions(layout,w,h,gap,cols);
  let ow=Math.round((original?d.width:d.width+pad*2)*scale),oh=Math.round((original?d.height:d.height+pad*2)*scale);
  if(ow*oh>50000000)throw Error('This composition is too large for a safe browser export. Reduce cell size, padding or output scale.');
  busy=true;$('makeMerge').disabled=true;$('download').disabled=true;say('Creating and optimizing your merged image (maximum 5 MB)…');
  const out=document.createElement('canvas');out.width=ow;out.height=oh;
  const c=out.getContext('2d');
  const transparent=$('transparent').checked,type=selected('format');
  if(!transparent||type==='image/jpeg'){c.fillStyle=type==='image/jpeg'?'#ffffff':$('background').value;c.fillRect(0,0,ow,oh)}
  const unit=n=>Math.round(n*scale),cw=unit(w),ch=unit(h),g=unit(gap),p=unit(pad),r=unit(radius);
  if(original){items.forEach((it,i)=>{const pos=d.positions[i];c.drawImage(it.image,unit(pos.x),unit(pos.y),unit(it.image.naturalWidth),unit(it.image.naturalHeight))})}
  else{items.forEach((it,i)=>{let x=p,y=p;if(layout==='horizontal')x=p+i*(cw+g);else if(layout==='vertical')y=p+i*(ch+g);else{x=p+(i%d.cols)*(cw+g);y=p+Math.floor(i/d.cols)*(ch+g)}drawCell(c,it.image,x,y,cw,ch,mode,r)})}

  const maxBytes=5*1024*1024;
  let exportType=type;
  let quality=Number($('quality').value)/100;
  let outputCanvas=out;
  let blob=await encodeCanvas(outputCanvas,exportType,quality);
  let optimized=false;

  // PNG can be very large; try WebP first because it also preserves transparency.
  if(blob.size>maxBytes&&exportType==='image/png'){
   const webp=await encodeCanvas(outputCanvas,'image/webp',0.92);
   if(webp.type==='image/webp'){blob=webp;exportType='image/webp';quality=0.92;optimized=true}
  }

  // Find the highest useful lossy quality that stays within the requested file-size limit.
  if(blob.size>maxBytes&&(exportType==='image/jpeg'||exportType==='image/webp')){
   let low=0.18,high=quality,best=null,bestQuality=low;
   const minimum=await encodeCanvas(outputCanvas,exportType,low);
   if(minimum.size<=maxBytes){best=minimum;bestQuality=low}
   for(let i=0;i<8;i++){
    const mid=(low+high)/2,candidate=await encodeCanvas(outputCanvas,exportType,mid);
    if(candidate.size<=maxBytes){best=candidate;bestQuality=mid;low=mid}else high=mid;
   }
   if(best){blob=best;quality=bestQuality;optimized=true}
   else{blob=minimum;quality=low;optimized=true}
  }

  // If quality alone is not enough (or PNG/WebP is unavailable), reduce dimensions gradually.
  if(blob.size>maxBytes){
   let factor=0.9,attempt=0;
   while(blob.size>maxBytes&&attempt<45&&Math.max(outputCanvas.width,outputCanvas.height)>240){
    const next=document.createElement('canvas');
    next.width=Math.max(1,Math.round(ow*factor));
    next.height=Math.max(1,Math.round(oh*factor));
    next.getContext('2d').drawImage(out,0,0,next.width,next.height);
    outputCanvas=next;
    blob=await encodeCanvas(outputCanvas,exportType,quality);
    if(blob.size>maxBytes&&(exportType==='image/jpeg'||exportType==='image/webp')){
     const lowQuality=await encodeCanvas(outputCanvas,exportType,0.18);
     if(lowQuality.size<=maxBytes){blob=lowQuality;quality=0.18}
    }
    factor*=0.9;attempt++;optimized=true;
   }
  }
  if(blob.size>maxBytes)throw Error('Could not reach the 5 MB limit with this format. Try JPG/WebP or reduce the image dimensions and merge again.');

  ow=outputCanvas.width;oh=outputCanvas.height;
  exportType=blob.type||exportType;
  revokeResult();resultBlob=blob;
  resultExt=exportType==='image/jpeg'?'jpg':exportType==='image/webp'?'webp':'png';
  resultURL=URL.createObjectURL(blob);
  canvas.width=ow;canvas.height=oh;ctx.clearRect(0,0,ow,oh);ctx.drawImage(outputCanvas,0,0);
  $('previewWrap').hidden=false;$('previewPlaceholder').hidden=true;
  $('outputInfo').textContent=ow+' × '+oh+' px · '+(blob.size/1024/1024).toFixed(2)+' MB · '+resultExt.toUpperCase()+(optimized?' · Optimized':'');
  $('download').disabled=false;
  say('Done! Merged image is '+(blob.size/1024/1024).toFixed(2)+' MB (maximum 5 MB).'+(optimized?' It was automatically optimized.':''));
 }catch(e){say(e.message,true)}
 finally{busy=false;$('makeMerge').disabled=items.length<2;$('clearAll').disabled=!items.length;renderList()}
}
$('browse').addEventListener('click',()=>input.click());input.addEventListener('change',e=>{add(e.target.files);input.value=''});drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('drag')});drop.addEventListener('dragleave',()=>drop.classList.remove('drag'));drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('drag');add(e.dataTransfer.files)});$('clearAll').addEventListener('click',()=>{if(busy)return;items.forEach(x=>URL.revokeObjectURL(x.url));items=[];formatTouched=false;renderList();resetPreview();say('All images removed.')});$('makeMerge').addEventListener('click',merge);$('download').addEventListener('click',()=>{if(!resultURL)return;const a=document.createElement('a');a.href=resultURL;a.download='toolio-merged-image.'+resultExt;document.body.append(a);a.click();a.remove()});
document.querySelectorAll('.merge-choice button').forEach(button=>button.addEventListener('click',()=>{const group=button.closest('.merge-choice');if(group.dataset.choice==='format')formatTouched=true;group.querySelectorAll('button').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});applyChoice(group.dataset.choice)}));
function applyChoice(id){if(id==='layout')$('columnsWrap').style.display=selected('layout')==='grid'?'block':'none';if(id==='format'){$('quality').disabled=selected('format')==='image/png';$('qualityWrap').style.opacity=$('quality').disabled?'.45':'1';$('transparent').disabled=selected('format')==='image/jpeg';if($('transparent').disabled)$('transparent').checked=false}scheduleMerge()}
['cellWidth','cellHeight','gap','padding','radius','background','transparent','quality'].forEach(id=>{$(id).addEventListener('input',()=>{if(id==='cellWidth'||id==='cellHeight')autoDimensions=false;if(id==='quality')$('qualityValue').textContent=$('quality').value+'%';scheduleMerge()});$(id).addEventListener('change',()=>{if(id==='cellWidth'||id==='cellHeight')autoDimensions=false;scheduleMerge()})});
$('columnsWrap').style.display='none';applyChoice('fit');$('quality').disabled=true;$('qualityWrap').style.opacity='.45';window.addEventListener('beforeunload',()=>{items.forEach(x=>URL.revokeObjectURL(x.url));if(resultURL)URL.revokeObjectURL(resultURL)});
})();