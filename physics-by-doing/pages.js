window.Report=(()=>{
const icon=k=>symbols[k]||'',two=n=>('0'+n).slice(-2);
const anchors=[[2,'学校概况'],[8,'核心理念'],[11,'课堂实践'],[27,'生活素材'],[30,'成长感悟'],[31,'成果转化']];
const section=n=>anchors.filter(a=>a[0]<=n).at(-1)||[1,'物理教学经验微报告'];
const guide=[[8,'核心理念','做中学，让学习真实发生'],[11,'课堂实践','一年多来，五大类、60 多项实验'],[27,'生活素材','从现象中挖掘物理问题'],[30,'成长感悟','教学相长，同伴托举'],[31,'成果转化','竞赛指导与项目延伸']];
const safe={13:'仅作光路模拟。严禁直视太阳，远离易燃物，切勿模仿点火。',14:'严禁学生接触市电，绝不改装或用铁丝探测。氖管不亮也可能带电，须由专业人员核验。',16:'仅供观察，严禁学生接触市电或自行试验。',19:'专业条件下的演示记录，请勿自行使用燃气和明火。',20:'避免光束直射眼睛，切勿用透镜直视太阳。',23:'涉及高温或明火的画面仅供观察，请勿模仿。',24:'聚光实验仅供观察，请勿直视太阳或聚光引火。',25:'涉及高温和燃烧的画面仅供观察，请勿模仿。',27:'生活现象记录，仅供观察，请勿模仿。'};
const heads={4:'尊重差异，因材施教',5:'红色铸魂，绿色润心',6:'学向上、品向美、行向远的未来少年',8:'做中学，让学习真实发生',9:'学力课堂',11:'把生活现象搬进课堂',12:'近两年来，我带着学生做了 <em>120 多</em>项实验',13:'凸透镜点火',14:'验电笔验电',19:'鲁本斯火焰管',30:'教学相长，从课堂走向应用',31:'从课堂实验走向赛事',32:'“安静点”让声学走进生活',33:'华商报报道'};
const tag=t=>'<div class="tag">'+t+'</div>';
const jump=(n,v)=>'<button class="go" data-jump="'+n+'">'+v+icon('arrow-right')+'</button>';
const lab=(k,t)=>'<button class="toLab" data-lab="'+k+'">'+icon('rotate-3d')+t+icon('arrow-up-right')+'</button>';
const model=k=>'<div class="modelArea" data-device="'+k+'"></div>';
const info=(n,t='')=>tag(t||section(n)[1])+'<h2>'+(heads[n]||deck[n].title)+'</h2>';
const guard=n=>safe[n]?'<p class="caution">'+safe[n]+'</p>':'';
const item=(n,i)=>{
 const [id,v]=deck[n].items[i],caption=v?'播放视频':'查看图片';
 const key=[1,20,41,107].includes(id)?'p':'t';
 return '<button class="photo pic'+id+' '+(v?'film':'still')+'" data-media="'+i+'" aria-label="'+caption+' '+(i+1)+'" style="--delay:'+Math.min(i*50,360)+'ms"><img draggable="false" src="'+asset(key+id+'.webp')+'" alt="'+deck[n].title+' '+(i+1)+'">'+(v?'<span class="play">'+icon('player-play')+'</span><span class="stamp">00:'+two(Math.round(times[v]))+'</span>':'<span class="stamp">'+(n===10||n===29?two(i+1):icon('zoom-in'))+'</span>')+'</button>'
};
const photos=n=>'<div class="photos count'+deck[n].items.length+' grid'+n+'">'+deck[n].items.map((x,i)=>item(n,i)).join('')+'</div>';
const strip=(words,cl='')=>'<div class="strips '+cl+'">'+words.map(([a,b,c],i)=>'<article><div class="mark">'+two(i+1)+'</div><h3>'+a+'</h3>'+(c?'<strong>'+b+'</strong><p>'+c+'</p>':'<p>'+b+'</p>')+'</article>').join('')+'</div>';
const concept={
 8:[['贯彻“做中学”','动手操作、亲眼观察',['发现问题','大胆猜想','实验探究','验证反思'],'在实践中建构知识、锻炼思维。保护好奇心，培养敢于提问、乐于探究的创新素养。'],['学力课堂','从生活问题入手',['思考','提问','再思考','探究','得结论'],'不拘泥课本与套路，积极回应学生天马行空的问题。亲历知识形成过程，从底层逻辑理解规律与概念。']],
 13:[['会聚原理','太阳光可近似看作平行光。凸透镜使光会聚，焦点处的光斑最小，能量集中，纸张吸收光能后温度可能升至燃点。'],['观察光斑','改变光屏与透镜的距离，观察光斑大小。焦点与焦距有什么关系？光能怎样转化为内能？'],['育人价值','从“放大镜能不能点火”的生活疑问切入，保护提问热情。让学生在模拟观察中理解凸透镜的会聚作用。']],
 14:[['工作原理','氖管式验电笔中，微弱电流通过氖管时会使它发光。高阻值电阻起限流作用。观察外壳内的电阻、氖管和弹簧。'],['安全判断','氖管发光提示可能带电。验电笔损坏、接触不良等也会造成氖管不亮，不能凭这一现象判断是否安全。'],['课堂生成','旧验电笔与新式插孔不匹配，测不到。一次“测不出”，变成一次真实的探究。如何判断测量工具是否适用？']]
};
const tabs=(list,key=0)=>'<div class="tabs">'+list.map(([t],i)=>'<button data-tab="'+i+'" aria-pressed="'+(key===i)+'">'+t+'</button>').join('')+'</div>';
function tabBody(n,i){
 if(n===12)return '<div class="catalog">'+topics[i][1].split('、').map((s,j)=>{
  const jumpLab={'示波器看声音':'scope','凸透镜点火':'optics','验电笔验电':'tester'}[s];
  return '<div><b>'+two(j+1)+'</b>'+(jumpLab?'<button class="inlineLab" data-lab="'+jumpLab+'">'+s+'<span>3D '+icon('arrow-up-right')+'</span></button>':s)+'</div>'
 }).join('')+'</div>';
 const [a,b,c,d]=concept[n][i];
 if(n===8)return '<h3>'+b+'</h3><div class="chain">'+c.map((s,k)=>(k?icon('arrow-right'):'')+'<b style="--delay:'+k*140+'ms">'+s+'</b>').join('')+'</div><p>'+d+'</p>';
 return '<p>'+b+'</p>'
}
const tabPanel=n=>tabs(n===12?topics:concept[n])+'<div id="tabBody">'+tabBody(n,0)+'</div>';
function page(n){
 let c='',content='';
 switch(n){
 case 1:
  c='hero';
  content='<div class="intro">'+tag('物理教学经验微报告')+'<h1>立足<em>“做中学”</em><br>让学生爱上物理</h1><p class="motto">实验不一定提高成绩，但不实验，一定不是物理</p><div class="byline"><strong>汇报人　单琦</strong><span>2026 年 12 月 28 日</span></div><div class="start">'+jump(2,'开始汇报')+lab('optics','探索光路')+'</div></div><div class="heroRig">'+model('optics')+'<div class="hint liveonly">'+icon('hand-move')+'拖动旋转光具座</div></div>';break;
 case 2:
  c='school';
  content='<img class="campus" src="'+asset('p1.webp')+'" alt="渭滨第一学校"><div>'+tag('宝鸡市渭滨第一学校')+'<h1>适性教育</h1><p>为学生的发展创造无限可能</p></div>';break;
 case 3:
  c='contents';
  content='<div class="schoolbrief">'+tag('学校概况')+'<h2>九年一贯制</h2><p><b>学段贯通</b>1—9 年级，衔接小学与初中培养。</p><p><b>建校三年</b>新校处于成长打磨阶段，体系持续完善。</p><p><b>育人定位</b>以适性教育为主线，建设新优质学校。</p></div><div class="links">'+tag('汇报目录')+guide.map(([k,t,s],i)=>'<button data-jump="'+k+'"><small>'+two(i+1)+'</small><b>'+t+'</b><span>'+s+'</span>'+icon('arrow-up-right')+'</button>').join('')+'</div>';break;
 case 4:
  c='vision';content='<div>'+info(4,'适性教育 · 核心办学理念')+'<p>尊重学生个性差异与成长节奏，让每个孩子都在适合自己的教育中获得成长。</p></div><div>'+tag('核心价值观')+'<h2>为学生的发展创造<em>无限可能</em></h2><p>不设成长上限、不拘一格育人，支持学生向上向善、特长发展。</p></div>';break;
 case 5:
  c='colored';content=info(5,'双色德育')+strip([['红色铸魂','厚植爱国情怀，传承红色基因<br>树立远大理想与正确价值观<br>把个人成长融入家国发展'],['绿色润心','践行绿色发展理念，涵养生态文明意识<br>尊重生命，涵养健康身心与向上品格<br>在日常中学会自律、向善、合作']])+'<p class="sum">把立德树人贯穿育人全过程。</p>';break;
 case 6:
  content=info(6,'培养目标')+strip([['学向上','勤学善思 · 求知进取','保持好奇与专注，主动学习知识与技能，打好成长的学识基础。'],['品向美','立德向善 · 涵养审美','塑造美好品格，懂得尊重与合作，提升审美情趣与人文素养。'],['行向远','脚踏实地 · 担当长远','养成良好习惯与意志，面向长远发展，勇于承担应有责任。']])+'<p class="sum">在物理课堂上，让每个孩子在动手探究中向上、向善、向远。</p>';break;
 case 7:
  c='ask';content='<div>'+tag('从教学中的疑问出发')+'<h2>我怎么才能<em>教好物理？</em></h2><h3>我要培养什么样的学生？</h3><p>是刷题刷出来的高分学生，<br>还是有所作为的有为青年？</p></div><div class="heroRig">'+model('scope')+lab('scope','观察波形')+'</div>';break;
 case 8:c='process';content=info(n)+tabPanel(n);break;
 case 9:c='ability';content=info(n,'核心理念 · 以学为中心、素养导向、学科育人')+strip([['自主','独立思考，自主探究'],['合作','同伴互助，思维碰撞'],['提问','敢于质疑，主动发问'],['反思 · 创新','复盘改进，迁移创造']])+'<p class="sum">学历案重在方向引领，我的很多学历案，其实就是一份份实验报告。</p>';break;
 case 11:c='split';content='<div>'+info(n)+'<h3>让学生亲手做、亲眼见</h3><p>我不希望学生只知其然、不知其所以然。经常自己先观察先思考，再把问题带入课堂，引导学生从生活中发现问题、提出问题、积极探究，亲历知识形成的过程。</p><ul><li>保障深度思维权、有效练习权</li><li>能动手实操，就不用视频替代</li><li>在动手、观察、质疑中完成思维建构</li></ul></div>'+photos(n);break;
 case 12:c='inventory';content=info(n,'课堂实践 · 从零散现象洞悉科学本质，建构知识模型')+tabPanel(n);break;
 case 13:case 14:{
  const k=n===13?'optics':'tester';c='experiment';
  content='<div class="exptext">'+info(n,n===13?'光学 · 重点实验':'电学 · 重点实验')+tabPanel(n)+guard(n)+lab(k,'进入实验室')+'</div><div class="instrument">'+model(k)+Workshop.controls(k)+'</div>';break}
 case 19:
  c='split featured';content='<div>'+info(n,'做中学 · 实验现场')+'<p>通过示波器显示声音的特性，帮助学生区分音调、响度和音色。</p>'+lab('scope','调节声波并试听')+guard(n)+'</div>'+photos(n);break;
 case 31:
  c='split awards';content='<div>'+info(n,'成果转化 · 竞赛指导')+'<h3>科学实验能力大赛</h3><p>获区级一等奖、二等奖，一人获市级三等奖。</p><h3>科学探究建模大赛</h3><p>获省级一等奖。</p></div>'+photos(n);break;
 case 32:
  c='split awards';content='<div>'+info(n,'成果转化 · 项目延伸')+'<p>受郑晓博主任自研软件启发，在我的引导协助下，学生依托课堂声学知识，设计研发了噪声检测与优化策略软件。</p><ul><li>采集噪声数据，分辨环境噪声等级。</li><li>推荐适合学习、办公、休息的安静场所。</li><li>未来设想是实时监测校园各处声环境，同步各点位影像，服务师生，乃至更多人。</li></ul>'+lab('scope','回看声学实验')+'</div>'+photos(n);break;
 case 33:c='split news';content='<div>'+info(n,'成果转化 · 做中学')+'<p>很多时候不是老师成就学生，而是学生成就老师。</p><p>享受和孩子们一起探究成长的过程。</p><button class="toLab" data-open-news>'+icon('zoom-in')+'放大阅读报纸</button></div>'+photos(n);break;
 case 34:c='hero final';content='<div class="intro">'+tag('单琦 · 物理教学经验微报告')+'<h1>感谢各位<em>聆听</em></h1><p>以“做中学”为路径，以学力课堂为锚点<br>用好实验这把钥匙，呵护学生好奇心</p>'+jump(1,'回到封面')+'</div><div class="heroRig">'+model('optics')+'</div>';break;
 default:{
  c='gallery';
  const count=deck[n].items.length,films=deck[n].items.filter(a=>a[1]).length;
  const special={10:'学力课堂 · 实验报告',27:'物理与生活 · 实验现场',28:'物理与生活 · 实验现场',29:'成长感悟 · 同伴托举',30:'成长感悟'};
  const workshop={16:'tester',18:'scope',20:'optics',24:'optics'}[n];
  content='<div class="galleryHead"><div>'+info(n,special[n]||'做中学 · 实验现场')+'</div><div>'+(workshop?lab(workshop,'3D 演示'):'')+'<span>'+(films?films+' 段视频　':'')+(count>films?(count-films)+' 张图片':'')+'</span></div></div>'+photos(n)+guard(n);break}
 }
 return '<section class="page '+c+' p'+n+'">'+content+'</section>'
}
return {page,anchors,section,tabBody,safe}
})();