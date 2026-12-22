import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Visual test patch, in metres. Neither spacing nor signage is a vessel plan.
const width=24, length=36, tau=2*Math.PI
function texture(canvas,repeat=1){
  const t=new T.CanvasTexture(canvas)
  t.anisotropy=16
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.repeat.set(repeat,repeat===1?1:repeat*length/width)
  return t
}
function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
}
function coating(random){
  const unit=128, w=width*unit, h=length*unit
  const ctx=canvas(w,h)
  ctx.scale(unit,unit)
  ctx.translate(width/2,length/2)
  function bar(x,z,a,b,color){
    ctx.fillStyle=color
    ctx.fillRect(x-a/2,z-b/2,a,b)
  }
  const white='#e1e2df',yellow='#ecb841',red='#bd4944'
  bar(0,0,width,length,'#464959')
  // Overlapping strips of non-skid compound and roller passes.
  for(let x=-12;x<12;x+=.75){
    bar(x+.375,0,.75,length,random()<.5?'#17192408':'#aaafb507')
    bar(x,0,.009,length,'#26283544')
    for(let j=0;j<90;j++)bar(x+random()*.75,random()*36-18,.004+random()*.04,random()*9,'#23262e0a')
  }
  for(let i=0;i<950;i++){
    const x=random()*24-12,z=random()*36-18,r=.15+random()*1.4
    const g=ctx.createRadialGradient(x,z,0,x,z,r)
    g.addColorStop(0,random()>.55?'#1c213021':'#ccc8b917')
    g.addColorStop(1,'#0000')
    bar(x,z,r*2,r*2,g)
  }
  for(const x of [-5.52,-4.72])bar(x,0,.22,36,white)
  for(let z=-18;z<=18;z+=3)bar(-5.12,z,.8,.22,white)
  bar(-4.06,0,.15,36,'#de5637')
  for(const x of [-3.38,3.38]){
    bar(x,0,.085,36,red)
    for(let z=-17;z<18;z+=2.1)bar(x,z,.085,.69,white)
  }
  for(const x of [-.78,-.52,.52,.78])bar(x,.2,.092,4.5,white)
  bar(0,10.93,.17,14.14,white)
  bar(0,5.3,6.05,.08,white)
  for(const x of [-2,2]){
    ctx.fillStyle=white;ctx.beginPath();ctx.arc(x,5.3,.135,0,tau);ctx.fill()
  }
  for(const z of [-12,-4,4,12]){
    bar(7.3,z,5.6,.1,yellow)
    for(const x of [5.1,8.8]){
      bar(x,z,.16,2.6,yellow)
      bar(x,z+1.18,.68,.13,yellow)
    }
  }
  for(let k=-3;k<=3;k++){
    bar(2.12+k*.235,1.4,.166,.078,yellow)
    bar(2.12,1.4+k*.235,.078,.166,yellow)
  }
  for(let i=-3;i<=3;i++)bar(-9,i*5,.22,3.5,yellow)
  // Wear follows traffic. Keep the edges cleaner than the central lane.
  for(const track of [-1.59,1.59,.04]){
    for(let i=0;i<19;i++){
      const x=track+(random()-.5)*.48,z=random()*32-16,run=random()*10+1
      ctx.save();ctx.translate(x,z);ctx.rotate(.019*(random()-.5))
      for(let j=0;j<20;j++)bar(random()*.28-.14,0,random()*.035+.006,run*random()+.25,'#15141d0a')
      ctx.restore()
    }
  }
  for(const side of [-1,1]){
    const fade=ctx.createLinearGradient(.29*side,0,.388*side,0)
    fade.addColorStop(0,'#20212acd')
    fade.addColorStop(.34,'#2425303a')
    fade.addColorStop(1,'#25263100')
    bar(.34*side,-7.02,.098,22,fade)
  }
  // Small chips and coarse aggregate modulate the paint as well as the substrate.
  ctx.resetTransform()
  const pixels=ctx.getImageData(0,0,w,h)
  const data=pixels.data
  for(let i=0;i<data.length;i+=4){
    const grit=(random()-.5)*14
    const chip=data[i]>145 && random()<.025 ? .71:1
    for(let k=i;k<i+3;k++)data[k]=data[k]*chip+grit
  }
  ctx.putImageData(pixels,0,0)
  const color=texture(ctx.canvas)
  color.colorSpace=T.SRGBColorSpace
  // Keep the marking map independent from a millimetre-scale, mipmapped height field.
  const n=1024, bump=canvas(n,n),rough=canvas(n,n)
  const a=bump.createImageData(n,n),b=rough.createImageData(n,n)
  const noise=Float32Array.from({length:n*n},()=>random()**2)
  const sample=(x,y)=>noise[(y&1023)*n+(x&1023)]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4,v=sample(x,y)
    const dx=sample(x-1,y)-sample(x+1,y)+.45*(sample(x-2,y)-sample(x+2,y))
    const dy=sample(x,y+1)-sample(x,y-1)+.45*(sample(x,y+2)-sample(x,y-2))
    a.data.set([128+dx*99,128+dy*99,236,255],i)
    b.data.set([255,182+v*71,0,255],i)
  }
  bump.putImageData(a,0,0);rough.putImageData(b,0,0)
  return new T.MeshStandardMaterial({map:color,normalMap:texture(bump.canvas,12),
    normalScale:new T.Vector2(.82,.82),roughnessMap:texture(rough.canvas,12),metalness:0})
}
export function deckPatch(root,random){
  const mat=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const rim=mat(0x858889,.62,.53), steel=mat(0xb4b6b3,.73,.36)
  const inset=mat(0x161922,.24,.82),oxide=mat(0x41434a,.6,.59),edge=mat(0x787874,.62,.55)
  oxide.side=T.DoubleSide
  const batches=new Map()
  function part(m,g,x,y,z,angle=0){
    g.rotateY(angle);g.translate(x,y,z)
    if(!batches.has(m))batches.set(m,[])
    batches.get(m).push(g)
  }
  const box=(m,x,y,z,w,h,d,angle=0,r=0)=>part(m,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d).toNonIndexed(),x,y,z,angle)
  const disc=(m,x,y,z,r,h,n=16)=>part(m,new T.CylinderGeometry(r,r,h,n).toNonIndexed(),x,y,z)
  const skin=new T.Shape()
  skin.moveTo(-12,-18);skin.lineTo(12,-18);skin.lineTo(12,18);skin.lineTo(-12,18);skin.closePath()
  // Recesses are cut into the surface so the bars read flush at grazing angles.
  for(let x=-11;x<=11;x+=2)for(let z=-17;z<=17;z+=2){
    const hole=new T.Path()
    hole.absarc(x,-z,.069,0,tau,true)
    skin.holes.push(hole)
    disc(oxide,x,-.026,z,.072,.007,32)
    part(oxide,new T.CylinderGeometry(.069,.061,.025,32,1,true).toNonIndexed(),x,-.012,z)
    part(rim,new T.TorusGeometry(.069,.004,8,32).rotateX(Math.PI/2).toNonIndexed(),x,-.002,z)
    part(edge,new T.TorusGeometry(.063,.003,8,32).rotateX(Math.PI/2).toNonIndexed(),x,-.005,z)
    for(let i=0;i<5;i++){
      const a=i*tau/5
      part(rim,new T.CylinderGeometry(.008,.009,.07,10).rotateX(Math.PI/2).toNonIndexed(),x+.035*Math.sin(a),-.007,z+.035*Math.cos(a),a)
    }
    disc(edge,x,-.006,z,.012,.014)
  }
  const floor=new T.ShapeGeometry(skin,16)
  const uv=floor.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/width,.5+uv.getY(i)/length)
  const mesh=new T.Mesh(floor.rotateX(-Math.PI/2),coating(random))
  mesh.receiveShadow=true
  root.add(mesh)
  box(inset,0,-.12,0,width,.14,length)
  // Flush metal strip with separate brushed runner, dark joint and fasteners.
  box(inset,0,.001,-7.02,.608,.004,22)
  for(const sign of [-1,1]){
    for(let k=0;k<11;k++){
      const z=2.98-2*k
      box(k%3===0?edge:rim,.17*sign,.004,z,.257,.008,1.989)
      for(const off of [-.89,-.44,0,.44,.89]){
        disc(oxide,.263*sign,.009,z+off,.015,.003,12)
        disc(inset,.263*sign,.011,z+off,.007,.002,6)
      }
    }
    box(steel,.038*sign,.008,-7.02,.025,.009,22)
    for(let j=0;j<30;j++)box(j%2?edge:steel,sign*(.062+random()*.155),.0086,random()*18-16,.002,.001,random()*2.3)
    box(oxide,.092*sign,.05,.44,.085,.09,.65,0,.012)
    box(steel,.093*sign,.093,.43,.058,.044,.45,0,.009)
  }
  box(edge,0,.069,.58,.17,.118,.25,0,.018)
  box(steel,0,.132,.57,.13,.024,.178,0,.009)
  for(const x of [-.04,.04])disc(oxide,x,.146,.61,.016,.006,6)
  for(const [m,list] of batches){
    const obj=new T.Mesh(mergeGeometries(list),m)
    obj.castShadow=obj.receiveShadow=true
    root.add(obj)
    list.forEach(g=>g.dispose())
  }
  return [[7.1,7.28,5.8],[.25,0,.22],32]
}
