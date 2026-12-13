const all=s=>[...document.querySelectorAll(s)]
const tabs=all('.tabs button'), panels=all('article')
const routes=['#duanyan','#secretflow','#openmmlab','#paddlepaddle']
// Keep the control in place when switching panels. Direct links still scroll to the section.
function rememberPanel(hash){
 if(location.hash===hash)return
 try{history.pushState(null,'',hash)}catch{location.hash=hash}
}
function selectWork(i){
 const replay=!panels[i].hidden
 activate(i)
 if(replay)panels[i].querySelectorAll('.in-view').forEach(reveal)
 rememberPanel(routes[i])
}
function activate(index){
 tabs.forEach((b,i)=>{
  b.setAttribute('aria-selected',i===index)
  b.tabIndex=i===index?0:-1
  panels[i].hidden=i!==index
 })
}
tabs.forEach((b,i)=>{
 const x=panels[i]
 x.id=b.id+'-panel'
 b.setAttribute('aria-controls',x.id)
 x.setAttribute('role','tabpanel')
 x.setAttribute('aria-labelledby',b.id)
 b.onclick=()=>selectWork(i)
 b.onkeydown=e=>{
  const to={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key]
  if(to!==undefined){e.preventDefault();tabs[to].focus();selectWork(to)}
 }
})
activate(0)
const menu=document.querySelector('.menu'),nav=document.querySelector('nav')
function toggle(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'关闭 ×':'菜单 ☰'}
menu.onclick=()=>toggle(!nav.classList.contains('open'))
nav.onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const dialog=document.querySelector('dialog')
const address=document.querySelector('#email-address')
const copyLabel=document.querySelector('#copy-status')
let copyTimer
async function copyEmail(){
 clearTimeout(copyTimer)
 let copied=false
 try{
  await navigator.clipboard.writeText(address.textContent)
  copied=true
 }catch{
  const range=document.createRange()
  range.selectNodeContents(address)
  const selection=window.getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
  try{copied=document.execCommand('copy')}catch{}
  if(copied)selection.removeAllRanges()
 }
 copyLabel.textContent=copied?'邮箱地址已复制':'请手动复制 '+address.textContent
 copyTimer=setTimeout(()=>{copyLabel.textContent=''},copied?2400:5000)
}
all('.copy-email').forEach(button=>button.onclick=copyEmail)
all('.qr').forEach(b=>b.onclick=()=>dialog.showModal())
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const talks=[
 ['2026.12','AI 辅助论文与课题申请书写作','AI科研加速营 · 第二期第五课','https://discovery.intern-ai.org.cn/online-course/course/jiasuyingzhengshi---2026/learn/6f4b7134-82e6-49f9-9023-62b22a5c0386'],
 ['2026.12','用 AI 快速看懂研究方向并挖掘研究空白','AI科研加速营 · 第二期第一课','https://discovery.intern-ai.org.cn/online-course/course/jiasuyingzhengshi---2026/learn/12e88ec8-e127-4e29-b3bd-b98c96549449'],
 ['2026.10','科学与智能共进化：书生·端砚驱动自主科学发现新范式','CCF HPC 2026 · AI for Science 分论坛','https://www.paratera.com/news_des/213.html'],
 ['2026.09','AI 重塑科研范式','中国水产科学研究院渔业机械仪器研究所 · 专题讲座','https://mp.weixin.qq.com/s/d9XhmpPvwP8lohjvenGZTQ'],
 ['2024.12','数据要素技术人才培养实践与思考','武汉大学 · 数据要素校园行','https://cse.whu.edu.cn/info/1084/33771.htm'],
 ['2021.10','产教融合，加速人工智能人才培养','北京信息科技大学 · 飞桨领航团','https://student.bistu.edu.cn/sylm/xwdt/370935.html']
]
const events=document.querySelector('#events'),writing=document.querySelector('#writing')
for(const [date,title,org,url] of talks){
 const row=document.createElement(url?'a':'div')
 if(url)row.href=url
 row.className='event'
 row.innerHTML='<time>'+date+'</time><div><strong>'+title+'</strong><small>'+org+'</small></div>'+(url?'<span>↗</span>':'')
 events.append(row)
}
function filter(i){events.hidden=i===1;writing.hidden=i===0;all('.filter button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
all('.filter button').forEach((b,i)=>b.onclick=()=>{
 filter(i)
 rememberPanel(i?'#articles':'#talks')
})
function route(){
 const key=location.hash, i=routes.indexOf(key)
 if(i>=0||key==='#work'){
  activate(Math.max(i,0))
  document.querySelector('#work').scrollIntoView({behavior:'instant'})
 }
 if(['#articles','#writing','#talks'].includes(key)){
  filter(key==='#talks'?0:1)
  document.querySelector('#talks').scrollIntoView({behavior:'instant'})
 }
}
window.addEventListener('hashchange',route)
route()
function reveal(el){
 if(el.classList.contains('in-view')){
  el.classList.remove('in-view')
  void el.offsetWidth
 }
 el.classList.add('in-view')
}
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting && entry.intersectionRatio>=.08)reveal(entry.target)
   else if(!entry.isIntersecting)entry.target.classList.remove('in-view')
  }
 },{threshold:[0,.08]})
 all('.portrait,.bio,section h2,article > div:first-child,article figure,.cases > div,.product-preview,.companies a,#events,#writing').forEach(el=>observer.observe(el))
}
all('a[href^="https:"]').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'})

;(() => {
 const enabled = matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)')
 const canvas = document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999'
 const ctx = canvas.getContext('2d')
 if(!ctx) return
 let frame=0, last=0, drag=false, target, previous
 const tail=[]
 function reset(){
  cancelAnimationFrame(frame)
  frame=0
  tail.length=0
  if(arguments.length) target=null
  canvas.remove()
 }
 function draw(now){
  const dt=Math.min(32,Math.max(1,now-last))
  last=now
  const follow=1-Math.exp(-dt/16)
  const head=tail[0]
  head.x=target.x
  head.y=target.y
  ctx.clearRect(0,0,innerWidth,innerHeight)
  ctx.lineCap='round'
  let length=0
  for(let i=1;i<tail.length;i++){
   const p=tail[i], prev=tail[i-1]
   p.x+=(prev.x-p.x)*follow
   p.y+=(prev.y-p.y)*follow
   length+=Math.hypot(prev.x-p.x,prev.y-p.y)
  }
  if(length<0.6){reset();return}
  const fade=Math.min(1,length/55)
  const size=drag?1.45:1
  for(const [width,alpha,color] of [[13,.08,'#9262ff'],[6,.28,'#9463ff'],[2.6,.9,'#7846ee'],[1,.86,'#f2eaff']]){
   ctx.strokeStyle=color
   for(let i=tail.length-1;i>0;i--){
    const t=1-i/tail.length
    ctx.globalAlpha=fade*alpha*t
    ctx.lineWidth=width*size*t
    ctx.beginPath()
    ctx.moveTo(tail[i].x,tail[i].y)
    ctx.lineTo(tail[i-1].x,tail[i-1].y)
    ctx.stroke()
   }
  }
  const glow=ctx.createRadialGradient(head.x,head.y,0,head.x,head.y,12*size)
  glow.addColorStop(0,'white')
  glow.addColorStop(.26,'#895aff')
  glow.addColorStop(1,'#ae87ff00')
  ctx.fillStyle=glow
  ctx.globalAlpha=fade
  ctx.fillRect(head.x-18,head.y-18,36,36)
  frame=requestAnimationFrame(draw)
 }
 window.addEventListener('pointermove',e=>{
  if(!enabled.matches || e.pointerType!=='mouse') return
  previous=target
  target={x:e.clientX,y:e.clientY,time:e.timeStamp}
  drag=!!(e.buttons&1)
  if(frame || !previous || e.timeStamp-previous.time>100) return
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=innerWidth*ratio
  canvas.height=innerHeight*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
  document.body.append(canvas)
  for(let i=0;i<22;i++) tail.push({...previous})
  last=performance.now()
  frame=requestAnimationFrame(draw)
 },{passive:true})
 enabled.addEventListener('change',reset)
 window.addEventListener('resize',reset)
 window.addEventListener('blur',reset)
 document.addEventListener('visibilitychange',reset)
})()
