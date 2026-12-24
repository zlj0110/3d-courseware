// CPU fallback. Time is in seconds. All design coordinates are relative to a 440-unit canvas.
window.drawLabFallback = function(canvas,kind,state={},time=0){
  const c=canvas.getContext('2d');
  if(!c||!canvas.width||!canvas.height)return;
  const tau=2*Math.PI,clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const k=Math.min(canvas.height/440,canvas.width/480);
  const w=Math.min(canvas.width/k,1100),h=440;
  c.save();
  c.setTransform(1,0,0,1,0,0);
  c.clearRect(0,0,canvas.width,canvas.height);
  c.setTransform(k,0,0,k,(canvas.width-k*w)*.5,(canvas.height-k*h)*.5);
  c.lineCap='round';c.lineJoin='round';
  const amber='#ffbb63',ice='#a7d2ea',light='#e9f8ff',mint='#87ffee';
  function line(x,y,u,v,color,width=1.4){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  function label(text,x,y,size,color,align='center',bold=600){
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    c.font=bold+' '+size+'px "Noto Sans SC","Microsoft YaHei",sans-serif';
    c.fillText(text,x,y)
  }
  function spot(x,y,r,core,edge){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,core);g.addColorStop(.32,edge);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function dot(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
  }
  function gradient(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
  }
  const scope=kind==='scope',accent=scope?mint:amber;
  c.fillStyle=gradient(0,0,w,h,'#122a40f5','#071928f7','#0b2034f5');
  c.strokeStyle='#a6d8f651';c.lineWidth=1.5;
  c.beginPath();
  if(c.roundRect)c.roundRect(3,3,w-6,h-6,18);
  else c.rect(3,3,w-6,h-6);
  c.fill();c.stroke();c.clip();
  line(24,65,w-24,65,'#84b7da49');
  spot(33,35,20,accent,accent+'55');dot(33,35,5,accent);
  if(scope){
    const hz=clamp(+state.frequency||440,110,880),amp=clamp(+state.amplitude||.65,.1,1);
    label(state.noise?'复合波':'正弦波',52,36,24,light,'left');
    label(hz+' Hz',w-30,36,27,mint,'right');
    const x=30,y=84,width=w-2*x,height=266,mid=y+height/2;
    c.fillStyle='#031420';c.fillRect(x,y,width,height);
    for(let i=0;i<=50;i++){
      const u=x+width*i/50;
      line(u,y,u,y+height,i%5?'#63b9cd19':'#61bace56',i%5?.8:1.3);
      line(u,mid-3,u,mid+3,'#86d8e459')
    }
    for(let i=0;i<=24;i++){
      const v=y+i*height/24;
      line(x,v,x+width,v,i===12?'#92dfec99':i%4?'#63b9cd19':'#61bace56',i%4?.8:1.3)
    }
    const value=u=>{
      const a=tau*(hz*u*.010-.62*time);
      const v=state.noise?(Math.sin(a)+.42*Math.sin(2*a)+.25*Math.sin(3*a)+.13*Math.sin(5*a))/1.229287091:Math.sin(a);
      return mid-amp*height*.474*v
    };
    c.save();c.beginPath();c.rect(x,y,width,height);c.clip();
    c.beginPath();
    for(let i=0;i<=1100;i++)c.lineTo(x+width*i/1100,value(i/1100));
    for(const [l,s] of [[13,'#1bffcb22'],[7,'#17ffd84f'],[3,mint]]){
      c.lineWidth=l;c.strokeStyle=s;c.stroke()
    }
    const u=(time*.77)%1,bx=x+u*width,by=value(u);
    spot(bx,by,32,'#ccfff9','#14fbe26c');dot(bx,by,4,'#efffff');
    c.restore();
    label('相对振幅  '+amp.toFixed(2),x,392,23,mint,'left');
    label('1 ms / 格',w-x,392,22,ice,'right')
  }else{
    const convex=state.lens!=='concave',d=clamp(+state.distance||20,10,35);
    const x=.405*w,y=220,F=.272*w,f=convex?F:-F,target=x+f,end=x+d*F/20,start=28;
    const spread=1-(end-x)/f,ext=39*Math.abs(spread);
    label(convex?'凸透镜':'凹透镜',52,36,24,light,'left');
    label('镜屏距离  '+d+' cm',w-28,36,23,amber,'right');
    const refY=363;
    for(let i=-25;i<=40;i+=5){
      const u=x+i*F/20;
      if(u<22||u>w-22)continue;
      line(u,76,u,refY,'#94bdd319',1);
      line(u,refY,u,refY-(i%10?5:10),'#8fbad376')
    }
    line(25,refY,w-25,refY,'#85b2cf8a');
    c.setLineDash([7,7]);line(start,y,w-25,y,'#6c99b1');
    const rx=convex?end:x,ry=convex?spread:1;
    if(!convex||d<20)for(const j of [-39,-19.5,19.5,39])line(rx,y+j*ry,target,y,'#ffbf6b98',1.6);
    c.setLineDash([]);
    const lensH=90,top=convex?2:21,ctrl=convex?40:-9;
    c.beginPath();
    c.moveTo(x-top,y-lensH);c.lineTo(x+top,y-lensH);
    c.quadraticCurveTo(x+ctrl,y,x+top,y+lensH);
    c.lineTo(x-top,y+lensH);c.quadraticCurveTo(x-ctrl,y,x-top,y-lensH);
    c.closePath();
    c.fillStyle=gradient(x-22,y,x+22,y,'#9ae1ffce','#5298be8f','#a7ecffbe','#367396d7','#beefff');
    c.fill();c.strokeStyle='#cff4ff';c.lineWidth=2.2;c.stroke();
    c.fillStyle=gradient(end-6,0,end+6,0,'#7eaaca','#36516f','#9ebdd3');
    c.fillRect(end-6,y-115,12,230);
    line(end-8,y-115,end+8,y-115,ice,3);line(end-8,y+115,end+8,y+115,ice,3);
    c.save();c.globalCompositeOperation='lighter';
    c.beginPath();c.moveTo(start,y-39);c.lineTo(x,y-39);
    c.lineTo(end,y-39*spread);c.lineTo(end,y+39*spread);c.lineTo(x,y+39);c.lineTo(start,y+39);
    c.closePath();c.fillStyle=gradient(start,y,end,y,'#fd780a09','#ffab3529',convex?'#ffba403b':'#ff9c260b');c.fill('evenodd');
    for(const off of [-39,-19.5,0,19.5,39]){
      const sy=y+off,ey=y+off*spread;
      for(const [l,col] of [[9,'#ff8e1422'],[4,'#ff9b2930'],[1.8,'#ffaa47']]){
        line(start,sy,x,sy,col,l);line(x,sy,end,ey,col,l)
      }
      const arrow=x-(x-start)*.46;
      line(arrow-8,sy-4,arrow,sy,'#ffbc51',2);line(arrow-8,sy+4,arrow,sy,'#ffbc51',2);
      const u=start+(end-start)*(time*.42%1),v=u<x?sy:y+off*(1-(u-x)/f);
      spot(u,v,11,'#ffd580','#fd822245')
    }
    const power=1/(1+ext*.17);
    line(end,y-ext,end,y+ext,'rgba(255,146,18,'+(.23+power*.67)+')',15);
    spot(end,y,13+47*power,'rgba(255,226,152,'+power+')','rgba(255,139,21,'+power*.72+')');
    c.restore();
    if(ext>1.5){
      line(end,y-ext,end,y+ext,gradient(end-5,0,end+5,0,'#ffc276','#fff6be','#f5a53f'),9);
    }
    if(convex&&d>=20)spot(target,y,28,'#fff7d7','#ff9b2d93');
    c.strokeStyle=convex&&d>=20?'#fff8cc':amber;c.lineWidth=2.1;
    c.beginPath();c.arc(target,y,6,0,tau);c.stroke();
    c.setLineDash([3,6]);line(target,y+11,target,refY-5,'#ffcc809f');c.setLineDash([]);
    dot(target,refY,4,amber);dot(x,refY,4,ice);
    label(convex?'焦点 F':'虚焦点 F',target,396,21,amber);
    label('光心 O',x,396,21,ice);
    label('光屏',end,86,21,light);label('平行光',start+4,y-68,21,amber,'left');
    line(x,y+lensH+5,x,refY-5,'#9ccfe076')
  }
  c.restore()
};
