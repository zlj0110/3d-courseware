import {createStudio} from './studio.js'
import {createSound} from './sound.js'
import drum from './ch1.png'
import horn from './ch2.png'
import gauge from './ch3.png'
import trophy from './ch4.png'
const by=id=>document.getElementById(id)
const icons=__ICONS__, icon=name=>icons[name]||'', pad=x=>String(x).padStart(2,'0')
const btn=(k,txt,ic='',cls='soft')=>'<button data-do="'+k+'" class="'+cls+'">'+icon(ic)+txt+'</button>'
const goto=(n,txt,cls='')=>'<button class="'+cls+'" data-go="'+n+'">'+txt+'</button>'
const note=(label,body,type='')=>'<div class="hint '+type+'"><h3>'+icon(type==='good'?'check':'bulb')+label+'</h3>'+body+'</div>'
const chapters=[
 ['声音的产生',drum,'#c45223',1,3],['声音的传播',horn,'#007f83',4,7],
 ['声速与测量',gauge,'#3566b0',8,9],['当堂挑战',trophy,'#99650d',10,11]]
const pages=[
 ['cover','声音的产生与传播'],
 ['pluck','发声时，什么在动？','上下拖动尺尖，松手后再按住它。听一听，声音在什么时候消失？',['钢尺','橡皮筋','空架琴弦','共鸣箱琴弦']],
 ['drum','鼓面上的小舞者','把彩纸屑撒在鼓面上。改变敲击力度，比较纸屑跳起的高度。'],
 ['fork','看见音叉的振动','敲响音叉。观察靠近它的小球，或把叉尖浸入水中，看水面有什么变化。',['悬挂乒乓球','叉尖入水']],
 ['medium','声音靠什么传过去？','对着纸杯说话，再夹住棉线。如果纸杯还在振动，另一端听得清吗？',['拉紧棉线','夹住棉线','贴桌听声','水中敲石','空气传声']],
 ['bell','抽走空气，还听得见吗？','先让电铃响起来。慢慢抽气，注意比较锤头的动作和你听到的铃声。'],
 ['wall','回音壁的秘密','想象两个人贴近弧形墙面说话。沿着亮起的声路，数一数声音改变了几次方向。'],
 ['flame','用火焰看声波','鲁本斯火焰管接入不同频率的声音。看看一排火焰会形成几组高低起伏。',['170 Hz','255 Hz','340 Hz']],
 ['race','声音在谁那里跑得快？','让声音同时通过 510 m 的空气、水和钢。先猜猜哪一个接收器最先亮起。',['实际用时','慢放 4 倍']],
 ['speed','给声音计时','已知人与墙的距离，怎样利用回声算出声速？移动墙面，观察往返时间。',['回声法','闪光计时法']],
 ['quiz','当堂挑战'],['summary','把声音的旅程讲给同桌听']
].map(([id,title,lead,modes],i)=>({id,title,lead,modes,chapter:chapters.findIndex(c=>i>=c[3]&&i<=c[4])}))
const checks=[
 ['吹笛子时，主要是哪一部分振动发声？',['笛管里的空气柱','按孔的手指','从笛口飘出的水汽'],0,'气流激发笛管里的空气柱振动。正在发声的物体叫声源。',1],
 ['航天员在舱外为什么不能直接交谈？',['失重时声带不能振动','太空近似真空，缺少传声介质','头盔让声速变为零'],1,'声波需要介质。舱外几乎没有空气，两人可借助无线电设备联系。',5],
 ['乒乓球被音叉弹开，这个实验用了什么方法？',['把小球当作声源的替代法','测量声音快慢的计时法','把微小振动变成明显摆动的转换法'],2,'乒乓球让微小的振动容易观察，它不负责把声音放大。',3],
 ['使用土电话时，夹住棉线为什么听不清？',['棉线的振动受到阻碍','纸杯里的空气都跑掉了','棉线中的声速变成了光速'],0,'说话声让杯底振动。夹住棉线会阻碍振动沿棉线传给另一端的杯底。',4],
 ['火焰管通入声音后，火焰为什么高低起伏？',['声波把火苗沿管子带走了','管内气体形成驻波，各孔出气量不同','火焰本身成了唯一的传声介质'],1,'声波能在气体中传播。入射波与反射波叠加形成驻波，出气量的差异使火焰有高有低。',7],
 ['早期测声速时，为什么看到远处闪光就开始计时？',['光和声音一样快，声速是 2s/t','光比声音慢，声速是 t/s','光的用时可忽略，单程声速近似 s/t'],2,'光比声音快得多。看到闪光至听到声音的间隔近似为声音走过单程距离 s 的时间 t。回声法才需要算往返路程。',9]
]
const key='sound-classroom:diary:v1'
let saved={}
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
const clean=()=>({seen:[],answers:[],records:[],notes:{},muted:false})
let book={...clean(),...saved},q=0,pg=0,page=pages[0],studio,elapsed=0,nowStart=0,runLength=0,active=false,
 state={},stamp=0,pressure=null,toastID,held=false
const sound=createSound();sound.mute(book.muted)
const save=()=>{try{localStorage.setItem(key,JSON.stringify(book))}catch{}}
const age=()=>Math.max(0,(performance.now()-nowStart)/1000)
const toast=t=>{by('toast').textContent=t;by('toast').hidden=false;clearTimeout(toastID);toastID=setTimeout(()=>by('toast').hidden=true,2400)}
const dialog=by('dialog')
function modal(title,html){
 by('paper').innerHTML='<div class="dialogtitle"><h2>'+title+'</h2><button class="close" data-do="close" aria-label="关闭">'+icon('x')+'</button></div><div class="dialogbody">'+html+'</div>'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function audioIcon(){
 const b=by('audio')
 b.innerHTML=icon(book.muted?'volume-off':'volume');b.title=book.muted?'打开声音':'静音'
 b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(book.muted))
}
function fullscreen(){
 by('full').innerHTML=icon(document.fullscreenElement?'arrows-minimize':'arrows-maximize')
 by('full').title=document.fullscreenElement?'退出全屏':'全屏';by('full').setAttribute('aria-label',by('full').title)
}
function home(){
 by('chapters').innerHTML=chapters.map(([name,img,c,p,end],i)=>{
  let done=i===3?book.answers.filter((v,j)=>checks[j][2]===v).length===6:book.seen.filter(v=>v>=p&&v<=end).length===end+1-p
  return '<button data-go="'+p+'" style="--clr:'+c+'"><img alt="" src="'+img+'"><span class="chapter"><small>'+(done?'已完成':'第 '+pad(i+1)+' 章')+'</small><strong>'+name+'</strong></span>'+icon(done?'check':'chevron-right')+'</button>'
 }).join('')
 listen()
}
function listen(){by('listen').innerHTML=active?icon('player-stop')+'停止试听':icon('volume')+'试听声音'}
function contents(){
 modal('课程目录',chapters.map(([name,img,c,p,end],i)=>'<h3>'+pad(i+1)+'　'+name+'</h3><div class="contents">'+pages.slice(p,end+1).map((v,k)=>goto(p+k,'<small>'+pad(p+k)+'</small>'+(['拨动钢尺与琴弦','鼓面纸屑','音叉实验','传声的介质','真空铃','天坛回音壁','鲁本斯火焰管','比较声速','测量声速','六题挑战','课堂小结'][p+k-1])+(book.seen.includes(p+k)?icon('check'):''),pg===p+k?'active':'')).join('')+'</div>').join('')+
 '<div class="row">'+goto(0,icon('home')+'首页','link')+btn('goals','学习目标','book-2','link')+btn('notes','实验记录','clipboard-list','link')+btn('clear','清除进度','refresh','link')+'</div>')
}
function pager(){
 by('pager').innerHTML=goto(pg-1,icon('chevron-left')+(pg===1?'首页':'上一页'),'ghost')+
 '<div class="progress">'+pages.slice(1).map((p,i)=>'<button title="'+p.title+'" aria-label="'+p.title+'" class="step '+(pg===i+1?'current':book.seen.includes(i+1)?'past':'')+'" data-go="'+(i+1)+'"></button>').join('')+
 '<span class="stepcount">'+pad(pg)+' / 11</span></div>'+goto(pg===11?0:pg+1,(pg===11?'返回首页':pg===10?'课堂小结':pg===9?'当堂挑战':'下一页')+icon('chevron-right'),'primary')
}
function mark(){
 if(!pg||book.seen.includes(pg))return
 book.seen.push(pg);save();pager()
}
function go(n){
 if(n<0||n>11)return
 dialog.close()
 stop(true)
 pg=n;page=pages[n]
 state={age:100,mode:0,power:pg===5?1:pg===9?.5:.8,energy:0,progress:0,distance:340}
 pressure=null;stamp=-1;held=false;elapsed=0;active=false
 document.body.classList.toggle('home',pg===0)
 by('lesson').innerHTML=''
 by('stage').classList.toggle('friends',pg>=10)
 by('view').setAttribute('aria-label',page.title+'，拖动旋转，按回车'+(!pg?'试听':pg>=10?'与搭档打招呼':'操作实验'))
 if(!n)home()
 else {
  if(pg===10){q=checks.findIndex((a,i)=>book.answers[i]==null);if(q===-1)q=6}
  if(pg===11)mark()
  render();pager()
  by('lesson').classList.remove('run');void by('lesson').offsetHeight;by('lesson').classList.add('run')
 }
 studio?.show(page.id)
 window.scrollTo(0,0)
}
function prompt(){
 const m=state.mode
 switch(pg){
 case 1:return ['上下拖动尺尖，松手后再按住它。听一听，声音在什么时候消失？','上下拖动橡皮筋再松手。它和钢尺发声时有什么共同特征？','拨响空架上的琴弦，记住声音的强弱。再换上共鸣箱比较。','用相同的力拨动同一根弦。加上共鸣箱以后，你觉得哪一次更响？'][m]
 case 4:return ['对着纸杯说话，再夹住棉线。如果纸杯还在振动，另一端听得清吗？','让棉线保持拉紧，用夹子夹在中间。试试另一端能否听清。','让听筒贴着桌面，轻敲桌子的另一端。声音沿什么物质传来？','两块石头在水中相碰，浸在水里的接收器能收到声音吗？','盯住金色圆圈里的红点。当声波传到另一端时，它也一直向前跑吗？'][m]
 case 9:return m?'早期实验中，看到远处炮口的闪光开始计时，听到炮声就停止。试着改变两地的距离。':page.lead
 default:return page.lead
 }
}
function range(label,id,min,max,step,v,suffix){
 return '<label class="range"><span class="between">'+label+'<output id="out">'+v+suffix+'</output></span><input type="range" aria-label="'+label+'" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>'
}
function options(){
 let items=page.modes
 return !items?'':'<div class="modes '+(items.length===3?'three':items.length===5?'five':'')+'">'+items.map((v,i)=>'<button data-mode="'+i+'" aria-pressed="'+(state.mode===i)+'">'+v+'</button>').join('')+'</div>'
}
function label(){
 if(pg===5)return active?'关闭电铃':'打开电铃'
 if(pg===7)return active?'关闭声源':'开启声源'
 if(pg===4)return ['开始通话','开始通话','轻敲桌面','碰击石块','启动扬声器'][state.mode]
 if(pg===1)return ['拨动钢尺','拉放橡皮筋','拨动琴弦','拨动琴弦'][state.mode]
 return {2:'敲一下鼓',3:'轻敲音叉',6:'沿墙喊话',8:'同时发声',9:'发声计时'}[pg]
}
function controls(){
 let html=''
 if(pg===2)html=range('敲击力度','strength',10,100,5,Math.round(state.power*100),'%')
 if(pg===5)html=range('罩内空气剩余量','air',0,100,1,Math.round(state.power*100),'%')
 if(pg===9)html=range(state.mode?'两地距离 s':'到墙距离 s','distance',34,646,17,state.distance,' m')
 html+='<div class="row"><button class="btn" data-do="action" id="exp">'+icon(active&&[5,7].includes(pg)?'player-stop':'player-play')+label()+'</button>'
 if([1,2,3].includes(pg))html+=btn('damp','按住止声','hand-click')
 if(pg===5)html+=btn('pump','抽气')+btn('fill','放气')
 if(pg===8||pg===6)html+=btn('reset','复位','refresh')
 if(pg===9)html+=btn('calc','实测计算','calculator')
 return html+'</div>'
}
function what(){
 const m=state.mode,played=state.age<100||active
 if(held&&pg<=3)return ['按住以后','振动停止，声源就停止发声。已经发出的声音仍会在介质中继续传播。']
 switch(pg){
 case 1:return played?(m<2?['看与听','发声的物体叫<b>声源</b>。尺尖和橡皮筋发声时都在振动。试试在声音消失前按住它。']:['对照实验','琴弦带动箱体和箱内空气一起振动，使更多空气参与振动，声音更响。']):['先亲手试试','手指轻触自己的喉部，先不说话，再轻声说“啊”。感觉到振动了吗？']
 case 2:return played?['转换法','鼓面振动使纸屑跳起。用明显的纸屑运动，可以观察到不易看清的鼓面振动。']:['观察线索','看不清鼓面的振动时，试着把目光放在一片纸屑上。']
 case 3:return played?['转换法',m?'振动的叉尖激起水花。水花把肉眼很难直接看清的振动显示出来。':'小球碰到正在振动的叉臂，被弹开。小球把微小振动变成了明显的摆动。']:['先猜一猜',m?'把静止的叉尖浸入水中，会持续激起水花吗？':'音叉看起来几乎没动，怎样用小球证明它在振动？']
 case 4:return played?['传声的介质',['振动从杯底经拉紧的棉线传到另一个杯底，带动空气振动。','夹子阻碍了振动沿棉线传递，另一端的声音变弱。','桌子能把敲击产生的振动传到接收器。<b>固体</b>可以传声。','接收器收到了石块相碰的声音。水是<b>液体</b>，也能传声。','空气疏密相间的区域向前移动。红点只在原位附近来回振动，声波把能量传到远处。'][m]]:['观察线索',m===4?'蓝点和红点代表空气微团。画面为慢动作示意，请比较红点与疏密区域的运动。':'留意声音从哪一端发出、经过什么物质、最后到达哪里。亮点表示振动传播的方向。']
 case 5:return !active?['对照条件','保持电铃的敲击不变，只改变罩内空气量。这里忽略底座等固体的传声。']:
 state.power<.005?['理想真空','锤头还在敲击，空气传来的声音却消失了。实际抽气只能接近真空，由减弱趋势推知<b>真空不能传声</b>。']:
 state.power<.99?['空气正在传声','电铃仍在振动。罩内空气越少，传出的铃声越弱。再放入空气，听听会发生什么。']:['开始对照','此时空气充足，铃声清楚。点击“抽气”，也可以直接拖动滑块。']
 case 6:return played?['沿弧面多次反射','声波遇到平滑的弧形墙面会反射。经过多次反射，声音能沿墙传到远处。亮线是放慢的传播路径示意。']:['天坛回音壁','找出墙两端的发声器和接收器。轻声喊话，看看声波在弧面上怎样转弯。']
 case 7:return active?['气柱共鸣','管内声波反射、叠加形成驻波，各孔平均出气量不同，火焰便有高有低。改变频率，比较波峰的间距。']:['仅作虚拟演示','先观察没有声音时的火焰。火焰高度受气流和声源影响，动画只展示一种情况。请勿自行点火尝试。']
 case 8:return played?['同程比较','在这些条件下，钢中约 5200 m/s，水中约 1500 m/s，<b>15 ℃ 空气中约 340 m/s</b>。介质不同，声速通常不同。']:['怎样比较','路程相同，用时越短，声速越大。慢放时，表盘仍显示声音实际传播所需的时间。']
 case 9:return ['<span id="meter">模拟计时　'+elapsed.toFixed(2)+' s</span>',played&&!active?equation(state.distance,elapsed,m):m?'单程路程为 s，故 <b>v = s / t</b>。光速远大于声速，可忽略光的传播时间。':'声音到达墙面后再返回，路程为 2s。<br>所以 <b>v = 2s / t</b>。']
 }
}
function equation(d,t,m){
 const f=m?'s':'2s'
 return '<b>v = '+f+' / t = '+(m?'':'2 × ')+d+' / '+t.toFixed(2)+' ≈ '+(d*(m?1:2)/t).toFixed(1)+' m/s</b>'
}
function hint(){
 if(!by('hint')||pg<1||pg>9)return
 let [title,txt]=what()
 by('hint').innerHTML=note(title,txt,state.age<100?'live':'')
}
function render(){
 const c=page.chapter
 const heading='<div class="tag">'+icon(pg===10?'trophy':pg===11?'book-2':'flask-2')+chapters[c][0]+'<span></span>'+(pg<10?'实验 '+pad(pg):pg===10?'六题自测':'课堂小结')+'</div>'
 by('lesson').innerHTML=heading+(pg===10?quiz():pg===11?summary():
 '<h2>'+page.title+'</h2><p class="lead">'+prompt()+'</p>'+options()+'<div class="control">'+controls()+'</div><div id="hint" aria-live="polite"></div><div class="between footlink">'+btn('notes','记录发现','pencil','link')+btn('think','想一想','bulb','link')+'</div>')
 hint()
}
function changeMode(n){
 if(n===state.mode)return
 const on=pg===7&&active
 stop(true);held=false;state.mode=n;state.progress=0;state.age=100;elapsed=0
 if(on)action()
 render();studio?.redraw()
}
function stop(clear=false){
 active=false;pressure=null;sound.stop();state.energy=0;state.bend=null
 if(clear)state.age=100
}
function action(strength=1){
 if(dialog.open)return
 if(pg>=10){active=true;nowStart=performance.now();runLength=.9;sound.play('yes');return}
 if([0,5,7].includes(pg)&&active){
  stop(true)
  if(!pg)listen();else render()
  return
 }
 held=false;active=true;elapsed=0;state.progress=0;state.age=0;state.energy=1
 if(pg===1){state.bend=null;state.sign=Math.sign(strength);state.power=Math.min(1,Math.abs(strength))}
 runLength=[4,4,1.6,4,state.mode===4?6:2,Infinity,3,Infinity,state.mode===0?1.5:6,(state.mode?1:2)*state.distance/340][pg]
 if(pg===8&&state.mode)sound.stop()
 else sound.play(page.id,state.mode,state.power,runLength)
 nowStart=performance.now()
 if(!sound.available)toast('设备暂不支持音频，可继续观察动画。')
 if(!pg)listen()
 else {
  mark()
  if([5,7].includes(pg)){stamp=-1;render()}
  else hint()
 }
 studio?.redraw()
}
function air(p){
 state.power=Math.max(0,Math.min(1,p))
 sound.setPower(state.power)
 const n=Math.round(state.power*100)
 if(by('air')){by('air').value=n;by('out').textContent=n+'%'}
 const key=active?(state.power<.005?0:state.power<.99?1:2):3
 if(key!==stamp){stamp=key;hint()}
}
function tick(now){
 if(pressure){
  let t=Math.min(1,Math.max(0,(now-pressure.start)/pressure.duration))
  air(pressure.from+(pressure.target-pressure.from)*(.5-.5*Math.cos(t*Math.PI)))
  if(t===1)pressure=null
 }
 if(!active)return state
 const a=age(),p=Math.min(1,a/runLength)
 state.age=Math.min(90,a);state.progress=p
 if(pg===0||pg>=10)state.energy=Math.min(1,4*(1-p))
 else if(pg<=3)state.energy=Math.pow(1-p,1.22)*(pg<3?state.power:1)
 else state.energy=1
 if(pg===9){
  elapsed=Math.min(a,runLength)
  const meter=by('meter')
  if(meter)meter.textContent='模拟计时　'+elapsed.toFixed(2)+' s'
 }
 if(p>=1){
   state.energy=0;active=false
   if(pg===0)listen()
   if(pg===9)hint()
 }
 return state
}

const questions=[
 ['如果按住正在发声的琴弦，会发生什么？','它的振动和发声同时停止','琴弦仍然发声，只是变得看不见',0,'振动停止，声源就停止发声。试着举出三个例子，比如声带、琴弦和鼓面。'],
 ['纸屑跳起来能说明什么？','纸屑是鼓声的声源','鼓面在振动',1,'鼓面把纸屑弹起。这种用容易看到的现象反映微小振动的方法叫转换法。'],
 ['乒乓球能把声音变大吗？','能，它是共鸣箱','不能，它让振动变得容易观察',1,'小球的摆动让我们看到振动的效果。空架和共鸣箱的对照才是为了比较声音的强弱。'],
 ['棉线为什么要拉紧？','便于把振动传给另一个纸杯','为了在棉线上制造真空',0,'拉紧的棉线能有效传递振动。夹住棉线，就会妨碍振动传递。'],
 ['不知道是否已抽成真空，能得出什么结论？','听不见就能证明里面没有任何气体','可从声音越来越弱推理出真空不能传声',1,'实际抽气的现象支持合理推理。底座也可能传声，应尽量减小这种影响。'],
 ['沿回音壁传声，声波经历了什么？','被平滑的弧形墙多次反射','在真空中沿直线传播',0,'声波在空气中传播，到达弧形墙面后不断改变传播方向。'],
 ['为什么火焰的高度有规律地变化？','管内的气体完全静止','气柱产生驻波，不同位置的出气量有差异',1,'声音能在气体中传播。反射波和入射波叠加，在合适频率下形成明显的驻波。'],
 ['为什么先看到闪电，后听到雷声？','远处的光比声音更早到达','雷声在空中停留了一会才传播',0,'光速远大于声速。在 15 ℃ 左右，若两者相差 3 s，雷电处距你约 1020 m。'],
 ['离墙 85 m，经过 0.50 s 听到回声，声速约为多少？','170 m/s','340 m/s',1,'声音往返共走了 170 m，除以 0.50 s，得到 340 m/s。']
]
function think(choice){
 const [question,a,b,k,reason]=questions[pg-1]
 modal('想一想','<h3>'+question+'</h3><div class="options">'+[a,b].map((s,i)=>'<button class="'+(i===choice?(i===k?'good':'bad'):'')+'" data-pick="'+i+'"><span>'+['A','B'][i]+'</span>'+s+'</button>').join('')+'</div>'+(choice!=null?note(choice===k?'推理正确':'再观察一次',reason,choice===k?'good':'bad'):''))
}
function quiz(){
 let correct=checks.filter((v,i)=>book.answers[i]===v[2]).length
 if(q>=6){
   return '<h2>答对了 '+correct+' / 6 题</h2><p class="lead">'+(correct===6?'六道题全部通过。试着用自己的话讲出每个答案的依据。':'选择下面的题号，再想一想。')+'</p><div class="modes three">'+checks.map((a,i)=>'<button data-question="'+i+'" aria-pressed="'+(book.answers[i]===a[2])+'">'+icon(book.answers[i]===a[2]?'check':'refresh')+'第 '+(i+1)+' 题</button>').join('')+'</div><div class="row">'+btn('redo','重新挑战','refresh')+goto(11,'整理收获'+icon('arrow-right'),'btn')+'</div>'
 }
 const [question,opts,ans,why,target]=checks[q],picked=book.answers[q],ok=ans===picked
 return '<h2 class="question">第 '+(q+1)+' 题 <small>/ 6</small></h2><p class="lead">'+question+'</p><div class="options">'+opts.map((x,i)=>'<button data-answer="'+i+'" class="'+(i===picked?ok?'good':'bad':'')+'"><span>'+['A','B','C'][i]+'</span>'+x+'</button>').join('')+'</div>'+
 (picked==null?'':note(ok?'答对了':'再想一想',why,ok?'good':'bad'))+
 '<div class="row quiznav">'+(q>0?btn('backQ','上一题','chevron-left','link'):'')+
 (picked!=null?goto(target,'回看实验','link')+btn('nextQ',q===5?'查看结果':'下一题','arrow-right','btn'):'')+'</div>'
}
function summary(){
 return '<h2>我的声音笔记</h2><p class="lead">点选一个知识点，回到实验再验证一次。</p><div class="recap">'+[
 [1,'产生','发声体在振动。振动停止，发声停止。'],
 [4,'传播','固体、液体、气体都能传声。真空不能传声。'],
 [6,'反射','声波遇到墙面发生反射，可形成回声。'],
 [7,'共鸣','箱体与空气参与振动，能增强声音。气柱共鸣还能形成明显的驻波。'],
 [9,'声速','15 ℃ 空气中约为 340 m/s。单程 v = s/t，回声 v = 2s/t。']
 ].map(([n,h,t])=>goto(n,'<b>'+h+'</b>'+t)).join('')+'</div><div class="row">'+btn('notes','实验记录','clipboard-list')+btn('task','课后任务','book-2','btn')+'</div>'
}
function task(){
 modal('课后任务','<h3>基础 · 梳理概念</h3>完成课本课后练习。把声源、介质、声速、反射和共鸣画成一页思维导图。<h3>实践 · 用证据说话</h3>选择身边的安全材料，设计一个能证明声音由振动产生的小实验。记下发声与止声的不同，下节课分享。<h3>拓展 · 探访乐器</h3>寻找二胡、笛子和音箱中能产生共鸣的部分，解释它们的作用。查一查后来的人们怎样改进计时，减少测量声速的误差。'+note('回顾一下','我能解释转换法、真空铃的推理过程和火焰管的现象吗？回声法为什么要把距离乘二？'))
}
function goals(){
 modal('这节课要解决的问题','<h3>声音怎样产生？</h3>从三个发声实例找出共同特征，用纸屑、小球或水花显示微小振动，并比较共鸣箱对声音的影响。<h3>声音怎样传给别人？</h3>在不同介质中寻找传声的证据。用真空铃实验进行推理，解释回音壁和火焰管中的现象。<h3>怎样测出声速？</h3>比较典型介质中的声速，记住 15 ℃ 空气中的近似值，测距离和时间，计算声速并分析误差。'+note('课堂操作','拖动模型旋转视角，点击器材开始实验。左右键或空格翻页，A、D 旋转，M 打开目录，F 切换全屏。')+'<div class="row">'+goto(1,'开始探索'+icon('arrow-right'),'btn')+'</div>')
}
function calc(){
 modal('小组实测 · '+(state.mode?'闪光计时法':'回声法'),(state.mode?'量出两地距离，记录看到闪光至听到声音的时间。':'量出到平整墙面的距离，在安全开阔处拍手，记录从拍手到听见回声的时间。')+
 '<label class="entry">'+(state.mode?'两地距离':'到墙的距离')+' s（米）<input type="number" min="0.01" max="100000" step="any" placeholder="例如 85" id="dist"></label><label class="entry">测得的时间 t（秒）<input type="number" min="0.001" max="1000" step="any" placeholder="例如 '+(state.mode?'0.25':'0.50')+'" id="time"></label><div class="row">'+btn('calculate','计算并记录','calculator','btn')+btn('notes','查看记录','clipboard-list')+'</div><div id="result" aria-live="polite"></div>'+note('误差从哪里来？','计时反应、距离读数、空气温度和墙面反射都会影响结果。可多次测量取平均值。'))
}
function calculate(){
 const d=Number(by('dist').value),t=Number(by('time').value),m=state.mode
 if(!by('dist').checkValidity()||!by('time').checkValidity()||d<=0||t<=0){
   by('result').innerHTML=note('检查读数','距离和时间都应是正数，请按输入框提示的范围填写。','bad');return
 }
 const v=d*(m?1:2)/t
 book.records.push({m,d,t,v});save()
 by('result').innerHTML=note('已记录第 '+book.records.length+' 次测量','<b>v = '+(m?'':'2 × ')+d+' / '+t+' ≈ '+v.toFixed(1)+' m/s</b><br>与 340 m/s 的相对偏差约为 '+(Math.abs(v-340)/3.4).toFixed(1)+'%。','good')
}
function records(){
 const rows=book.records.map(({m,d,t,v})=>[m?'单程':'回声',Number(d),Number(t),Number(v).toFixed(1)])
 return rows
}
function notes(){
 let n=pg>0&&pg<=9?pg:0
 const r=records()
 modal('我的实验记录','<h3>'+(n?pages[n].title:'小组汇报')+'</h3><label class="entry">我们组发现……证据是……<textarea id="diary" maxlength="1000" placeholder="写下你看到、听到或摸到的变化。"></textarea></label><div class="counter">自动保存在本机浏览器。互评时看看现象是否明显、证据是否充分、表达是否完整。</div>'+
 '<h3>声速实测数据</h3>'+(r.length?'<table><thead><tr><th>方法</th><th>s / m</th><th>t / s</th><th>v / (m/s)</th></tr></thead><tbody>'+r.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'还没有实测数据。进入测量声速实验，可录入小组读数。')+
 '<div class="row">'+(pg===9?btn('calc','实测计算','calculator'):goto(9,'测量声速','soft'))+btn('download','导出全部记录','download','btn')+'</div><div id="diaries"></div>')
 by('diary').value=book.notes[n]||''
 by('diary').oninput=e=>{book.notes[n]=e.currentTarget.value;save()}
 for(let [k,text] of Object.entries(book.notes)){
  if(!text||Number(k)===n)continue
  let h=document.createElement('h3'),p=document.createElement('p')
  h.textContent=k==='0'?'小组汇报':pages[k]?.title;p.textContent=text;by('diaries').append(h,p)
 }
}
function download(){
 let text='声音的产生与传播 · 实验记录\r\n'
 Object.entries(book.notes).forEach(([i,s])=>{if(s)text+='\r\n'+(i==='0'?'小组汇报':pages[i]?.title)+'\r\n'+s+'\r\n'})
 text+='\r\n实测数据\r\n方法\t距离(m)\t时间(s)\t声速(m/s)\r\n'+records().map(a=>a.join('\t')).join('\r\n')
 const a=document.createElement('a');a.download='声音的产生与传播-小组记录.txt'
 a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
const commands={
 menu:contents,goals,notes,calc,calculate,download,action,task,
 think:()=>think(),close:()=>dialog.close(),mute(){
  book.muted=!book.muted;sound.mute(book.muted);audioIcon();save()
  if(!book.muted&&pg===0&&!active)action()
 },
 async full(){
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast('此窗口不支持全屏，可在浏览器中按 F11。')}
 },
 damp(){stop();held=true;state.age=100;hint();studio?.redraw()},
 reset(){go(pg)},
 pump(){pump(0)},fill(){pump(1)},
 center(){studio?.center()},in(){studio?.zoom(1.13)},out(){studio?.zoom(1/1.13)},
 nextQ(){if(q<6&&book.answers[q]!=null){q++;render();if(q===6)mark()}},
 backQ(){q=Math.max(0,q-1);render()},
 redo(){book.answers=[];book.seen=book.seen.filter(v=>v!==10);save();q=0;render();pager()},
 clear(){modal('清除学习进度','清除本机的实验记录、答题结果和进度？可先导出记录留存。<div class="row">'+btn('menu','取消')+btn('download','导出记录','download')+btn('confirm','确认清除','trash','btn')+'</div>')},
 confirm(){book={...clean(),muted:book.muted};save();go(0)}
}
function pump(target){
 if(!active)action()
 pressure={from:state.power,target,start:performance.now(),duration:Math.max(300,3900*Math.abs(state.power-target))}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b){if(e.target===dialog)dialog.close();return}
 const d=b.dataset
 if(d.go!=null)go(+d.go)
 else if(d.mode!=null)changeMode(+d.mode)
 else if(d.answer!=null){
   const a=+d.answer,ok=a===checks[q][2]
   book.answers[q]=a;save();sound.play(ok?'yes':'no');nowStart=performance.now();runLength=ok?.88:.42;active=true;render()
   if(book.answers.filter(v=>v!=null).length===6)mark()
 }else if(d.pick!=null){think(+d.pick)}
 else if(d.question!=null){q=+d.question;render()}
 else if(d.do)commands[d.do]?.()
})
document.addEventListener('input',e=>{
 const o=e.target,n=+o.value
 if(o.id==='air'){pressure=null;air(n/100)}
 if(o.id==='strength'){state.power=n/100;sound.setPower(state.power);by('out').textContent=n+'%'}
 if(o.id==='distance'){
  stop(true);elapsed=0;state.distance=n;state.power=(n-34)/612;state.progress=0
  by('out').textContent=n+' m';hint()
 }
 studio?.redraw()
})
document.addEventListener('fullscreenchange',fullscreen)
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return
 if(dialog.open){if(e.key.toLowerCase()==='m')dialog.close();return}
 if(e.target===by('view')&&['Enter',' '].includes(e.key)){
  e.preventDefault();action();return
 }
 if(e.key===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
 const k=e.key.toLowerCase()
 if(k==='m')contents()
 if(k==='a'||k==='d')studio?.rotate(k==='a'?-.25:.25)
 if(k==='f')commands.full()
 if(k==='home')go(0)
 if(k==='arrowleft'||k==='pageup'){e.preventDefault();go(pg-1)}
 if(k==='arrowright'||k===' '||k==='pagedown'){e.preventDefault();go(pg+1)}
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&active&&pg<10){stop(true);state.progress=0;elapsed=0;if(pg===0)listen();else render()}
})
for(const el of document.querySelectorAll('[data-icon]'))el.outerHTML=icon(el.dataset.icon)
for(const el of [by('first'),by('second')]){
 const offset=el.id==='first'?0:3
 el.innerHTML=Array.from(el.textContent,(c,i)=>'<b style="--i:'+(i+offset)+'">'+c+'</b>').join('')
}
audioIcon();fullscreen();go(0)
function bend(v){
 if(pg!==1)return
 if(active)stop()
 state.age=0;state.bend=v;studio?.redraw()
}
function release(cancel=false){
 if(pg!==1)return
 const val=state.bend
 state.bend=null
 if(!cancel&&Math.abs(val)>.05)action(val)
 else {state.age=100;hint()}
}
createStudio(by('view'),{tick,action,bend,release}).then(api=>{studio=api;studio.show(page.id)}).catch(e=>{
 console.warn('3D 视图初始化失败',e);by('modelerror').hidden=false
 setInterval(()=>tick(performance.now()),40)
})