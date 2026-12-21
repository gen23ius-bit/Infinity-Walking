import * as T from './vendor/three.module.min.js'

function random(seed){
 return ()=> (seed=seed*16807%2147483647)/2147483647
}

// Seamless, mipmapped patches break up the bare ground between plants.
export function turf(){
 const canvas=document.createElement('canvas'),rand=random(416)
 const size=canvas.width=canvas.height=512
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#98b353'
 ctx.fillRect(0,0,size,size)
 for(const radius of [43,13,3]){
  for(let i=0;i<2*size*size/(radius*radius);i++){
   const x=rand()*size,y=rand()*size,r=radius*(.3+.7*rand())
   ctx.fillStyle=rand()<.5?'#547c3a23':'#d3c55622'
   for(const dx of [0,x<radius?size:-size])for(const dy of [0,y<radius?size:-size]){
    if(x+dx+r<0||x+dx-r>size||y+dy+r<0||y+dy-r>size)continue
    ctx.beginPath()
    ctx.ellipse(x+dx,y+dy,r,r*.63,0,0,2*Math.PI)
    ctx.fill()
   }
  }
 }
 const map=new T.CanvasTexture(canvas)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(12.5,12.5)
 map.colorSpace=T.SRGBColorSpace
 return map
}

export const hillStart=53
export const treeLimit=49

const grass=new T.ConeGeometry(1,1,3,1,true)
export function undergrowth(group,j,kind,side,batch,flower){
 const rand=random(2719+j*367+side*503)
 const forest=kind===2||kind===7||kind===12
 const grain=[1,4,5].includes(kind)
 const [add,finish]=batch(group,side)
 const free=(x,z,r)=>{
  if(j===0&&side<0&&x<12&&z>-13&&z<5)return false
  if(kind===11&&x>10&&x<30&&Math.abs(z)<16)return false
  if(kind===9&&Math.abs(x-12)<2&&Math.abs(z)<2)return false
  if(kind===15&&x<14&&Math.abs(z)<1.6)return false
  return !group.userData.blocks.some(b=>Math.abs(b.x-side*x)<b.w+r&&Math.abs(b.z-z)<b.d+r)
 }
 const oval=(c,x,y,z,w,h,d)=>add(flower,c,x*side,y,z,w,h,d,.1,rand()*3)
 const tuft=(x,z,h,c)=>add(grass,c,x*side,h*.43,z,.11,h,.095,0,rand()*3,rand()-.5)
 // Offset clusters instead of evenly spaced rows. Leave clearings around props.
 for(let i=0;i<85;i++){
  const x=8.8+rand()*35,z=rand()*38-19
  if(!free(x,z,.6))continue
  const wheat=grain&&x<39
  const shade=wheat?0xe7b24b:forest?0x497031:0x73902e
  const bright=wheat?0xffdd75:forest?0x88a640:0xbac650
  const tint=[0xfff3c2,0xf5ad22,0xf48056,0xb097ee][i%4]
  for(let k=0;k<3;k++){
   const px=x+rand()*1.4-.7,pz=z+rand()*1.4-.7,h=.24+rand()*.38
   tuft(px,pz,h,k%2?shade:bright)
   if(i%4===0)oval(wheat?bright:tint,px,h*.91,pz,.1,wheat?.17:.075,.1)
  }
  if(wheat)continue
  if(i%(forest?4:7)===1){
   for(let k=-1;k<=1;k++){
    const h=.45+rand()*.54
    oval(k?0x4e7836:0x729938,x+k*.56,h*.41,z,.8,h,.69)
    oval(0x97ab43,x+k*.56,h*.99,z+.08,.51,h*.51,.47)
   }
  }else if(i%8===2){
   for(let k=0;k<3;k++){
    const r=.13+rand()*.31
    oval(k?0x958c70:0x797966,x+rand(),.07,z+rand(),r,r*.79,r*1.4)
   }
  }else if(forest&&i%4===3){
   for(let k=0;k<3;k++){
    const px=x+rand(),pz=z+rand(),h=.15+rand()*.23
    add(grass,0xffe5b1,side*px,h*.55,pz,.09,h*1.6,.09)
    oval(k?0xd45227:0xc68a35,px,h,pz,h*.75,h*.44,h*.75)
   }
  }
 }
 // A broken hedgerow between the last walkable ground and the slopes.
 for(let i=0;i<12;i++){
  const x=45+rand()*5,z=3.2*i-18+rand()
  if(!free(x,z,1))continue
  for(let k=-1;k<=1;k++){
   const h=.6+rand()*.9
   oval(k?0x476939:0x6d8b39,x+rand(),h*.38,z+k,1.28,h,1.18)
  }
 }
 finish()
}
