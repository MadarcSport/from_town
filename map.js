const vertexShader=`
precision highp float;
attribute vec3 position;
attribute vec4 tint;
uniform vec3 center;
uniform vec3 view;
uniform float aspect;
varying vec4 v;
varying float depth;
void main(){
 vec3 p=position-center;
 float r=cos(view.x)*p.x-sin(view.x)*p.z;
 float z=sin(view.x)*p.x+cos(view.x)*p.z;
 float u=p.y*cos(view.y)-z*sin(view.y);
 depth=view.z-z*cos(view.y)-p.y*sin(view.y);
 gl_Position=vec4(r*2.15/aspect,u*2.15,depth*1.002-.6,depth);
 v=tint;
}`
const fragmentShader=`
precision highp float;
uniform float night;
varying vec4 v;
varying float depth;
void main(){
 vec3 fog=mix(vec3(.79,.81,.76),vec3(.07,.12,.19),night);
 vec3 c=mix(v.rgb,mix(v.rgb*vec3(.2,.3,.49),vec3(1.,.69,.29),v.a),night);
 float haze=smoothstep(60.,246.,depth);
 gl_FragColor=vec4(mix(c,fog,haze*.94),1.);
}`
const markup=`
<header><strong>FROM</strong><small>Town atlas</small></header>
<nav><button id="light">☼ &nbsp; Day</button><button id="night">☾ &nbsp; Night</button></nav>
<section id="pins"></section>
<aside hidden></aside>
<footer><button id="index">☰ &nbsp; Locations</button><button id="tags" title="Toggle labels">Labels</button></footer>
<article hidden><button id="back" aria-label="Close location">×</button><small id="number"></small><h2></h2><p></p></article>
<div id="tools"><button id="reset" title="Town overview" aria-label="Town overview">⌂</button><button id="plus" aria-label="Zoom in">+</button><button id="minus" aria-label="Zoom out">−</button></div>
<div id="hint">Drag to orbit &nbsp; · &nbsp; Scroll to zoom &nbsp; · &nbsp; Right-drag to pan</div>`
function mountMap(canvas,root,sites,render){
 root.innerHTML=markup
 const $=s=>root.querySelector(s), {sin,cos,min,max}=Math
 const clamp=(n,a,b)=>min(b,max(a,n))
 let active=-1,labels=true,night=0,frame=0
 const overview=()=>[0,2,-4,.23,.69,clamp(190*canvas.clientHeight/canvas.clientWidth,102,164)]
 let cam=overview(),goal=cam.slice()
 function draw(){
   cancelAnimationFrame(frame)
   const W=canvas.clientWidth,H=canvas.clientHeight
   if(!W||!H)return
   let moving=false
   cam=cam.map((v,i)=>{let diff=goal[i]-v;if(Math.abs(diff)<.0005)return goal[i];moving=true;return v+diff*.15})
   let [X,Y,Z,a,b,d]=cam
   render(cam,W/H,night)
   let used=[]
   sites.forEach(({x,y,z},i)=>{
     x-=X;y-=Y;z-=Z
     let t=x*sin(a)+z*cos(a),depth=d-t*cos(b)-y*sin(b),s=H*1.075/depth
     let u=W/2+(x*cos(a)-z*sin(a))*s,v=H/2-(y*cos(b)-t*sin(b))*s
     let pin=pins[i],w=pin.offsetWidth/2
     let show=(u>175||v>150)&&(u<W-200||v>130)&&labels&&i!==active&&depth>1&&u>w+5&&u<W-w-5&&!(u>W-86&&v>H-168)&&v>76&&v<H-60&&!used.some(([l,h,k])=>Math.abs(u-l)<w+k+6&&Math.abs(v-h)<55)
     pin.style.visibility=show?'visible':'hidden'
     if(show){pin.style.transform='translate('+Math.round(u-w)+'px,'+Math.round(v-51)+'px)';used.push([u,v,w])}
   })
   if(moving)frame=requestAnimationFrame(draw)
 }
 function focus(i){
   active=i
   let s=sites[i]
   $('aside').hidden=true
   $('article').hidden=!s
   if(s){
     goal=[s.x,s.y*.38,s.z,s.z>0?2.85:.32,.55,s.range*max(1,1.2*canvas.clientHeight/canvas.clientWidth)]
     $('#number').textContent='Location  /  '+String(i+1).padStart(2,'0')
     $('h2').textContent=s.name;$('p').textContent=s.note
   }else goal=overview()
   draw()
 }
 let pins=sites.map(({name},i)=>{
   let pin=document.createElement('button');pin.textContent=name
   let item=pin.cloneNode(true)
   item.onclick=pin.onclick=()=>focus(i)
   $('aside').append(item);$('#pins').append(pin)
   return pin
 })
 function lighting(n){
   night=n
   $('#light').classList.toggle('on',!n);$('#night').classList.toggle('on',!!n)
   canvas.style.background=n?'#121f30':'#cacec2'
   draw()
 }
 $('#light').onclick=()=>lighting(0);$('#night').onclick=()=>lighting(1)
 $('#index').onclick=()=>{$('aside').hidden=!$('aside').hidden;$('article').hidden=true}
 $('#tags').onclick=()=>{labels=!labels;$('#tags').classList.toggle('off',!labels);draw()}
 $('#reset').onclick=$('#back').onclick=()=>focus(-1)
 function zoom(k){goal[5]=clamp(goal[5]*k,11,190);draw()}
 $('#plus').onclick=()=>zoom(.78);$('#minus').onclick=()=>zoom(1.28)
 const events=new AbortController()
 const on=(t,n,f)=>t.addEventListener(n,f,{signal:events.signal,passive:false})
 on(canvas,'wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0011))})
 on(canvas,'contextmenu',e=>e.preventDefault())
 let fingers=new Map()
 on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)})
 on(canvas,'lostpointercapture',e=>fingers.delete(e.pointerId))
 on(canvas,'pointermove',e=>{
   let last=fingers.get(e.pointerId);if(!last)return
   let dx=e.clientX-last.clientX,dy=e.clientY-last.clientY,a=goal[3]
   fingers.set(e.pointerId,e)
   if(fingers.size>1||e.buttons===2||e.shiftKey){
     let k=goal[5]/canvas.clientHeight
     if(fingers.size>1){
       let other=[...fingers.values()].find(p=>p.pointerId!==e.pointerId)
       let length=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
       zoom(max(1,length(last))/max(1,length(e)));k*=.5
     }
     goal[0]=clamp(goal[0]-k*(dx*cos(a)+dy*sin(a)),-90,90)
     goal[2]=clamp(goal[2]+k*(dx*sin(a)-dy*cos(a)),-63,42)
     goal[1]=max(1,10*max(0,1-((goal[0]-2)/42)**2-((goal[2]+46)/36)**2)**2)
   }else{
     goal[3]-=dx*.006;goal[4]=clamp(goal[4]+dy*.006,.27,1.51)
   }
   draw()
 })
 on(window,'keydown',e=>{if(e.key==='Escape')focus(-1)})
 const observer=new ResizeObserver(draw);observer.observe(canvas)
 lighting(0)
 return ()=>{events.abort();observer.disconnect();cancelAnimationFrame(frame);root.innerHTML=''}
}
if(typeof module!=='undefined')module.exports={mountMap,vertexShader,fragmentShader}
