const $=id=>document.getElementById(id),screenBox=$('screen'),modal=$('modal'),line=$('line')
const key='rain-harbor-1'
const fresh=()=>({page:'home',room:0,found:[],heard:[],ending:0})
let s=fresh(),code='',ctx,master,muted=false,current='',resume=null
try{resume=JSON.parse(localStorage.getItem(key))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
function sound(){
 if(ctx){ctx.resume();return}
 try{
 ctx=new(window.AudioContext||window.webkitAudioContext)()
 master=ctx.createGain();master.connect(ctx.destination);master.gain.value=muted?0:1
 const buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.082
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 src.buffer=buf;src.loop=true;filter.frequency.value=1350;src.connect(filter);filter.connect(master);src.start()
 let beat=0
 setInterval(()=>{if(document.hidden||muted)return
 const n=[0,7,14,16,19,16,14,7,-5,2,11,14,16,14,11,2][beat++%16]
 note(196*Math.pow(2,n/12),3.1,line.paused?.038:.012)},1250)
 }catch{}
}
function note(f,t=.35,v=.052){
 if(!master)return
 const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime
 osc.frequency.value=f;gain.gain.value=.0001;gain.gain.exponentialRampToValueAtTime(v,now+.025);gain.gain.exponentialRampToValueAtTime(.0001,now+t)
 osc.connect(gain);gain.connect(master);osc.start();osc.stop(now+t)
}
function stop(){line.pause();current=''}
function play(id){
 if(muted)return
 current=id;line.src=id+'.mp3';line.play().catch(()=>{})
}
$('audio').onclick=()=>{sound();muted=!muted;if(master)master.gain.value=muted?0:1
 $('audio').textContent=muted?'声音 关':'声音 开';line.muted=muted;if(!muted){if(current&&line.paused)play(current);else note(660)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){ctx?.suspend();line.pause()}else{ctx?.resume()}})
const pos=n=>'--x:'+(n%2?99.8:0.2)+'%;--y:'+([.15,50,99.85][Math.floor(n/2)])+'%'
const art=(n,inside='')=>'<div class="art" style="'+pos(n)+'">'+([0,3].includes(n)?'<div class="rain"></div>':'')+inside+'</div>'
const btn=(title,act,cl='btn')=>'<button class="'+cl+'" data-a="'+act+'">'+title+'</button>'
const gold=(t,a)=>btn(t,a,'btn gold'),link=(t,a)=>btn(t,a,'text')
const kicker=t=>'<div class="kicker">'+t+'</div>'
const actions=(...items)=>'<div class="actions">'+items.join('')+'</div>'
const content=(pic,tag,title,body,buttons,cls='')=>art(pic)+'<div class="content '+cls+'">'+kicker(tag)+'<h2>'+title+'</h2><p>'+body+'</p>'+buttons+'</div>'
const panel=(tag,title,body)=>'<div class="panel">'+kicker(tag)+'<h2>'+title+'</h2>'+body+'</div>'
function popup(body){modal.innerHTML='<div class="sheet">'+body+'</div>';document.body.style.overflow='hidden'}
function closeSheet(){modal.innerHTML='';document.body.style.overflow=''}
function go(page){s.page=page;code='';render()}
function book(){
 popup(kicker('幸的随身本')+'<h2>已收录 '+s.found.length+' / 9</h2><div class="mini">委托单　密码是那天真正到站的时刻。</div>'+list(s.found,'review')+actions(gold('收起手记','close')))
}
function list(ids,action){
 return '<div class="list">'+ids.map(i=>btn('<div class="thumb" style="'+pos(1+Math.floor(i/3))+'"></div>'+evidence[i][2]+'<small>'+places[Math.floor(i/3)]+'</small>',action+':'+i,'entry')).join('')+'</div>'
}
function clue(i,review){
 const [,,name,title,words]=evidence[i]
 if(!s.found.includes(i)){s.found.push(i);render();note(880)}
 popup(kicker(places[Math.floor(i/3)]+'　/　'+name)+'<div class="paper"><div class="mini">证物　0'+(i+1)+'</div><h2>'+title+'</h2><p>'+words+'</p></div>'+gold(review?'回到手记':'收好证物',review?'book':'close'))
}
function room(){
 const seen=i=>s.found.includes(i),r=s.room
 let pins=''
 for(let i=r*3;i<r*3+3;i++){
 const [x,y,n]=evidence[i]
 pins+='<button aria-label="'+n+'" data-a="clue:'+i+'" style="left:'+x+'%;top:'+y+'%" class="mark '+(seen(i)?'seen':'')+'"><span>'+(seen(i)?'✓':'✦')+'</span></button>'
 }
 const done=s.found.length===9
 return art(r+1,pins)+'<div class="content"><div class="row"><h2>'+places[r]+'</h2>'+btn('手记　'+s.found.length+' / 9','book','text')+'</div><div class="mini">'+(done?'两位证人都在等你。带上手记，去核实证词。':'轻触画面里的光点，搜查三个地点。')+'</div><div class="tabs">'+places.map((v,i)=>btn(v+'<small>'+s.found.filter(k=>Math.floor(k/3)===i).length+' / 3</small>','room:'+i,r===i?'on':'')).join('')+'</div>'+'<div class="aside">'+['窗外的雨把整条街都洗暗了。柜台下，小狗用鼻尖拱了拱那只木匣。','只有红灯还亮着。你闻到一股淡淡的醋酸味，和小时候一样。','末班车慢慢开远。站牌的玻璃上，映出你和小狗一高一矮的影子。'][r]+'</div>'+actions(gold(done?'走访两位证人':'听听小狗的提示',done?'p:talk':'next'))+'</div>'
}
function voice(id){
 let [title,words]=voices[id]
 return '<div class="quote"><b>'+title+'</b><p>'+words+'</p></div>'+btn('▷　重听这一段','listen:'+id,'voice')
}
function render(){
 closeSheet();stop();window.scrollTo(0,0)
 const p=s.page
 if(p!=='home')save()
 let html='',label='河湾镇　·　雨夜',v=''
 screenBox.className=p==='search'?'scene':''
 if(p==='home'){
 label='河湾镇　·　雨'
 html=art(0)+'<div class="content cover">'+kicker('河湾照相馆')+'<h1>雨停之前</h1><p>打烊前，一只小黑狗叼来一张取件单。<br>这张单子，已经等了十八年。</p>'+actions(gold(resume?'继续故事':'推开店门',resume?'resume':'new'),resume?link('从头开始','reset'):'<div class="mini">戴上耳机，听听那晚的雨</div>')+'</div>'
 }else if(p.startsWith('intro')){
 const i=+p.slice(5),[n,t,h,w,a]=prologue[i];label='序幕　 /　 最后一晚'
 html=content(n,t,h,w,actions(gold(a,i===3?'p:search':'p:intro'+(i+1)),i?link('上一页','p:intro'+(i-1)):''))
 }else if(p==='search'){label='第一幕　 /　 雨中的足迹';html=room()}
 else if(p==='talk'){
 label='第二幕　 /　 对不上口供的两个人'
 html=content(3,'20:16　·　河湾站','那天，谁来接我了？','陈师傅正站在长椅边。你拨通林姨的电话，按下免提。雨点砸在铁皮顶上，像一车人同时鼓起了掌。',actions(...['driver','aunt'].map((k,i)=>btn((s.heard.includes(k)?'已听　':'')+(i?'问林姨，店里发生了什么':'问陈师傅，下车时看见了谁'),'ask:'+k)),s.heard.length===2?gold('核对证词','p:challenge'):'',link('回现场查看','p:search')))
 }else if(p==='challenge'){
 label='第二幕　 /　 出示证物'
 html=panel('陈师傅的证词','“没有人来接她。”','<p>林姨听见两声铃响。哪件证物能<b>直接证明</b>，返程车到站时，有谁在等幸？</p>'+list([0,4,5,8],'show')+actions(link('查阅完整手记','book'),link('再问一遍','p:talk')))
 }else if(p==='bell'){
 label='第二幕　 /　 还差一件证物'
 html=panel('林姨接过电话','“可它怎么知道你要回来？”','<p>店门当时关着，幸还在车上。再找一件证物，解释小黑为什么会提前跑到车站。</p>'+list([1,6,0,3],'pair')+actions(link('查阅完整手记','book')))
 }else if(p==='truth'){
 label='第二幕　 /　 路灯下';v='truth'
 html=panel('证词修正','长椅底下的乘客','<p>两声铃，是去接幸的信号。你把第六格底片递过去。陈师傅架上眼镜，低低地笑了一声。</p>'+voice(v)+actions(gold('问他为什么偏偏是今天','p:who')))
 }else if(p==='who'){
 label='第二幕　 /　 未署名的委托'
 html=content(0,'20:28　·　陈师傅','“今天，我也只是个邮差。”','“当年有个小客人，用一颗橘子糖付了邮费。林姨负责保管，我负责送。她嘱咐我，交给系红领巾的才算数。”\n\n小狗听见你提起小黑，立刻歪了歪脑袋。',actions(gold('回照相馆打开木匣','p:lock'),link('再听陈师傅的证词','p:truth')))
 }else if(p==='lock'){
 label='第三幕　 /　 木匣上的四位密码'
 html=panel('取件单　甲字七号','真正到站的时刻','<p>你坐过了站。请按二十四小时制，输入那天你<b>下车</b>的时间。</p><div class="digits" id="digits"></div><div id="feedback"></div><div class="keys">'+[1,2,3,4,5,6,7,8,9,'退格',0,'开锁'].map(x=>btn(x,'key:'+x,'key')).join('')+'</div><div class="row">'+link('查手记','book')+link('看提示','hint')+'</div>'+link('回到证词','p:truth'))
 }else if(p==='sender'){
 label='第三幕　 /　 寄存人'
 html=content(4,'咔哒。锁开了。','一盒磁带，一张收据','收据写着“邮费，一颗橘子糖”。签名被水晕开了，只剩一道长长的末横。\n\n“请在我二十六岁生日那天，送给我。”\n\n你知道是谁留下这份委托了吗？',actions(btn('替我守着秘密的林姨','wrong'),gold('十八年前的我','p:xing'),btn('当年开车的陈师傅','wrong')))
 }else if(p==='xing'||p==='last'){
 label='终幕　 /　 磁带转动的声音';v=p
 html=art(p==='xing'?4:5)+'<div class="content">'+kicker(p==='xing'?'2007 年　·　河湾镇':'翻到背面，按下播放键')+voice(v)+actions(gold(p==='xing'?'翻到磁带 B 面':'取出最后一张照片',p==='xing'?'p:last':'p:choose'))+'</div>'
 }else if(p==='choose'){
 label='终幕　 /　 第七格底片'
 html=content(5,'照片背面　·　八岁的幸','“这次，换我来接你。”','第七格没裁边的照片里，小黑紧挨着你坐在河边。你记起来了。那晚，林姨把相机搁在台阶上，陪你们等到了雨停。\n\n脚边传来一声小小的喷嚏。',actions(...epilogues.map((a,i)=>btn(a[0],'end:'+i))))
 }else if(p==='end'){
 const [,title,body]=epilogues[s.ending];label='尾声　 /　 '+['归途','长椅','合照'][s.ending]
 html=content([3,0,1][s.ending],'写给幸　·　雨声渐轻',title,body,actions(gold('把照片放进口袋','p:credits'),link('换一种选择','p:choose')))
 }else if(p==='credits'){
 label='雨停之前　 /　 终章'
 html=content(5,'河湾照相馆　·　最后一页','那天的幸，到家了。','十八年前，你坐过了站。小黑在长椅下等了三十二分钟。十八年后，你给自己寄出的那份陪伴，准时到了。\n\n门外，雨停了。',actions(gold('还有一张小纸条','p:note'),link('再听一次童年的声音','p:xing'),link('重选尾声','p:choose')))
 }
 if(p==='note'){
 label='雨停之前　 /　 完'
 html=art(0)+'<div class="content"><div class="paper"><div class="mini">夹在照片背后的小纸条</div><h2>还有几句话</h2><p>本来想给你讲个笑话，想了半天，没想出一个好笑的。<br><br>就拜托这只小黑狗，绕了点路，来陪你一会儿。<br><br>你摸摸它的头，它就知道啦。</p></div>'+actions(gold('摸摸小黑狗','pet'),link('再走一遍那条街','reset'))+'</div>'
 }
 $('label').textContent=label;screenBox.innerHTML=html;if(p==='lock')digits()
 if(v)play(v)
}
function digits(){$('digits').innerHTML=(code+'····').slice(0,4).split('').map(ch=>'<i>'+ch+'</i>').join('')}
function keypress(k){
 if(k==='开锁'){
 if(code==='1812'){note(1047);go('sender');return}
 $('feedback').textContent=code==='1740'?'那是第一次路过，你还在车上。':'锁没动。再核对一下折返记录。';code=''
 }else{code=k==='退格'?code.slice(0,-1):(code+k).slice(0,4);$('feedback').textContent=''}
 digits()
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-a]');if(!target)return
 sound();note(540,.14,.024)
 const [a,x]=target.dataset.a.split(':'),i=Number(x)
 switch(a){
 case 'pet':note(523);setTimeout(()=>note(659),140);setTimeout(()=>note(784),310);target.innerText='它把下巴搁在了你手心里。';document.querySelector('.art').animate?.([{transform:'scale(1)'},{transform:'scale(1.055)'},{transform:'scale(1)'}],{duration:950});break
 case 'new':s=fresh();go('intro0');break
 case 'reset':popup('<h2>从第一幕重新开始？</h2><p>本次搜证进度会被清除。</p>'+actions(gold('重新开始','new'),link('保留进度','close')));break
 case 'resume':s=resume;render();break
 case 'p':go(x);break
 case 'room':s.room=i;render();break
 case 'next':{const j=evidence.findIndex((_,k)=>!s.found.includes(k));s.room=Math.floor(j/3);render();popup(kicker('小狗带你来到'+places[s.room])+'<h2>它朝一个方向摇尾巴</h2><p>顺着它的目光，你注意到了'+evidence[j][2]+'。轻触那里的光点。</p>'+actions(gold('去看看','close')));break}
 case 'clue':case 'review':clue(i,a==='review');break
 case 'book':book();break
 case 'close':stop();closeSheet();break
 case 'ask':if(!s.heard.includes(x))s.heard.push(x);render();popup(voice(x)+actions(gold('记下这段证词','close')));play(x);break
 case 'listen':if(muted)$('audio').click();play(x);break
 case 'show':if(i===5)go('bell');else popup('<h2>陈师傅摇了摇头</h2><p>'+({0:'“这是平常的习惯。那天那么大的雨，你确定它也去了？”',4:'“这是去程的车。你还没醒呢，再看看返程。”',8:'“脚印是今晚的。有没有当时拍下来的东西？”'})[i]+'</p>'+actions(gold('换一件证物','close')));break
 case 'pair':if(i===0){note(880);setTimeout(()=>note(880),380);go('truth')}else popup('<h2>再想想林姨听见了什么</h2><p>有人跑出去以前，先响了两声。那是什么信号？</p>'+actions(gold('再找找','close')));break
 case 'hint':popup('<h2>去程、停靠、返程</h2><p>17:40 是第一次经过车站。再加上去终点的 14 分钟、停车的 4 分钟和回程的 14 分钟。记得小时要进位。</p>'+actions(gold('再试一次','close')));break
 case 'key':keypress(x);break
 case 'wrong':popup('<h2>再看看收据</h2><p>那天满八岁的人，在十八年后的今天，刚好二十六岁。谁会用糖果付邮费呢？</p>'+actions(gold('我再想想','close')));break
 case 'end':s.ending=i;go('end');break
 }
})
render()

