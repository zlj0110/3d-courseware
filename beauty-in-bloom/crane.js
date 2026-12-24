/* Red-crowned crane. Local forward -X, span along Z. */
window.makeCrane = function(THREE) {
  'use strict';
  const T=THREE, group=new T.Group(), PI=Math.PI, tau=2*PI;
  group.name='丹顶鹤';
  const rgb=n=>new T.Color(n).convertSRGBToLinear();
  const pos=[],col=[],idx=[],ink=rgb(0x172129),soot=rgb(0x354044),snow=rgb(0xfffdf0),blue=rgb(0xd8e2df);
  const mix=(a,b,t)=>a.clone().lerp(b,Math.min(1,Math.max(0,t)));
  function surface(n,m,point) {
    const start=pos.length/3;
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const [x,y,z,c]=point(i/n,j/m);
      pos.push(x,y,z);col.push(c.r*.47,c.g*.47,c.b*.47);
      if(i*j>0){
        const e=start+i*(m+1)+j;
        idx.push(e-m-2,e-m-1,e,e-m-2,e,e-1);
      }
    }
  }
  function mesh(name){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:8,specular:0x0c0c0c});
    const obj=new T.Mesh(geo,mat);obj.name=name;group.add(obj);
    pos.length=col.length=idx.length=0;
    return obj;
  }
  function loft(rows,sides=12){
    surface(rows.length-1,sides,(u,v)=>{
      const [x,y,h,w,c,z=0]=rows[Math.round(u*(rows.length-1))];
      return [x,y+h*Math.cos(tau*v),z+w*Math.sin(tau*v),c];
    });
  }
  function oval(x,y,z,l,h,w,c) {
    surface(8,12,(u,v)=>{
      const k=Math.sin(PI*u);
      return [x-l*Math.cos(PI*u),y+h*k*Math.cos(tau*v),z+w*k*Math.sin(tau*v),c];
    });
  }
  // Throat, white nape and rounded breast.
  const profile=[
    [-.808,.070,.019,.016,1],[-.785,.071,.031,.029,1],[-.749,.070,.040,.036,1],
    [-.718,.071,.038,.034,1],[-.680,.073,.029,.027,1],[-.632,.073,.025,.024,1],
    [-.554,.068,.023,.024,.84],[-.461,.050,.023,.024,.73],[-.370,.029,.024,.026,.65],
    [-.307,.016,.029,.032,.62],[-.257,.004,.039,.042,.60],[-.228,-.004,.055,.060,.47],
    [-.193,-.010,.074,.077,.11],[-.147,-.012,.088,.089,0],[-.073,-.010,.095,.098,0],
    [.013,-.005,.093,.100,0],[.10,.000,.083,.086,0],[.171,.006,.064,.071,0],
    [.245,.012,.046,.049,0],[.329,.013,.023,.038,0],[.362,.012,.007,.016,0],
    [.365,.012,.001,.001,0]];
  surface(profile.length-1,32,(u,v)=>{
    const [x,y,h,w,dark]=profile[Math.round(u*(profile.length-1))],c=Math.cos(tau*v);
    const hood=.57+Math.max(0,Math.min(1,(-x-.66)*8))*.29;
    const black=mix(ink,soot,.4+c*.42),pale=mix(blue,snow,.52+.45*c);
    return [x,y+h*c,w*Math.sin(tau*v),mix(pale,black,dark*(1-Math.max(0,Math.min(1,(c-hood)*9))))];
  });
  const crown=rgb(0xe72f25),horn=rgb(0xb59955),bill=rgb(0x837342);
  oval(-.745,.1035,0,.041,.012,.022,crown);
  loft([[-1.03,.064,.0009,.0008,ink],[-.995,.067,.004,.003,bill],[-.866,.071,.011,.010,horn],[-.805,.071,.016,.014,bill],[-.788,.070,.017,.015,bill]],10);
  for(const s of [-1,1]){
    oval(-.766,.078,s*.034,.0064,.0065,.0026,horn);
    oval(-.767,.078,s*.035,.0047,.0048,.0028,ink);
    oval(-.769,.08,s*.0375,.0013,.0013,.001,snow);
    loft([[-1.015,.065,.0005,.0006,ink,s*.001],[-.872,.071,.00075,.001,ink,s*.010],[-.807,.070,.001,.0015,ink,s*.014]],5);
    const d=s<0?.012:0,z=s*.03;
    loft([[.112,-.029,.020,.022,blue,z],[.209,-.037,.024,.021,blue,z],
          [.284,-.044,.012,.012,soot,z],[.354,-.047,.009,.009,ink,z],
          [.557,-.051+d,.006,.006,soot,z*1.24],[.580,-.05+d,.009,.009,ink,z*1.26],
          [.597,-.05+d,.006,.006,ink,z*1.29],[.857,-.041+d,.005,.005,ink,z*1.45],
          [.878,-.046+d,.007,.006,soot,z*1.5]],9);
    for(let j=-1;j<2;j++)loft([[.871,-.045+d,.004,.004,ink,z*1.5],[.925,-.049+d,.003,.003,ink,z*1.5+j*.009],
        [.993-Math.abs(j)*.023,-.057+d+j*.005,.0004,.0004,ink,z*1.5+j*.018]],5);
  }
  for(let i=-5;i<=5;i++){
    surface(6,4,(u,v)=>{
      const l=.218-.0021*i*i;
      return [.187+l*u,.025-.026*u*u+.009*Math.sin(PI*u)-.00065*i*i+.004*Math.sin(PI*v),
        i*(.009+u*.007)+.017*(2*v-1)*Math.pow(Math.sin(PI*u),.45),mix(blue,snow,v*.57+u*.45)];
    });
  }
  mesh('丹顶与长翎');
  for(const s of [-1,1]) {
    function feather(x0,z0,x1,z1,width,arch,tint,slope,curve,kind){
      const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz);
      surface(9,4,(u,v)=>{
        const r=v*2-1,w=width*Math.pow(Math.sin(PI*u),kind===1?.44:.32)*r*(1-.17*u);
        const x=x0+dx*u+w*dz/l+curve*Math.sin(PI*u),z=z0+dz*u-w*dx/l;
        const y=arch+slope*u+.013*Math.sin(PI*u)-.005*r*r+.006*r+.027*Math.sin(PI*z);
        const color=kind===1?mix(tint,ink,(u-.52)*1.51):tint.clone();
        color.multiplyScalar(.74+.15*(1-r*r)+.11*v+.08*u);
        return [x,y,s*z,color];
      });
    }
    for(let j=0;j<15;j++) {
      const t=j/14;
      feather(-.041,.054+.50*t,.314-.135*t+.017*Math.sin(PI*t),.102+.77*t,
        .061,.004-.00037*j,mix(ink,soot,.24+.38*Math.sin(1.7*j)), -.050+.055*t,.021,0);
    }
    const fingers=[[-.268,.868],[-.222,.963],[-.171,1.025],[-.115,1.061],[-.054,1.060],[.005,1.040],[.066,1.007],[.118,.969],[.156,.920],[.187,.865]];
    fingers.forEach(([x,z],i)=>{
      let k=i/9;
      feather(-.188+.201*k,.485+.055*k,x,z,.051,.027-.0021*i,
        mix(blue,snow,.75-.51*k),.038-.040*k,-.005+.016*k,1);
    });
    const rows=[[.017,-.139,.155],[.11,-.145,.128],[.23,-.152,.116],[.34,-.179,.094],[.48,-.199,.060],[.54,-.211,.033],[.63,-.221,-.017],[.73,-.229,-.092],[.815,-.246,-.226]];
    surface(rows.length-1,10,(u,v)=>{
      const [z,front,rear]=rows[Math.round(u*(rows.length-1))];
      return [front+v*(rear-front),.019+.028*Math.sin(PI*z)+.033*Math.sin(PI*Math.pow(v,.65))-.016*v-.024*u*u+.054*u*u*u,
        s*z,mix(snow,blue,.22+.27*v+.26*u)];
    });
    for(let j=0;j<15;j++){
      const t=j/14;
      feather(-.105-.085*t,.027+.514*t,.157-.176*t,.071+.636*t,.041,
         .048-.013*t,mix(blue,snow,.65+.22*Math.sin(j*2.5)), -.025+.013*t,.004,2);feather(-.115-.085*t,.023+.51*t,.144-.169*t,.068+.609*t,.042,-.007-.010*t,mix(blue,snow,.45+.19*Math.sin(j*2.2)), -.027+.005*t,.003,2);
    }
  }
  const wings=mesh('初级飞羽与覆羽');
  wings.frustumCulled=false;
  const bend={value:new T.Vector3()},twist={value:0};
  wings.material.onBeforeCompile=shader=>{
    shader.uniforms.craneBend=bend;shader.uniforms.craneTwist=twist;
    shader.vertexShader='uniform vec3 craneBend; uniform float craneTwist;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      float zAbs=abs(position.z), sideZ=sign(position.z);
      vec3 h=clamp(vec3(zAbs-.04,zAbs-.37,zAbs-.68),vec3(0.),vec3(.33,.31,.55));
      vec3 sn=sin(craneBend),cs=cos(craneBend);
      float wingAng=mix(mix(craneBend.x,craneBend.y,smoothstep(.29,.45,zAbs)),craneBend.z,smoothstep(.58,.78,zAbs));
      float a=cos(wingAng), b=sin(wingAng)*sideZ;
      objectNormal.yz=mat2(a,-b,b,a)*objectNormal.yz;
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float height=position.y+craneTwist*position.x*smoothstep(.1,.84,zAbs);
      transformed.y=dot(h,sn)+a*height;
      transformed.z=sideZ*(min(zAbs,.04)+dot(h,cs))-b*height;
    `);
  };
  function update(t){
    const p=t*3.84,wave=.27+.73*Math.pow(.5+.5*Math.cos(t*1.17-.15),1.6);
    bend.value.set(.155+.48*wave*Math.sin(p),.073+.63*wave*Math.sin(p-.48),.105+.78*wave*Math.sin(p-.88));
    twist.value=.31*wave*Math.cos(p-.36);
  }
  update(0);
  return {group,update};
};
