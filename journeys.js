// Two original pixel scenes. Positions and milestones depend on the lesson.
const Journeys=(()=>{
 const ink='#211c38',cream='#fff4c9',gold='#ffd76b',mint='#73ffde',pink='#ff7081'
 const canvas=document.querySelector('#journey'),ctx=canvas.getContext('2d')
 const land=document.createElement('canvas')
 land.width=320;land.height=170
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let g,course,index,start,report,last=0,previous=-90
 const clamp=t=>Math.max(0,Math.min(1,t))
 const ease=t=>clamp(t)**2*(3-2*clamp(t))
 function box(x,y,w,h,color){
  g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function disk(x,y,r,c){
  for(let j=-r;j<=r;j++){
   const h=Math.floor(Math.sqrt(r*r-j*j))
   box(x-h,y+j,2*h+1,1,c)
  }
 }
 function shine(x,y,r,c){
  box(x-r,y,2*r+1,1,c);box(x,y-r,1,2*r+1,c);box(x,y,1,1,cream)
 }
 function tag(s,x,y,c=cream){
  g.font='bold 9px Consolas, monospace';g.textAlign='center'
  const w=Math.min(300,g.measureText(s).width+14)
  box(x-w/2-1,y-11,w+2,17,ink);box(x-w/2,y-10,w,15,'#343152')
  g.fillStyle=c;g.fillText(s,x,y)
 }
 function archive(){
  box(0,0,320,170,'#261e3e')
  for(let y=0;y<130;y+=12)for(let x=-(y%24);x<320;x+=24){
   box(x,y,23,11,'#443162');box(x+1,y+1,21,2,'#54397a')
  }
  for(const x of [20,233]){
   box(x,10,67,118,ink);box(x+3,13,61,113,'#39243f')
   for(let j=0;j<4;j++){
    const y=36+j*26
    for(let i=0;i<8;i++){
     const l=x+6+7*i,h=10+(i*7+j*3)%11
     const c=['#a9536a','#49809b','#9963ae','#537e75','#b17056'][(i+j*3)%5]
     box(l,y-h,6,h,c);box(l+1,y-h+2,4,1,gold);box(l+1,y-3,4,1,'#eaa56b')
    }
    box(x,y,67,7,ink);box(x+1,y+1,65,3,'#905870')
   }
  }
  disk(160,69,65,ink);disk(160,69,61,'#936690');disk(160,69,58,'#533066')
  disk(160,69,53,'#242145');disk(160,69,48,'#18516a')
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12
   shine(160+56*Math.cos(a),69+56*Math.sin(a),j%3?1:3,gold)
  }
  for(const x of [4,85,219,299]){
   box(x,0,17,137,ink);box(x+3,3,11,128,'#63517d')
   box(x+3,5,3,126,'#9571a2');box(x-3,0,23,10,ink)
   box(x-1,2,19,4,gold);box(x-1,11,19,4,'#c18374')
   box(x-3,115,23,21,ink);box(x-1,117,19,16,'#85547f')
   Pixel.gem(g,x+3,31,1,mint)
  }
  for(let y=132;y<170;y+=10){
   box(0,y,320,9,'#514367')
   for(let x=-y%23;x<320;x+=38)box(x,y,36,2,'#77608a')
  }
  for(const [x,y,w,h] of [[120,112,80,31],[112,104,96,11],[108,138,104,9]]){
   box(x,y,w,h,ink);box(x+2,y+2,w-4,h-4,'#544a83')
   box(x+3,y+2,w-6,2,gold)
  }
  box(20,143,80,9,ink);box(20,143,80,2,'#b67362')
  for(const x of [28,86])box(x,151,7,19,'#573651')
 }
 function relic(t,clock,ok,bad){
  const c=bad?pink:ok?gold:mint
  const rise=ease(t/.85)
  const y=70+Math.sin(clock*2)*2-rise*9
  const x=160+(bad&&t<.65?Math.sin(t*46)*6:0)
  for(let j=0;j<3;j++)disk(160,67,41-j*8,c+'0d')
  for(let j=0;j<32;j++){
   const a=clock*.53+j*Math.PI/16
   const radius=32+Math.round(rise*9)
   shine(160+Math.cos(a)*radius,67+Math.sin(a)*radius,j%4?1:2,c)
  }
  for(let i=0;i<19;i++)box(108+(i*41)%104,100-((i*7+clock*10)%70),1,2,c)
  const chapter=Advanced.reflection.quests[Math.max(0,index)].chapter
  if(chapter===0){
   // Ancient key
   disk(x-8,y-7,11,ink);disk(x-8,y-7,9,gold);disk(x-8,y-7,5,ink);disk(x-8,y-7,3,c)
   for(let i=0;i<19;i++)box(x-5+i,y-5+i,7,6,ink)
   for(let i=0;i<19;i++)box(x-4+i,y-4+i,5,4,gold)
   box(x+6,y+14,11,5,gold);box(x+2,y+10,5,4,gold)
  }else if(chapter===1){
   disk(x,y,17,ink);disk(x,y,15,'#ad72ec');disk(x,y-2,12,'#603fa0')
   Pixel.gem(g,Math.round(x)-10,Math.round(y)-8,2,c)
   shine(x-10,y-10,3,cream)
   if(ok&&t>.6)tag(index===7?'12':index===9?'Sun!':index===5?'Int32':'Power',160,93,c)
  }else{
   box(x-16,y-18,32,37,ink);box(x-14,y-16,28,33,cream)
   for(let j=0;j<3;j++)box(x-9,y-11+4*j,19-3*j,2,'#b87969')
   const sealY=y+8-14*(1-rise)
   disk(x+5,sealY,10,ink);disk(x+5,sealY,8,index===12?'#388cea':'#d94c57')
   shine(x+5,sealY,5,gold)
  }
  if(report&&t<1.5){
   const h=32+Math.floor(t*45)
   box(113,h,94,4,c+'44');box(114,h,92,1,c)
  }
  if(ok&&t>1)for(let j=0;j<17;j++){
   const a=2*Math.PI*j/17,d=ease((t-1)/.7)*50
   if(t<2.1)shine(160+d*Math.cos(a),65+d*Math.sin(a),2,gold)
  }
  Pixel.gem(g,150,118,2,c)
  Pixel.cat(g,35,87+Math.round(Math.sin(clock*2)),2,ok?'joy':bad?'sad':'happy',clock%5>4.8)
  for(let j=0;j<2;j++){
   const l=41+j*20
   box(l,130,21,13,ink);box(l+2,131,17,10,cream)
   for(let i=0;i<3;i++)box(l+4,133+i*3,11,1,'#af7972')
  }
  // Firefly lantern and three archive drawers.
  for(let i=0;i<3;i++){
   box(240,110+i*14,49,15,ink);box(242,112+i*14,45,11,'#9b5861')
   box(261,116+i*14,7,3,gold)
  }
  const lamp=ok?c:'#f9a348'
  disk(264,95,14, lamp+'44');box(256,85,17,25,ink);box(259,89,11,16,lamp)
  shine(264,97,4,cream)
  if(ok&&index===15&&t>.85)Pixel.gem(g,254,45+Math.round(28*(1-rise)),2,gold)
 }
 function valley(){
  for(const [i,c] of ['#88d0ee','#a9e3f2','#fff1c5','#a4cc9d','#4b9d88'].entries())box(0,26*i,320,27,c)
  disk(262,25,17,'#fff1a7')
  for(const [x,y] of [[13,16],[123,27],[206,11],[266,46]]){
   box(x,y,42,4,cream);box(x+5,y-4,29,6,cream);box(x+11,y-7,15,5,cream)
  }
  for(const [x,h] of [[45,51],[105,76],[154,53],[228,68],[296,50]]){
   for(let j=0;j<h;j++){
    box(x-j,102-h+j,j*2+1,1,j<11?'#f7f1dc':'#8098bc')
    box(x-j,102-h+j,j,1,j<14?'#e1f4ee':'#a0bace')
   }
  }
  for(let x=0;x<320;x+=7){
   const h=7+(x*19)%28
   for(let j=0;j<h;j++)box(x-j*.3,94-h+j,j*.6+1,1,x%2?'#307776':'#568e70')
  }
  box(0,92,320,78,'#61a665')
  for(let j=0;j<110;j++)box(j*19%320,92+j*17%78,3,2,j%2?'#9cc959':'#49895e')
  for(const y of [106,151]){
   box(0,y,320,10,'#695061')
   for(let j=0;j<320;j+=10)box(j,y+1,6,8,'#be885c')
   for(const a of [0,6]){box(0,y+a,320,3,ink);box(0,y+a,320,1,'#ebe1d7')}
  }
  box(270,63,44,41,ink);box(272,66,40,36,'#fee2a6')
  for(let j=0;j<16;j++)box(292-j*1.6,49+j,2+3.2*j,1,j<3?'#793a55':'#bd5352')
  box(278,84,12,19,ink);box(296,76,12,11,'#317598')
  Pixel.cat(g,277,76,1)
 }
 function train(x,y,red,t,clock){
  const color=red?'#e44f53':'#3e80c4',light=red?'#ff8b67':'#75dafa'
  for(let j=0;j<5;j++){
   const u=(clock*.83+j*.2)%1
   disk(x+23-u*20,y-29-u*15,Math.round(2+u*3),u>.7?'#fff5dc77':'#fff5dcbb')
  }
  box(x-40,y-19,32,14,ink);box(x-38,y-17,28,10,'#cd8554')
  for(let j=0;j<3;j++)box(x-36+9*j,y-16,7,7,'#f8bc69')
  box(x-9,y-9,46,5,ink);box(x-5,y-29,23,24,ink)
  box(x-3,y-27,19,19,color);box(x,y-24,12,10,ink);box(x+2,y-22,8,7,'#a8eff4')
  box(x-8,y-31,28,5,ink);box(x-6,y-30,24,2,light)
  box(x+14,y-20,21,14,ink);box(x+15,y-18,18,10,color);box(x+15,y-17,16,2,light)
  box(x+21,y-27,6,8,ink);box(x+19,y-29,10,4,ink);box(x+20,y-28,8,1,gold)
  box(x+33,y-16,4,5,gold)
  for(const dx of [-33,-16,3,15,27]){
   disk(x+dx,y-4,5,ink);disk(x+dx,y-4,3,'#938197')
   box(x+dx+2*Math.sin(t),y-4+2*Math.cos(t),2,2,cream)
  }
  box(x+3,y-5+2*Math.cos(t),24,2,'#c5ced8')
 }
 function traffic(t,clock,ok,bad){
  const pair=[4,5,7,10,11,16].includes(index)
  const stop=[13,14].includes(index)
  const color=bad||stop?pink:ok?mint:gold
  const dist=bad?73:stop?103:186
  const progress=ease((t-.15)/(index===5?2.45:1.75))
  const a=52+dist*progress
  const b=52+dist*ease((t-(index===16?1.95:.15))/1.36)
  box(253,69,4,37,ink);box(247,46,16,28,ink)
  disk(255,54,5,bad||stop?pink:'#643953')
  disk(255,66,5,ok&&!stop?mint:'#367869')
  train(a,106,true,a*.2,clock)
  if(pair)train(b,151,false,b*.2,clock)
  if(ok&&!stop&&t>1.3){
   if(index===5)tag('WhenAny',213,109,mint)
   else if(index===10)tag('count = '+(progress===1?2:1),160,66,cream)
   else if(index===11)tag('sold = 2',160,66,cream)
   else if(index===16)tag(t<1.95?'1 / 1':t<3.31?'2 / 2':'Release()',160,66,cream)
   else if(pair)tag('[10, 20]',160,66,cream)
   else shine(a+35,91,5,cream)
  }
  if(bad||stop&&ok)tag(bad?'!':'Cancel()',166,63,color)
  if(!pair){
   box(19,117,4,34,ink);box(12,116,32,14,ink);box(14,118,28,10,gold);box(20,122,16,2,ink);box(33,120,2,6,ink)
   for(let j=0;j<5;j++){
    const x=216+j*18,y=139-Math.round(ok?Math.max(0,5*Math.sin((t-j*.1)*6))*(1-ease(t/2)):0)
    box(x,y,16,12,ink);box(x+2,y+2,12,8,'#c9794e');box(x+6,y+2,4,8,gold)
   }
  }
 }
 function draw(now){
  const t=report?(motion.matches?6:Math.max(0,(now-start)/1000)):0
  const clock=motion.matches?0:now/1000,ok=report?.status==='ok',bad=report&&!ok
  g=ctx;g.drawImage(land,0,0)
  if(course==='reflection')relic(t,clock,ok,bad)
  else traffic(t,clock,ok,bad)
  if(index>=0)tag(Advanced[course].quests[index].topic,160,20,ok?mint:bad?pink:cream)
  if(!motion.matches&&last<1.2&&t>=1.2)tone(ok?[784,988]:[164])
  last=t
 }
 ctx.scale(2,2)
 ctx.imageSmoothingEnabled=false
 function frame(now){
  if(course&&!canvas.closest('[hidden]')&&!motion.matches&&now-previous>=32){
   draw(now);previous=now
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 return {
  reset(k,i){
   if(course!==k){course=k;g=land.getContext('2d');if(k==='reflection')archive();else valley()}
   index=i;report=null;last=0;draw(0)
  },
  play(r){report=r;start=performance.now();last=0;draw(start)},
  cover(target,k){
   const dest=target.getContext('2d')
   const temp=document.createElement('canvas')
   temp.width=320;temp.height=170
   const original=g,prior=index
   g=temp.getContext('2d');index=0
   if(k==='reflection'){archive();relic(0,0,false,false)}
   else {valley();train(141,106,true,0,0)}
   dest.imageSmoothingEnabled=false
   dest.drawImage(temp,0,k==='reflection'?29:13,320,112,0,0,200,70)
   g=original;index=prior
  }
 }
})()
