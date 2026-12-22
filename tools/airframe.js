import * as T from 'three'

// P1.1 visual maquette. All shapes, paint breaks and markings are illustrative.
function greyFinish(random) {
  const size=2048
  const image=()=>{
    const c=document.createElement('canvas')
    c.width=c.height=size
    return c.getContext('2d')
  }
  const color=image(),rough=image()
  color.fillStyle='#747c86';color.fillRect(0,0,size,size)
  rough.fillStyle='#b6b6b6';rough.fillRect(0,0,size,size)
  // Soft changes in sheen at different scales, no baked directional light.
  for(const scale of [12,45,164,640]){
    const c=document.createElement('canvas')
    c.width=c.height=scale
    const g=c.getContext('2d'),p=g.createImageData(scale,scale)
    for(let i=0;i<p.data.length;i+=4){
      const k=random()*255
      p.data.set([k,k,k,255],i)
    }
    g.putImageData(p,0,0)
    for(const ctx of [color,rough]){
      ctx.globalAlpha=ctx===color?.015:.086
      ctx.drawImage(c,0,0,size,size)
      ctx.globalAlpha=1
    }
  }
  // Draw in top projection. Sealed joints use tone and gloss only.
  for(const s of [-1,1]){
    function patch(points,tint,gloss,stroke='#42495552',width=.006){
      for(const ctx of [color,rough]){
        ctx.setTransform(s*size/8,0,0,size/11,size/2,size/2)
        ctx.beginPath()
        points.forEach(([x,z])=>ctx.lineTo(x,z))
        ctx.closePath()
        ctx.fillStyle=ctx===color?tint:gloss
        ctx.fill()
        ctx.strokeStyle=ctx===color?stroke:'#71717166'
        ctx.lineWidth=width;ctx.stroke()
      }
    }
    patch([[.76,1.34],[3.5,-1.17],[3.5,-1.29],[.76,1.2]],'#aeb5bf89','#929292')
    patch([[1.05,.92],[3.36,-1.19],[3.36,-1.31],[1.05,.77]],'#9aa5ae60','#a8a8a8')
    patch([[1.32,-2.63],[1.32,-1.91],[2.33,-2.01],[2.33,-2.56]],'#47526022','#b0b0b0','#292f3a9c',.012)
    patch([[2.36,-2.53],[2.36,-2.02],[3.34,-2.1],[3.34,-2.45]],'#a9b1c02f','#999999','#31374494',.012)
    patch([[3.33,-1.04],[3.54,-1.19],[3.54,-2.48],[3.33,-2.46]],'#a3adba88','#8f8f8f')
    patch([[1.03,-.18],[1.37,-.49],[1.37,-1.34],[1.21,-1.48],[1.03,-1.31]],'#6c76832c','#aaa')
    patch([[2.32,-.23],[2.36,-.27],[2.36,-2.56],[2.32,-2.56]],'#626e7b34','#999')
    patch([[.31,1.64],[.44,1.52],[.44,.04],[.31,-.08]],'#a6acb621','#b5b5b5')
    patch([[.34,-.26],[.54,-.45],[.54,-1.38],[.39,-1.52],[.34,-1.47]],'#6975821c','#acacac')
    patch([[.1,-2.7],[.3,-2.5],[.3,-3.49],[.1,-3.71]],'#a3adba51','#adadad')
    patch([[.95,-3.21],[2.42,-4.42],[2.42,-4.54],[.95,-3.32]],'#b8bfc949','#939393')
    patch([[.0,3.53],[.16,3.5],[.25,3.61],[.75,3.55],[.75,5.45],[0,5.45]],'#47526354','#acacac')
  }
  color.resetTransform()
  color.font='bold 66px Arial'
  color.fillStyle='#d4d8dc83'
  color.fillText('05',size*.16,size*.367)
  const tex=ctx=>{
    const t=new T.CanvasTexture(ctx.canvas)
    t.anisotropy=16
    return t
  }
  const map=tex(color)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map,roughnessMap:tex(rough),metalness:0,roughness:1,side:T.DoubleSide})
}

export function airframe(root,random){
  const coat=greyFinish(random)
  const solid=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})
  const trim=solid(0x596370),fin=solid(0xffffff),dark=solid(0x212934),rim=solid(0x555658,.44,.72)
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=768
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#717a85';ctx.fillRect(0,0,1024,768)
  ctx.fillStyle='#848d96';ctx.fillRect(0,0,1024,55)
  ctx.fillStyle='#65717c';ctx.fillRect(0,57,1024,5)
  ctx.beginPath();ctx.moveTo(100,90);ctx.lineTo(256,520);ctx.lineTo(229,579)
  ctx.lineTo(0,579);ctx.lineTo(0,90);ctx.closePath()
  ctx.strokeStyle='#4c5761';ctx.lineWidth=3;ctx.stroke()
  ctx.fillStyle='#68737e';ctx.fill()
  fin.map=new T.CanvasTexture(canvas)
  fin.map.anisotropy=16;fin.map.colorSpace=T.SRGBColorSpace
  const glass=new T.MeshPhysicalMaterial({color:0x162835,metalness:.22,roughness:.13,clearcoat:1,clearcoatRoughness:.075,side:T.DoubleSide})
  function add(g,m){
    const o=new T.Mesh(g,m)
    o.castShadow=o.receiveShadow=true
    root.add(o)
    return o
  }
  function patch(nx,nz,point,m=coat){
    const pos=[],uv=[],ids=[]
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const [x,y,z]=point(i/nx,j/nz)
      pos.push(x,y,z);uv.push(.5+x/8,.5-z/11)
      const a=j*(nx+1)+i
      if(i*j){
        const tri=(a,b,c)=>{
          const same=(a,b)=>Math.hypot(...[0,1,2].map(k=>pos[3*a+k]-pos[3*b+k]))<1e-8
          if(!same(a,b)&&!same(b,c)&&!same(c,a))ids.push(a,b,c)
        }
        tri(a-nx-2,a-nx-1,a);tri(a-nx-2,a,a-1)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ids);g.computeVertexNormals()
    // At a collapsed cap edge, borrow the adjacent normal for unused UV vertices.
    const normals=g.attributes.normal, normal=new T.Vector3()
    for(let i=0;i<normals.count;i++){
      if(normal.fromBufferAttribute(normals,i).lengthSq()>.5)continue
      const neighbour=i%(nx+1)===nx?i-1:i+1
      normal.fromBufferAttribute(normals,neighbour)
      if(normal.lengthSq()<.5)normal.set(0,1,0)
      normals.setXYZ(i,normal.x,normal.y,normal.z)
    }
    return add(g,m)
  }
  // Smooth longitudinal interpolation, with a sharp silhouette at the shoulders.
  function station(points,t){
    const f=t*(points.length-1),i=Math.min(points.length-2,Math.floor(f)),s=f-i
    return points[i].map((b,k)=>{
      const a=points[Math.max(0,i-1)][k],c=points[i+1][k],d=points[Math.min(points.length-1,i+2)][k]
      return b+.5*s*(c-a+s*(2*a-5*b+4*c-d+s*(3*(b-c)+d-a)))
    })
  }
  const hull=[
    [5.14,.003,-.087,.003,.003],[4.8,.161,-.056,.098,.084],[4.12,.38,.014,.224,.215],
    [3.5,.503,.063,.305,.301],[2.7,.588,.094,.385,.375],[2,.716,.11,.433,.42],
    [1.36,.914,.121,.462,.46],[.58,1.13,.131,.494,.53],[-.24,1.22,.136,.485,.56],
    [-1.33,1.29,.117,.43,.58],[-2.54,1.28,.08,.322,.554],[-3.38,1.14,.049,.231,.528],
    [-4.03,.99,.012,.162,.383],[-4.32,.77,-.044,.071,.18],[-4.46,.19,-.085,.02,.034],[-4.5,.002,-.1,.001,.002]]
  for(const side of [1,-1]){
    patch(144,72,(t,v)=>{
      const [z,w,y,h,b]=station(hull,t)
      const a=v*Math.PI, x=Math.cos(a)
      const f=Math.max(0,Math.sin(a))
      const lobe=Math.exp(-((Math.abs(x)-.47)**2)/.066)*Math.exp(-((z+2.65)**2)/3.6)
      const spine=Math.exp(-((z-.35)**2)/3.1)
      const shoulder=.108*Math.exp(-((z+1.15)**2)/3.2)*x*x
      return [x*w,y+shoulder+(side>0?h*f**(1.67+spine*1.42)+.183*lobe*f:-b*f**1.32),z]
    })
  }
  // The canopy is a reflective stand-in to judge coating contrast.
  const frame=[[1.05,.008,.52,.01],[1.38,.231,.49,.089],[1.85,.318,.467,.24],
    [2.46,.329,.45,.375],[2.88,.291,.413,.347],[3.25,.207,.382,.195],[3.55,.012,.355,.009]]
  for(const layer of [0,1]){
    patch(92,48,(t,v)=>{
      const [z,w,y,h]=station(frame,t),a=v*Math.PI
      return [(w+.023*layer)*Math.cos(a),y-.068*layer+(h+.034*layer)*Math.sin(a),z]
    },layer?dark:glass)
  }
  for(const t of [.31,.721]){
    const [z,w,y,h]=station(frame,t)
    patch(2,36,(u,v)=>[(w+.004)*Math.cos(v*Math.PI),y+(h+.005)*Math.sin(v*Math.PI),z+(u-.5)*.023],trim)
  }
  for(const s of [-1,1]){
    // Wing and empennage: shaped edges, no fastener meshes, dot decals or raised seam tubes.
    function foil(x0,x1,front,back,alt,tipAlt,depth,material,cant=false){
      const p=(u,v)=>{
        const a=v*2*Math.PI
        const lead=T.MathUtils.lerp(...front,u),trail=T.MathUtils.lerp(...back,u)
        const z=(lead+trail)/2+(lead-trail)*Math.cos(a)/2
        const blend=front[0]>0?.16*Math.exp(-u*7):0
        const thick=(depth*(1-.78*u)+blend)*Math.sin(a)*(.91+.42*Math.cos(a))
        return [s*(T.MathUtils.lerp(x0,x1,u)+(cant?thick:0)),T.MathUtils.lerp(alt,tipAlt,u)+(cant?0:thick),z]
      }
      const foilMesh=patch(40,112,p,material)
      if(cant){
        const {position,uv}=foilMesh.geometry.attributes
        for(let i=0;i<position.count;i++){
          const v=(position.getY(i)-alt)/(tipAlt-alt)
          const u=(position.getZ(i)+4.35)/2.35
          uv.setXY(i,u,v)
        }
      }
      for(const u of [0,1])patch(56,1,(t,v)=>p(u,v===0?t/2:1-t/2),cant?trim:material)
    }
    foil(.65,3.48,[1.44,-1.15],[-2.61,-2.36],.132,.073,.108,coat)
    foil(.82,2.38,[-3.04,-4.35],[-4.68,-4.97],.038,-.076,.072,coat)
    foil(.89,1.55,[-2.1,-3.64],[-4.21,-4.31],.158,1.65,.075,fin,true)
    // Side fairings and dark recesses, deliberately not functional components.
    const inlet=[[1.71,.692,-.102,.192,.245],[1.44,.719,-.129,.256,.293],
      [.65,.749,-.146,.32,.335],[-.83,.715,-.145,.389,.352],[-2.63,.579,-.134,.43,.408],
      [-3.65,.535,-.143,.408,.401],[-4.09,.50,-.147,.354,.347]]
    const fairing=(t,v)=>{
      const [z,x,y,w,h]=station(inlet,t)
      const a=v*2*Math.PI
      const curve=b=>Math.sign(b)*Math.abs(b)**(.43+.57*t)
      const b=curve(Math.sin(a))
      return [s*(x+w*curve(Math.cos(a))+.064*b*(1-t)),y+b*h,z+.14*b*(1-t)]
    }
    patch(64,80,fairing)
    patch(1,80,(u,v)=>{
      const [x,y,z]=fairing(0,v)
      return [s*.692+u*(x-s*.692),-.102+u*(y+.102),1.71+u*(z-1.71)]
    },dark)
    const nozzle=(r1,r2,z,d,m)=>{
      const o=add(new T.CylinderGeometry(r1,r2,d,48,1,true),m)
      o.rotation.x=Math.PI/2;o.position.set(s*.50,-.147,z)
    }
    nozzle(.36,.348,-4.17,.19,rim)
    nozzle(.355,.274,-4.485,.458,dark)
    nozzle(.279,.255,-4.711,.019,rim)
    const cap=add(new T.CircleGeometry(.33,48),solid(0x0c1014))
    cap.position.set(s*.50,-.147,-4.35)
  }
  return [[-10.2,5.35,7.16],[0,.11,.08],33]
}
