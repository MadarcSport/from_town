const vertexShader=`
precision highp float;
attribute vec3 position;
attribute vec4 tint;
uniform vec3 center;
uniform vec3 view;
uniform float aspect;
varying vec4 v;
varying vec3 world;
varying float depth;
void main(){
 vec3 p=position-center;
 float r=cos(view.x)*p.x-sin(view.x)*p.z;
 float z=sin(view.x)*p.x+cos(view.x)*p.z;
 float u=p.y*cos(view.y)-z*sin(view.y);
 depth=view.z-z*cos(view.y)-p.y*sin(view.y);
 gl_Position=vec4(r*2.15/aspect,u*2.15,depth*1.002-.6,depth);
 v=tint; world=position;
}`
const fragmentShader=`
precision highp float;
uniform float night;
varying vec4 v;
varying vec3 world;
varying float depth;
uniform sampler2D atlas;
float testSun(vec2 uv){
 vec2 packedHeight=texture2D(atlas,uv).rg;
 float h=dot(packedHeight,vec2(63.75,.24902344));
 return smoothstep(.16,.42,h-world.y);
}
float noiseAt(vec2 p){
 vec2 f=fract(p); f=f*f*(3.-2.*f);
 vec2 uv=(floor(p)+.5)/2048.;
 vec2 dx=vec2(1./2048.,0.);
 return mix(mix(texture2D(atlas,uv).b,texture2D(atlas,uv+dx).b,f.x),
 mix(texture2D(atlas,uv+dx.yx).b,texture2D(atlas,uv+dx.xx).b,f.x),f.y);
}
float lightPool(vec3 p){
 return 1./(1.+dot(p,p)*.095);
}
void main(){
 vec2 uv=.5+(world.xz+world.y*vec2(1.22,-.66))/256.;
 vec2 o=vec2(.00039,0.);
 float shadow=(testSun(uv+o)+testSun(uv-o)+testSun(uv+o.yx)+testSun(uv-o.yx))*.25;
 vec2 p=world.xz+world.y*vec2(.59,.87);
 float fleck=texture2D(atlas,p*.011).b-.5;
 float stain=noiseAt(p*.56)-.5;
 float grain=noiseAt(p*3.)-.5;
 vec3 c=v.rgb*(1.+.05*fleck+.08*stain+.05*grain);
 if(abs(v.a-.2)<.01){
   float meadow=noiseAt(p*.16)-.5;
   c=mix(vec3(.24,.31,.19),vec3(.69,.58,.35),clamp(.46+meadow*.81+stain*.37+grain*.22+fleck*.13,0.,1.));
 }else if(abs(v.a-.3)<.01){
   c*=.81+.13*fleck+.12*grain+.23*stain+.12*smoothstep(.35,1.3,abs(abs(world.z)-1.8));
 }else if(abs(v.a-.4)<.01||abs(v.a-.5)<.01){
   vec2 tile=vec2((world.x+world.z)*1.8,world.y*4.);
   tile.x+=mod(floor(tile.y),2.)*.5;
   float mortar=step(.93,max(fract(tile.x),fract(tile.y)));
   c*=1.+(1.-smoothstep(15.,56.,depth))*(.17*(noiseAt(floor(tile))-.5)+mortar*(v.a<.45?.35:-.23));
 }
 vec3 day=c*mix(vec3(1.14,1.025,.87),vec3(.55,.65,.73),shadow);
 float lamps=lightPool(world-vec3(-7.,2.,9.))+lightPool(world-vec3(29.,2.,10.))
   +lightPool(world-vec3(2.,12.,-37.))+lightPool(world-vec3(-15.,4.,-7.));
 vec3 pole=vec3(mod(world.x+3.5,15.)-7.5,world.y-4.,world.z-4.);
 lamps+=.7*lightPool(pole);
 vec3 dusk=c*(vec3(.22,.33,.51)+lamps*vec3(1.3,.68,.22));
 if(v.a>.95)dusk=vec3(1.,.73,.34);
 else if(v.a>.65)dusk=vec3(1.,.22,.08);
 vec3 fog=mix(vec3(.84,.79,.69),vec3(.085,.15,.21),night);
 float haze=smoothstep(48.,234.,depth)*.88;
 haze+=.14*smoothstep(18.,100.,depth)*exp(-max(world.y,0.)*.17);
 gl_FragColor=vec4(mix(mix(day,dusk,night),fog,min(.985,haze)),1.);
}`
const markup=`
<header><strong>FROM</strong><small>Town atlas</small></header>
<nav><button id="light">☼ &nbsp; Day</button><button id="night">☾ &nbsp; Night</button></nav>
<section id="pins"></section>
<aside hidden></aside>
<footer><button id="index">☰ &nbsp; Locations</button><button id="tags" title="Toggle labels">Labels</button></footer>
<article hidden><button id="back" aria-label="Close location">×</button><small id="number"></small><h2></h2><p></p><div class="actions"><button id="angle">Street view</button><button id="next">Next →</button></div></article>
<div id="tools"><button id="reset" title="Town overview" aria-label="Town overview">⌂</button><button id="plus" aria-label="Zoom in">+</button><button id="minus" aria-label="Zoom out">−</button></div>
<div id="hint">Drag to orbit &nbsp; · &nbsp; Scroll to zoom &nbsp; · &nbsp; Right-drag to pan</div>`
function mountMap(canvas,root,sites,render){
 root.innerHTML=markup
 const $=s=>root.querySelector(s), {sin,cos,min,max}=Math
 const clamp=(n,a,b)=>min(b,max(a,n))
 let street=false,active=-1,labels=true,night=0,frame=0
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
     let show=!street&&(u>175||v>150)&&(u<W-200||v>130)&&labels&&i!==active&&depth>1&&u>w+5&&u<W-w-5&&!(u>W-86&&v>H-168)&&v>76&&v<H-60&&!used.some(([l,h,k])=>Math.abs(u-l)<w+k+6&&Math.abs(v-h)<55)
     pin.style.visibility=show?'visible':'hidden'
     if(show){pin.style.transform='translate('+Math.round(u-w)+'px,'+Math.round(v-51)+'px)';used.push([u,v,w])}
   })
   if(moving)frame=requestAnimationFrame(draw)
 }
 function focus(i,low=false){
   street=low
   $('#angle').textContent=street?'Aerial view':'Street view'
   active=i
   let s=sites[i]
   $('aside').hidden=true
   $('article').hidden=!s
   if(s){
     goal=[s.x,s.y*.38,s.z,s.z>0?2.85:.32,.55,s.range*max(1,1.2*canvas.clientHeight/canvas.clientWidth)]
     if(street){
       const face=s.z>0?Math.PI:0
       const distance=[19,28,18,19,20,21,19,19,25][i]
       const height=[3.5,14.4,3.8,2,2.7,2.5,2.6,3.6,3.4][i]
       goal=[s.x,height,s.z,face+(i===1?.025:i===3?-.15:.11),i===1?-.14:i===4?.09:.015,distance]
     }
     $('#number').textContent='Location  /  '+String(i+1).padStart(2,'0')
     $('h2').textContent=s.name;$('p').textContent=s.note
   }else goal=overview()
   draw()
 }
 $('#angle').onclick=()=>focus(active,!street)
 $('#next').onclick=()=>focus((active+1)%sites.length,street)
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
   canvas.style.background=n?'#162636':'#d6c9b0'
   draw()
 }
 $('#light').onclick=()=>lighting(0);$('#night').onclick=()=>lighting(1)
 $('#index').onclick=()=>{$('aside').hidden=!$('aside').hidden;$('article').hidden=active<0||!$('aside').hidden}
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
     goal[3]-=dx*.006;goal[4]=clamp(goal[4]+dy*.006,street?-.14:.15,1.51)
   }
   draw()
 })
 on(window,'keydown',e=>{if(e.key==='Escape')focus(-1)})
 const observer=new ResizeObserver(draw);observer.observe(canvas)
 lighting(0)
 return ()=>{events.abort();observer.disconnect();cancelAnimationFrame(frame);root.innerHTML=''}
}
if(typeof module!=='undefined')module.exports={mountMap,vertexShader,fragmentShader}
