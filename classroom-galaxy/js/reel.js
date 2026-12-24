// 原图只创建一份。以各自的实际宽度沿同一条水平轨道循环，不交叠。
window.createReel = function createReel(root) {
  const paths = {
    back:'M15 5 8 12l7 7', next:'M9 5l7 7-7 7', pause:'M8.5 5v14M15.5 5v14', play:'M6 4l13 8-13 8Z'
  };
  const icon = name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
  const button = (key,label)=>'<button class="reel-'+key+'" type="button" title="'+label+'" aria-label="'+label+'">'+icon(key)+'</button>';
  root.innerHTML = '<div class="reel-window" tabindex="0" role="group" aria-label="左右拖动浏览，点击放大"></div>'+
    '<div class="reel-controls">'+button('back','上一张')+'<div class="reel-dots"></div>'+button('next','下一张')+
    '<span class="reel-divider"></span>'+button('pause','暂停滚动')+'</div>';
  const rail=root.querySelector('.reel-window'), dots=root.querySelector('.reel-dots');
  const toggle=root.querySelector('.reel-pause'), zoom=document.getElementById('zoom'), menu=document.getElementById('menu');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let images=[], urls, centres=[], length=0, offset=0, width=0, speed=0, selected=0;
  let playing=!reduced.matches, active=false, last=0, frame=0, wait=0, pointer, travel, blockClick=false;
  const mod=(x,n)=>(x%n+n)%n;
  const distance=x=>mod(x+length/2,length)-length/2;
  function display(){
    if(!length) return;
    let near=Infinity, idx=0;
    images.forEach((img,i)=>{
      const dx=distance(centres[i]-offset);
      if(Math.abs(dx)<near){ near=Math.abs(dx); idx=i; }
      img.style.transform='translate3d('+(width/2+dx).toFixed(2)+'px,0,0) translateX(-50%)';
    });
    if(idx!==selected){
      dots.children[selected]?.removeAttribute('aria-current');
      selected=idx;
      dots.children[selected].setAttribute('aria-current','true');
    }
  }
  function measure(){
    if(!active || !images.length || !images.every(im=>im.naturalWidth)) return;
    const height=rail.clientHeight, available=root.clientWidth;
    if(!height || !available) return;
    const gap=parseFloat(getComputedStyle(rail).columnGap);
    let total=0, largest=0;
    centres=images.map(im=>{
      const w=height*im.naturalWidth/im.naturalHeight;
      im.style.width=w+'px';
      largest=Math.max(largest,w);
      total+=w+gap;
      return total-gap-w/2;
    });
    // 图片移到另一端之前，要完全离开可见区。
    length=total; width=Math.min(available,total-largest-2);
    rail.style.width=width+'px';
    speed=Math.min(42,Math.max(20,height*(root.hasAttribute('data-film') ? .115 : .073)));
    offset=centres[Math.max(0,selected)]; travel=null;
    display();
    rail.classList.add('ready');
  }
  function tick(t){
    if(!active) return;
    const dt=Math.max(0,Math.min(t-last,90)); last=t;
    if(!pointer && length && !document.hidden && zoom.style.display!=='flex' && !menu.classList.contains('open')){
      if(travel){
        const k=Math.min(1,(t-travel.t)/430);
        offset=travel.x+travel.delta*(1-Math.pow(1-k,3));
        if(k>=1) travel=null;
        display();
      } else if(playing && t>wait){
        offset=mod(offset+speed*dt/1000,length);
        display();
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function seek(index){
    if(!length) return;
    const i=mod(index,images.length), delta=distance(centres[i]-offset);
    const t=performance.now(); wait=t+3800;
    if(reduced.matches){ offset=centres[i]; display(); }
    else travel={t,x:offset,delta,i};
  }
  function step(direction){ seek((travel?.i??selected)+direction); }
  function updateToggle(){
    const label=playing?'暂停滚动':'开始滚动';
    toggle.innerHTML=icon(playing?'pause':'play');
    toggle.title=label; toggle.setAttribute('aria-label',label);
  }
  toggle.onclick=()=>{
    playing=!playing; wait=0; travel=null;
    updateToggle();
  };
  updateToggle();
  root.querySelector('.reel-back').onclick=()=>step(-1);
  root.querySelector('.reel-next').onclick=()=>step(1);
  root.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
      e.stopPropagation(); e.preventDefault(); step(e.key==='ArrowLeft'?-1:1);
    } else if(e.target===rail && (e.key==='Enter'||e.key===' ')){
      e.stopPropagation(); e.preventDefault();
      if(selected>=0) zoomImg(images[selected].src);
    }
  });
  rail.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary || !length) return;
    blockClick=false; travel=null;
    pointer={id:e.pointerId, start:e.clientX, offset, scale:width/rail.getBoundingClientRect().width};
  });
  // 横向拖动由相册接管，纵向手势仍可用于手机翻看文字。
  rail.addEventListener('touchmove',e=>{
    if(e.cancelable && e.touches.length===1 && pointer && Math.abs(e.touches[0].clientX-pointer.start)>6) e.preventDefault();
  },{passive:false});
  rail.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId) return;
    const delta=e.clientX-pointer.start;
    if(!blockClick && Math.abs(delta)<6) return;
    if(!blockClick) rail.setPointerCapture(e.pointerId);
    blockClick=true;
    offset=mod(pointer.offset-delta*pointer.scale,length);
    display();
  });
  function release(e){
    if(e.pointerId!==pointer?.id) return;
    pointer=null; wait=performance.now()+2500;
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  window.addEventListener('blur',()=>{pointer=null;});
  rail.addEventListener('click',e=>{
    if(blockClick){ e.stopPropagation(); blockClick=false; }
  },true);
  rail.addEventListener('wheel',e=>{
    if(!length || e.ctrlKey) return;
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    if(!horizontal && matchMedia('(max-aspect-ratio:6/5)').matches) return;
    e.preventDefault(); travel=null;
    const delta=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?16:1);
    offset=mod(offset+delta,length); wait=performance.now()+2500; display();
  },{passive:false});
  const observer = new ResizeObserver(measure);
  function stop(){
    active=false; pointer=null; travel=null; wait=0;
    cancelAnimationFrame(frame); observer.disconnect();
  }
  function show(list,label){
    stop(); active=true; last=performance.now();
    if(list!==urls){
      urls=list; selected=-1; length=0;
      rail.classList.remove('ready');
      rail.replaceChildren(); dots.replaceChildren();
      images=list.map((src,i)=>{
        const img=document.createElement('img');
        img.className='ph'; img.draggable=false; img.alt=label+' '+(i+1);
        img.onload=measure; img.src=src;
        rail.appendChild(img);
        const dot=document.createElement('button');
        dot.type='button'; dot.setAttribute('aria-label','查看'+img.alt);
        dot.onclick=()=>seek(i); dots.appendChild(dot);
        return img;
      });
    }
    measure(); observer.observe(rail); observer.observe(root);
    frame=requestAnimationFrame(tick);
  }
  return {show,stop};
};
