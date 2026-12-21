import * as T from './vendor/three.module.min.js'
import {shopLocation} from './shop.js'

const names=['Бревно','Шлагбаум','Яма','Тюк']
const hints=['Прыгни','Подкат','Прыгни','Прыгни']
export function obstacle(index,time){
 const kind=index%4
 const m=32+index*60
 const x=kind===3?2.4*Math.sin(time*1.6+index):((Math.floor(index/4)+kind)%2?1.45:-1.45)
 return {kind,m,x}
}
export function clears(kind,player){
 return kind===1?player.sliding||player.height>1.5:player.height>[.74,0,.12,1.25][kind]
}

export function hazards(scene,batch,box,goal){
 const cylinder=new T.CylinderGeometry(1,1,1,12)
 const models=names.map((_,kind)=>{
  const group=new T.Group(),[add,finish]=batch(group)
  const block=(...args)=>add(box,...args)
  if(kind===0){
   add(cylinder,0x734023,0,.35,0,.37,2.8,.37,0,0,Math.PI/2)
   for(const s of [-1,1]){
    add(cylinder,0xecba76,1.41*s,.35,0,.29,.03,.29,0,0,Math.PI/2)
    block(0x583522,s*.77,.61,0,.14,.54,.15,0,0,s*.75)
   }
  }else if(kind===1){
   for(const s of [-1,1]){
    block(0x474953,1.32*s,.72,0,.12,1.44,.12)
    block(0xff9921,1.32*s,.1,0,.32,.2,.75)
   }
   for(let i=-4;i<=4;i++)block(i%2?0xfff9d4:0xd63c21,i*.32,1.28,0,.32,.42,.16)
  }else if(kind===2){
   add(cylinder,0x845b40,0,.014,0,1.42,.022,.89)
   add(cylinder,0x251f25,0,.031,0,1.24,.015,.76)
   for(const s of [-1,1])for(let i=-2;i<=2;i++)block(0xffbb30,i*.55,.02,s*1.04,.33,.025,.1)
  }else{
   add(cylinder,0xe5a13a,0,0,0,.65,1.4,.65,Math.PI/2)
   for(const s of [-1,1]){
    add(cylinder,0xf6cf63,0,0,s*.71,.55,.04,.55,Math.PI/2)
    add(cylinder,0xa66329,0,0,s*.38,.66,.09,.66,Math.PI/2)
    block(0xbc7323,0,0,s*.74,.08,.89,.03)
   }
  }
  finish();scene.add(group);group.visible=false
  return group
 })
 // One copy of each model covers the fog range in both directions.
 function draw(m,time){
  for(let k=0;k<4;k++){
   const i=k+4*Math.round((m-32-60*k)/240)
   const o=obstacle(i,time),model=models[k]
   model.visible=exists(i,o.m)&&Math.abs(m-o.m)<110
   model.position.set(o.x,k===3?.65:0,1-o.m)
   if(k===3)model.rotation.z=-o.x/.65
  }
 }
 function exists(i,m){
  return i>=0&&m<goal-50&&Math.abs(shopLocation(m)-m)>14
 }
 let last=-1
 function check(m,x,player){
  const index=Math.round((m-32)/60)
  const o=obstacle(index,player.clock),gap=o.m-m
  if(!exists(index,o.m)||Math.abs(gap)>12||index===last||Math.abs(x)>3)return ''
  const near=Math.abs(o.x-x)<(o.kind===3?.86:1.58)
  if(near&&Math.abs(gap)<.4){
   last=index
   if(clears(o.kind,player))player.add(5,player.sliding?'Подкат':'Прыжок')
   else player.hit(names[o.kind],1)
   return ''
  }
  return gap>0&&(near||o.kind===3)?names[o.kind]+' · '+hints[o.kind]:''
 }
 return {check,draw}
}
