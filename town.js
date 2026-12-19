// Coordinates are in approximate metres. North is -Z.
function buildTown(){
 let seed=903, r=()=> (seed=seed*16807%2147483647)/2147483647
 const {sin,cos,hypot,max,min,PI}=Math, points=[], colors=[], sites=[],parts=[]
 function part(name){parts.push({name,start:points.length/3})}
 part('Terrain and roads')
 const rgb=new Map()
 function paint(c,k){
   if(!rgb.has(c))rgb.set(c,[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)])
   let [a,b,d]=rgb.get(c)
   for(let i=0;i<3;i++)colors.push(a*k/255,b*k/255,d*k/255,c==='ffca76'?1:0)
 }
 function tri(a,b,c,t,k=1){points.push(...a,...b,...c);paint(t,k)}
 function quad(a,b,c,d,t,k=1){tri(a,b,c,t,k);tri(a,c,d,t,k)}
 function box(x,y,z,w,h,d,c){
   let l=x-w/2,u=x+w/2,f=z+d/2,b=z-d/2,v=y+h
   let A=[l,y,b],B=[u,y,b],C=[u,y,f],D=[l,y,f],E=[l,v,b],F=[u,v,b],G=[u,v,f],H=[l,v,f]
   quad(A,B,F,E,c,.59);quad(B,C,G,F,c,.65);quad(C,D,H,G,c,.92);quad(D,A,E,H,c,.81);quad(E,F,G,H,c,1.08);quad(A,B,C,D,c,.46)
 }
 function crown(x,y,z,w,h,t,n=7,tip=.07){
   let a=[],b=[],o=r()*6
   for(let i=0;i<n;i++){
     let p=i*2*PI/n+o, f=w*(.78+.34*r())
     a.push([x+cos(p)*f,y+r()*.13*h,z+sin(p)*f])
     b.push([x+cos(p+.28)*f*tip,y+h*.63,z+sin(p+.28)*f*tip])
   }
   for(let i=0;i<n;i++){
     let j=(i+1)%n,k=.73-.18*cos(i*2*PI/n+o)+.19*r()
     quad(a[i],a[j],b[j],b[i],t,k);tri(b[i],b[j],[x,y+h,z],t,k+.18)
     tri(a[j],a[i],[x,y-h*.24,z],t,k*.68)
   }
 }
 const hill=(x,z)=>10*max(0,1-((x-2)/42)**2-((z+46)/36)**2)**2
 function land(x,z){return hill(x,z)+max(0,hypot(x*.72,z)-65)*(.14+.08*sin(x*.07)+.055*cos(z*.11))}
 for(let i=-174;i<174;i+=3)for(let j=-174;j<174;j+=3){
   let p=(x,z)=>[x,land(x,z),z],k=.92+.05*sin(i*.24+j*.11)+.04*cos(j*.32)+.075*r()
   quad(p(i,j),p(i+3,j),p(i+3,j+3),p(i,j+3),'89905d',k)
 }
 function shade(x,z,w,d,y=0){
   for(let i=0;i<10;i++){
     let v=i*PI/5,p=a=>[x+w*cos(a),y+.034,z+d*sin(a)]
     tri([x,y+.034,z],p(v),p(v+PI/5),'51583c')
   }
 }
 const dark='343638',wood='725441',white='e6d9bb',red='a64032',glass='34494e'
 box(0,.04,0,290,.01,9,'b7aa8d');box(0,.05,0,290,.01,7,'626363')
 for(let x=-140;x<140;x+=5)box(x,.068,0,2.4,.01,.105,'d6b569')
 for(let z of [-3.1,3.1])box(0,.065,z,285,.01,.08,'b9b7a3')
 for(let j=0;j<37;j++){
   let z=-j, x=2+sin(j*.15)*1.6
   if(j>3)quad([x-2,land(x-2,z)+.16,z],[x+2,land(x+2,z)+.16,z],[2+sin((j+1)*.15)*1.6+2,land(4+sin((j+1)*.15)*1.6,z-1)+.16,z-1],[sin((j+1)*.15)*1.6,land(sin((j+1)*.15)*1.6,z-1)+.16,z-1],'b2a183')
 }
 function roof(x,y,z,w,d,h,c=dark,t=white){
   let l=x-w/2,u=x+w/2,f=z+d/2,b=z-d/2
   for(let q of [l,u])tri([q,y,b],[q,y,f],[q,y+h,z],t,.78)
   for(let q of [b,f])quad([l,y,q],[u,y,q],[u,y+h,z],[l,y+h,z],c,q===f?1.12:.7)
   box(x,y+h,z,w,.13,.22,c)
 }
 function pane(x,y,z,w,h,dir){
   box(x,y,z,w+.23,h+.23,.15,white)
   box(x,y+.11,z+dir*.09,w,h,.08,r()<.25?'ffca76':glass)
   box(x,y+h*.57,z+dir*.15,w,.065,.05,white)
 }
 function site(name,x,y,z,note,range=31){sites.push({name,x,y,z,note,range})}
 function home(x,z,t,w=10,floors=2,y=0){
   part('House '+x+' '+z)
   let s=z>0?-1:1,h=3*floors+.5
   if(!y)shade(x+1,z,w*.76,6.6,y)
   else box(x,5,z,w,5.2,8,'776655')
   box(x,y-.8,z,w+.2,1.4,8.2,'71695d');box(x,y+.6,z,w,h-.6,8,t)
   for(let j=1;j<h;j+=.35)box(x,y+j,z,w+.04,.035,8.04,t)
   roof(x,y+h,z,w+.85,8.9,2.8,'494343',t)
   box(x-w*.32,y+h+1,z-1,1,2.7,.93,'865649')
   for(let a of [-1,1])for(let i=0;i<floors;i++){
     for(let q of [-1,0,1])if(i||q)pane(x+w*.31*q,y+1+i*3,z+4*a,1.4,1.65,a)
     for(let b of [-2,2])box(x+a*w*.5,y+1+i*3,z+b,.11,1.7,1.25,glass)
   }
   box(x,y+.52,z+4*s,1.5,2.45,.24,'633d32')
   box(x,y+.15,z+5*s,w*.84,.38,2.3,wood)
   for(let i of [-.39,-.15,.15,.39])box(x+w*i,y+.5,z+5.9*s,.16,2.6,.16,white)
   box(x,y+3.1,z+5*s,w*.89,.23,2.65,dark)
   for(let i=0;i<3;i++)box(x,y,z+s*(6.35+i*.4),2,.46-.14*i,.44,'988878')
 }
 home(-40,-14,'a8b5a4');home(-26,-14,'bc8966',10,1);home(16,-14,'ccb77c')
 home(-48,15,'b2bbaa');home(-28,15,'dfc98c',11)
 site("Matthews House",-28,10,15,"The yellow house beside the diner, shown before the collapse.")
 home(2,-46,'c4b595',20,2,10)
 for(let x of [-5,9]){
   home(x,-42,'c4b595',6,2,10)
   crown(x,16.5,-42,5,6,'454445',8,.36)
 }
 for(let x=-11;x<=15;x+=2)if(Math.abs(x-2)>2)box(x,5,-35,.12,6,.12,wood)
 for(let x of [-5.5,9.5])box(x,10.4,-35,11,.1,.1,wood)
 site("Colony House",2,22,-42,"The large communal home on the hill above town.",46)
 part('Chapel and cemetery')
 // Chapel and graveyard
 shade(-66,-14,8,6)
 box(-68,0,-15,11,5.4,8,'8f8470');roof(-68,5.4,-15,12,9,4,dark,'91816a')
 for(let i=0;i<120;i++)box(-73+r()*10,r()*5,-10.98,.63,.24,.08,r()<.5?'a3977e':'746c5d')
 box(-68,0,-11,2,3,.32,wood)
 for(let x of [-71.5,-64.5])pane(x,1.3,-11,1,2.6,1)
 box(-68,8.5,-15,.21,3,.23,white);box(-68,10.35,-15,1.65,.21,.23,white)
 for(let i=0;i<15;i++)box(-59+i%4*2,0,-9-Math.floor(i/4)*3,.8,.68+r()*.6,.34,'928e80')
 site("Chapel",-68,12,-15,"A stone chapel at the edge of town, beside the cemetery.")
 part('Diner')
 // Roadside diner
 shade(-5,15,10,6.8)
 box(-7,.06,14,23,.06,17,'928c79')
 box(-7,.12,14,16,3.9,8,'e4d7b6')
 for(let s of [-1,1]){
   for(let i=-3;i<=3;i++)pane(-7+i*2.08,1.25,14+s*4,1.87,1.68,s)
   for(let z of [12,14,16])box(-7+s*8,1.4,z,.15,1.7,1.7,glass)
 }
 for(let y of [.72,3.42,4.1])box(-7,y,14,16.45,.23,8.46,red)
 box(-7,3.75,14,17,.28,9,'f4e3bf');box(-7,4.34,14,15.7,.14,7.8,'8b9490')
 box(-7,.14,9.7,1.6,3,.45,'536766');box(-7,4.46,14,7,1.96,.38,'eee3c5')
 function letters(word,x,y,z,k){
   const glyph={D:'110101101101110',I:'111010010010111',N:'101111111111101',E:'111100110100111',R:'110101110101101',M:'101111111101101',O:'111101101101111',T:'111010010010010',L:'100100100100111'}
   ;[...word].forEach((a,i)=>[...glyph[a]].forEach((v,j)=>{if(v==='1')box(x+(i*4+j%3-word.length*2+1)*k,y+(4-Math.floor(j/3))*k,z,k,k,.12,red)}))
 }
 letters('DINER',-7,4.79,14.22,.28)
 site("Diner",-7,7,14,"The town’s gathering place for breakfast, coffee and news.")
 part('Pool and vehicles')
 // Pool and motel
 box(-9,0,-14,16,.14,13,'c0b399');box(-9,.14,-14,13,.08,10,'63918b')
 for(let a of [-1,1]){
   box(-9,.2,-14+a*5,13.4,1,.4,'d4ccb2');box(-9+a*6.5,.2,-14,.4,1,10,'cdc6ac')
 }
 box(-15,0,-7,.35,7,.35,wood);box(-15,5,-7,6,2,.4,white);letters('MOTEL',-15,5.35,-6.77,.25)
 site("Motel Pool",-9,4,-14,"A stranded car, an empty pool and a sign for a motel that’s missing.")
 function car(x,z,c,y=.13){
   box(x,y+.28,z,4.7,.83,2,c);box(x,y+1.11,z,2.67,.8,1.86,glass);box(x,y+1.88,z,2.75,.12,1.93,c)
   for(let a of [-1,1])for(let b of [-1,1])box(x+a*1.52,y,z+b*.96,.78,.74,.28,dark)
 }
 car(-8,-14,'97684a',.23);car(-13,7,'923d2c');car(28,7,'d5c9aa');car(40,-8,'637675')
 part('Post office and bus')
 // Sheriff's office, bus and playground
 shade(31,16,11,7)
 box(29,0,15,16,4.8,9,'a16450');box(29,4.8,15,16.7,.45,9.7,'ded4bc')
 for(let a of [-1,1])for(let i=-3;i<=3;i++)pane(29+i*2.15,1.2,15+4.5*a,1.5,2,a)
 box(29,.1,10.25,2.6,3,.44,dark);box(29,3.35,9.7,6,.25,2.6,white)
 box(23,0,8,.13,8,.13,white)
 for(let i=0;i<7;i++)box(24.4,7.6-i*.2,8,2.8,.2,.08,i%2?white:red)
 box(23.6,7,8,1.2,.8,.11,'334566')
 box(15,.4,13,3.3,3.4,12,'d4cdb0');box(15,.74,13,3.42,.52,12.12,'39576a')
 for(let a of [-1,1]){
   for(let i=-3;i<=3;i++)box(15+a*1.65,2.05,13+i*1.58,.15,1.4,1.42,glass)
   for(let b of [-4,4])box(15+a*1.58,0,13+b, .44,1.24,1.24,dark)
   box(15,1.75,13+a*6,3,1.62,.12,glass)
 }
 for(let a of [5,10])box(a,0,14,.14,3.4,.14,red)
 box(7.5,3.3,14,5.2,.17,.16,red)
 for(let a of [6.4,8.6]){box(a,.65,14,1,.14,.53,dark);for(let b of [-.45,.45])box(a+b,.7,14,.04,2.6,.05,dark)}
 site("Sheriff’s Office",29,6,15,"The former post office. Boyd runs the town from here.")
 for(let i=0;i<9;i++)box(42+i*.43,0,13,.28,2.5,3,wood)
 box(44,2.5,13,4.5,.3,3.4,dark)
 home(37,-16,'a4523b',12,1)
 for(let x of [34,40]){box(x,0,-7,1,2,.85,red);box(x,1.33,-7,1.1,.8,.9,white)}
 site("Gas Station",37,7,-16,"An old service station converted into the town bar.")
 part('Barn')
 shade(63,-16,10,7)
 box(61,0,-17,13,6,10,'994938');roof(61,6,-17,14,11,4,dark,'903a30')
 box(61,0,-12,5,4,.2,wood)
 for(let i=0;i<14;i++)box(49+i*2,0,-8,.19,1.75,.17,white)
 for(let h of [.65,1.32])box(62,h,-8,26,.13,.12,white)
 site("Barn",61,11,-17,"The livestock pens and barn beyond the gas station.")
 part('Clinic')
 box(64,0,18,24,5.7,12,'b59679');box(64,5.7,18,24.5,.37,12.45,dark)
 for(let s of [-1,1])for(let j=-5;j<=5;j++)pane(64+j*2,1.55,18+6*s,1.64,2.4,s)
 box(64,0,11,4,3.45,2,glass);box(64,3.45,11,7,.3,3,white)
 site("Clinic",64,7,18,"The improvised infirmary inside a former school.",39)
 part('Utility poles')
 for(let i=-5;i<=5;i++){
   let x=i*15+4
   box(x,0,4.7,.23,7,.23,wood);box(x,6.55,4.7,.2,.17,2,wood)
   if(i<5)for(let j=0;j<12;j++)box(x+j*1.25+.625,6.7-.64*sin(j*PI/12),5.4,1.27,.055,.05,dark)
 }
 part('Forest')
 function tree(x,z,h){
   let y=land(x,z)
   if(y<.01)shade(x+.15*h,z+.06*h,h*.32,h*.21)
   box(x,y-1,z,.33,h*.78,.33,'594538')
   if(r()<.59){
     let t=['334c39','365244','43583b','263e35'][Math.floor(r()*4)]
     for(let i=0;i<3;i++)crown(x,y+h*(.24+i*.19),z,h*(.27-i*.048),h*.49,t,6,.44)
   }else{
     let t=['948440','b56a35','808041','a64e29','65713e','cc933d'][Math.floor(r()*6)]
     crown(x,y+h*.41,z,h*.32,h*.58,t,8,.78)
     crown(x+h*.14,y+h*.36,z-h*.12,h*.2,h*.46,t,6,.86)
   }
 }
 for(let i=0;i<2350;i++){
   let x=r()*270-135,z=r()*210-105
   if(Math.abs(z)<6||Math.abs(x)<80&&Math.abs(z)<32||Math.abs(x)<19&&z<0&&z>-59)continue
   tree(x,z,5+r()*10)
 }
 for(let [x,z] of [[-36,10],[-58,12],[-20,18],[49,16],[78,10],[25,-12],[-33,-12],[-46,-17],[50,-17],[-20,-10],[7,-16],[-16,-30],[21,-34]])tree(x,z,8+r()*4)
 part('Grasses')
 for(let i=0;i<6500;i++){
   let x=r()*180-90,z=r()*76-38
   if(Math.abs(z)<5||Math.abs(x)<5||hill(x,z)>0)continue
   tri([x,0,z],[x+.22,0,z],[x+.15,r()*.51,z],'b4a568',.6+r()*.6)
 }
 return {parts,points:new Float32Array(points),colors:new Float32Array(colors),sites}
}
if(typeof module!=='undefined')module.exports={buildTown}
