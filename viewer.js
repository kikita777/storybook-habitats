
const entries=[{"code":"glacier","key":"Glacier","title":"极地来信","desc":"极光下的灯塔、冰河与雪地里的小熊。","yaw":0.42,"pitch":0.56,"labels":{"18":"红邮筒和封蜡信件","19":"雪地脚印","20":"屋檐冰棱","21":"灯塔救生圈","22":"浮冰和水面亮纹"},"checked":"极光分成上下两条，不再与灯塔屋顶处在同一高度；清掉灯塔和木屋的重复面。"},{"code":"rainforest","key":"Rainforest","title":"雨林树屋","desc":"让树根、藤蔓和层层水声把视线引向树屋。","yaw":0.34,"pitch":0.56,"labels":{"20":"树冠墨线","21":"蝎尾蕉与新芽","22":"檐灯和圆窗","23":"瀑潭、睡莲和水纹","24":"红鹦鹉","25":"石阶边的阔叶"},"checked":"清掉伸进石阶的阔叶和池边重叠的睡莲纹，处理树冠的重复面。"},{"code":"savanna","key":"Savanna","title":"草原水塔","desc":"赤土台地上的风泵，把水引到长颈鹿和小象身边。","yaw":0.35,"pitch":0.54,"labels":{"16":"金合欢新叶","17":"水池水滴和涟漪","18":"动物表情和暖光","19":"风泵铜轴与传动带","20":"芦荟与伞草"},"checked":"把水池里的第二组溅水移开引水槽落点，清理风泵轮轴的叠层。"},{"code":"alpine","key":"Alpine","title":"雪山驿站","desc":"沿融雪溪上山，过冷杉林，走到雪地木屋。","yaw":0.32,"pitch":0.53,"labels":{"18":"雪脊与岩缝","19":"雪板和雪杖","20":"屋檐与炊烟","21":"雪兔足迹","22":"瀑布泡沫与回水"},"checked":"重摆滑雪板和雪杖，避开木屋门阶和雪松；清理贴到雪地的山面装饰。"},{"code":"watermill","key":"Watermill","title":"森林水车","desc":"木桥、水车和溪边的小鹿，藏在林间的一个午后。","yaw":0.38,"pitch":0.54,"labels":{"20":"铜轴与水滴","21":"水车附近的水纹","22":"窗台花与木百叶","23":"麦束与招牌","24":"小鹿斑点与蝴蝶","25":"岸边蘑菇"},"checked":"把遮住水车的两棵树收小，重摆窗台花箱，清理重叠的窗框与百叶面。"},{"code":"coral","key":"CoralCove","title":"珊瑚海湾","desc":"帆船浮在浅湾，潮线一路绕过红岩和珊瑚。","yaw":0.42,"pitch":0.58,"labels":{"10":"棕榈墨线和砂岩","11":"帆船小旗与索具","12":"栈桥和信号旗","13":"潮池与贝壳","14":"潮纹与水下细节","15":"岸边小贝壳"},"checked":"把伸出岛屿剖面的水下礁石挪回浅湾，清理栈桥上叠住木板的配件。"},{"code":"marsh","key":"Marsh","title":"芦苇湿地","desc":"弯弯的栈道穿过芦苇，通往水边的观鸟亭。","yaw":0.4,"pitch":0.55,"labels":{"20":"暮色飞鸟","21":"金色倒影与尾波","22":"木柱和编绳","23":"亭前楼梯与提灯","24":"丹顶鹤羽毛","25":"蜗牛与芦苇影","26":"观鸟图鉴"},"checked":"移除叠在丹顶鹤翅膀上的第二层羽片，整理栈道旁伸过栏绳的香蒲。"},{"code":"grotto","key":"Grotto","title":"萤光溶洞","desc":"走下暖色岩阶，在青绿色光点中找找小蝾螈。","yaw":0.3,"pitch":0.48,"labels":{"18":"垂悬萤光丝","19":"薄荷色微光","20":"水面光纹","21":"蕨叶与铜色小菌","22":"洞壁岩层"},"checked":"清理石阶和洞岸上的重叠菌簇及重复面，保留萤光丝。"},{"code":"puffin","key":"Puffin","title":"海鹦岬角","desc":"海鹦守着玄武岩海岸，白浪绕过礁石和避风屋。","yaw":0.28,"pitch":0.55,"labels":{"14":"玄武岩盐痕","15":"海鹦羽纹","16":"小银鱼","17":"避风屋百叶与雾铃","18":"海石竹与滨草","19":"礁石浪花"},"checked":"缩短银鱼，清掉伸进岩层的羽片，并整理与玄武岩相交的浪花。"}];
const by=id=>document.getElementById(id), cv=document.querySelector('canvas'), gl=cv.getContext('webgl2',{antialias:true,alpha:false});
if(!gl){by('viewer').classList.add('fallback');by('status').textContent='此浏览器未启用 3D，仍可浏览场景封面。';}
function start3d(){
function compile(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
const prog=gl.createProgram();
gl.attachShader(prog,compile(gl.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec4 rgba;layout(location=2) in vec2 tex;
uniform vec3 right,up,eye,center;uniform vec2 size;uniform float depthScale;
out vec4 color;out vec2 uv;
void main(){vec3 q=p-center;gl_Position=vec4(dot(q,right)*size.x,dot(q,up)*size.y+0.027,-dot(q,eye)*depthScale,1.0);color=rgba;uv=tex;}`));
gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec4 color;in vec2 uv;uniform sampler2D atlas;uniform vec4 tint;uniform int mode;uniform float cut;
out vec4 frag;
vec3 linear(vec3 v){return mix(v/12.92,pow((v+.055)/1.055,vec3(2.4)),step(.04045,v));}
vec3 srgb(vec3 v){return mix(v*12.92,1.055*pow(max(v,vec3(0.0)),vec3(1.0/2.4))-.055,step(.0031308,v));}
void main(){vec4 t=texture(atlas,uv);vec4 k=vec4(srgb(color.rgb*tint.rgb*linear(t.rgb)),color.a*tint.a*t.a);
if(mode==1&&k.a<cut)discard;frag=vec4(k.rgb,mode==2?k.a:1.0);}`));
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
gl.useProgram(prog);const loc={};for(const k of 'right up eye center size depthScale tint mode cut atlas'.split(' '))loc[k]=gl.getUniformLocation(prog,k);
gl.activeTexture(gl.TEXTURE0);gl.uniform1i(loc.atlas,0);gl.enable(gl.DEPTH_TEST);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
gl.clearColor(18/255,26/255,39/255,1);
const whitePixel=new Uint8Array([255,255,255,255]);
function blank(){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,whitePixel);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t;}
const WHITE=blank();const scenes=new Map();const requests=new Map();
function gpuBuffer(target,bytes){const v=gl.createBuffer();gl.bindBuffer(target,v);gl.bufferData(target,bytes,gl.STATIC_DRAW);return v;}
function norm(c,type,isNorm){if(!isNorm)return c;return ({5120:Math.max(-1,c/127),5121:c/255,5122:Math.max(-1,c/32767),5123:c/65535,5125:c/4294967295})[type]??c;}
async function loadGltf(url,def){
 const response=await fetch(url); if(!response.ok)throw Error('HTTP '+response.status);
 const buf=await response.arrayBuffer(),v=new DataView(buf);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2)throw Error('GLB header');
 const resources={buffers:[],vaos:[],textures:[],alive:true};
 const len=v.getUint32(12,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)));const base=28+len;
 const imageBytes=i=>{const b=d.bufferViews[d.images[i].bufferView];return new Uint8Array(buf,base+(b.byteOffset||0),b.byteLength);};
 const textures=(d.textures||[]).map(i=>{const t=blank(),x=d.images[i.source];resources.textures.push(t);
 if(!x||x.bufferView==null)return t;
 const image=new Image();const ref=URL.createObjectURL(new Blob([imageBytes(i.source)],{type:x.mimeType||'image/png'}));
 image.onload=()=>{if(!resources.alive){URL.revokeObjectURL(ref);return;}gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);URL.revokeObjectURL(ref);};
 image.onerror=()=>URL.revokeObjectURL(ref);image.src=ref;return t;});
 function decode(index){
  const a=d.accessors[index],b=d.bufferViews[a.bufferView];
  const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];const [getter,bytes]=({5120:['getInt8',1],5121:['getUint8',1],5122:['getInt16',2],5123:['getUint16',2],5125:['getUint32',4],5126:['getFloat32',4]})[a.componentType];
  const start=base+(b.byteOffset||0)+(a.byteOffset||0),stride=b.byteStride||n*bytes;
  if(!n||!getter||a.sparse)throw Error("Unsupported accessor");
  const out=new Float32Array(a.count*n);
  for(let i=0;i<a.count;i++)for(let j=0;j<n;j++)out[i*n+j]=norm(v[getter](start+i*stride+j*bytes,true),a.componentType,a.normalized);
  return [out,n,a.count];
 }
 const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 const mul=(a,b)=>a.map((_,i)=>{const c=Math.floor(i/4)*4,r=i%4;return a[r]*b[c]+a[r+4]*b[c+1]+a[r+8]*b[c+2]+a[r+12]*b[c+3];});
 function local(n){if(n.matrix)return n.matrix;const [x,y,z,w]=n.rotation||[0,0,0,1],[a,b,c]=n.scale||[1,1,1],[u,v,w0]=n.translation||[0,0,0];return [
 (1-2*y*y-2*z*z)*a,(2*x*y+2*w*z)*a,(2*x*z-2*w*y)*a,0,
 (2*x*y-2*w*z)*b,(1-2*x*x-2*z*z)*b,(2*y*z+2*w*x)*b,0,
 (2*x*z+2*w*y)*c,(2*y*z-2*w*x)*c,(1-2*x*x-2*y*y)*c,0,u,v,w0,1];}
 const drawn=[];
 function visit(idx,world){
  const node=d.nodes[idx],m=mul(world,local(node));if(node.mesh!=null){
   const mesh=d.meshes[node.mesh];
   for(const p of mesh.primitives){
    if(p.mode!=null&&p.mode!==4)throw Error('Expected triangle mesh');
    const [pos,_,count]=decode(p.attributes.POSITION),box=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
    for(let i=0;i<pos.length;i+=3){const x=pos[i],y=pos[i+1],z=pos[i+2];for(let q=0;q<3;q++){const value=x*m[q]+y*m[q+4]+z*m[q+8]+m[q+12];pos[i+q]=value;box[q]=Math.min(box[q],value);box[q+3]=Math.max(box[q+3],value);}}
    const vao=gl.createVertexArray();resources.vaos.push(vao);gl.bindVertexArray(vao);
    function attr(i,data,n){resources.buffers.push(gpuBuffer(gl.ARRAY_BUFFER,data));gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0);}
    attr(0,pos,3);
    if(p.attributes.COLOR_0!=null){const [r,n]=decode(p.attributes.COLOR_0);attr(1,r,n);}else{gl.disableVertexAttribArray(1);}
    if(p.attributes.TEXCOORD_0!=null){const [r,n]=decode(p.attributes.TEXCOORD_0);attr(2,r,n);}else{gl.disableVertexAttribArray(2);}
    let ni=0;if(p.indices!=null){const [r]=decode(p.indices);ni=r.length;resources.buffers.push(gpuBuffer(gl.ELEMENT_ARRAY_BUFFER,Uint32Array.from(r)));}
    const mat=d.materials?.[p.material]||{},base=mat.pbrMetallicRoughness||{};
    drawn.push({vao,count,ni,box,name:node.name||mesh.name||'部件',trans:mat.alphaMode==='BLEND',mask:mat.alphaMode==='MASK',cull:!mat.doubleSided,
     tint:base.baseColorFactor||[1,1,1,1],cut:mat.alphaCutoff||.5,tex:textures[base.baseColorTexture?.index]||WHITE});
   }
  }
  for(const j of node.children||[])visit(j,m);
 }
 for(const i of d.scenes[d.scene||0].nodes||[])visit(i,identity);
 gl.bindVertexArray(null);
 return {drawn,def,resources};
}
const st={idx:0,yaw:0,pitch:.6,zoom:1,spin:false,part:'',box:null,last:0};
function listVisible(){const s=scenes.get(st.id);return s?s.drawn.filter(v=>!st.part||groupKey(v.name)===st.part):[];}
const groupKey=n=>n.match(/^\d+/)?.[0]||n;
const groupsByScene={
 Rainforest:{'01':'红土底座','02':'湿岩台阶','04':'瀑布与水潭','09':'榕树、藤蔓与林下植物','08':'木梯和步道','07':'雨林树屋','10':'红鹦鹉','15':'林间微光'},
 Savanna:{'01':'砂岩底座','02':'沙岸与小路','03':'红岩阶地','04':'饮水池','05':'石子与草丛','06':'水塔支架','07':'红色风泵','08':'引水木槽','09':'金合欢树','10':'长颈鹿','11':'小象','15':'阳光星点'},
 Alpine:{'01':'山地底座','02':'西侧雪岸','03':'东侧雪岸','04':'融雪溪','05':'左峰','06':'主峰','07':'远山','08':'瀑布','09':'冷杉组','10':'雪山木屋','11':'太阳能板','12':'红白风向袋','13':'小白兔','15':'山间星点','17':'路标和山路'},
 Watermill:{'01':'岩土底座','02':'左岸草甸','03':'右岸草甸','04':'水车溪','05':'溪中卵石','06':'林间小路','07':'木骨架磨坊','08':'红瓦和烟囱','09':'门窗','10':'水车','11':'水槽与飞溅','12':'拱形木桥','13':'阔叶树林','14':'针叶树林','15':'小鹿','16':'芦苇与野花','17':'边缘小石','18':'林间微光'},
 CoralCove:{'01':'珊瑚崖与沙岸','02':'海水和潮纹','03':'浅水珊瑚','04':'红屋和支柱','05':'木栈桥','06':'棕榈与海草','07':'小帆船','08':'海龟与鱼群','09':'海湾星点'},
 Glacier:{'01':'冰岛底座','02':'西雪岸','03':'东雪岸','04':'冰川河道','05':'浮冰','06':'灯塔','07':'木屋','08':'木桥','09':'雪松组','10':'小熊','11':'橙色围巾','12':'极光','13':'灯塔光晕','14':'烟圈','15':'星芒','16':'小熊墨线','17':'雪地阴影'}
};
Object.assign(groupsByScene,{
 Marsh:{'01':'板岩底座','02':'赭色河岸','04':'潮汐水道','05':'浅滩石块','07':'观鸟亭','08':'弯曲栈道','09':'芦苇','10':'香蒲','11':'丹顶鹤','12':'浮羽','13':'条纹篷','15':'夕阳和云'},
 Grotto:{'01':'石灰岩底座','02':'溶洞水池','03':'碎石岸','04':'后洞壁','05':'石拱','06':'岸边岩石','07':'钟乳石','08':'苔藓','09':'暖色石阶','10':'栏绳','11':'壁灯','12':'池中水纹','13':'落脚石','14':'小蝾螈','15':'粉色鳃','16':'蝾螈表情','17':'青绿萤光'},
 Puffin:{'01':'玄武岩底座','02':'海水','03':'浪沫','04':'苔原','05':'陆侧玄武柱','06':'海蚀岩','07':'避风屋','08':'锚与绳索','09':'风向袋','10':'海鹦','11':'崖边海鹦','12':'风吹草地','13':'岸边小石'}
});
function focus(move=true){
 const s=scenes.get(st.id),v=listVisible(); if(!v.length)return;
 const a=[0,1,2].map(i=>Math.min(...v.map(j=>j.box[i]))),b=[0,1,2].map(i=>Math.max(...v.map(j=>j.box[i+3])));
 st.box=!st.part&&st.common ? st.common : {mid:a.map((n,i)=>(n+b[i])*.5),dim:a.map((n,i)=>b[i]-n)};
 if(move){st.yaw=s.def.yaw;st.pitch=s.def.pitch;st.zoom=1;} }
let selection=0;
const bounds=s=>{const a=[0,1,2].map(i=>Math.min(...s.drawn.map(j=>j.box[i]))),b=[0,1,2].map(i=>Math.max(...s.drawn.map(j=>j.box[i+3])));return {mid:a.map((n,i)=>(n+b[i])*.5),dim:a.map((n,i)=>b[i]-n)}};
function dispose(s){const r=s.resources;r.alive=false;r.buffers.forEach(b=>gl.deleteBuffer(b));r.vaos.forEach(v=>gl.deleteVertexArray(v));r.textures.forEach(t=>gl.deleteTexture(t));}
function fetchModel(d,rev){
 const id=d.code+'-'+rev;
 if(scenes.has(id)){const s=scenes.get(id);scenes.delete(id);scenes.set(id,s);return Promise.resolve(s);}
 if(!requests.has(id))requests.set(id,loadGltf('models/'+id+'.glb',d).then(s=>{scenes.set(id,s);return s;}).finally(()=>requests.delete(id)));
 return requests.get(id);
}
async function select(i,rev,keep=false){
 const token=++selection,d=entries[i];rev=rev||'checked';
 const next=d.code+'-'+rev, prev=st.id;st.idx=i;st.part='';if(!keep)st.common=null;
 by('title').textContent=d.title;by('desc').textContent=d.desc;
 by('changes').textContent=d.checked||'';by('changes').hidden=!d.checked;
 by('download').href='models/'+next+'.glb';by('download').download=d.title+'-近看修订.glb';
 by('viewer').classList.add('loading');by('viewer').style.setProperty('--poster','url(thumbs/'+(d.code+'-checked')+'.jpg)');
 by('status').textContent='正在载入…';
 for(const [j,b] of Array.from(by('scenes').children).entries())b.setAttribute('aria-current',i===j);
 try{
  const s=await fetchModel(d,rev);
  if(token!==selection)return;
  st.id=next;st.common=st.common||bounds(s);
  by('part').replaceChildren(new Option('查看整景',''));
  for(const n of [...new Set(s.drawn.map(x=>groupKey(x.name)))].sort())by('part').append(new Option(d.labels?.[n]||groupsByScene[d.key]?.[n]||s.drawn.find(o=>groupKey(o.name)===n)?.name.replace(/^\d+[ .·|_–-]*/,'')||n,n));
  focus(!keep);by('viewer').classList.remove('loading');by('status').textContent='';
  for(const [id,v] of scenes)if(scenes.size>3&&id!==next&&id!==prev){dispose(v);scenes.delete(id);}
 }catch(e){if(token===selection)by('status').textContent='模型加载失败。可切换场景重试，或下载 GLB。';console.error(e);}
}
entries.forEach((d,i)=>{const e=document.createElement('button');e.className='scene';e.innerHTML='<img loading="lazy" src="thumbs/'+d.code+'-checked.jpg" alt=""><span>'+d.title+'</span>';e.onclick=()=>select(i);by('scenes').append(e);});
function paint(t){
 const w=Math.round(cv.clientWidth*Math.min(2,devicePixelRatio)),h=Math.round(cv.clientHeight*Math.min(2,devicePixelRatio));if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);}
 if(st.spin&&st.last)st.yaw+=(t-st.last)*.00038;st.last=t;
 gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(st.box&&scenes.has(st.id)){
  const {mid,dim}=st.box;
  const c=Math.cos(st.yaw),s=Math.sin(st.yaw),f=Math.cos(st.pitch),e=Math.sin(st.pitch);
  const r=[c,0,-s],u=[-e*s,f,-e*c],n=[f*s,e,f*c];
  const hor=Math.hypot(dim[0],dim[2]);
  const scl=st.zoom*Math.min(1.53/Math.max(.09,hor),2.25*(h/w)/Math.max(.09,dim[1]*.87+hor*.47));
  gl.uniform3fv(loc.right,r);gl.uniform3fv(loc.up,u);gl.uniform3fv(loc.eye,n);gl.uniform3fv(loc.center,mid);
  gl.uniform2f(loc.size,scl,scl*w/h);gl.uniform1f(loc.depthScale,1.22/Math.max(.1,Math.hypot(...dim)));
  function draw(o){gl.bindVertexArray(o.vao);gl.vertexAttrib4f(1,1,1,1,1);gl.vertexAttrib2f(2,0,0);gl.uniform4fv(loc.tint,o.tint);gl.uniform1f(loc.cut,o.cut);
   gl.uniform1i(loc.mode,o.trans?2:o.mask?1:0);if(o.cull)gl.enable(gl.CULL_FACE);else gl.disable(gl.CULL_FACE);
   gl.bindTexture(gl.TEXTURE_2D,o.tex);
   if(o.ni)gl.drawElements(gl.TRIANGLES,o.ni,gl.UNSIGNED_INT,0);else gl.drawArrays(gl.TRIANGLES,0,o.count);}
  const v=listVisible();gl.disable(gl.BLEND);
  for(const o of v)if(!o.trans)draw(o);
  const dot=o=>n.reduce((v,e,i)=>v+e*(o.box[i]+o.box[i+3])*.5,0);
  gl.enable(gl.BLEND);gl.depthMask(false);for(const o of v.filter(x=>x.trans).sort((a,b)=>dot(a)-dot(b)))draw(o);
 }
 requestAnimationFrame(paint);
}
by('reset').onclick=()=>focus();by('rear').onclick=()=>{focus();st.yaw+=Math.PI;};
by('part').onchange=e=>{st.part=e.target.value;focus(false);st.zoom=1;};
by('spin').onclick=e=>{st.spin=!st.spin;e.target.setAttribute('aria-pressed',st.spin);};
const ptr=new Map();let dist=0;
const zoom=k=>st.zoom=Math.max(.5,Math.min(3.6,st.zoom*k));
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);dist=0;};
cv.onpointermove=e=>{const old=ptr.get(e.pointerId);if(!old)return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptr.size===2){const [a,b]=[...ptr.values()];const len=Math.hypot(a[0]-b[0],a[1]-b[1]);if(dist)zoom(len/dist);dist=len;return;}
 st.yaw-=(e.clientX-old[0])*.008;st.pitch=Math.max(-1.25,Math.min(1.43,st.pitch+(e.clientY-old[1])*.008));};
cv.onpointerup=cv.onpointercancel=e=>{ptr.delete(e.pointerId);dist=0;};
cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001));};
cv.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();if(e.key==='ArrowLeft')st.yaw-=.1;if(e.key==='ArrowRight')st.yaw+=.1;if(e.key==='ArrowUp')st.pitch=Math.min(1.43,st.pitch+.1);if(e.key==='ArrowDown')st.pitch=Math.max(-1.25,st.pitch-.1);};
select(0);requestAnimationFrame(paint);
}
if(gl)start3d();else {
 function fallback(d,i){by('title').textContent=d.title;by('desc').textContent=d.desc;by('viewer').style.setProperty('--poster','url(thumbs/'+d.code+'-checked.jpg)');by('download').href='models/'+d.code+'-checked.glb';by('status').textContent='此浏览器不支持实时 3D，可看预览或下载 GLB。';for(const [j,b] of Array.from(by('scenes').children).entries())b.setAttribute('aria-current',i===j);}
 entries.forEach((d,i)=>{const e=document.createElement('button');e.className='scene';e.innerHTML='<img src="thumbs/'+d.code+'-checked.jpg" alt=""><span>'+d.title+'</span>';e.onclick=()=>fallback(d,i);by('scenes').append(e);});fallback(entries[0],0);
}
