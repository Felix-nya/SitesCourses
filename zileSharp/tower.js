// Night harbor. Each pulse follows the order of the delegate's invocation list.
const TowerScene=(()=>{
 const canvas=document.querySelector('#harbor'),g=canvas.getContext('2d')
 const backdrop=document.createElement('canvas')
 backdrop.width=320;backdrop.height=170
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const ink='#201934',cream='#fff4ca',gold='#ffd45c',mint='#68ffe1',rose='#ff8198'
 const ports=[{x:60,y:64,c:'#ffbd53'},{x:160,y:40,c:'#69edff'},{x:260,y:64,c:'#dba0ff'}]
 const portIndex={Light:0,Flash:0,Sound:1,Ring:1,Log:2}
 const clamp=n=>Math.min(1,Math.max(0,n))
 let level=-1,ctx=backdrop.getContext('2d'),report=null,since=0,previous=-100,last=-1
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function disk(x,y,r,c){
  for(let j=-r;j<=r;j++){
   const w=Math.floor(Math.sqrt(r*r-j*j));box(x-w,y+j,2*w+1,1,c)
  }
 }
 function star(x,y,r,c){box(x-r,y,r*2+1,1,c);box(x,y-r,1,2*r+1,c);box(x,y,1,1,cream)}
 function label(s,x,y,c){
  const w=Math.round(s.length*5.2)+8
  box(x-w/2,y-8,w,11,ink)
  ctx.textAlign='center';ctx.font='bold 8px Consolas, monospace';ctx.fillStyle=c;ctx.fillText(s,x,y)
 }
 function tower({x,y,c},j){
  const floor=y+14
  box(x-17,floor,34,111-floor,ink);box(x-15,floor,30,108-floor,'#443669')
  box(x-13,floor,21,108-floor,'#7463a0')
  for(let row=0;row<5;row++)for(let col=0;col<2;col++){
   const top=floor+5+row*8
   if(top<103)box(x-13+col*13+row%2*4,top,9,2,'#584985')
  }
  for(const a of [-7,6]){
   box(x+a-3,floor+8,6,12,ink);box(x+a-1,floor+10,2,7,c)
  }
  box(x-24,floor-3,48,8,ink);box(x-22,floor-1,44,2,'#a78dcd')
  box(x-18,y-16,36,29,ink);box(x-16,y-14,32,27,'#3d3158')
  for(const a of [-14,12])box(x+a,y-14,3,27,'#ac89c0')
  for(let r=0;r<12;r++){
   const w=2*r
   box(x-w,y-39+2*r,2*w+1,2,ink)
   if(r>0)box(x-w+2,y-39+2*r,Math.max(1,w*2-3),2,'#7d54b3')
   if(r>2)box(x-w+2,y-39+2*r,r,2,'#bc78cd')
  }
  box(x-23,y-17,47,5,ink);box(x-21,y-16,43,2,c)
  box(x-1,y-45,2,8,gold);star(x,y-44,2,cream)
  box(x-25,106,50,5,ink);box(x-23,107,46,2,'#846ca8')
 }
 function background(){
  ;['#212152','#2f2968','#403486','#594496','#935799','#ee859b'].forEach((c,j)=>box(0,20*j,320,20,c))
  for(let j=0;j<90;j++)box(j*71%320,j*47%79,1,1,'#daebff')
  disk(108,24,13,cream);disk(113,20,12,'#2f2968')
  for(let j=0;j<42;j++){
   const x=j*8,y=95-j*29%22
   box(x,y,10,110-y,'#3e336a');box(x+1,y-3,7,5,'#3e336a')
   for(let l=0;l<3;l++)box(x+2,y+5*l+2,2,2,l%2?'#fba47e':'#8c69af')
  }
  box(0,101,320,50,'#3e467e')
  ports.forEach(tower)
  box(0,146,320,24,ink)
  for(let i=0;i<30;i++){
   const x=i*12
   box(x,148,11,21,'#864a60');box(x,148,11,2,'#ce8668');box(x+2,152,1,12,'#ac625d')
  }
  for(const x of [7,41,90,221,287,312]){
   box(x,135,7,21,ink);box(x+1,137,5,18,'#824859');box(x,139,7,2,gold)
  }
  box(136,141,48,14,ink);box(139,144,42,8,'#685188')
  ctx=g;g.scale(2,2);g.imageSmoothingEnabled=false
 }
 background()
 function device(j,active,age,clock){
  const {x,y,c}=ports[j],hue=active?c:'#9283aa'
  if(active){
   disk(x,y,11,c+'44')
   for(let i=0;i<10;i++){
    const a=2*Math.PI*i/10,d=8+clamp(age*1.6)*23
    if(age<.64)star(x+d*Math.cos(a),y+d*Math.sin(a),1,c)
   }
  }
  if(j===0){
   box(x-8,y+7,17,3,ink)
   if(active){
    for(let i=0;i<6;i++)box(x-6+i*2,y-3-Math.cos(clock*11+i)*3,3,8,c)
    disk(x,y+2,6,'#ff8154');disk(x,y+3,4,gold);star(x,y,3,cream)
   }else Pixel.gem(g,x-5,y-3,1,hue)
  }else if(j===1){
   g.save();g.translate(x,y-10)
   if(active)g.rotate(Math.sin(age*20)*Math.max(0,.42-age*.45))
   disk(0,18,2,cream);disk(0,8,7,hue);box(-7,8,15,7,hue)
   box(-4,5,2,8,cream);box(-9,14,19,3,hue);g.restore()
  }else{
   box(x-10,y-7,20,16,ink)
   for(let i=0;i<2;i++){
    const l=x-9+10*i
    box(l,y-6,8,13,active?cream:hue)
    for(let k=0;k<3;k++)if(!active||age>k*.1)box(l+1,y-4+k*3,6,1,'#69467e')
   }
  }
  label((level===0||level===1?['Flash','Ring','Log']:['Light','Sound','Log'])[j],x,y+32,active?cream:'#d1c5f4')
 }
 function paint(now){
  const clock=motion.matches?0:now/1000,t=report?(motion.matches?10:(now-since)/1000):0
  g.drawImage(backdrop,0,0)
  for(let j=0;j<14;j++)star((j*91+22)%320,6+j*13%36,Math.round(1+Math.sin(clock*2+j)),cream)
  for(let i=0;i<72;i++){
   const x=i*31%320+4*Math.sin(clock+i),y=112+i*7%31
   box(x,y,3+i%9,1,i%3?'#586cae':'#8eaee4')
  }
  const ok=report?.status==='ok',calls=report?.result.calls||[]
  const arrivals=[-1,-1,-1]
  calls.forEach(({name,power},j)=>{
   const k=portIndex[name],{x,y,c}=ports[k]
   const u=(t-.78*j)/.65
   if(u<0)return
   if(u>=1){
    arrivals[k]=(u-1)*.65
    if(!motion.matches&&last<.78*j+.65)tone([[523,784],[784,1046],[659,880]][k])
   }
   for(let p=0;p<16;p++){
    const a=u-p*.018
    if(a<0||a>1)continue
    const px=160+(x-160)*a,py=135+(y-135)*a-23*Math.sin(a*Math.PI)
    star(px,py,p<3?3:1,p<5?cream:c)
   }
   if(power!==undefined&&u>=1)label(String(power),x,y+46,c)
  })
  ports.forEach((p,j)=>device(j,arrivals[j]>=0,arrivals[j],clock))
  Pixel.cat(g,54,119+Math.round(Math.sin(clock*3)),1,ok?'joy':report?'sad':'happy',clock%5>4.8)
  Pixel.gem(g,150,124+Math.round(Math.sin(clock*4)),2,ok?mint:report?rose:'#9b83ef')
  if(report&&!calls.length)label(ok?'✓':'×',160,119,ok?mint:rose)
  if(report&&calls.length&&t>calls.length*.78){
   const sequence=calls.map(c=>c.name).join(' > ')
   label(sequence,160,165,ok?mint:rose)
  }
  last=t
 }
 function frame(now){
  if(!canvas.closest('[hidden]')&&!motion.matches&&now-previous>=30){
   previous=now;paint(now)
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 return {
  reset(i){level=i;report=null;last=-1;paint(0)},
  play(r){report=r;since=performance.now();last=-1;paint(since)}
 }
})()
