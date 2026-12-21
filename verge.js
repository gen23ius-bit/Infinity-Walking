import * as T from './vendor/three.module.min.js'

// Use the existing grass and flower batches so all small details share their cutoff.
export function verge(add,grass,flower,j,side){
 let seed=1777+j*479+side*319
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<6;i++){
  const z=-16+i*6+rand()*2
  if(!j&&side<0&&z<5&&z>-11)continue
  // Stalls occur at section centres and seams. Keep their decking clear.
  const byShop=side>0&&(Math.abs(z-1)<4||Math.abs(z)>16)
  const x=side*(byShop?8.4:side>0?6.35:5.5)+rand()*.25
  for(let k=-1;k<=1;k++){
   const h=.64+rand()*.42
   add(flower,k===0?0x659138:0x4c793b,x,h*.38,z+k*.62,.78,h,.82,.2,rand(),.15)
   add(flower,0x90ac3e,x-side*.22,h*.83,z+k*.58,.48,.45,.51,.35,rand())
  }
  for(let n=0;n<3;n++){
   const px=side*((byShop?8:3.75)+rand()*.67),pz=z+rand()*.9,h=.17+rand()*.17
   add(grass,0xffe8b4,px,h*.54,pz,.082,h*1.65,.082)
   add(flower,n?0xdf5026:0xd38b3d,px,h,pz,h*.74,h*.46,h*.74,0,rand())
   add(flower,0xfff4cc,px-side*h*.23,h*1.27,pz,.034,.024,.034)
  }
 }
}

export function butterflies(scene){
 const wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([
  0,0,-.05,.11,0,-.1,.08,0,.06,0,0,-.05,.08,0,.06,0,0,.05
 ],3))
 const swarm=new T.InstancedMesh(wing,new T.MeshBasicMaterial({side:T.DoubleSide}),24)
 const pose=new T.Object3D()
 swarm.frustumCulled=false
 scene.add(swarm)
 for(let i=0;i<24;i++)swarm.setColorAt(i,new T.Color([0xffbb27,0x83d7ff,0xfffce4][Math.floor(i/2)%3]))
 return (t,meters)=>{
  swarm.position.z=-meters
  for(let i=0;i<12;i++){
   const z=meters+i*4-48*Math.round((meters+i*4)/48)
   const size=1-T.MathUtils.smoothstep(Math.abs(z),15,23)
   const a=t*1.7+i*12.3
   pose.position.set((i%2?1:-1)*3.9+.65*Math.cos(a),.94+.36*Math.sin(a*1.7),z+.7*Math.sin(a))
   for(let k=0;k<2;k++){
    const sign=k?1:-1
    pose.scale.set(size*sign,size,size)
    pose.rotation.set(0,-a,sign*(.35+.93*Math.sin(t*22+i)),'YXZ')
    pose.updateMatrix()
    swarm.setMatrixAt(i*2+k,pose.matrix)
   }
  }
  swarm.instanceMatrix.needsUpdate=true
 }
}
