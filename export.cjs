// Write an editable glTF 2.0 scene with one node per town section.
const fs=require('node:fs')
const {points,colors,parts}=require('./town.js').buildTown()
const count=points.length/3
const tint=Buffer.alloc(count*4)
for(let i=0;i<tint.length;i++){
 const c=Math.min(colors[i],1)
 tint[i]=i%4===3?255:Math.round(255*(c<.04045?c/12.92:((c+.055)/1.055)**2.4))
}
const bin=Buffer.concat([Buffer.from(points.buffer),tint])
const gltf={asset:{version:'2.0'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],
 materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:1}}],
 buffers:[{byteLength:bin.length}],bufferViews:[
 {buffer:0,byteLength:points.byteLength,target:34962},
 {buffer:0,byteOffset:points.byteLength,byteLength:tint.length,target:34962}],accessors:[]}
parts.forEach(({name,start},i)=>{
 const end=parts[i+1]?.start??count
 const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
 for(let j=start*3;j<end*3;j++){
   min[j%3]=Math.min(min[j%3],points[j]);max[j%3]=Math.max(max[j%3],points[j])
 }
 gltf.accessors.push({bufferView:0,byteOffset:start*12,count:end-start,type:'VEC3',componentType:5126,min,max},
 {bufferView:1,byteOffset:start*4,count:end-start,type:'VEC4',componentType:5121,normalized:true})
 gltf.meshes.push({name,primitives:[{attributes:{POSITION:i*2,COLOR_0:i*2+1},material:0}]})
 gltf.nodes.push({name,mesh:i});gltf.scenes[0].nodes.push(i)
})
const json=Buffer.from(JSON.stringify(gltf))
const padded=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)])
const words=(...values)=>Buffer.from(new Uint32Array(values).buffer)
fs.writeFileSync('from-town.glb',Buffer.concat([words(0x46546c67,2,28+padded.length+bin.length,padded.length,0x4e4f534a),padded,words(bin.length,0x004e4942),bin]))
console.log(parts.length,'nodes,',count/3,'triangles')