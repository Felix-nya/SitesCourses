// The workshop uses a static background and a small set of moving props.
const Workshop=(()=>{
 const canvas=document.querySelector('#alchemy'),screen=canvas.getContext('2d')
 const backdrop=document.createElement('canvas')
 backdrop.width=320;backdrop.height=170
 const ink='#241a35',gold='#ffd46c',cream='#fff0c1'
 const green='#64edb9',blue='#6decfb',purple='#bc94ff',pink='#ff7e9b'
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let g=backdrop.getContext('2d'),mode='bottle',index=-1,result=null,since=0,last=0,previous=0
 const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function spot(x,y,r,c){
  for(let dy=-r;dy<=r;dy++){
   const dx=Math.floor(Math.sqrt(r*r-dy*dy));box(x-dx,y+dy,2*dx+1,1,c)
  }
 }
 function sparkle(x,y,c,size=2){
  box(x-size,y,2*size+1,1,c);box(x,y-size,1,2*size+1,c);box(x,y,1,1,cream)
 }
 function bottle(x,y,r,c){
  box(x-3,y-r*2-6,7,9,ink);box(x-2,y-r*2-6,5,3,'#e58e4b')
  box(x-2,y-r*2-3,5,6,'#a5acc8')
  spot(x,y-r,r,ink);spot(x,y-r,r-1,'#9291b6');spot(x,y-r+1,r-2,c)
  box(x-2,y-r-2,2,2,cream);box(x-3,y-r,1,2,cream)
 }
 function shelf(x,y,w){
  box(x,y,w,7,ink);box(x+1,y+1,w-2,4,'#81445a');box(x+2,y+1,w-4,1,'#de8764')
  for(const a of [x+4,x+w-10]){box(a,y+6,6,5,ink);box(a+1,y+6,3,3,'#8e4860')}
 }
 function book(x,y,w,c){
  box(x,y-7,w,8,ink);box(x+1,y-6,w-2,5,c);box(x+5,y-5,w-6,3,'#f1bc86');box(x+3,y-6,1,5,gold)
 }
 function base(){
  for(let j=0;j<12;j++)for(let i=-1;i<12;i++){
   const x=i*31+j%2*16,y=j*14
   box(x,y,31,14,'#372740')
   box(x+1,y+1,30,12,['#4a3650','#523758','#493553','#513553'][(i*3+j*5+12)%4])
   box(x+1,y+1,29,1,'#674764')
  }
  for(const x of [0,80,229,310]){
   box(x,0,10,140,ink);box(x+2,0,6,140,'#723a4a');box(x+3,0,2,140,'#ab6156')
   box(x,77,10,7,ink);box(x+2,79,6,2,gold)
  }
  for(const [r,c] of [[51,ink],[48,'#995c62'],[45,'#402846'],[41,'#292549']]){
   spot(159,52,r,c);box(159-r,52,2*r+1,56,c)
  }
  for(let y=13;y<=101;y++){
   const width=y<52?Math.floor(Math.sqrt(39*39-(y-52)**2)):39
   box(159-width,y,width*2+1,1,['#3d3c86','#5557b1','#7172ca','#a687dc','#d28cc4'][Math.floor((y-13)/18)])
  }
  spot(177,38,10,cream);spot(181,35,8,'#5557b1')
  for(let j=0;j<28;j++){
   const x=127+(j*13)%65,y=28+j*17%44
   if((x-177)**2+(y-38)**2>155)box(x,y,1,1,cream)
  }
  for(let i=0;i<9;i++){
   const x=120+9*i,h=12+i*13%25
   box(x,101-h,9,h,'#4e437a')
   for(let j=0;j<4;j++)box(x+j,99-h-j*2,9-2*j,2,'#382951')
   box(x+2,103-h,2,3,gold)
  }
  for(const x of [129,157,184])box(x,x===157?12:24,4,x===157?90:78,'#402844')
  box(119,52,81,4,'#402844');box(115,100,89,6,ink);box(116,101,87,2,'#cb745b')
  for(const y of [41,79]){
   shelf(11,y,67);shelf(241,y,67)
   for(let i=0;i<5;i++){
    const x=(y===41?248:18)+i*11,h=13+i*11%18
    box(x,y-h,10,h,ink);box(x+1,y-h+1,8,h-1,['#9d4559','#4f7c88','#7f5695','#b16946','#518c70'][i])
    box(x+2,y-h+3,6,2,gold);box(x+2,y-5,6,1,gold)
   }
   for(let i=0;i<4;i++)bottle((y===41?21:251)+i*15,y-1,i%2?7:5,[green,purple,pink,blue][i])
  }
  for(let i=0;i<8;i++){
   const x=i*43-5
   box(x,0,2,8+i%3*3,ink)
   for(let j=0;j<3;j++)box(x-j*2,3+j*4,5+j*2,4,j%2?'#37605b':'#548661')
  }
  box(0,128,320,42,ink)
  for(let y=130;y<170;y+=10){
   box(0,y,320,9,y===130?'#a45648':'#704050')
   box(0,y,320,1,y===130?'#ffb35a':'#ab5550')
   for(let i=0;i<12;i++)box((y*7+i*53)%319,y+4,12,1,'#522e47')
  }
  book(19,128,69,'#7b4090');book(24,121,68,'#41897e');book(17,114,74,'#ce5b46')
  for(const x of [98,217]){
   box(x-4,103,9,26,ink);box(x-3,104,7,22,'#f8bc69');box(x-2,104,2,14,cream)
   box(x-6,125,13,4,'#b27648')
  }
  book(253,128,55,'#41897e');book(247,121,57,'#ac4752')
  bottle(282,113,11,green);bottle(300,116,7,purple)
  g=screen;g.scale(2,2);g.imageSmoothingEnabled=false
 }
 function text(s,x,y,c=cream,size=9){
  g.font='bold '+size+'px Consolas, monospace';g.textAlign='center'
  g.fillStyle=c;g.fillText(s,x,y)
 }
 function tag(s,x,y,c=cream){
  const w=Math.min(204,Math.max(40,8+6*s.length))
  box(x-w/2-1,y-11,w+2,17,ink);box(x-w/2,y-10,w,15,'#433153')
  text(s,x,y,c)
 }
 function cat(clock,face,u){
  const bob=Math.round(Math.sin(clock*2)*.7)-Math.round(u*3)
  for(let j=0;j<15;j++){
   const x=72+j*1.6+Math.sin(clock*3+j/6)*3
   const y=103-j*j*.1
   box(x,y,6,6,ink);box(x+1,y+1,4,4,j<11?'#f68c3c':cream)
  }
  Pixel.cat(g,31,58+bob,2,face,Math.sin(clock*2.35)>.992)
  box(24,65+bob,59,5,ink);box(26,65+bob,55,3,'#9166d5')
  for(let j=0;j<19;j++){
   const x=60-j,y=29+j*2+bob
   box(x,y,j*2+1,2,ink);box(x+2,y+1,Math.max(1,j*2-3),2,'#7455b1')
   box(x+3,y+1,Math.floor(j*.5),2,'#9b69df')
  }
  box(41,59+bob,37,5,ink);box(42,60+bob,35,3,gold)
  sparkle(60,49+bob,gold,4)
 }
 function cauldron(t,clock,ok,bad){
  const liquid=bad?pink:ok?[green,blue,purple,gold][index%4]:'#8381c2'
  const h=ok?Math.round(ease(t-.45)*8):0
  for(const x of [133,176]){box(x,114,10,16,ink);box(x+2,117,6,10,'#776399')}
  if(ok||mode==='burner'){
   for(let i=0;i<9;i++){
    const height=5+Math.round((ok?7:2)*(1+Math.sin(clock*10+i*3)))
    box(138+i*5,130-height,4,height,ok?'#ff884a':'#89668e')
    if(ok)box(139+i*5,128-Math.round(height*.4),2,Math.round(height*.4),gold)
   }
  }
  for(let j=0;j<32;j++){
   const w=Math.floor(Math.sqrt(1200-(j+2)**2))
   box(159-w,92+j,w*2,1,ink)
   box(162-w,92+j,w*2-6,1,'#493864')
   box(165-w,92+j,Math.max(2,w/4|0),1,'#745e8c')
  }
  box(121,85,76,11,ink);box(123,87,72,6,'#786298')
  box(124,88-h,70,3+h,liquid)
  for(let i=0;i<17;i++){
   const x=125+i*4
   box(x,87-h+Math.sin(clock*3+i*1.4)*1.3,4,3,liquid)
   if(i%4===0)box(x,87-h+Math.sin(clock*3+i*1.4)*1.3,3,1,cream)
  }
  Pixel.gem(g,149,100,2,liquid)
  for(let i=0;i<6;i++){
   const u=(clock*.52+i*.21)%1
   const x=136+i*9+Math.sin(u*6+i)*4,y=85-h-u*27
   spot(x,y,1+(i%2),liquid)
   if(i%2)box(x,y-1,1,1,cream)
  }
 }
 function instrument(t,clock,ok,bad){
  const u=ease((t-.18)/1.15),color=ok?green:bad?pink:purple
  if(index===4||index===8||index===10){
   box(231,118,39,12,ink);box(234,120,33,5,'#bc8166')
   box(241,121,19,3,color)
   const y=95-12*u+2*Math.sin(clock*3)
   if(index===4)Pixel.gem(g,235,Math.round(y),3,ok?gold:color)
   else{
    spot(250,y+8,15,ink);spot(250,y+8,13,'#523d8f')
    spot(248,y+6,10,'#343270');spot(243,y+2,2,cream)
   }
   for(let j=0;j<20;j++){
    const a=clock*(j%2?1:-1)+j*2.35,r=5+j*.35+u*(8+j%8)
    const x=250+Math.sin(a)*r,dy=y+8+Math.cos(a)*r
    if(index!==4||ok)sparkle(x,dy,ok?gold:color,j%4?1:2)
   }
   if(index===10&&ok)for(let j=0;j<30;j++)sparkle(110+j*39%94,14+j*37%62,cream,1)
  }else if(index===5||index===12){
   box(243,79,14,42,ink);box(245,81,10,37,cream)
   spot(250,119,10,ink);spot(250,119,8,cream)
   const c=index===5?blue:'#ee624e',h=19+(index===5?-14:15)*u
   spot(250,119,6,c);box(248,116-h,4,h,c)
   for(let j=0;j<7;j++)box(257,84+5*j,j%2?3:6,2,gold)
   if(ok&&index===5)for(let j=0;j<14;j++)sparkle(119+j*17%81,43+(clock*18+j*7)%45,blue,2)
  }else if(index===7){
   box(230,81,40,49,ink);box(233,84,34,41,'#827bb5')
   const h=Math.round(u*37)
   box(233,125-h,34,h,blue);box(233,124-h,34,2,cream)
   for(let j=0;j<8;j++)box(233,87+5*j,j%2?4:8,1,ink)
   if(h)for(let j=0;j<8;j++)box(245+j*7%20,123-(clock*13+j*7)%h,2,2,cream)
   box(234,127,33,2,color)
  }else if(index===9){
   box(233,121,34,9,ink);box(235,123,30,4,'#db8763')
   spot(250,104,22,ink);spot(250,104,19,gold);spot(250,104,17,cream)
   for(let j=0;j<12;j++)box(249+14*Math.sin(j*Math.PI/6),103-14*Math.cos(j*Math.PI/6),2,2,ink)
   for(const [a,l,c] of [[u*16,13,'#974365'],[u*1.34,8,ink]]){
    for(let j=0;j<=l;j++)box(249+j*Math.sin(a),103-j*Math.cos(a),2,2,c)
   }
   spot(250,104,2,ink)
  }else{
   box(232,84,38,45,ink);box(234,86,34,41,'#9d5e50')
   spot(251,101,14,ink);spot(251,101,12,cream)
   const angle=2.69-(ok?2.16:bad?.26:.67)*u
   if(ok&&index===15)text('∅',251,105,ink,12)
   else for(let j=0;j<11;j++)box(251+Math.cos(angle)*j,102-Math.sin(angle)*j,2,2,'#a53b53')
   box(239,119,24,4,color)
  }
 }
 function paint(now){
  const clock=motion.matches?0:now/1000
  const t=result?(motion.matches?5:Math.max(0,(now-since)/1000)):0
  const ok=result?.status==='ok',bad=result&&!ok
  g.drawImage(backdrop,0,0)
  for(const x of [98,217]){
   const y=99+Math.sin(clock*7+x)
   spot(x,y,3,'#f5903b');box(x-1,y-6,3,6,gold);box(x,y-3,1,5,cream)
  }
  cat(clock,ok?'joy':bad?'sad':'happy',t<1.6?Math.sin(t*7):0)
  const shake=bad&&t<.5?Math.sin(t*45)*3:0
  g.save();g.translate(Math.round(shake),0)
  cauldron(t,clock,ok,bad)
  if(mode==='bottle'){
   const u=ease(t/.45)-ease((t-1)/.4)
   g.save();g.translate(238-55*u,111-57*u);g.rotate(-2.2*u)
   bottle(0,0,8,bad?pink:blue);g.restore()
   if(ok){
    const count=index===0?12:5
    for(let i=0;i<count;i++){
     const pos=(t-.32-.72*i/count)/.35
     if(pos>=0&&pos<=1)spot(167-9*pos,56+25*pos*pos,2,blue)
    }
    if(index===16)result.result.value.split(', ').forEach((v,j)=>{
     const x=124+j*35,y=62-8*ease((t-j*.48)/.7)
     bottle(x,y,6,[pink,green,gold][j]);text(v,x,y+9,cream,8)
    })
   }
  }else if(mode==='meter'||index===12){
   instrument(t,clock,ok,bad)
  }else if(mode==='label'||mode==='seal'){
   box(232,92,37,38,ink);box(234,94,33,34,'#ba7458');box(237,101,27,5,ink)
   box(240,103,21,Math.round(6+14*ease(t)),cream)
   if(ok&&t>1){
    const value=String(result.result.value)
    text(value.length>5?'OK':value,251,116,'#31654b',7)
    if(index===13||index===17){
     for(let j=0;j<5;j++){
      const y=121-j*4-43*(1-ease((t-1-.14*j)/.55))
      box(276,y,17,6,ink);box(278,y+1,13,4,'#d7803f');box(278,y+1,13,2,gold)
     }
    }
   }
  }
  if(result&&t>.75){
   const label=result.result
   const raw=String(label.value)
   const value=(label.type==='var'?label.inferred:label.type)+' = '+(raw.length>22?raw.slice(0,20)+'…':raw)
   tag(value,159,35,ok?green:pink)
   for(let i=0;i<14;i++){
    const u=((t-.75)*.63+.04*i)%1
    if(t<2.8)sparkle(160+Math.sin(i*7)*u*97,87-u*82+21*u*u,ok?gold:pink,i%3+1)
   }
  }
  g.restore()
  if(ok&&t>1.3&&last<1.3&&!motion.matches)tone([880,1175])
  last=t
 }
 base()
 function frame(now){
  if(!canvas.hidden&&!canvas.closest('[hidden]')&&!motion.matches&&(result&&last<3||now-previous>=35)){
   previous=now;paint(now)
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 return {
  reset(i){index=i;mode=typeCampaign.quests[Math.max(i,0)].station;result=null;last=0;paint(0)},
  play(report){since=performance.now();last=0;result=report;paint(since)}
 }
})()
