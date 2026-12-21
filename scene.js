const stage=(()=>{
 const canvas=document.querySelector('#battle'),ctx=canvas.getContext('2d')
 const backdrop=document.createElement('canvas')
 backdrop.width=320;backdrop.height=170
 let scene="",questIndex=-1,pen=ctx,level=-1,party=[],start=null,last=-1,night=false
 const ink='#242039',gold='#ffd46b',white='#fff7d9'
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x))
 const ease=x=>clamp(x)**2*(3-2*clamp(x))
 const mix=(a,b,k)=>Math.round(a+(b-a)*ease(k))
 function r(x,y,w,h,c){
  pen.fillStyle=c;pen.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
 }
 function disc(x,y,radius,c){
  for(let i=-radius;i<=radius;i++){
   const w=Math.floor(Math.sqrt(radius*radius-i*i))
   r(x-w,y+i,w*2+1,1,c)
  }
 }
 function line(x,y,a,b,c,w=1){
  const n=Math.max(Math.abs(x-a),Math.abs(y-b),1)
  for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)
 }
 function star(x,y,c,size=2){
  r(x-size,y,2*size+1,1,c);r(x,y-size,1,2*size+1,c);r(x,y,1,1,white)
 }
 function tower(x,y,s){
  const wall=night?'#9186bc':'#f1d7b6',shade=night?'#514c86':'#b58f98'
  r(x-s,y,2*s,106-y,shade);r(x-s,y,s+3,106-y,wall)
  r(x-s,y,2*s,3,'#554570')
  for(let j=y+8;j<98;j+=14){
   r(x-2,j,4,7,ink);r(x-1,j+1,2,5,gold)
   r(x-s+1,j+7,4,2,shade)
  }
  r(x,y-2*s-10,1,13,ink);r(x+1,y-2*s-10,10,5,'#da4057');r(x+8,y-2*s-9,6,5,'#a33860')
  for(let j=0;j<=s+2;j++){
   r(x-j,y-2*(s+2-j),j*2+1,2,'#483967')
   r(x-j,y-2*(s+2-j),j,2,night?'#7068c5':'#8055aa')
   if(j>2)r(x-j+1,y-2*(s+2-j),2,1,'#c38cca')
  }
 }
 function tree(x,y,h,a,b){
  r(x-2,y-h+5,4,h,'#4e3950')
  for(let i=0;i<4;i++){
   let size=Math.floor(h*(.16+i*.035))
   for(let j=0;j<size;j++){
    const top=y-h+Math.round(i*h*.16+j*1.5)
    r(x-j,top,j*2+1,2,a);r(x-j,top,j,2,b)
   }
  }
 }
 function landscape(){
  pen=backdrop.getContext('2d')
  let seed=105+Math.max(0,questIndex)*17
  const rand=n=>(seed=seed*16807%2147483647)%n
  night=level===2||scene==="signal"||scene==="links"
  const dusk=level===3||scene==="groups"||scene==="march"&&questIndex%2===1
  const colors=night?['#252350','#393477','#544993','#8374ba','#db9cb0']:dusk?['#805a99','#c67994','#fa9879','#ffc077','#ffdb95']:['#5ca5e3','#72bbef','#8bcef6','#a5dffc','#d3effc']
  colors.forEach((c,j)=>r(0,j*20,320,24,c))
  disc(244,30,15,night?'#fff5cd':'#fff4bc')
  if(night){
   disc(250,26,12,colors[1])
   for(let i=0;i<52;i++)r(rand(320),rand(68),1,1,white)
  }else{
   for(let [x,y] of [[4,34],[73,19],[182,42],[263,30],[48,52]]){
    const c=dusk?'#ffcd94':'#f4fcff'
    r(x,y,53,4,c);r(x+7,y-5,33,6,c);r(x+13,y-10,13,6,c)
    r(x+4,y+4,42,2,dusk?'#fa9879':'#c3e6ff')
   }
  }
  for(const [x,y] of [[36,32],[85,48],[210,42],[280,26]]){
   for(let j=0;j<90-y;j++){
    let w=Math.round(j*1.2)
    r(x-w,y+j,w*2+1,1,night?'#494176':dusk?'#a36780':'#7597c8')
    r(x-w,y+j,w+Math.floor(j/3),1,night?'#62548c':dusk?'#c88089':'#9dbce2')
    if(j<14){
     const n=j<8?w:Math.floor(w*(14-j)/6)
     r(x-w,y+j,n,1,night?'#998dc2':'#eefaff');r(x+w-n,y+j,n,1,night?'#7469aa':'#cadcf7')
    }
   }
  }
  for(let x=0;x<320;x++)r(x,75+8*Math.sin(x/24)+2*Math.cos(x/6),1,40,night?'#333961':dusk?'#735379':'#568e9b')
  if(level!==1&&level!==3){
   tower(160,night?40:43,11)
   r(130,70,60,35,night?'#615b93':'#c3999e')
   for(let x=130;x<190;x+=7)r(x,66,4,5,night?'#706ba2':'#dcb5a8')
   tower(133,60,8);tower(187,60,8)
   disc(160,88,10,ink);r(150,88,21,17,ink)
   r(152,88,17,17,'#724252')
   for(let j=0;j<5;j++)r(152+4*j,88,1,17,ink)
   r(152,92,17,2,'#b67c56')
  }
  for(let j=0;j<2;j++)for(let x=0;x<320;x+=9+rand(8)){
   if(Math.abs(x-160)<(level===1?10:38))continue
   const h=20+rand(19)+Math.max(0,Math.abs(x-160)-105)*.8
   tree(x,102+j*6,Math.round(h),night?'#282d52':j?'#214858':'#307075',night?'#46416b':j?'#367461':'#539c79')
  }
  r(0,105,320,65,night?'#4b5078':dusk?'#a56c61':'#93bc60')
  r(0,112,320,58,night?'#393c63':dusk?'#865559':'#5e984f')
  for(let y=0;y<65;y++){
   let w=10+y*y*.34
   r(160-w,105+y,w*2,1,night?'#82709a':dusk?'#ea996d':'#ecc086')
  }
  for(let i=0;i<240;i++){
   let x=rand(320),y=rand(65)
   const road=Math.abs(x-160)<10+y*y*.34
   r(x,105+y,rand(4)+2,1,road?(night?'#685884':'#cb905d'):(night?'#736390':'#accf65'))
  }
  r(0,159,320,11,night?'#2d3158':'#387350')
  for(let x=0;x<320;x+=2){
   const h=rand(7)+2
   r(x,162-h,2,h,night?'#565389':'#6aa04b')
   if(rand(9)===0)star(x,162-h,rand(2)?gold:'#ff9c93',1)
  }
  pen=ctx
 }
 const palettes=[['#ed6553','#983853'],['#ac80fa','#644299'],['#80c966','#2d7350'],['#66bafa','#37518b'],['#f9b548','#b75b3f'],['#fc88ba','#a73f74'],['#53d4c7','#287483']]
 const body=[
 '   kkkkk   ',
 '  khhhddk  ',
 ' khhwhhhdk ',
 ' khhhhhddk ',
 ' kddkkkkkk ',
 ' ksksssssk ',
 ' ksskssksk ',
 '  ksssssk  ',
 ' kkddddkkk ',
 'khkhhhhdkkk',
 'kdkhyyhdkdk',
 'kskddddkksk',
 ' kkkkkkkkk ',
 '  kddkddk  ',
 '  kkk kkk  ']
 function hero(x,y,job,index,walk=0,attack=0){
  x=Math.round(x);y=Math.round(y)
  const [h,d]=job==='Bandit'?['#61556c','#38304a']:palettes[(index+Math.max(0,questIndex)*2)%7]
  const colors={k:ink,h,d,s:index%3===2?'#d99263':'#ffce94',w:white,y:gold}
  r(x-12,y-1,24,3,'#432e4766')
  const top=y-30-Math.abs(Math.round(walk*2))
  body.forEach((row,j)=>[...row].forEach((v,a)=>{
   if(v!==' ')r(x-11+a*2+(j>=13?Math.round(walk*(a<5?2:-2)):0),top+j*2,2,2,colors[v])
  }))
  if(job==='Mage'){
   for(let j=0;j<9;j++){
    r(x-j+2,top-9+2*j,2*j+1,2,d);r(x-j+2,top-9+2*j,j,2,h)
   }
   r(x-15,top+6,30,3,ink);r(x-13,top+5,26,2,h);star(x,top+2,gold)
   r(x+11,top+9,3,21,'#78443d');disc(x+12,top+7,4,ink);disc(x+12,top+7,3,'#62f4ff');r(x+11,top+5,2,2,white)
  }else if(job==='Warrior'){
   r(x-11,top+4,22,4,'#adb9d6');r(x-10,top+4,10,2,white)
   r(x-14,top+16,11,12,ink);r(x-12,top+18,7,8,h);star(x-9,top+21,gold)
   let a=attack*1.85
   const endX=x+10+Math.sin(a)*18,endY=top+20-Math.cos(a)*18
   line(x+10,top+20,endX,endY,ink,4);line(x+11,top+21,endX+1,endY+1,'#ebfbff',2)
   r(x+8,top+19,8,3,gold)
  }else if(job==='Archer'){
   line(x+12,top+9,x+17,top+17,'#733a31',2);line(x+17,top+17,x+12,top+26,'#733a31',2)
   r(x+12,top+10,1,16,white);line(x-6,top+5,x-11,top-3,gold,2)
  }else{r(x-9,top+14,18,3,'#a92345');r(x-11,top+7,22,3,'#a92345')}
 }

 // Integer sprites on a doubled grid allow half-pixel translation without filtering.
 canvas.width=640;canvas.height=340
 ctx.scale(2,2);ctx.imageSmoothingEnabled=false
 const origin=j=>320*(j+.5)/party.length
 const spread=(j,count)=>160+(j-(count-1)/2)*Math.min(56,312/Math.max(1,count))
 function label(text,x,y,color=white){
  ctx.save()
  ctx.font='bold 9px Consolas, monospace';ctx.textAlign='center'
  const width=Math.ceil(ctx.measureText(text).width)+6
  r(x-width/2,y-9,width,12,'#201e37e8')
  ctx.fillStyle=color;ctx.fillText(text,Math.round(x),Math.round(y))
  ctx.restore()
 }
 function burst(x,y,age,c){
  if(age<0||age>.55)return
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6,dist=(10+4*(k%3))*ease(age*2)
   r(x+Math.cos(a)*dist,y+Math.sin(a)*dist+age*age*26,age<.3?2:1,2,k%2?white:c)
  }
 }
 function failMark(x,y,missing=false){
  disc(x,y,5,ink)
  const c=missing?'#ffe786':'#ff8294'
  if(missing){
   r(x-1,y-3,2,4,c);r(x-1,y+2,2,1,c)
  }else{
   line(x-2,y-2,x+1,y+1,c,2);line(x-2,y+1,x+1,y-2,c,2)
  }
 }
 // Failed selections travel out and back. No victory scene can run during a failure.
 function failedAttempt(t,clock){
  const {extra,missing}=api.failure
  const ids=api.selected
  const clash=scene==='duel',spell=scene==='magic'
  const focus=extra.length||missing.length?extra:ids
  const impact=1.38,back=ease((t-1.6)/.89)
  const move=ease(t/.84)*(1-back)
  const hit=Math.sin(Math.PI*clamp((t-impact)/.4))
  const red='#ff6965'
  if(clash){
   const dash=ids.length?ease((t-1.12)/.26)-ease((t-1.5)/.42):0
   const bx=252-22*dash
   ctx.save();ctx.translate(bx,106);ctx.scale(-1,1)
   hero(0,0,'Bandit',0,dash);ctx.restore()
   r(bx-14,66,28,5,ink);r(bx-13,67,26,3,red)
   if(dash>0){
    line(bx-7,97,bx-11-17*dash,82+15*dash,ink,4)
    line(bx-7,97,bx-11-17*dash,82+15*dash,white,2)
   }
  }else if(spell){
   r(146,102,28,5,ink);r(150,107,20,7,'#61507a')
   r(148,99,24,4,gold);r(159,98,2,6,'#a74654')
   if(t<impact)star(160,94-move*25,'#78f8ff',5)
   burst(160,69,t-impact,red)
   if(t>impact)failMark(160,83)
  }else{
   const dy=6*Math.sin(Math.PI*clamp(t/1.1))
   r(121,85-dy,78,5,ink)
   r(123,86-dy,74,2,red)
   if(t>1.1)failMark(160,73)
   burst(160,83,t-impact,red)
  }
  const sprites=party.map((h,j)=>{
   let x=origin(j),y=150,speed=0
   const pos=ids.indexOf(j),wrong=focus.includes(j)
   if(pos>=0){
    let target=spread(pos,ids.length)
    if(clash)target=205-39*(ids.length-pos-1)
    if(spell)target+=target>160?18:-18
    x+=(target-x)*move
    y-=move*(clash?44:38)
    if(wrong){x-=hit*10;y-=hit*7}
    speed=move>0&&move<1?Math.sin(t*23):0
   }
   return {x,y,j,h,speed,wrong}
  }).sort((a,b)=>a.y-b.y)
  for(const {x,y,h,j,speed,wrong} of sprites){
   ctx.save()
   ctx.translate(x,y+Math.sin(clock*3+j)*.5)
   if(wrong)ctx.rotate(-.16*hit)
   hero(0,0,h.Class,j,speed)
   if(wrong&&clash&&h.Class==='Mage'&&t>.82&&t<impact){
    const u=clamp((t-.82)/.56)
    star(13+(226-x-13)*u,-19-Math.sin(u*Math.PI)*8,'#68ebf7',3)
   }
   if(wrong)burst(4,-17,t-impact,red)
   if(t>impact&&wrong)failMark(0,-46)
   if(missing.includes(j)&&t>1.9)failMark(0,-46,true)
   ctx.restore()
  }
  if(!motion.matches&&last<impact&&t>=impact)tone([174,130,98])
  last=t
 }
 // Projection and aggregate results no longer contain the source Hero objects.
 function contributors(i,heroes){
  const tests={
   3:()=>true,6:h=>h.Class==='Warrior'||h.Class==='Archer',
   16:h=>h.Class==='Archer',19:h=>h.Class==='Warrior',
   22:h=>h.Class==='Mage'&&h.Mana>=70,23:h=>h.Level<8,24:h=>h.Name==='Mira'
  }
  return tests[i]?heroes.flatMap((h,j)=>tests[i](h)?[j]:[]):null
 }
 function supply(t,ids){
  ids.forEach((j,n)=>{
   const age=t-.38*n,travel=ease(age/.95)
   if(age<=0)return
   const x=mix(160,origin(j),travel),y=mix(55,92,travel)-25*Math.sin(travel*Math.PI)
   if(questIndex===5){
    disc(x,y,8,ink);disc(x,y,6,'#89e9f0')
    r(x-5,y,11,4,'#8147e7');r(x-3,y-12,7,9,ink)
    r(x-2,y-9,5,6,'#9bfcff');r(x-3,y-12,7,3,'#cb7349');r(x-4,y-4,2,3,white)
    if(age>1)label(party[j].Mana+' MP',x,73,'#96fcff')
   }else{
    for(let d=-1;d<=1;d++){
     const off=d*5
     line(x+d*2,y+7,x+off,y-12,ink,3)
     line(x+d*2+1,y+7,x+off+1,y-12,'#e1a455',1)
     r(x+off-1,y-12,5,4,'#e66c5b')
    }
    r(x-6,y-2,14,14,ink);r(x-4,y,10,10,'#b26a4d');r(x-4,y+2,10,2,gold)
   }
   burst(x,y,age-.9,'#9cffee')
  })
 }
 function forge(t,ids){
  r(130,100,60,8,ink);r(136,102,48,4,'#9b87b4')
  r(141,88,38,12,'#59466e');r(131,81,58,8,ink);r(133,83,54,3,'#acb8d5')
  const swing=ids.reduce((sum,_,j)=>sum+ease((t-1-.55*j)/.24)-ease((t-1.24-.55*j)/.29),0)
  ctx.save();ctx.translate(191,73);ctx.rotate(-.97+swing*1.12)
  r(-32,-2,34,5,ink);r(-29,-1,30,3,'#d58448')
  r(-38,-10,17,20,ink);r(-36,-8,13,16,'#9a9dc2');r(-34,-8,3,15,white)
  ctx.restore()
  ids.forEach((j,n)=>{
   const age=t-1.24-.55*n
   burst(160,80,age,'#ffb84f')
   if(age>=0){
    const u=ease(age/.65),x=mix(160,origin(j),u)
    label(String(party[j].Power),x,76+u*18-20*Math.sin(u*Math.PI),gold)
   }
  })
 }
 function celebration(t,clock){
  for(const [x,y,delay] of [[62,46,0],[254,43,.32],[165,26,.59]]){
   const u=(t-1.73-delay)%2
   if(u<0)continue
   if(u<.28)star(x,mix(99,y,u/.28),gold,2)
   else{
    for(let i=0;i<17;i++){
     const a=i*2*Math.PI/17,d=(20+i%3*5)*ease((u-.28)/.68)
     if(u<1.1+i%4*.11)star(x+d*Math.cos(a),y+d*Math.sin(a)+8*(u-.3)**2,[white,gold,'#a1faff'][i%3],1)
    }
   }
  }
  for(let i=0;i<28;i++)r((i*71+Math.sin(clock*4+i)*7)%320,(i*37+clock*35)%150,2,3,[gold,'#f993c4','#82f3ff'][i%3])
 }
 function paint(now){
  if(!party.length)return
  const playing=start!==null,t=playing?(motion.matches?8:Math.max(0,(now-start)/1000)):0
  const clock=motion.matches?0:now/1000
  const ids=api.selected
  ctx.drawImage(backdrop,0,0)
  if(night)for(let k=0;k<6;k++)star(16+53*k,14+(k%2)*19,white,1+Math.round(Math.sin(clock*3+k)))
  for(let k=0;k<14;k++){
   const x=(k*43+clock*(3+k%4))%330
   r(x,46+(k*31)%60+4*Math.sin(clock+k),2,1,night?'#ffe89a':'#fffad085')
  }
  if(playing&&api.failure){failedAttempt(t,clock);return}
  if(scene==='gate'&&playing&&questIndex!==6){
   const open=mix(0,17,t/.7)
   r(152,88,17,open,gold)
   for(let j=0;j<open;j+=4)r(152,88+j,17,1,white)
   if(t>1.2)for(let k=0;k<9;k++)star(120+k*10,74+Math.cos(clock*3+k)*6,gold,2)
  }
  if(questIndex===6)forge(t,ids)
  if(playing&&(questIndex===5||questIndex===16))supply(t,ids)
  if(playing&&questIndex===42&&t>1.73)celebration(t,clock)
  const attacks=[1.42,2.25]
  if(scene==='duel'){
   const recoil=attacks.reduce((d,hit)=>d+Math.sin(Math.PI*clamp((t-hit)/.37))*7,0)
   if(t<2.65){
    ctx.save()
    ctx.translate(247+recoil,113)
    ctx.scale(-1,1);ctx.rotate(-recoil*.022)
    hero(0,0,'Bandit',0);ctx.restore()
    r(232,73,28,5,ink);r(233,74,t<1.42?26:t<2.25?13:0,3,'#f95858')
   }else{
    disc(246,107,5,'#cc843f');disc(246,106,4,gold);star(246,105,white)
   }
   for(const hit of attacks){
    const age=t-hit
    if(age>=-.15&&age<.12)for(let n=0;n<10;n++){
     const a=clamp((age+.15)*5)*2-.6-.075*n
     r(223+18*Math.sin(a),105-18*Math.cos(a),2,2,n<4?white:'#fff3ae80')
    }
    burst(238,99,age,gold)
   }
  }
  if(scene==='magic'){
   r(146,102,28,5,ink);r(150,107,20,7,'#61507a')
   r(148,99,24,4,gold);r(159,98,2,6,'#a74654')
   for(let j=0;j<10;j++)r(149+j*2,96-Math.abs(5-j)*.5,2,5,white)
   if(playing&&t>1){
    const y=mix(91,48,(t-1)/2)
    for(let i=0;i<18;i++){
     const a=clock*2+i*Math.PI/9
     star(160+Math.cos(a)*25,y+Math.sin(a)*11,'#83ecff',i%3?1:3)
    }
    for(const dir of [-1,1])for(let n=0;n<15;n++){
     const f=(t*1.1+n/15)%1
     r(160+dir*(1-f)*38,91+(y-91)*f-14*Math.sin(Math.PI*f),1,2,'#b7fbff')
    }
    star(160,y,gold,7);burst(160,y,t-2.8,white)
   }
  }
  if(scene==='beacon')for(let [n,i] of [0,2,4].entries()){
   const x=origin(i)+19
   r(x-3,93,6,20,'#664051');r(x-7,91,14,5,ink)
   if(t>1+n*.55){
    disc(x,86,6,'#ff762e');disc(x,85,4,gold);star(x,81+Math.sin(clock*6),white,3)
    burst(x,84,t-1-n*.55,gold)
   }
  }
  if(scene==='podium'&&playing){
   if(!ids.length)label('null',160,78,gold)
   ids.forEach((id,j)=>{
    const x=spread(j,ids.length)
    r(x-17,110+j*5,35,12-j*5,j?'#75839e':'#b57644')
    r(x-17,110+j*5,35,3,j?'#d7e5fa':gold)
   })
  }
  if((scene==='signal'||scene==='energy')&&![5,16].includes(questIndex)){
   const color=t<1?'#73dbff':api.value===false?'#ff8f87':'#90ffcd'
   const y=65+Math.sin(clock*3)*2
   for(let j=-12;j<=12;j++){
    const w=Math.round((12-Math.abs(j))*.76)
    r(160-w,y+j,w*2+1,1,'#433967');r(161-w,y+j,w,1,color)
   }
   star(163,y-2,white,2)
   if(playing){
    const sources=ids.length?ids:party.map((_,j)=>j)
    sources.forEach((id,j)=>{
     const u=clamp((t-.1*j)/1.1)
     if(u>0&&u<1)star(mix(origin(id),160,u),mix(119,y,u)-Math.sin(u*Math.PI)*30,color,3)
    })
    burst(160,y,t-1.6,color)
    if(t>1.6){
     const result=api.value
     if(!Array.isArray(result))label(typeof result==='number'?String(+result.toFixed(3)):String(result),160,40,color)
     else if(result.every(n=>typeof n==='number'))result.forEach((n,j)=>label(String(n),origin(j),92,color))
    }
   }
  }
  const grouped=scene==='groups',groupKey=questIndex===13?'Level':'Class'
  const keys=grouped?[...new Set(party.map(h=>h[groupKey]))]:[]
  const formation=grouped?keys.flatMap(key=>party.map((h,j)=>h[groupKey]===key?j:-1).filter(j=>j>=0)):ids
  if(playing&&grouped&&t>1.8){
   let offset=0
   keys.forEach((k,j)=>{
    const count=party.filter(h=>h[groupKey]===k).length,color=palettes[j][0]
    const x=origin(offset),width=origin(offset+count-1)-x+34
    r(x-17,138,width,3,color)
    label(k+' ×'+count,x-17+width/2,80,white);offset+=count
   })
  }
  if(playing&&scene==='links'){
   const links=env.guilds?party.map(h=>env.guilds.find(g=>g.Id===h.GuildId)?.Name):party.map(h=>env.reserve.includes(h.Name)?'✓':'–')
   links.forEach((k,j)=>{
    if(!k||questIndex===15&&!ids.includes(j))return
    const x=origin(j),a=ease((t-j*.12)/.65)
    if(a>0){
     line(x,101,x,101-a*35,'#c9b5ff')
     star(x,101-a*35,gold)
     if(a===1)label(k,x,58)
    }
   })
   if(t>1.7&&env.reserve)label(api.value.join('  '),160,23,gold)
  }
  const positions=party.map((h,j)=>{
   const rank=formation.indexOf(j),home=origin(j)
   let x=home,y=150,walk=0,attack=0,fade=1
   if(playing&&rank>=0){
    let u=t,tx=x,ty=150
    if(scene==='gate'&&questIndex!==6){u-=rank*.39;tx=160;ty=103;fade=1-ease((u-.82)/.18)}
    if(questIndex===6){u-=rank*.55;ty=140}
    if(scene==='duel'){
     tx=215;ty=113
     for(const hit of attacks){
      const k=ease((t-hit+.22)/.22)-ease((t-hit)/.26)
      attack+=k;tx+=k*7
     }
    }
    if(scene==='magic'){tx=119+rank*82;ty=115}
    if(scene==='beacon'){u-=rank*.55;ty=131}
    if(scene==='podium'){tx=spread(rank,ids.length);ty=110+5*rank}
    if(scene==='march'||grouped){
     u=(t-j*.07)/1.23;tx=spread(rank,formation.length);ty=grouped?135:formation.length<party.length?106:128
     if(grouped)tx=origin(rank)
    }
    if(scene==='energy'||scene==='links')ty=144
    x=home+(tx-home)*ease(u);y+= (ty-y)*ease(u)
    if(u>0&&u<1){
     walk=Math.sin(u*19)
     if(grouped||scene==='march')y-=Math.sin(u*Math.PI)*(j%2?34:10)
    }
    if(scene==='podium'&&rank===0&&t>1){
     const cy=y-44-Math.round(Math.sin(clock*3))
     r(x-8,cy,16,6,gold)
     for(let k=-1;k<=1;k++)r(x+6*k-1,cy-4,3,6,gold)
     burst(x,cy,t-1,white)
    }
   }else if(rank>=0)y-=5
   return {x,y,j,h,attack,walk,fade,rank}
  }).sort((a,b)=>a.y-b.y)
  for(const p of positions){
   const idle=motion.matches?0:Math.sin(clock*2.7+p.j)*.7
   ctx.save();ctx.globalAlpha=p.fade
   ctx.translate(Math.round(p.x*2)/2,Math.round((p.y+idle)*2)/2)
   hero(0,0,p.h.Class,p.j,p.walk,p.attack)
   if(api.focus===p.j){
    r(-13,2,26,2,gold)
    label(p.h.Name,0,-46,gold)
   }
   if(ids.includes(p.j)&&!playing)star(0,-45,gold,4)
   if(playing&&p.rank>=0&&(scene==='march'||grouped)&&t>1.75)label(p.h.Name,0,grouped?16:-44)
   ctx.restore()
  }
  if(playing){
   const cues=scene==='duel'?[...attacks,2.8]:scene==='gate'?ids.map((_,j)=>.85+.39*j):[.8,1.3,1.8]
   if(!motion.matches)cues.forEach((v,j)=>{
    if(last<v&&v<=t)tone(scene==='duel'&&j<2?[140,86]:[523+j*100,784+j*90])
   })
   last=t
  }
 }
 const api={
  selected:[],value:null,failure:null,focus:-1,contributors,
  inspect(j){this.focus=j;if(motion.matches)paint(performance.now())},
  reset(i,heroes){
   if(questIndex!==i||!party.length){
    questIndex=i;scene=i<0?'intro':quests[i].scene
    level=({duel:1,magic:2,beacon:3,podium:4})[scene]??0
    landscape()
   }
   party=heroes;start=null;this.focus=-1;this.selected=[];this.failure=null;paint(performance.now())
  },
  play(failure=null){this.failure=failure;start=performance.now();last=-1;paint(start)}
 }
 let previous=-1000
 function frame(now){
  if(!canvas.closest('[hidden]')&&!motion.matches&&(start!==null&&last<5||now-previous>=32)){
   paint(now);previous=now
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 return api
})()
