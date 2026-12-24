(()=>{
 const canvas=document.getElementById('light'),ctx=canvas.getContext('2d');
 let w,h,t=0,then=-1000,still=matchMedia('(prefers-reduced-motion:reduce)').matches,seed=684;
 const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const particles=Array.from({length:122},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);
 function resize(){w=canvas.width=innerWidth;h=canvas.height=innerHeight;then=-1000;if(still)draw(100)}
 function draw(time){
  if(!still)requestAnimationFrame(draw);
  if(document.hidden||time-then<54)return;then=time;t=time*.00024;
  ctx.clearRect(0,0,w,h);
  let page=+document.body.dataset.page||1,stage=page===1||page===34||page===7;
  const x=stage?w*.75:w*.82,y=stage?h*.45:h*.025,r=Math.max(w*.25,h*.38);
  ctx.save();ctx.translate(x,y);ctx.rotate(-.24);
  ctx.scale(1,1.025);
  let angle=t*.24;
  for(let i=0;i<5;i++){
   let R=r*(.875+i*.057);
   ctx.beginPath();ctx.arc(0,0,R,angle+i,angle+i+Math.PI*(1.12+.18*i));
   ctx.lineWidth=i===0?2:1;ctx.strokeStyle=i===0?'#95d9ff1b':'#77c7ff17';ctx.stroke()
  }
  for(let i=0;i<180;i++){
   let a=i*Math.PI/90+angle*.3,b=i%9===0;
   ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+(b?13:4)),Math.sin(a)*(r+(b?13:4)));
   ctx.strokeStyle=b?'#b1ddff47':'#85c0e82b';ctx.stroke()
  }
  ctx.restore();
  for(let [a,b,c,d,e] of particles){
   const px=(a*w+16*t*c)%w,py=h-(b*h+9*t*d)%h;
   ctx.beginPath();ctx.arc(px,py,.28+c*1.28,0,Math.PI*2);
   ctx.fillStyle=e>.8?'#f9bf76':'#8ed5ff';ctx.globalAlpha=(.06+.28*d)*(.8+.2*Math.sin(4*t+a*42));ctx.fill()
  }
  ctx.globalAlpha=1;
 }
 resize();addEventListener('resize',resize);if(!still)draw(0)
})();