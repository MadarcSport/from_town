const canvas=document.querySelector('canvas'), gl=canvas.getContext('webgl',{antialias:true})
if(!gl)throw Error(document.body.textContent='Enable WebGL to explore this map.')
const town=buildTown(), program=gl.createProgram()
function shader(type,source){
 const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 gl.attachShader(program,s)
}
shader(gl.VERTEX_SHADER,vertexShader);shader(gl.FRAGMENT_SHADER,fragmentShader)
gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
function bind(name,array,size){
 const id=gl.getAttribLocation(program,name)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,array,gl.STATIC_DRAW)
 gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,size,gl.FLOAT,false,0,0)
}
bind('position',town.points,3);bind('tint',town.colors,4)
const uniform=name=>gl.getUniformLocation(program,name)
const atlas=gl.createTexture()
gl.bindTexture(gl.TEXTURE_2D,atlas)
for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.NEAREST)
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,2048,2048,0,gl.RGBA,gl.UNSIGNED_BYTE,town.shadows)
gl.uniform1i(uniform('atlas'),0)
mountMap(canvas,document.querySelector('#overlay'),town.sites,([x,y,z,a,b,d],ratio,n)=>{
 const dpi=Math.min(devicePixelRatio,1.6),w=Math.round(canvas.clientWidth*dpi),h=Math.round(canvas.clientHeight*dpi)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);gl.clearColor(...(n?[.07,.12,.19,1]:[.84,.79,.69,1]))
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.uniform3f(uniform('center'),x,y,z);gl.uniform3f(uniform('view'),a,b,d)
 gl.uniform1f(uniform('aspect'),ratio);gl.uniform1f(uniform('night'),n)
 gl.drawArrays(gl.TRIANGLES,0,town.points.length/3)
})