export const skills={
 doubleJump:['Двойной прыжок',55,'Нажми прыжок ещё раз в воздухе, чтобы оттолкнуться второй раз.'],
 quickDash:['Быстрый рывок',45,'Рывок восстанавливается за 2 секунды вместо 4.'],
 focus:['Концентрация',35,'После 10 секунд без очков комбо убывает вдвое медленнее.'],
 safety:['Страховка',65,'После удара сохраняется половина комбо.'],
 overdrive:['Сверхзаряд',100,'Безумие длится 30 секунд вместо 20. Радиус магнита растёт с 6 до 10 м.']
}

export function arcade(active){
 let score=0,idle=0,loss=0,fury=0,feedback='',flash=0
 let height=0,vy=0,jumps=0,stun=0,clock=0
 let takeoff=0,airX=0,airZ=0
 let dash=0,cooldown=0,slide=0,side=0,forward=0,pace=0
 function add(points,label){
  idle=loss=0
  if(label){feedback=label+' +'+points;flash=1.4}
  score+=points
  if(score>=150&&!fury){
   fury=active('overdrive')?30:20
   feedback='Безумие!';flash=1.5
  }
 }
 function cancel(){
  dash=slide=height=vy=jumps=0
 }
 function hit(label,delay=0){
  score=active('safety')?Math.floor(score/2):0
  fury=idle=loss=0
  cancel()
  stun=delay;feedback=label;flash=1.4
 }
 function tick(dt,lowGravity=false){
  clock+=dt
  cooldown=Math.max(0,cooldown-dt)
  stun=Math.max(0,stun-dt)
  flash=Math.max(0,flash-dt)
  if(fury){
   fury=Math.max(0,fury-dt)
   if(!fury)score=0
  }else if(score){
   idle+=dt
   if(idle>10){
    loss+=Math.min(dt,idle-10)*(active('focus')?.5:1)
    const amount=Math.floor(loss+1e-8)
    score=Math.max(0,score-amount)
    loss-=amount
   }
  }
  if(jumps){
   const gravity=lowGravity?7:16
   height+=vy*dt-gravity*.5*dt*dt
   vy-=gravity*dt
   if(height<=0)height=vy=jumps=0
  }
 }
 function action(id,x,z,speed){
  if(stun)return
  if(id==='jump'){
   if(jumps>=(active('doubleJump')?2:1))return
   if(!jumps){
    takeoff=Math.max(speed||0,slide?pace:0)
    airX=x||0;airZ=z||0
   }
   jumps++;vy=9;slide=0
   return
  }
  const length=Math.hypot(x,z)
  if(id==='dash'&&!cooldown){
   dash=.25;cooldown=active('quickDash')?2:4;slide=0
  }else if(id==='slide'&&!jumps&&!slide&&!dash){
   slide=.9;pace=Math.max(3.2,speed)
  }else return
  side=length?x/length:0;forward=length?z/length:1
 }
 function move(dt,x,z,speed){
  if(jumps){
   speed=Math.max(speed,takeoff)
   if(!x&&!z){x=airX;z=airZ}
  }
  const duration=Math.min(dt,dash||slide)
  const burst=duration*(dash?20:pace)
  dash=Math.max(0,dash-duration)
  slide=Math.max(0,slide-duration)
  return {dx:burst*side+(dt-duration)*speed*x,dm:burst*forward+(dt-duration)*speed*z}
 }
 return {
  tick,action,move,add,hit,cancel,
  get score(){return score},get fury(){return fury},get clock(){return clock},
  get speed(){return fury?2:score>=50?1.3:score>=10?1.1:1},
  get quarters(){return fury||score>=100?4:score>=25?1:0},
  get magnet(){return fury?(active('overdrive')?10:6):0},
  get height(){return height},get sliding(){return slide>0},
  get eye(){return height-1.04*Math.min(1,slide*8,(.9-slide)*8)},
  get cooldown(){return cooldown},get blocked(){return stun>0},
  get message(){return flash?feedback:''},
  get rushing(){return !!(dash||fury)},get moving(){return !!(dash||slide)}
 }
}
