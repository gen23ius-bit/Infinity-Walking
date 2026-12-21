import {shopLocation,shopX} from './shop.js'

// Each of the eight streaming slots has two layouts. Pick by absolute
// position so backtracking and loading a save restore the same scenery.
export function layout(n){
 const slot=((n%8)+8)%8
 if(n>=0&&n<8)return n===7?15:slot
 if(n>=8&&n<16)return n===15?7:slot+8
 let h=Math.imul(n^0x51ed270b,0x45d9f3b)
 h=Math.imul(h^(h>>>16),0x45d9f3b)
 return slot+((h>>>31)*8)
}

export function landmark(kind,side,add,block,stop,box,leaf,rock,flower,rand){
 const wood=0x885032,stone=0x989386
 const shape=(g,c,x,y,z,...size)=>add(g,c,x*side,y,z,...size)
 const tree=(x,z,h,birch)=>{
  stop(x,z,.46,.46)
  block(birch?0xeee7d3:wood,x,h*.4,z,.39,h*.8,.39)
  if(birch){
   for(let k=1;k<5;k++)block(0x49443b,x,h*.125*k,z,.42,.14,.42)
  }
  for(let k=-1;k<=1;k++)shape(leaf,k?0x679038:0x98b23f,x+k*.8,h*.82-Math.abs(k)*.9,z,1.4,birch?2.7:1.55,1.62)
  if(!birch)for(let k=0;k<8;k++){
   const a=k*2.4
   shape(flower,0xe83921,x+1.8*Math.cos(a),h*.82-1.4+rand(),z+1.4*Math.sin(a),.19,.19,.19)
  }
 }
 switch(kind){
 case 8: // Orchard
  for(let i=0;i<18;i++)tree(12+Math.floor(i/6)*8,(i%6)*6-15,4.3+rand(),false)
  for(let i=0;i<4;i++)block(wood,17,.36,4+i,.86,.71,.84)
  stop(17,5.5,.8,2.2)
  break
 case 9: // Camp
  for(const z of [-10,0,10]){
   stop(19,z,2.5,2.5)
   for(const s of [-1,1]){
    block(z?0xca6431:0x348183,19,1.35,z+s,4.6,.14,3.45,s*.94)
    block(0x48352a,16.76,1.32,z+s,.15,.17,3.35,s*.94)
   }
   block(wood,19,.13,z,4.4,.24,4)
  }
  for(let i=0;i<10;i++)shape(rock,stone,12+Math.cos(i*.628),.2,Math.sin(i*.628),.33,.25,.34)
  for(const s of [-1,1]){
   block(wood,12,.25,0,1.57,.24,.24,0,s*.7)
   shape(leaf,0xff9928,12+s*.18,.55,0,.26,.59,.23)
  }
  break
 case 10: // Old stone aqueduct
  for(let i=-3;i<=3;i++){
   const z=i*5,h=i===3?2:5
   stop(23,z,1.3,1.3)
   for(let k=0;k<h;k++)block(k%2?stone:0xb9ab8c,23,k+.5,z,2,.98,1.9)
   if(i<2){
    for(let k=-4;k<=4;k++){
     const a=k*.34
     block(0xc4b59a,23,4.9+2*Math.cos(a),z+2.5+2*Math.sin(a),2,1,.86,a)
    }
    block(stone,23,7.6,z+2.5,2.25,.52,5)
   }
  }
  break
 case 11: // Lavender beds
  for(let i=0;i<9;i++){
   block(i%2?0x9167ac:0x755d96,12+2*i,.22,0,1.4,.46,31)
   for(let k=0;k<24;k++)shape(flower,0xc396de,12+2*i+rand()-.5,.5,k*1.3-15,.47,.28,.73)
  }
  break
 case 12:
  for(let i=0;i<32;i++)tree(10+rand()*28,rand()*36-18,6+rand()*3,true)
  break
 case 13:
  for(let i=0;i<42;i++){
   const x=10+rand()*21,z=rand()*34-17,r=.32+rand()*.38
   shape(rock,i%3?0xf38821:0xffbc38,x,r*.7,z,r,r*.81,r)
   block(0x497530,x,r*1.55,z,.11,.28,.12)
  }
  break
 case 14:
  for(const z of [-12,0,12]){
   stop(16,z,2,2)
   block(wood,16,1,z,1.7,.19,3)
   for(const s of [-1,1]){
    block(wood,16+s*1.23,.53,z,.6,.17,3)
    block(wood,16,.5,z+s,.53,1,.25)
   }
   block(0xe1b259,16,1.29,z,.5,.4,.55)
  }
  break
 case 15: // Pond, with a walkable jetty
  block(0x449eac,23,.035,0,22,.1,25)
  for(const s of [-1,1])stop(23,s*6.85,11,6)
  stop(28.5,0,5.6,.9)
  for(let i=0;i<23;i++)block(wood,11.5+i*.5,.16,0,.48,.18,2)
  for(let i=0;i<18;i++){
   const z=i*1.4-12
   if(Math.abs(z)>1.5)shape(rock,stone,12,.18,z,.54,.42,.79)
  }
  for(let i=0;i<16;i++)shape(rock,0x789831,14+rand()*18,.1,3+rand()*8,.52,.055,.5)
 }
}

export function blocked(sections,x,meters,height=0,previousX=x){
 if(Math.abs(x)<3)return false
 if(Math.abs(x-shopX)<1.22&&Math.abs(shopLocation(meters)-meters)<1.95)return true
 if(Math.abs(x+7)<3.32&&Math.abs(meters-8)<2.85)return true
 // After landing astride a rail, allow steps away from its centre.
 const rail=at=>height<1.12&&Math.abs(x-at)<=Math.abs(previousX-at)
 if(Math.abs(x+4)<.35&&meters>5.6&&meters<22&&rail(-4))return true
 for(const group of sections){
  const z=1-meters-group.position.z
  if(!group.visible||Math.abs(z)>23)continue
  for(const b of group.userData.blocks){
   if(b.fence&&!rail(b.x))continue
   if(Math.abs(b.x-x)<b.w&&Math.abs(b.z-z)<b.d)return true
  }
 }
 return false
}

export function walk(sections,x,meters,dx,dm,goal,height=0){
 // Substeps prevent crossing a thin fence on a slow frame. Slide along walls.
 const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dm))/.25)
 for(let i=0;i<steps;i++){
  const nx=Math.max(-42,Math.min(42,x+dx/steps))
  const nm=Math.max(0,Math.min(goal,meters+dm/steps))
  if((meters<goal-22||Math.abs(nx)<=3)&&!blocked(sections,nx,meters,height,x))x=nx
  if((nm<goal-22||Math.abs(x)<=3)&&!blocked(sections,x,nm,height))meters=nm
 }
 return {x,meters}
}
