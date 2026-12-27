(()=>{'use strict';
const $=id=>document.getElementById(id);let output=null,triangles=[],busy=false;
function say(s){$('vxStatus').textContent=s}
function parseSTL(buf){const dv=new DataView(buf);if(buf.byteLength>=84){const n=dv.getUint32(80,true);if(84+n*50===buf.byteLength){const t=[];let o=84;for(let i=0;i<n;i++){o+=12;const tri=[];for(let j=0;j<3;j++){tri.push([dv.getFloat32(o,true),dv.getFloat32(o+4,true),dv.getFloat32(o+8,true)]);o+=12}o+=2;t.push(tri)}return t}}
const s=new TextDecoder().decode(buf);const nums=[...s.matchAll(/vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g)].map(m=>[+m[1],+m[2],+m[3]]);if(!nums.length||nums.length%3)throw Error('Could not read STL triangles');const t=[];for(let i=0;i<nums.length;i+=3)t.push(nums.slice(i,i+3));return t}
const key=(x,y,z)=>x+','+y+','+z;
function addFace(arr,verts){const faces=[[0,1,2],[0,2,3]];for(const f of faces)for(const i of f)arr.push(...verts[f[i]])}
function makeSTL(cells,dims,step,min){const [nx,ny,nz]=dims;let exposed=0;for(const k of cells){const [x,y,z]=k.split(',').map(Number);if(!cells.has(key(x+1,y,z)))exposed++;if(!cells.has(key(x-1,y,z)))exposed++;if(!cells.has(key(x,y+1,z)))exposed++;if(!cells.has(key(x,y-1,z)))exposed++;if(!cells.has(key(x,y,z+1)))exposed++;if(!cells.has(key(x,y,z-1)))exposed++;}if(84+exposed*100>100*1024*1024)throw Error('Generated STL would exceed the 100 MB safety limit. Lower the resolution.');const tri=[];const dirs=[{d:[1,0,0],v:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]},{d:[-1,0,0],v:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},{d:[0,1,0],v:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]},{d:[0,-1,0],v:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},{d:[0,0,1],v:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]},{d:[0,0,-1],v:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]}];for(const k of cells){const [x,y,z]=k.split(',').map(Number);for(const f of dirs){const [dx,dy,dz]=f.d;if(cells.has(key(x+dx,y+dy,z+dz)))continue;const vs=f.v.map(p=>[(x+p[0])*step+min[0],(y+p[1])*step+min[1],(z+p[2])*step+min[2]]);addFace(tri,vs)}}const count=tri.length/9,buf=new ArrayBuffer(84+count*50),dv=new DataView(buf);dv.setUint32(80,count,true);let o=84;for(let i=0;i<tri.length;i+=9){const a=tri.slice(i,i+3),b=tri.slice(i+3,i+6),c=tri.slice(i+6,i+9),u=b.map((v,j)=>v-a[j]),v=c.map((x,j)=>x-a[j]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const q of n)dv.setFloat32(o,q/l,true),o+=4;for(const q of [...a,...b,...c])dv.setFloat32(o,q,true),o+=4;dv.setUint16(o,0,true);o+=2}return new Blob([buf],{type:'model/stl'})}
function preview(cells,dims){const c=document.createElement('canvas');c.width=620;c.height=290;const ctx=c.getContext('2d');ctx.fillStyle='#f4f7fc';ctx.fillRect(0,0,c.width,c.height);const [nx,ny,nz]=dims,scale=Math.min(230/(nx+ny),210/(nz+(nx+ny)*.35));const ox=310-(nx-ny)*scale*.5,oy=225;const sorted=[...cells].map(k=>k.split(',').map(Number)).sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]));for(const [x,y,z] of sorted){const px=ox+(x-y)*scale,py=oy-(x+y)*scale*.5-z*scale;ctx.fillStyle='#8ba7f4';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+scale,py-scale*.5);ctx.lineTo(px+scale,py+scale*.5);ctx.lineTo(px,py+scale);ctx.closePath();ctx.fill();ctx.fillStyle='#6585df';ctx.beginPath();ctx.moveTo(px+scale,py-scale*.5);ctx.lineTo(px+scale*2,py);ctx.lineTo(px+scale*2,py+scale);ctx.lineTo(px+scale,py+scale*.5);ctx.closePath();ctx.fill();ctx.fillStyle='#4968c2';ctx.beginPath();ctx.moveTo(px,py+scale);ctx.lineTo(px+scale,py+scale*.5);ctx.lineTo(px+scale*2,py+scale);ctx.lineTo(px+scale,py+scale*1.5);ctx.closePath();ctx.fill()}$('vxPreview').replaceChildren(c)}
$('vxBuild').addEventListener('click',async()=>{
 if(busy)return;busy=true;$('vxBuild').disabled=true;$('vxFile').disabled=true;$('vxDownload').disabled=true;output=null;triangles=[];
 try{
  const f=$('vxFile').files[0];if(!f)throw Error('Choose an STL file first.');
  if(!f.size||f.size>20*1024*1024)throw Error('Choose a non-empty STL file up to 20 MB.');
  say('Reading STL mesh…');await new Promise(r=>setTimeout(r,20));
  triangles=parseSTL(await f.arrayBuffer());
  if(triangles.length>50000)throw Error('Mesh has more than 50,000 triangles. Reduce the source mesh first.');
  if(triangles.some(t=>t.some(p=>p.some(v=>!Number.isFinite(v)))))throw Error('STL contains invalid or non-finite vertex coordinates.');
  const mins=[Infinity,Infinity,Infinity],maxs=[-Infinity,-Infinity,-Infinity];
  for(const t of triangles)for(const p of t)for(let a=0;a<3;a++){mins[a]=Math.min(mins[a],p[a]);maxs[a]=Math.max(maxs[a],p[a])}
  const longest=Math.max(...maxs.map((v,i)=>v-mins[i]));if(!Number.isFinite(longest)||!longest)throw Error('Mesh has zero size or invalid dimensions.');
  const rawRes=Number($('vxRes').value);if(!Number.isInteger(rawRes)||rawRes<8||rawRes>64)throw Error('Voxel resolution must be a whole number from 8 to 64.');
  const step=longest/rawRes,dims=maxs.map((v,i)=>Math.max(1,Math.ceil((v-mins[i])/step)));
  if(dims.reduce((a,b)=>a*b,1)>300000)throw Error('Grid is too large; lower the resolution.');
  const cells=new Set();let processed=0,sampleBudget=0;
  for(const t of triangles){
   const q=t.map(p=>p.map((v,i)=>(v-mins[i])/step)),ab=Math.hypot(...q[1].map((v,i)=>v-q[0][i])),ac=Math.hypot(...q[2].map((v,i)=>v-q[0][i]));
   const n=Math.max(1,Math.min(120,Math.ceil(Math.max(ab,ac)*2)));sampleBudget+=(n+1)*(n+2)/2;
   if(sampleBudget>5000000)throw Error('This mesh needs too many surface samples. Lower the resolution or simplify the source STL.');
   for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v,p=[0,1,2].map(k=>q[0][k]*w+q[1][k]*u+q[2][k]*v),ix=Math.min(dims[0]-1,Math.max(0,Math.floor(p[0]))),iy=Math.min(dims[1]-1,Math.max(0,Math.floor(p[1]))),iz=Math.min(dims[2]-1,Math.max(0,Math.floor(p[2])));cells.add(key(ix,iy,iz))}
   processed++;if(processed%1000===0)await new Promise(r=>setTimeout(r,0));
  }
  if(!cells.size)throw Error('No voxels were generated');
  output=makeSTL(cells,dims,step,mins);preview(cells,dims);$('vxDownload').disabled=false;
  say('Done: '+triangles.length.toLocaleString()+' source triangles → '+cells.size.toLocaleString()+' surface voxels. Estimated voxel size '+step.toFixed(3)+' source units.');
 }catch(e){output=null;$('vxDownload').disabled=true;say('Voxelization failed: '+e.message)}
 finally{busy=false;$('vxBuild').disabled=false;$('vxFile').disabled=false}
});
$('vxDownload').addEventListener('click',()=>{if(!output)return;const a=document.createElement('a'),u=URL.createObjectURL(output);a.href=u;a.download='toolio-voxelized.stl';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)});
$('vxFile').addEventListener('change',()=>{output=null;triangles=[];$('vxDownload').disabled=true;$('vxPreview').replaceChildren(document.createTextNode('Your voxel preview will appear here.'));say('New STL selected. Run voxelization to create a fresh result.')});})();