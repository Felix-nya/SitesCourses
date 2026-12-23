// Original indexed pixel art, shared by the mentor, the lab and printable cards.
const Pixel=(()=>{
 const fur=[
 '    kk            kk    ',
 '   kfok          kofk   ',
 '   kfpok        kopfk   ',
 '  kfpppokkkkkkkkopppfk  ',
 '  kfppooffffofffooppfk  ',
 '  kfoooffofeofeoffoofk  ',
 ' kofefffffoeoeoffffffok ',
 ' koffffffffffffffffffok ',
 'koofffkkffffffffkkfffook',
 'kooffkgwkffffffkgwkffook',
 'kooffkggkffffffkggkffook',
 'koofffkkffwwwwffkkfffook',
 'kfooppffwwwnnwwwffppoofk',
 ' kowwffwwwvkkvwwwffwwok ',
 '  kowwwwwwwwwwwwwwwwok  ',
 '   kkoowwwwwwwwwwoork   ',
 '     krrrooooorrrrk     ',
 '       kkkkkkkkkk       ']
 const shades={k:'#29233b',o:'#ed803d',f:'#ffb653',e:'#bb502d',p:'#ffac92',w:'#fff4cf',n:'#de685c',v:'#754843',r:'#bd5136',g:'#519a88'}
 function cat(g,x,y,unit=1,face='happy',blink=false,body=true){
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(unit,unit)
  function box(x,y,w,h,c){g.fillStyle=shades[c]||c;g.fillRect(x,y,w,h)}
  if(body){
   box(4,17,16,10,'k');box(5,17,14,9,'o');box(8,19,8,7,'w')
   box(2,24,7,4,'k');box(15,24,7,4,'k');box(3,25,5,2,'w');box(16,25,5,2,'w')
   box(4,16,16,4,'k');box(5,17,14,2,'#8e70ec')
   box(10,18,4,4,'k');box(11,19,2,2,'#ffdb68')
  }
  fur.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!==' ')box(i,j,1,1,v)}))
  if(blink||face==='joy'){
   for(const at of [5,15]){
    box(at,8,4,4,'f');box(at,10,4,1,'k')
    if(face==='joy'){box(at+1,9,2,1,'k');box(at+1,10,2,1,'f')}
   }
  }
  if(face==='sad'){
   box(5,7,2,1,'k');box(7,6,2,1,'k')
   box(15,6,2,1,'k');box(17,7,2,1,'k')
   box(10,13,4,2,'w');box(11,14,2,1,'k')
   box(21,8,2,3,'#95edfa');box(20,10,4,2,'#69c8eb')
  }
  if(face==='joy'){
   box(9,13,6,1,'k');box(10,14,4,1,'k');box(11,14,2,1,'n');box(11,15,2,1,'k')
  }
  g.restore()
 }
 function avatar(canvas,face='happy'){
  const g=canvas.getContext('2d')
  g.clearRect(0,0,canvas.width,canvas.height)
  cat(g,0,1,1,face,false,false)
 }
 function gem(g,x,y,size,color){
  const blocks=['  XXXXX  ',' XHHFFFFX ','XHHFFFFFFX','XFFFFFFFFX',' XFFFFFDX ','  XFFFDX  ','   XFDX   ','    XX    ']
  const map={X:'#2b223e',F:color,H:'#fffbe5',D:'#745395'}
  blocks.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(v===' ')return
   g.fillStyle=map[v];g.fillRect(x+i*size,y+j*size,size,size)
  }))
 }
 return {avatar,cat,gem}
})()
