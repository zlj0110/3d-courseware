/* Three-minute mechanical chronograph. Dial normal +Z. Model units: radius 1. */
window.makeClock=function(T){
  'use strict';
  const pi=Math.PI,tau=pi*2,axis=pi*.5,V=(x,y,z)=>new T.Vector3(x,y,z);
  const silver=0xe5e8ec,steel=0x9ba9bc,slate=0x63738a,blue=0x15314e,ink=0x0a213d,black=0x030d19,
        red=0xe04116,verm=0xff581d,warm=0xd9a55a,brass=0xbc803c,champagne=0xffda8b,pearl=0xfaefdb;
  function frame(parent,x=0,y=0,z=0){
    const g=new T.Group();g.position.set(x,y,z); if(parent)parent.add(g);return g;
  }
  const group=frame(null),body=frame(group);group.name='机械秒表';
  // Procedural studio reflection. The broad side light, two narrow edge softboxes,
  // and dark flags are reflected around the convex lip of the crystal.
  const paint=new T.ShaderMaterial({
    vertexShader:'attribute vec3 tone;attribute vec2 finish; varying vec3 N,E,C,P;varying vec2 F;void main(){vec4 eye=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;E=-eye.xyz;C=tone;F=finish;P=position;gl_Position=projectionMatrix*eye;}',
    fragmentShader:[
     'varying vec3 N,E,C,P;varying vec2 F;',
     'float box(vec3 r,vec3 axis,vec3 up,vec2 size,float feather){',
     'vec3 w=normalize(axis),u=normalize(cross(w,up)),v=cross(u,w);float d=dot(w,r);',
     'vec2 q=abs(vec2(dot(u,r),dot(v,r))/max(d,.002))-size;',
     'return 1.-smoothstep(-feather,feather,max(q.x,q.y));}',
     'float noise(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3,p3.yzx + 33.33);return fract((p3.x+p3.y)*p3.z);}',
     'void main(){vec3 n=normalize(N),e=normalize(E),r=reflect(-e,n);float metal=F.x,a=F.y;',
     'float nv=clamp(dot(n,e),0.,1.),fres=pow(1.-nv,3.);',
     'float key=max(dot(n,normalize(vec3(-.57,.87,.75))),0.);',
     'float fill=max(dot(n,normalize(vec3(.66,.54,-.18))),0.);',
     'vec3 sun=vec3(1.,.925,.804),sky=vec3(.69,.83,1.);',
     'vec3 lit=vec3(.29,.32,.37)+.16*(n.y+1.)+sun*key*.76+sky*fill*.63;',
     'float horizon=r.y+.19*r.x;',
     'float band=smoothstep(-.2,-.05,horizon);',
     'float uv=atan(P.y,P.x);float grain=noise(vec2(floor((length(P.xy)+P.z*.4)*890.),floor(uv*4.)));',
     'float window=box(r,vec3(-1.,1.31,.56),vec3(.34,1.,.21),vec2(.62,.51),.1);',
     'float right=box(r,vec3(.92,.41,-.42),vec3(-.05,1.,.01),vec2(.34,.92),.045);',
     'float left=box(r,vec3(-1.,-.12,-1.1),vec3(.1,1.,.05),vec2(.36,1.34),.23);',
     'float flag=box(r,vec3(.31,.3,.9),vec3(-.26,1.,.1),vec2(.057,.99),.019);',
     'float front=box(r,vec3(.15,.72,.85),vec3(-.03,1.,.1),vec2(1.21,.158),.065);',
     'float floorLight=box(r,vec3(.15,-1.,.27),vec3(1.,.4,.1),vec2(.398,1.55),.12);',
     'float line=box(r,vec3(.13,-.4,.97),vec3(1.,-.23,.2),vec2(.026,1.6),.035);',
     'float edge=box(r,vec3(.91,.01,.61),vec3(.31,1.,0.),vec2(.162,1.2),.08);',
     'vec3 env=vec3(.027,.041,.065)+.54*sky*band*(1.-max(horizon,0.)*.65)+.095*sun*(1.-band);',
     'env+=sky*(.56*left+.82*right+.62*edge)+sun*(.79*window+.50*front+.63*floorLight+.8*line);',
     'env*=1.-.94*flag;env+=sun*.32*fres;',
     'vec3 steel=C*(env*(.76+.21*grain)+(.026+.17*key)) + env*env*.136;',
     'vec3 enamel=C*lit + max(env-.36,vec3(0.))*.063+sky*fres*.1;',
     'vec3 rgb=mix(C*lit,mix(enamel,steel,metal),a);',
     'gl_FragColor=vec4(rgb,1.);',
     '#include <encodings_fragment>',
     '}'].join('\n'),side:T.FrontSide
  });
  const bins=new Map(),fixedParts=new Set();
  function put(o,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,a=1){
    const metal=[silver,steel,slate,brass,warm,champagne].includes(c);
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)));
    g.translate(x,y,z);
    if(fixedParts.has(o)){o.updateMatrix();g.applyMatrix4(o.matrix);o=body}
    if(!bins.has(o))bins.set(o,{pos:[],nrm:[],rgb:[],coats:[],ix:[]});
    const b=bins.get(o),base=b.pos.length/3;
    const rgb=new T.Color(c).convertSRGBToLinear();
    const pos=g.getAttribute('position'),normal=g.getAttribute('normal');
    for(let i=0;i<pos.count;i++){
      b.pos.push(pos.getX(i),pos.getY(i),pos.getZ(i));b.nrm.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      b.rgb.push(rgb.r,rgb.g,rgb.b);b.coats.push(+metal,a);
    }
    const idx=g.getIndex();
    for(let k=0;k<(idx?idx.count:pos.count);k++)b.ix.push(base+(idx?idx.getX(k):k));
    g.dispose();
  }
  function lathe(o,c,outline,x=0,y=0,z=0,rx=0,n=72,a=1){
    put(o,new T.LatheGeometry(outline.map(([r,y])=>new T.Vector2(r,y)),n),c,x,y,z,rx,0,0,a);
  }
  function ring(o,c,r,b,x,y,z,rx=0,n=80,a=1){put(o,new T.TorusGeometry(r,b,8,n),c,x,y,z,rx,0,0,a)}
  function spindle(o,c,r,l,x,y,z,rx=0,n=28,a=1){put(o,new T.CylinderGeometry(r,r,l,n),c,x,y,z,rx,0,0,a)}
  function bead(o,c,r,x,y,z,stretch=[1,1,1],a=1,n=20){
    put(o,new T.SphereGeometry(r,n,n<12?6:10).scale(...stretch),c,x,y,z,0,0,0,a);
  }
  function pipe(o,c,pts,r,count=20){
    put(o,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),count,r,10,false),c);
  }

  function turned(c,points,o=body,x=0,y=0,z=0,n=120,a=1){lathe(o,c,points,x,y,z,axis,n,a)}
  function trim(c,r,b,z,n=112,y=0){ring(body,c,r,b,0,y,z,0,n)}
  function stud(o,c,r,z,x=0,y=0){
    spindle(o,c,r,.013,x,y,z,axis,24);
    bead(o,silver,r*.91,x,y,z+.007,[1,1,.28],1,16);
    put(o,new T.BoxGeometry(r*1.42,r*.2,.004),black,x,y,z+.008+r*.25,0,0,3*x-2*y,.16);
  }
  // A two-piece case with a turned stepped bezel, a midnight-blue enamel midcase,
  // a narrow champagne-metal filet and a brushed, screw-down rear cover.
  turned(steel,[[0,-.183],[.75,-.183],[.892,-.168],[.947,-.161],[.982,-.142],[.997,-.113],[1,-.087],[.992,-.069],[.984,-.061],[.984,.08],[.988,.101],[.984,.117],[.935,.128],[.86,.113],[.79,.062],[0,.052]]);
  turned(blue,[[.978,-.076],[.989,-.074],[.993,-.058],[.993,.06],[.987,.078],[.973,.079]]);
  trim(silver,.9945,.0057,-.069);trim(silver,.9945,.0057,.067);
  trim(ink,.986,.005,.087);
  turned(silver,[[.97,.088],[.991,.094],[.999,.111],[.997,.127],[.993,.136],[.973,.157],[.956,.172],[.94,.179],[.901,.179],[.88,.167],[.877,.096],[.899,.09]]);
  trim(slate,.94,.005,.18);trim(silver,.95,.003,.178);
  turned(ink,[[.938,.172],[.935,.184],[.923,.19],[.898,.187],[.882,.181],[.871,.159],[.868,.105],[.892,.105]]);
  trim(champagne,.93,.0038,.188);
  trim(steel,.89,.005,.185);
  trim(silver,.878,.005,.176);
  turned(steel,[[0,-.204],[.697,-.204],[.735,-.201],[.798,-.186],[.82,-.177]],body,0,0,0,96);
  trim(silver,.776,.007,-.193);
  trim(black,.8,.0035,-.185);
  trim(slate,.86,.003,-.17);
  trim(blue,.65,.004,-.205);
  trim(silver,.64,.005,-.205);
  for(let i=0;i<6;i++){
    const a=i*tau/6+pi/6,xx=.88*Math.sin(a),yy=.88*Math.cos(a);
    bead(body,black,.026,xx,yy,-.17,[1,1,.26],.18,12);
    bead(body,silver,.02,xx,yy,-.177,[1,1,.35],1,14);
    put(body,new T.BoxGeometry(.03,.005,.003),black,xx,yy,-.184,0,0,a+.5,.17);
  }
  const rear=frame(body,0,0,-.209);rear.rotation.y=pi;fixedParts.add(rear);
  for(let i=0;i<3;i++){
    const r=.35-.033*i;
    ring(rear,i===1?warm:blue,r,.004,0,0,0,0,60);
  }
  for(let i=0;i<60;i++){
    const a=tau*i/60,major=i%5===0;
    put(rear,new T.BoxGeometry(major?.012:.004,major?.061:.03,.005),slate,.457*Math.sin(a),.457*Math.cos(a),.001,0,0,-a);
  }
  // Recessed, fluted winding crown with a sprung pusher and a hinged, elliptical bow.
  function grip(o,r,h,y,count,c){
    const outline=[];
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      for(const [da,scale] of [[-.36,.91],[-.16,1],[.17,1],[.42,.91]]){
        const ang=a+da*tau/count;
        outline.push([r*scale*Math.cos(ang),r*scale*Math.sin(ang)]);
      }
    }
    const s=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,z)));
    put(o,new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),c,0,y-h/2,0,-axis);
  }
  lathe(body,slate,[[.135,.96],[.139,.999],[.133,1.017],[.086,1.038],[.086,1.11],[.07,1.13],[0,1.13]],0,0,0,0,48);
  ring(body,silver,.121,.009,0,1.02,0,axis,46);
  ring(body,steel,.089,.006,0,1.066,0,axis,46);
  spindle(body,ink,.078,.128,0,1.13,0,0,36,.47);
  const crown=frame(body,0,1.19);
  lathe(crown,silver,[[0,-.065],[.103,-.065],[.12,-.062],[.13,-.052],[.13,.058],[.126,.068],[.118,.075],[.093,.078],[.078,.078],[.064,.082],[0,.082]],0,0,0,0,56);
  grip(crown,.141,.096,.003,48,silver);
  ring(crown,warm,.13,.005,0,-.047,0,axis,56);
  ring(crown,silver,.13,.006,0,.055,0,axis,48);
  bead(crown,ink,.095,0,.08,0,[1,.19,1],.86,32);
  ring(crown,champagne,.091,.004,0,.083,0,axis,44);
  const bow=frame(body,0,1.069,-.026);
  const ellipse=[];
  for(let i=0;i<=64;i++){
    const a=(-.819+i*1.638/64)*pi;
    ellipse.push([.278*Math.sin(a),.215+.258*Math.cos(a),0]);
  }
  pipe(bow,silver,ellipse,.029,66);
  for(const sign of [-1,1]){
    put(body,new T.CylinderGeometry(.039,.039,.147,28),steel,.116*sign,1.066,-.026,0,0,axis);
    put(body,new T.CylinderGeometry(.048,.048,.04,24),silver,.154*sign,1.066,-.026,0,0,axis);
    stud(body,slate,.026,.017,.154*sign,1.066);
  }
  const stem=frame(body);stem.rotation.z=-.817;fixedParts.add(stem);
  lathe(stem,silver,[[.104,.958],[.111,1.006],[.091,1.031],[.075,1.04],[.073,1.083],[.071,1.1],[0,1.1]],0,0,0,0,40);
  spindle(stem,ink,.075,.015,0,1.071,0);
  lathe(stem,silver,[[0,1.08],[.092,1.08],[.109,1.091],[.113,1.107],[.11,1.142],[.103,1.155],[.093,1.158],[.07,1.158],[0,1.167]],0,0,0,0,42);
  ring(stem,brass,.108,.005,0,1.115,0,axis,38);
  bead(stem,blue,.074,0,1.162,0,[1,.14,1],.81);

  // Porcelain dial, with 300 graduations. The seconds register and minute counter
  // are separate enamel discs on different planes. A recessed aperture shows the balance.
  const dialR=.87, subR=.222, upper=.302, lower=-.309, aperture=.188;
  function dialTexture(size,work){
    const cv=document.createElement('canvas');cv.width=cv.height=size;
    const ctx=cv.getContext('2d');ctx.scale(size/2,size/2);ctx.translate(1,1);
    const line=(r,width,color,start=0,end=tau)=>{
      ctx.beginPath();ctx.arc(0,0,r,start,end);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    };
    const tick=(a,r1,r2,w,color)=>{
      ctx.beginPath();ctx.moveTo(r1*Math.sin(a),-r1*Math.cos(a));ctx.lineTo(r2*Math.sin(a),-r2*Math.cos(a));ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
    };
    const lettering=(text,x,y,color,font)=>{
      ctx.save();ctx.scale(.001,.001);ctx.font=font;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=color;
      const box=ctx.measureText(text);
      ctx.fillText(text,x*1000,y*1000+((box.actualBoundingBoxAscent||0)-(box.actualBoundingBoxDescent||0))/2);
      ctx.restore();
    };
    work(ctx,line,tick,lettering);
    const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;return tex;
  }
  function surface(y,r,z,texture,holes=[]){
    const rim=new T.Shape();rim.absarc(0,0,r,0,tau,false);
    for(const [cy,rr] of holes){const cut=new T.Path();cut.absarc(0,cy,rr,0,tau,true);rim.holes.push(cut)}
    const geo=new T.ShapeGeometry(rim,80),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/(2*r),.5+uv.getY(i)/(2*r));
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture}));mesh.position.set(0,y,z);body.add(mesh);
  }
  const dialMap=dialTexture(2048,(ctx,line,tick,text)=>{
    const ivory=ctx.createLinearGradient(-.6,-.95,.4,1);
    ivory.addColorStop(0,'#deddd3');ivory.addColorStop(.32,'#fffcf6');ivory.addColorStop(.73,'#f9f8f2');ivory.addColorStop(1,'#e4ddcd');
    ctx.fillStyle=ivory;ctx.fillRect(-1,-1,2,2);
    for(let i=0;i<230;i++)line(i*.00271,.00067,'#92887845');
    for(let i=0;i<360;i++)tick(i*pi/180,.16,.61,.00061,'#b4aea247');
    line(.987,.005,'#20344b');line(.857,.0035,'#57657c');line(.643,.0032,'#bfaf92');
    line(.624,.0026,'#c1b697');line(.604,.0025,'#687686');
    line(.133,.0025,'#a19b87');line(.123,.0016,'#977445');
    const shade=ctx.createRadialGradient(.015,.055,.75,0,0,1.026);
    shade.addColorStop(0,'#44371d00');shade.addColorStop(.65,'#47391900');shade.addColorStop(.87,'#29261917');shade.addColorStop(.975,'#1c253970');shade.addColorStop(1,'#1c25397d');
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);
    for(let i=0;i<300;i++){
      const major=i%25===0,whole=i%5===0;
      tick(i*tau/300,.982,major?.861:whole?.896:.942,major?.01:whole?.006:.0026,major?'#152b45':whole?'#1c3248':'#415772');
    }
    for(let i=0;i<12;i++){
      const a=i*tau/12;
      text(String(i===0?60:i*5),.748*Math.sin(a),-.748*Math.cos(a),'#112e4c','bold 148px "Times New Roman", serif');
      if(i%3!==0)tick(a,.606,.644,.009,'#866331');
    }
    text('1/5',-.401,0,'#334560','italic 78px "Times New Roman", serif');
    text('SEC',.398,0,'#334560','bold 66px "Times New Roman", serif');
  });
  surface(0,dialR,.135,dialMap,[[upper,subR],[lower,aperture]]);
  // Metal appliqué indexes catch light above the enamel.
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    put(body,new T.BoxGeometry(.013,.067,.005),i===0?brass:blue,.797*Math.sin(a),.797*Math.cos(a),.139,0,0,-a,.5);
    if(i===0)continue;
    bead(body,warm,.008,.553*Math.sin(a),.553*Math.cos(a),.136,[1,1,.48],1,10);
  }
  function surround(y,r){
    turned(silver,[[r-.015,.108],[r-.015,.135],[r-.009,.142],[r,.146],[r+.006,.143],[r+.011,.135]],body,0,y,0,72);
    trim(steel,r+.008,.002,.139,80,y);
    trim(ink,r-.013,.0035,.135,80,y);
  }
  surround(upper,subR);surround(lower,aperture);
  const subMap=dialTexture(768,(ctx,line,tick,text)=>{
    const bg=ctx.createLinearGradient(-.68,-.9,.38,.87);
    bg.addColorStop(0,'#0d1c32');bg.addColorStop(.5,'#274869');bg.addColorStop(1,'#0a1c36');
    ctx.fillStyle=bg;ctx.fillRect(-1,-1,2,2);
    for(let i=1;i<62;i++)line(i*.015,.006,'#ccdeff1b');
    line(.93,.023,'#c4d1df');line(.91,.055,'#ff762d',-axis,.3*tau-axis);
    for(let i=0;i<60;i++)tick(i*tau/60,.87,i%6===0?.726:.804,i%6===0?.026:.011,'#f9faf7');
    line(.452,.008,'#7892ab');
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      text(String(i),.592*Math.sin(a),-.592*Math.cos(a),i===3?'#ffad64':'#fcfbf2','bold 238px Arial, sans-serif');
    }
    text('MIN',0,.294,'#d8e1e8','bold 134px Arial,sans-serif');
  });
  surface(upper,.215,.121,subMap);
  // Open-heart mechanism. Two meshed gears and a sprung balance under a recessed bridge.
  const mechanism=frame(body,0,lower,0);
  spindle(mechanism,black,.183,.006,0,0,.099,axis,62,.06);
  function wheel(x,y,z,r,n){
    const axle=frame(mechanism,x,y,z);
    ring(axle,brass,r*.83,r*.096,0,0,0,0,n*2);
    ring(axle,champagne,r*.869,r*.027,0,0,.005,0,n*2);
    for(let i=0;i<n;i++){
      const a=i*tau/n;
      put(axle,new T.BoxGeometry(r*2.4/n,r*.16,.009),warm,r*.93*Math.sin(a),r*.93*Math.cos(a),0,0,0,-a);
    }
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      put(axle,new T.BoxGeometry(r*.116,r*.81,.007),brass,r*.398*Math.sin(a),r*.398*Math.cos(a),0,0,0,-a);
    }
    stud(axle,steel,.014,0);return axle;
  }
  const drive=wheel(-.072,.022,.111,.089,28),output=wheel(.056,.057,.112,.05,16);
  const balance=frame(mechanism,.04,-.05,.12);
  ring(balance,warm,.096,.0095,0,0,0,0,64);
  ring(balance,champagne,.09,.002,0,0,.007,0,54);
  const spring=[];
  for(let i=0;i<=110;i++){
    const r=.008+i*.00063,a=i*tau/19;
    spring.push([r*Math.cos(a),r*Math.sin(a),-.002]);
  }
  pipe(balance,steel,spring,.0023,112);
  for(let i=0;i<3;i++){
    const a=i*tau/3+.35;
    put(balance,new T.BoxGeometry(.012,.1,.005),warm,.045*Math.sin(a),.045*Math.cos(a),.006,0,0,-a);
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    bead(balance,champagne,.005,.096*Math.sin(a),.096*Math.cos(a),.009,[1,1,.7],1,7);
  }
  put(mechanism,new T.BoxGeometry(.131,.029,.01),steel,.101,-.03,.131,0,0,.31);
  stud(mechanism,silver,.015,.136,.146,-.017);
  spindle(mechanism,brass,.028,.009,.04,-.05,.136,axis);
  bead(mechanism,0x821a34,.014,.04,-.05,.143,[1,1,.56],.8);

  // Two movable, balanced steel hands, with an enamel face and offset contact shadows.
  function needle(y,len,tail,w,z,color,deck,mini){
    const h=frame(body,0,y,z),shadow=frame(body,.006,y-.01,deck);
    const path=new T.Shape();
    path.moveTo(-w,-tail);path.lineTo(-w*.85,len*.78);
    path.lineTo(-w*1.43,len*.82);path.lineTo(0,len);path.lineTo(w*1.43,len*.82);path.lineTo(w*.85,len*.78);
    path.lineTo(w,-tail);path.lineTo(-w,-tail);
    const plate=new T.ExtrudeGeometry(path,{depth:.003,bevelEnabled:true,bevelSize:.0011,bevelThickness:.0012,bevelSegments:2});
    put(h,plate,color,0,0,0,0,0,0,.13);
    if(!mini){
      ring(h,color,.035,.006,0,-tail-.032,.0015,0,36,.24);
      put(h,new T.BoxGeometry(.004,.572,.001),verm,0,.38,.004,0,0,0,.21);
    }
    const drop=new T.Mesh(new T.ShapeGeometry(path),new T.MeshBasicMaterial({color:black,transparent:true,opacity:.22,depthWrite:false}));
    shadow.add(drop);
    const hub=mini?.024:.047;
    spindle(body,blue,hub,.026,0,y,z-.007,axis,32);
    ring(body,silver,hub*.87,hub*.13,0,y,z+.006,0,32);
    bead(body,warm,hub*.69,0,y,z+.01,[1,1,.43]);
    bead(body,black,hub*.28,0,y,z+.014+hub*.25,[1,1,.45]);
    return f=>{h.rotation.z=shadow.rotation.z=-f*tau};
  }
  const second=needle(0,.845,.143,.0067,.166,red,.149,false);
  const minute=needle(upper,.102,.041,.0062,.14,pearl,.124,true);
  // Reflect the window in the domed crystal, keeping numerals legible underneath.
  const glass=new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:[
      'varying vec3 ray; varying vec2 flatPos;',
      'void main(){ vec4 eye=modelViewMatrix*vec4(position,1.);',
      'flatPos=position.xy;ray=reflect(normalize(eye.xyz),normalize(normalMatrix*normal));',
      'gl_Position=projectionMatrix*eye;}'
    ].join('\n'),
    fragmentShader:[
      'varying vec3 ray; varying vec2 flatPos;',
      'void main(){vec3 v=normalize(ray);float x=-v.x*.81+v.y*.59;',
      'float stripe=smoothstep(.17,.197,x)*(1.-smoothstep(.246,.255,x));',
      'float narrow=smoothstep(.268,.274,x)*(1.-smoothstep(.292,.298,x));',
      'float fade=smoothstep(.26,.8,length(flatPos));',
      'float edge=smoothstep(.76,.82,length(flatPos))*smoothstep(-.4,.6,flatPos.y);',
      'gl_FragColor=vec4(.90,.96,1.,.16*edge+(.03+.098*fade)*(stripe+.8*narrow));',
      '#include <encodings_fragment>',
      '}'
    ].join('\n')
  });
  const crystalGeometry=new T.SphereGeometry(.886,80,12,0,tau,0,pi/2);
  crystalGeometry.scale(1,.058,1);crystalGeometry.rotateX(axis);
  const crystal=new T.Mesh(crystalGeometry,glass);
  crystal.position.z=.182;crystal.renderOrder=1;body.add(crystal);
  // Merge by moving part, rather than one draw per screw or ridge.
  for(const [part,b] of bins){
    const geo=new T.BufferGeometry();
    for(const [key,attr,num] of [['position',b.pos,3],['normal',b.nrm,3],['tone',b.rgb,3],['finish',b.coats,2]]){
      geo.setAttribute(key,new T.Float32BufferAttribute(attr,num));
    }
    geo.setIndex(b.ix);
    const piece=new T.Mesh(geo,paint);piece.castShadow=true;part.add(piece);
  }
  bins.clear();
  function setTime(minutes,seconds=0){
    minute((minutes+seconds/60)/10);
    second(seconds/60);
    const elapsed=60*minutes+seconds;
    drive.rotation.z=-tau*elapsed/21;
    output.rotation.z=tau*elapsed/12;
  }
  function tick(t,ring=0){
    const push=Math.max(0,Math.min(1,ring));
    crown.position.y=1.19-.034*push;
    balance.rotation.z=3.39*Math.sin(t*5*pi);
    bow.rotation.x=-.04-.09*push;
  }
  setTime(2,8);
  return {group,setTime,tick};
};
