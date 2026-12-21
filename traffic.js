import * as T from './vendor/three.module.min.js'

export function vehicle(batch,box){
 const car=new T.Group()
 const [add,finish]=batch(car)
 const block=(...args)=>add(box,...args)
 const tire=new T.CylinderGeometry(1,1,1,12)
 const paint=0xb73524,chrome=0xebe0bb,glass=0x365362
 block(0x222431,0,.31,0,1.62,.26,3.94)
 block(paint,0,.71,0,1.87,.65,4.15)
 block(glass,0,1.3,-.19,1.65,.68,2.33)
 block(paint,0,1.67,-.19,1.72,.12,2.4)
 for(const s of [-1,1]){
  block(chrome,0,.42,s*2.09,1.9,.16,.13)
  block(0x263438,0,.73,s*2.08,.8,.31,.04)
  block(0xfff6bc,s*.66,.77,2.09,.4,.21,.06)
  block(0xfb5530,s*.64,.83,-2.09,.46,.15,.06)
  block(paint,s*.97,1.15,.74,.23,.14,.19)
  for(const z of [-1.3,-.3,.91])block(paint,s*.83,1.32,z,.09,.65,.1)
  for(const z of [-1.32,1.32]){
   add(tire,0x24212b,s*.89,.36,z,.36,.24,.36,0,0,Math.PI/2)
   add(tire,chrome,s*1.02,.36,z,.2,.04,.2,0,0,Math.PI/2)
  }
 }
 finish()
 car.visible=false
 return car
}

// Positions are metres along the road. Cars keep moving independently of the player.
export function traffic(goal,gear,horn,player){
 let threatened=false,over=false,hit=false
 let phase='waiting',delay=8,car=0,lane=0,stun=0,warning=false
 let timer=0,origin=0,passes=0,serial=0,passed=false
 try{passes=Number(localStorage.getItem('iw.passes'))%4||0}catch{}
 function count(value){
  passes=value
  try{localStorage.setItem('iw.passes',String(value))}catch{}
 }
 function leave(){phase='leaving';timer=0}
 function accept(){
  if(phase!=='offer'||!gear.active('charm'))return
  phase='riding';timer=0
 }
 function update(dt,meters,x,moving){
  if(gear.active('quiet')){
   phase='waiting';delay=8;stun=timer=0;warning=passed=false
   return {meters,x}
  }
  stun=Math.max(0,stun-dt)
  if(phase==='waiting'){
   if(moving&&Math.abs(x)<3)delay-=dt
   if(delay<=0&&Math.abs(x)<3&&goal-meters>125){
    serial++
    threatened=over=hit=false
    warning=false;passed=false
    const friendly=gear.active('charm')&&passes===3
    phase=friendly?'pickup':'incoming'
    lane=friendly?(x>0?-1.55:1.55):(serial%2?-1.48:1.48)
    car=meters+(friendly?-112:112)
   }
  }else if(phase==='incoming'){
   const previous=car
   car-=dt*13
   if(!warning&&!passed&&car-meters<=64){
    warning=true
    if(gear.active('charm')&&passes<3)count(passes+1)
    horn('horn')
   }
   const inLane=Math.abs(x-lane)<1.22
   if(!passed&&inLane&&previous-meters<=12&&previous-meters>2)threatened=true
   if(!passed&&previous>=meters-2&&car<=meters+2&&inLane&&!hit){
    if(player?.height>=1.65)over=true
    else{
     hit=true
     player?.hit('Столкновение')
     stun=gear.active('reflex')?1:3
     x=lane<0?0.14:-.14
    }
   }
   if(!passed&&car<meters-2){
    if(!hit&&over)player?.add(10,'Над машиной')
    else if(!hit&&threatened)player?.add(5,'Уклонение')
    warning=false;passed=true
   }
   if(car<meters-112){phase='waiting';delay=12+serial%3*4}
  }else if(phase==='pickup'){
   const gap=meters+5-car
   car+=Math.min(gap,dt*Math.min(18,5+gap*.55))
   if(car>=meters+4.9){
    if(gear.active('charm')&&Math.abs(x)<3&&goal-meters>=100){
     player?.cancel();phase='offer';timer=8;origin=meters;count(0);horn()
    }else leave()
   }
  }else if(phase==='offer'){
   timer-=dt
   if(timer<=0||!gear.active('charm'))leave()
  }else if(phase==='riding'){
   timer=Math.min(7,timer+dt)
   meters=origin+100*T.MathUtils.smoothstep(timer,0,7)
   car=meters+5
   if(timer===7){player?.add(15,'Попутка');leave()}
  }else{
   car+=dt*16
   if(car>meters+112){phase='waiting';delay=15}
  }
  return {meters,x}
 }
 return {
  accept,decline(){if(phase==='offer')leave()},update,
  get cameraBlend(){
   return phase==='riding'?T.MathUtils.smoothstep(Math.min(timer,7-timer),0,.7):0
  },
  get phase(){return phase},get passes(){return passes},get car(){return car},get lane(){return lane},
  get blocked(){return stun>0||phase==='offer'||phase==='riding'},
  get message(){
   if(stun>0)return 'Оглушение · '+Math.ceil(stun)+' с'
   if(phase==='riding')return 'Попутка · '+Math.max(0,Math.ceil(origin+100-(car-5)))+' м'
   if(phase==='offer')return 'Подвезти на 100 м? · '+Math.ceil(timer)+' с'
   if(phase==='incoming'&&warning)return lane<0?'Машина слева!':'Машина справа!'
   return ''
  }
 }
}
