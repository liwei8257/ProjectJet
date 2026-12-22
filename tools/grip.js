import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

const tau=Math.PI*2
// Grain, wear and normals use the same UVs in the viewer and in the exported GLB.
function finish(rand){
  const n=768
  const maps=Array.from({length:3},()=>{
    const c=document.createElement('canvas')
    c.width=c.height=n
    const ctx=c.getContext('2d')
    const t=new T.CanvasTexture(c)
    t.anisotropy=8
    t.wrapS=t.wrapT=T.RepeatWrapping
    return {ctx,t,p:ctx.createImageData(n,n)}
  })
  const height=new Float32Array(n*n)
  for(let i=0;i<height.length;i++)height[i]=(rand()+rand()-1)*36
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,u=x/n,v=y/n
    const a=height[i],b=height[y*n+(x+1)%n],c=height[(i+n)%height.length]
    const contact=Math.exp(-((u-.72)**2*35+(v-.52)**2*9))
    const rubbed=contact*(.7+.2*Math.sin(x*.12+Math.sin(y*.07))+.1*rand())
    const base=32+rubbed*16+a*.53+3*Math.sin(u*40+Math.cos(v*31))
    maps[0].p.data.set([base,base+3,base+7,255],4*i)
    const f=1.2-.85*rubbed
    maps[1].p.data.set([128+(a-b)*f,128+(c-a)*f,250,255],4*i)
    maps[2].p.data.set([255,201-rubbed*96+a,0,255],4*i)
  }
  maps[0].t.colorSpace=T.SRGBColorSpace
  for(const m of maps)m.ctx.putImageData(m.p,0,0)
  return new T.MeshStandardMaterial({map:maps[0].t,normalMap:maps[1].t,roughnessMap:maps[2].t,normalScale:new T.Vector2(.86,.86)})
}

export function grip(root){
  let seed=8706
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const material=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const polymer=finish(rand), boot=material(0x191c21,0,.81), enamel=material(0x30363c,.06,.48)
  const deep=material(0x090b0f,0,.85), steel=material(0xa4a6a5,.9,.35)
  const oxide=material(0x4c5051,.68,.47), red=material(0x981021,.01,.33)
  const blue=material(0x7399ab,.04,.35), ivory=material(0x908a7e,.28,.46)
  function mesh(parent,geo,mat,x=0,y=0,z=0){
    const obj=new T.Mesh(geo,mat)
    obj.position.set(x,y,z)
    obj.castShadow=obj.receiveShadow=true
    parent.add(obj)
    return obj
  }
  function group(parent,x,y,z){
    const obj=new T.Group()
    obj.position.set(x,y,z); parent.add(obj)
    return obj
  }
  const box=(p,x,y,z,w,h,d,r,m)=>mesh(p,new RoundedBoxGeometry(w,h,d,4,r),m,x,y,z)
  const disk=(p,x,y,z,r,h,m,n=64,top=r)=>mesh(p,new T.CylinderGeometry(top,r,h,n),m,x,y,z)
  const face=(p,z,r,d,m,n=64,top=r)=>{
    const o=disk(p,0,0,z,r,d,m,n,top)
    o.rotation.x=Math.PI/2
    return o
  }
  const rim=(p,z,r,t,m)=>mesh(p,new T.TorusGeometry(r,t,12,80),m,0,0,z)
  const screw=(p,x,y,z,r)=>{
    const s=group(p,x,y,z)
    face(s,0,r,.009,deep)
    face(s,.006,r*.85,.009,oxide)
    rim(s,.01,r*.73,.0018,steel)
    face(s,.011,r*.4,.003,deep,6)
  }
  function type(p,text,x,y,z,w,h){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=128
    const ctx=canvas.getContext('2d')
    ctx.font='bold 114px monospace'
    ctx.textAlign='center';ctx.fillStyle='#dedace'
    ctx.fillText(text,256,98,480)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,alphaTest:.2,roughness:.69}),x,y,z)
    o.castShadow=false
  }

  // Recessed fasteners, stepped collar and a continuous flexible gaiter.
  box(root,0,.055,0,1.05,.11,.94,.046,enamel)
  for(const x of [-.43,.43])for(const z of [-.38,.38]){
    const s=group(root,x,.11,z)
    s.rotation.x=-Math.PI/2
    screw(s,0,0,0,.04)
  }
  disk(root,0,.139,0,.453,.06,oxide)
  disk(root,0,.174,0,.423,.018,steel)
  const folds=[[.42,.18],[.417,.2]]
  for(let i=0;i<4;i++){
    const r=.386-i*.047,y=.21+i*.069
    folds.push([r,y],[r+.006,y+.021],[r-.008,y+.033],[r-.08,y+.049],[r-.078,y+.059])
  }
  folds.push([.192,.5],[.19,.523],[0,.523])
  mesh(root,new T.LatheGeometry(folds.map(a=>new T.Vector2(...a)),96),boot)
  disk(root,0,.554,0,.155,.116,steel)
  disk(root,0,.612,0,.191,.04,oxide)
  disk(root,0,.635,0,.19,.012,deep)

  // Cross sections: height, horizontal offset, depth offset and two radii.
  const stations=[
    [.63,0,0,.178,.18],[.686,0,0,.212,.2],[.724,-.021,0,.32,.292],
    [.78,-.035,0,.337,.318],[.826,-.036,0,.32,.31],[.90,-.004,0,.223,.24],
    [1.08,.023,-.015,.211,.235],[1.27,.024,-.036,.213,.241],
    [1.48,.01,-.05,.203,.223],[1.62,-.011,-.045,.204,.232],
    [1.76,-.046,-.059,.242,.26],[1.93,-.056,-.07,.316,.298],
    [2.14,-.03,-.06,.396,.322],[2.28,-.018,-.073,.36,.274],
    [2.36,0,-.061,.19,.17],[2.38,0,-.06,.001,.001]]
  function at(t){
    const i=Math.min(Math.floor(t),stations.length-2),s=t-i
    return stations[i].map((b,k)=>{
      const a=stations[Math.max(0,i-1)][k],c=stations[i+1][k],d=stations[Math.min(i+2,stations.length-1)][k]
      return b+.5*s*(c-a+s*(2*a-5*b+4*c-d+s*(3*(b-c)+d-a)))
    })
  }
  const pos=[],uv=[],ix=[],rows=180,cols=96
  for(let j=0;j<=rows;j++){
    const [y,x,z,w,d]=at(j/rows*(stations.length-1))
    for(let i=0;i<=cols;i++){
      const a=tau*i/cols
      const recess=[1.03,1.29,1.55].reduce((v,h)=>v+.032*Math.exp(-(((h-y)/.083)**2)),0)
      pos.push(x+w*Math.cos(a),y,z-d*Math.sin(a)+recess*Math.max(0,Math.sin(a))**3)
      uv.push(i/cols,(y-.63)/1.75)
      const k=j*(cols+1)+i
      if(i*j)ix.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(ix);geo.computeVertexNormals()
  mesh(root,geo,polymer)

  // The top housing is canted toward the seated viewer.
  const head=group(root,-.034,2.05,-.02)
  head.rotation.set(-.29,.035,.095)
  const outline=new T.Shape()
  outline.moveTo(-.4,.22)
  outline.bezierCurveTo(-.38,.312,-.16,.318,.04,.31)
  outline.bezierCurveTo(.34,.32,.423,.28,.431,.12)
  outline.bezierCurveTo(.46,-.147,.274,-.15,.18,-.315)
  outline.bezierCurveTo(.052,-.54,-.067,-.516,-.158,-.335)
  outline.bezierCurveTo(-.206,-.235,-.4,-.268,-.42,-.11)
  outline.bezierCurveTo(-.432,-.014,-.43,.154,-.4,.22)
  function casing(z,depth,bevel,m){
    const geo=new T.ExtrudeGeometry(outline,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:10,curveSegments:36})
    geo.deleteAttribute('normal')
    const smooth=mergeVertices(geo)
    smooth.computeVertexNormals()
    return mesh(head,smooth,m,0,0,z)
  }
  casing(-.192,.285,.074,polymer)
  casing(.141,.046,.038,deep)
  const cover=polymer.clone()
  const c=document.createElement('canvas')
  c.width=c.height=768
  const ctx=c.getContext('2d')
  ctx.drawImage(polymer.map.image,0,0)
  // Occlusion and contact polish around the recessed button wells.
  for(const [x,y,r] of [[-.29,.076,.15],[.002,.098,.15],[.299,.094,.15],[-.265,-.122,.12],[.254,-.1,.1],[.012,-.361,.083]]){
    const cx=(x+.5)*768,cy=(.5-y)*768
    const g=ctx.createRadialGradient(cx,cy,r*580,cx,cy,r*990)
    g.addColorStop(0,'#030407ff');g.addColorStop(.52,'#030406dd');g.addColorStop(1,'#10121a00')
    ctx.fillStyle=g;ctx.fillRect(0,0,768,768)
    for(let i=0;i<230;i++){
      const a=rand()*tau,d=r*(1+rand()*.105)*768
      ctx.fillStyle='rgba(184,180,167,'+rand()*.46+')'
      ctx.fillRect(cx+Math.sin(a)*d,cy+Math.cos(a)*d,rand()*3,rand()*2)
    }
  }
  cover.map=new T.CanvasTexture(c)
  cover.map.colorSpace=T.SRGBColorSpace
  cover.map.wrapS=cover.map.wrapT=T.RepeatWrapping
  cover.map.offset.set(.5,.5)
  casing(.181,.062,.042,cover)
  for(const [x,y,txt] of [[-.29,.076,'AUX'],[.002,.098,'TRIM'],[.299,.094,'MODE']]){
    const p=group(head,x,y,.285)
    p.rotation.y=x*.46
    face(p,.013,.149,.133,polymer,64,.131)
    face(p,.077,.13,.016,deep)
    rim(p,.081,.126,.009,oxide)
    rim(p,.085,.112,.005,steel)
    face(p,.092,.108,.032,boot)
    box(head,x,y+.165,.285,.195,.075,.012,.005,deep)
    type(head,txt,x,y+.165,.293,.17,.051)
    if(x<0){
      face(p,.119,.083,.046,red,64,.078)
      rim(p,.14,.071,.008,red)
      face(p,.144,.071,.009,red)
    }else if(x>.1){
      face(p,.126,.085,.056,blue)
      rim(p,.155,.075,.006,blue)
      box(p,0,0,.156,.009,.057,.002,.001,deep)
    }else{
      for(let i=0;i<5;i++)rim(p,.105+i*.015,.109-i*.011,.01,boot)
      box(p,0,0,.185,.154,.148,.05,.022,oxide)
      for(let i=0;i<3;i++)box(p,0,0,.21+i*.006,.125-i*.03,.117-i*.03,.012,.005,i===2?oxide:ivory)
    }
  }
  const left=group(head,-.265,-.122,.29)
  left.rotation.y=-.16
  face(left,.036,.116,.113,polymer)
  face(left,.102,.107,.04,enamel)
  for(let i=0;i<36;i++){
    const a=i*tau/36
    box(left,.106*Math.cos(a),.106*Math.sin(a),.105,.009,.008,.037,.003,boot).rotation.z=a
  }
  screw(left,0,0,.123,.028)
  const thumb=group(head,.254,-.1,.294)
  face(thumb,.015,.095,.04,deep)
  box(thumb,0,-.022,.065,.14,.164,.074,.025,enamel).rotation.x=-.33
  for(let i=0;i<5;i++)box(thumb,0,.007-.02*i,.092+.006*i,.109,.009,.014,.004,oxide)
  screw(head,.018,-.129,.289,.031)
  type(head,'S1',.015,-.24,.288,.092,.053)
  const aux=group(head,.012,-.361,.282)
  face(aux,.018,.084,.057,deep)
  rim(aux,.05,.073,.008,steel)
  face(aux,.066,.062,.035,blue)
  {
    box(head,0,-.1,-.317,.232,.32,.145,.045,deep).rotation.x=.23
    box(head,0,-.238,-.4,.196,.262,.08,.03,enamel).rotation.x=.27
    for(let i=0;i<6;i++)box(head,0,-.167-i*.029,-.424-i*.008,.146,.012,.014,.005,oxide)
  }
  const paddle=group(head,.366,-.194,-.028)
  paddle.rotation.z=.12
  box(paddle,0,-.226,0,.098,.544,.146,.035,enamel)
  box(paddle,0,-.489,.055,.155,.105,.22,.05,polymer)
  screw(paddle,0,-.082,.075,.037)
  const plate=group(root,0,.055,.47)
  box(plate,0,0,.003,.245,.055,.012,.004,deep)
  type(plate,'PJ-035',0,0,.011,.2,.043)
  return [[-1.84,3.33,4.26],[0,1.34,0],34]
}
