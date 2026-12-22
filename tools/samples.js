import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const pi = Math.PI
let root, seed
const rnd = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296)
const mat = (color,metalness=.2,roughness=.48,opts={}) => new T.MeshPhysicalMaterial({color,metalness,roughness,...opts})
const dark=mat(0x222832,.6), steel=mat(0xc0c5c9,.94,.26), black=mat(0x101317,.1,.72)
const paint=mat(0x64727e,.48), red=mat(0xb92114), brass=mat(0xb39660,.9,.32)
function add(g,m,x=0,y=0,z=0) {
  const o=new T.Mesh(g,m)
  o.position.set(x,y,z)
  o.castShadow=o.receiveShadow=true
  root.add(o)
  return o
}
function block(x,y,z,w,h,d,m,r=.01){
  return add(new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)
}
function cyl(x,y,z,r,h,m,n=64,top=r){
  return add(new T.CylinderGeometry(top,r,h,n),m,x,y,z)
}
function ring(x,y,z,r,t,m){
  const o=add(new T.TorusGeometry(r,t,12,96),m,x,y,z)
  o.rotation.x=pi/2
  return o
}
function tube(points,r,m){
  return add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(points.length*2,16),r,8),m)
}
function screw(x,y,z,r){
  cyl(x,y,z,r,.006,steel,24)
  cyl(x,y+.003,z,r*.54,.002,black,6)
}
// Seeded surface grain. The same raster maps travel with the GLB for Cycles.
function grain(n,striation=1){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=n
  const ctx=canvas.getContext('2d')
  const img=ctx.createImageData(n,n)
  for(let y=0;y<n;y++){
    const line=rnd()
    for(let x=0;x<n;x++){
      const v=90+Math.floor(100*rnd()+line*striation*12)
      img.data.set([v,v,v,255],4*(y*n+x))
    }
  }
  ctx.putImageData(img,0,0)
  return canvas
}
function tex(c){
  const t=new T.CanvasTexture(c)
  t.anisotropy=8
  t.wrapS=t.wrapT=T.RepeatWrapping
  return t
}
function deck(){
  const n=2048,c=grain(n,0),ctx=c.getContext('2d')
  const map=tex(c)
  const normal=tex(c.cloneNode())
  const pixels=ctx.getImageData(0,0,n,n)
  const src=pixels.data.slice()
  for(let i=0;i<src.length;i+=4){
    pixels.data.set([128+src[i]-src[(i+4)%src.length],128+src[i]-src[(i+n*4)%src.length],228,255],i)
  }
  normal.image.getContext('2d').putImageData(pixels,0,0)
  ctx.fillStyle='#242933bb';ctx.fillRect(0,0,n,n)
  ctx.fillStyle='#e4b44d';ctx.fillRect(1270,0,100,n)
  ctx.fillStyle='#dedccb';ctx.fillRect(1245,0,12,n)
  ctx.fillRect(1383,0,12,n)
  for(let i=0;i<6;i++) ctx.fillRect(140,400*i,55,240)
  ctx.font='bold 238px Arial';ctx.fillText('07',1510,970)
  for(let i=0;i<450;i++){
    const x=rnd()*n,y=rnd()*n,s=30+rnd()*195
    const g=ctx.createRadialGradient(x,y,0,x,y,s)
    g.addColorStop(0,rnd()>.5?'#12151736':'#aaa8a220');g.addColorStop(1,'#0000')
    ctx.fillStyle=g;ctx.fillRect(x-s,y-s,2*s,2*s)
  }
  for(let i=0;i<24;i++){
    const x=rnd()*n,y=rnd()*n
    for(let j=0;j<45;j++){
      ctx.fillStyle='#090a0e12';ctx.fillRect(x+rnd()*67,y,1+rnd()*5,rnd()*750)
    }
  }
  for(let i=0;i<95000;i++){
    ctx.fillStyle=rnd()>.2?'#24283195':'#e7d6ab4a'
    ctx.fillRect(rnd()*n,rnd()*n,rnd()*4,rnd()*5)
  }
  map.colorSpace=T.SRGBColorSpace
  const floor=add(new T.PlaneGeometry(8,8),mat(0xffffff,.06,.87,{map,normalMap:normal,normalScale:new T.Vector2(.52,.52)}))
  floor.rotation.x=-pi/2
  for(const x of [-3,-1,1,3])for(const z of [-3,-1,1,3]){
    cyl(x,.003,z,.169,.009,black)
    ring(x,.013,z,.164,.012,steel)
    ring(x,.01,z,.146,.008,dark)
    for(let i=0;i<5;i++){
      const a=i*pi*.4
      block(x+.068*Math.sin(a),.016,z+.068*Math.cos(a),.029,.023,.17,paint,.009).rotation.y=a
    }
  }
  for(const z of [-2,0,2]) block(0,.002,z,8,.003,.009,black)
  return [[2.5,1.12,2.85],[.8,0,.85],42]
}
function stick(){
  const rubber=mat(0x26292a,.03,.96,{roughnessMap:tex(grain(512,0))})
  cyl(0,.09,0,.69,.18,dark,8)
  for(let i=0;i<8;i++)screw(.575*Math.cos(i*pi/4),.18,.575*Math.sin(i*pi/4),.045)
  cyl(0,.21,0,.49,.085,steel)
  for(let i=0;i<6;i++)ring(0,.26+i*.061,0,.42-i*.041,.049,black)
  cyl(0,.67,0,.17,.18,steel)
  const profile=[[.17,.72],[.35,.74],[.39,.78],[.39,.86],[.27,.91],[.215,1.03],[.235,1.25],[.24,1.45],[.2,1.7],[.21,1.84],[.32,1.95],[.33,2.12],[0,2.15]]
  const body=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),80)
  add(body,rubber).scale.z=1.21
  for(let i=0;i<3;i++){
    const o=add(new T.SphereGeometry(.22,48,24),rubber,0,1.09+i*.275,-.136)
    o.scale.set(.92,.54,1.08)
  }
  for(let i=0;i<33;i++) ring(0,1.08+i*.017,0,.22+.018*Math.sin(i*pi/32),.004,black).scale.y=1.21
  block(0,2.18,0,.88,.68,.66,rubber,.155)
  block(0,2.215,.291,.81,.57,.137,dark,.097)
  block(0,2.21,.358,.727,.481,.026,black,.012)
  for(const [x,y,r,m] of [[-.17,2.28,.114,black],[.113,2.33,.082,red],[.146,2.095,.089,paint]]){
    ring(x,y,.39,r+.014,.014,steel).rotation.x=0
    cyl(x,y,.425,r,.105,m,32,r*.89).rotation.x=pi/2
    ring(x,y,.478,r*.78,.008,m).rotation.x=0
    if(x<0)for(let i=0;i<4;i++)block(x+.065*Math.cos(i*pi/2),y+.065*Math.sin(i*pi/2),.48,.058,.028,.02,paint).rotation.z=i*pi/2
  }
  for(const x of [-.32,.32])for(const y of [2.03,2.4])cyl(x,y,.378,.02,.01,steel,6).rotation.x=pi/2
  block(.465,2.15,.08,.095,.23,.19,dark,.04)
  block(.52,2.15,.08,.05,.145,.13,paint,.02)
  block(0,1.853,-.37,.26,.33,.12,red,.05).rotation.x=.38
  return [[2.65,2.68,4.65],[0,1.32,0],37]
}
// Parametric surface with explicit UVs for thin curved structures.
function skin(u,v,point,m){
  const p=[],uv=[],idx=[]
  for(let j=0;j<=v;j++)for(let i=0;i<=u;i++){
    p.push(...point(i/u,j/v));uv.push(i/u,j/v)
    const a=j*(u+1)+i
    if(i*j)idx.push(a-u-2,a-u-1,a,a-u-2,a,a-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  m.side=T.DoubleSide
  return add(g,m)
}
const line=(fn,r,m)=>tube(Array.from({length:49},(_,i)=>fn(i/48)),r,m)
function canopy(){
  const shell=(u,v)=>{
    const a=pi*(.032+.936*u),b=pi*v
    return [-2.35*Math.cos(a),1.08*Math.sin(a)*Math.sin(b),.81*Math.sin(a)*Math.cos(b)]
  }
  const glass=mat(0xc2dbdc,.025,.055,{transmission:.98,ior:1.48,thickness:.025,clearcoat:.7})
  skin(112,64,shell,glass).castShadow=false
  const base=cyl(0,-.11,0,1,.21,paint,128,.96)
  base.scale.set(2.48,1,.86)
  for(const v of [0,1])line(u=>shell(u,v),.063,dark)
  for(const u of [.01,.26,.92,.99]) {
    line(v=>shell(u,v),.045,paint)
    for(const d of [-.008,.008])line(v=>shell(u+d,v),.013,black)
  }
  for(let i=1;i<30;i++){
    const [x,,z]=shell(i/30,0)
    screw(x,.058,z,.017)
  }
  block(.46,.29,0,.2,.76,.6,black,.09).rotation.z=.18
  block(.51,.724,0,.26,.22,.39,dark,.06)
  block(-1.02,.138,0,.51,.28,.66,dark,.09)
  return [[-3.2,1.95,6.4],[0,.38,0],32]
}
function wing(){
  const surface=(u,v)=>{
    const chord=3.2-2.18*u
    return [5*u-2.5,.24*u+chord*.073*Math.sin(v*2*pi)*(1+.4*Math.cos(v*2*pi)),1.1*u+chord*(.5*Math.cos(v*2*pi)-.18)]
  }
  const coat=mat(0x84919b,.38,.72,{roughnessMap:tex(grain(1024))})
  skin(96,96,surface,coat)
  const seam=mat(0x343940)
  for(const u of [.002,.087,.33,.67,.94,.999]){
    line(v=>surface(u,v),.006,seam)
    for(let j=1;j<24;j++) {
      const [x,y,z]=surface(u-.009,.018*j)
      cyl(x,y,z,.009,.007,dark,12)
    }
  }
  for(const v of [.102,.107,.36,.367,.407])line(u=>surface(u,v),.005,seam)
  for(const u of [0,1])skin(48,1,(s,t)=>surface(u,t===0?s/2:1-s/2),paint)
  const band=mat(0xb6bab4)
  skin(8,24,(u,v)=>{const p=surface(.87+.014*u,.06+.3*v);p[1]+=.003;return p},band)
  return [[3.35,3.55,5.05],[0,.08,-.1],40]
}
function nozzle(){
  const metal=tex(grain(1024,4))
  const axis=(x,y,z,r,h,m,t=r)=>{
    const part=cyl(x,y,z,r,h,m,96,t)
    part.rotation.x=pi/2
  }
  axis(0,0,-.64,1.14,.66,dark)
  axis(0,0,-.43,1.16,.19,steel)
  for(const z of [-.9,-.78,-.62,-.31,-.24])ring(0,0,z,1.15,.022,brass).rotation.x=0
  for(let i=0;i<24;i++){
    const ang=i*2*pi/24
    const flap=(u,v,r)=>{
      const a=ang+(u-.5)*.253
      const R=r-.255*v+.012*Math.sin(u*pi)
      return [R*Math.cos(a),R*Math.sin(a),-.285+1.36*v-.061*Math.abs(u-.5)]
    }
    const m=mat([0x837975,0x8f8782,0x8c8986,0x777372][i%4],.89,.67,{roughnessMap:metal})
    skin(8,12,(u,v)=>flap(u,v,1.14),m)
    skin(8,12,(u,v)=>flap(u,v,1.063),dark)
    for(const u of [.06,.94])line(v=>flap(u,v,1.148),.013,dark)
    for(const v of [.05,.12,.91])line(u=>flap(u,v,1.148),.007,steel)
    skin(8,1,(u,v)=>flap(u,1,1.065+.082*v),steel)
    for(const v of [.24,.74]){
      const [x,y,z]=flap(.5,v,1.158)
      add(new T.SphereGeometry(.025,12,8),steel,x,y,z)
    }
    line(v=>flap(.5,v,1.054),.014,black)
    line(v=>flap(.5,v*.4,1.165),.023,steel)
  }
  for(let j=0;j<8;j++)ring(0,0,-.27+j*.05,.97-j*.018,.024,black).rotation.x=0
  axis(0,0,-.235,.81,.16,black)
  return [[3.3,1.55,3.85],[0,0,0],34]
}
export function build(id){
  seed=35
  root=new T.Group()
  const [eye,target,fov]=[deck,stick,canopy,wing,nozzle][id]()
  return {root,eye,target,fov}
}
