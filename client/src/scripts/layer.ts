// Concept art only. Every shape is drawn locally from a fixed outline.
const canvas = document.querySelector<HTMLCanvasElement>('#layer-art')!
const ctx = canvas.getContext('2d')!
const modes = document.querySelectorAll<HTMLButtonElement>('.switch button')
const note = document.getElementById('layer-note')!
const descriptions = [
  note.textContent!,
  'Sample landmarks on a drawn figure',
  'Sample jacket aligned to the shoulders',
]
const root = document.documentElement
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const still = () => reduce.matches || root.dataset.motion === 'off'
const body = new Path2D('M236 86 C217 67 227 22 259 22 C291 22 298 62 280 85 L280 97 Q285 101 316 111 Q335 117 339 148 L352 205 L383 276 L382 297 L373 304 L362 280 L323 219 L306 164 L294 226 Q309 263 305 310 L298 365 L302 466 L323 489 Q319 501 276 496 L261 377 L250 293 L232 378 L205 494 L162 494 L163 484 L184 466 L197 365 L205 270 L216 217 L205 158 L181 224 L166 297 L155 319 L145 319 L143 291 L153 207 L178 128 Q181 111 210 105 L236 96 Z')
const jacket = new Path2D('M233 91 L257 129 L282 91 L329 110 L366 229 L382 266 L353 279 L306 174 L309 261 L204 261 L207 171 L174 288 L140 277 L174 127 Q179 112 196 107 Z')
const joints = [[259,60],[206,125],[311,128],[167,215],[337,212],[156,289],[371,280],[227,255],[285,255],[213,372],[280,370],[194,470],[289,470]]
const edges = [[0,1],[0,2],[1,2],[1,3],[2,4],[3,5],[4,6],[1,7],[2,8],[7,8],[7,9],[8,10],[9,11],[10,12]]
let seed=72
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const grains = Array.from({length:4900},()=>{
  let x,y
  do {x=140+245*random(); y=22+475*random()} while(!ctx.isPointInPath(body,x,y))
  const t=random(), side=random()>.5?1:-1
  let a=260+side*(91+random()*9), b=42+t*333
  const part=random()
  if(part<.23){a=160+t*200;b=(random()>.5?42:375)+random()*8}
  else if(part<.42){a=260+side*(65+random()*6);b=383+t*107}
  else if(part<.55){a=164+t*192;b=490+random()*10}
  else if(part<.83){a=260+(x-260)*.56;b=76+y*.56}
  return {x,y,a,b,phase:random(),shade:random()}
})
let mode=0,morph=0,fit=0,time=0,frame=0,last=0,visible=false
let colors:string[]=[]
function draw(){
  const [accent,metal,ink,base]=colors
  ctx.clearRect(0,0,520,540)
  ctx.lineWidth=1.5
  ctx.strokeStyle=accent
  ctx.globalAlpha=.4
  ctx.beginPath()
  ctx.ellipse(260,502,164,17,0,0,Math.PI*2)
  ctx.stroke()
  ctx.save()
  ctx.globalAlpha=1-morph
  ctx.shadowBlur=16
  ctx.shadowColor=accent
  ctx.beginPath()
  ctx.roundRect(160,42,200,338,12)
  ctx.stroke()
  ctx.strokeStyle=metal
  ctx.strokeRect(176,66,168,296)
  ctx.fillStyle=ink
  ctx.font='600 16px sans-serif'
  ctx.textAlign='center'
  ctx.fillText('L A Y E R',260,107)
  ctx.fillStyle=accent
  ctx.beginPath()
  ctx.arc(260,54,4,0,Math.PI*2)
  ctx.fill()
  ctx.restore()
  const sweep=260+223*Math.sin(time*1.3)
  for(const {x,y,a,b,phase,shade} of grains){
    const u=a+(x-a)*morph+Math.sin(phase*40+time)*morph*2
    const v=b+(y-b)*morph
    const lit=Math.abs(v-sweep)<15
    ctx.fillStyle=lit?ink:shade<.38?metal:accent
    ctx.globalAlpha=lit?.96:.34+.28*phase+.17*Math.sin(time*2+phase*16)
    ctx.fillRect(u,v,1+phase*1.5,1+phase*1.5)
  }
  ctx.save()
  ctx.globalAlpha=.5*morph
  ctx.strokeStyle=accent
  ctx.stroke(body)
  ctx.globalAlpha=.6*morph*(1-fit)
  for(const [i,j] of edges){
    ctx.beginPath()
    ctx.moveTo(joints[i][0],joints[i][1])
    ctx.lineTo(joints[j][0],joints[j][1])
    ctx.stroke()
  }
  for(const [x,y] of joints){
    ctx.globalAlpha=morph*(1-fit)
    ctx.beginPath()
    ctx.arc(x,y,6+Math.sin(time*3+y)*1.2,0,Math.PI*2)
    ctx.fillStyle=base
    ctx.fill()
    ctx.strokeStyle=ink
    ctx.stroke()
    ctx.fillStyle=accent
    ctx.fillRect(x-2,y-2,4,4)
  }
  ctx.globalAlpha=fit*.92
  ctx.fillStyle=base
  ctx.fill(jacket)
  ctx.globalAlpha=fit*.32
  ctx.fillStyle=metal
  ctx.fill(jacket)
  ctx.globalAlpha=fit
  ctx.strokeStyle=accent
  ctx.lineWidth=2
  ctx.stroke(jacket)
  ctx.stroke(new Path2D('M233 91L219 130L238 126L257 165L279 126L295 130L282 91M257 129V261M215 219L239 196M274 196L298 219M204 249H309'))
  ctx.restore()
}
function tick(now:number){
  frame=0
  const dt=Math.min(.06,(now-last)/1000)
  if(dt>=.032){
    last=now
    time+=dt
    const k=1-Math.exp(-6*dt)
    morph+=(Number(mode>0)-morph)*k
    fit+=(Number(mode===2)*morph-fit)*k
    draw()
  }
  wake()
}
function wake(){
  if(still()){
    morph=Number(mode>0)
    fit=Number(mode===2)
    draw()
  } else if(visible&&!document.hidden&&!frame) frame=requestAnimationFrame(tick)
}
function tint(){
  const css=getComputedStyle(root)
  colors=['--accent','--metal','--ink','--frame'].map(k=>css.getPropertyValue(k).trim())
  draw()
}
tint()
new ResizeObserver(()=>{
  const width=Math.max(1,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)))
  canvas.width=width
  canvas.height=Math.round(width*540/520)
  ctx.setTransform(width/520,0,0,canvas.height/540,0,0)
  draw()
}).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(canvas)
window.addEventListener('mercury-color',tint)
document.addEventListener('visibilitychange',wake)
reduce.addEventListener('change',wake)
new MutationObserver(wake).observe(root,{attributes:true,attributeFilter:['data-motion']})
modes.forEach((btn,i)=>btn.onclick=()=>{
  mode=i
  modes.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  note.textContent=descriptions[i]
  canvas.setAttribute('aria-label',i?descriptions[i]:'Particle illustration of the LAYER kiosk')
  wake()
})
let pick=0
const garments=['T-shirt','Jacket','Trousers']
document.getElementById('rank')!.onclick=()=>{
  pick=(pick+1)%3
  document.querySelectorAll<SVGGElement>('.piece').forEach((p,i)=>p.dataset.slot=String((i+3-pick)%3))
  document.getElementById('pick')!.textContent='First pick · '+garments[pick]
}
export {}
