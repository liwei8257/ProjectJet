import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Sky } from 'three/addons/objects/Sky.js'
import { build } from './samples.js'
const $=s=>document.querySelector(s)
const canvas=$('canvas'),img=$('img')
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1280,800,false)
renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1.6,.01,100)
const orbit=new OrbitControls(camera,canvas)
const gen=new T.PMREMGenerator(renderer)
const room=new RoomEnvironment(), env=gen.fromScene(room).texture
const sky=new Sky(),pos=new T.Vector3(-.42,1,.36).normalize()
sky.material.uniforms.sunPosition.value.copy(pos)
sky.scale.setScalar(45)
const outdoors=new T.Scene()
outdoors.add(sky)
const noon=gen.fromScene(outdoors).texture
gen.dispose()
room.dispose()
const sun=new T.DirectionalLight()
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:28})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.003
sun.shadow.bias=-.00012
sun.shadow.radius=3
scene.add(sun)
const ground=new T.Mesh(new T.PlaneGeometry(360,360),new T.MeshStandardMaterial({color:0x242d37,roughness:.84}))
ground.rotation.x=-Math.PI/2
ground.receiveShadow=true
scene.add(ground)
const pool=new T.SpotLight(0xdcecff,110,15,.95,.92)
pool.position.set(1.5,5,1.5)
pool.castShadow=false
pool.shadow.mapSize.set(1024,1024)
pool.shadow.normalBias=.004
scene.add(pool)
const edge=new T.DirectionalLight(0xaccfff,2.3)
edge.position.set(3,4,-4)
scene.add(edge)
let asset,mode=1,index=0,angle=0
const names=['甲板','飞行摇杆','玻璃舱盖','机体与机翼','尾喷口']
const airViews=document.createElement('nav')
airViews.innerHTML='<button>正午全貌</button><button>侧后方</button><button>低侧视</button><button>翼根近看</button>'
$('#modes').after(airViews)
const airAngles=[
  null,
  [[-10.8,4.45,-7.9],[0,.09,-.4],29],
  [[-14.7,1.1,2.4],[0,.28,0],28],
  [[-3.1,1.71,1.85],[-1.36,.16,-.59],36]
]
function airView(i){
  if(!asset||index!==3)choose(3)
  setMode(2)
  if(!i)return
  const [eye,target,fov]=airAngles[i]
  camera.position.fromArray(eye)
  camera.fov=fov
  camera.updateProjectionMatrix()
  orbit.target.fromArray(target)
  orbit.update()
  draw()
}
Array.from(airViews.children).forEach((b,i)=>b.onclick=()=>airView(i))
const deckViews=document.createElement('nav')
deckViews.innerHTML='<button>正午斜俯视</button><button>低机位</button><button>系留点近看</button>'
$('#modes').after(deckViews)
const deckAngles=[
  null,
  [[3.1,.43,4.28],[.04,.05,-.65],29],
  [[1.41,.29,1.52],[1,0,1],39]
]
function deckView(i){
  if(index!==0)choose(0)
  setMode(2)
  if(i===0)return
  const [eye,target,fov]=deckAngles[i]
  camera.position.fromArray(eye)
  camera.fov=fov
  camera.updateProjectionMatrix()
  orbit.target.fromArray(target)
  orbit.update()
  draw()
}
Array.from(deckViews.children).forEach((b,i)=>b.onclick=()=>deckView(i))
const draw=()=>renderer.render(scene,camera)
orbit.addEventListener('change',draw)
function reset(){
  camera.position.fromArray(asset.eye)
  camera.fov=asset.fov
  camera.updateProjectionMatrix()
  orbit.target.fromArray(asset.target)
  orbit.update()
  draw()
}
function light(){
  scene.environmentRotation.y=angle
  scene.backgroundRotation.y=angle
  const key=index===1&&mode===1?new T.Vector3(-5,3,.65):new T.Vector3(mode===0?4:-4,5,3)
  sun.position.copy(mode===2?pos:key).normalize().multiplyScalar(12).applyAxisAngle(new T.Vector3(0,1,0),angle)
  draw()
}
function setMode(m){
  mode=m;angle=0
  Array.from($('#modes').children).slice(0,4).forEach((b,i)=>b.classList.toggle('on',i===m))
  $('#msg').textContent=''
  img.hidden=m!==3
  if(m===3)img.src='/bench/'+index+'.png'
  $('#rotate').disabled=m===3
  scene.environment=m===2?noon:env
  scene.environmentIntensity=m===0?1:m===2?.042:.36
  scene.backgroundIntensity=m===2?(index===0?.085:.05):1
  scene.background=m===2?noon:new T.Color(m===0?0x152136:0x363f46)
  ground.visible=m!==0&&index!==0
  pool.visible=m===1
  edge.visible=m===1&&index===1
  pool.intensity=index===1?18:110
  if(edge.visible)scene.environmentIntensity=.22
  ground.material.color.set(m===1?0x313c47:0x242d37)
  sun.shadow.radius=m===1?9:3
  // The large, thin two-sided wing spans much of the shadow frustum.
  sun.shadow.bias=index===3?-.00068:-.00012
  sun.shadow.normalBias=index===3?0:.003
  pool.shadow.radius=10
  sun.intensity=m===0?2:m===2?3.8:2.45
  sun.color.set((index===0||index===3)&&m===2?0xf7faff:0xfff4da)
  renderer.shadowMap.enabled=sun.castShadow=m!==0
  renderer.toneMapping=m?T.AgXToneMapping:T.NoToneMapping
  renderer.toneMappingExposure=edge.visible?.82:m===2?1.05:1.17
  light();reset()
}
img.onerror=()=>$('#msg').textContent='参考图尚未生成，请运行 P1.1 对照脚本。'
function choose(i){
  if(asset){
    scene.remove(asset.root)
    asset.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();for(const k of ['map','normalMap','roughnessMap'])o.material[k]?.dispose()}})
  }
  index=i
  airViews.style.display=i===3?'flex':'none'
  deckViews.hidden=i!==0
  deckViews.style.display=i===0?'flex':'none'
  asset=build(i)
  scene.add(asset.root)
  ground.position.y=new T.Box3().setFromObject(asset.root).min.y-.003
  Array.from($('#parts').children).forEach((b,j)=>b.classList.toggle('on',i===j))
  setMode(mode)
}
names.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent='0'+(i+1)+'　'+name
  b.onclick=()=>choose(i)
  $('#parts').append(b)
})
Array.from($('#modes').children).slice(0,4).forEach((b,i)=>b.onclick=()=>setMode(i))
$('#reset').onclick=()=>setMode(mode)
$('#rotate').onclick=()=>{angle+=Math.PI/4;light()}
function fromLink(){
  const angle=['#airframe','#airframe-aft','#airframe-side','#airframe-root'].indexOf(location.hash)
  if(angle!==-1){airView(angle);return}
  const preset=['#deck','#deck-low','#deck-detail'].indexOf(location.hash)
  if(preset!==-1){if(!asset)choose(0);deckView(preset);return}
  if(location.hash==='#grip'){
    choose(1)
    setMode(1)
    sun.intensity=.18
    sun.color.set(0xbfdfff)
    camera.position.set(.38,3.37,2.64)
    orbit.target.set(-.01,1.98,.11)
    orbit.update()
    draw()
  }else choose(location.hash==='#stick'?1:0)
}
fromLink()
addEventListener('hashchange',fromLink)
window.lab={choose,setMode,export:async()=>{
  const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js')
  camera.updateMatrixWorld()
  const glb=await new GLTFExporter().parseAsync([asset.root,camera,...(ground.visible?[ground]:[])],{binary:true})
  return await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(new Blob([glb]))})
}}
