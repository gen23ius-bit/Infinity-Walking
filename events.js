export const eventSkills={
 forecast:['Метеоролог',30,'Предупреждение за 10 секунд вместо 5.'],
 extreme:['Экстремал',100,'Вдвое больше монет и очков комбо за события.'],
 pilot:['Антигравитация',85,'В торнадо управляй полётом стиком или WASD. Вперёд — дальше, назад — ближе.'],
 rider:['Укротитель',75,'Прыгни на встречную корову и промчись верхом 120 м.'],
 chaos:['Хаос',55,'Между событиями нужно проходить вдвое меньше метров.']
}
const titles={storm:'Торнадо',herd:'Нашествие коров',ufo:'НЛО',rain:'Монетный дождь',fire:'Метеориты',drop:'Аирдроп'}
const durations={storm:9,herd:16,ufo:15,rain:20,fire:17,drop:40}
export function deck(round,random,previous){
 const ids=Object.keys(titles)
 for(let i=ids.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  ;[ids[i],ids[j]]=[ids[j],ids[i]]
 }
 // Once per three decks, combine rain with another playable challenge.
 const pair=round%3===2
 if(pair)ids.splice(ids.indexOf('rain'),1)
 if(ids[0]===previous)ids.push(ids.shift())
 const cards=ids.map(id=>[id])
 if(pair)cards.find(([id])=>id==='fire'||id==='ufo').push('rain')
 return cards
}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export function events(start,goal,coins,player,landing,random=Math.random,storage){
 const gap=()=>150+Math.floor(random()*151)
 let schedule={high:start,left:gap(),round:0,cards:[]}
 try{
  storage??=globalThis.localStorage
  const saved=JSON.parse(storage.getItem('iw.events'))
  if(saved&&Array.isArray(saved.cards)&&Number.isFinite(saved.left)&&Number.isFinite(saved.high))schedule=saved
 }catch{}
 function save(){
  try{storage.setItem('iw.events',JSON.stringify(schedule))}catch{}
 }
 let warning=0,active=[],result='',linger=0,transport=null,altitude=0,gravity=0
 let earned=0,points=0
 function prize(amount,combo){
  const multiplier=coins.active('extreme')?2:1
  earned+=amount*multiplier;points+=combo*multiplier
  coins.reward(amount*multiplier)
  player.add(combo*multiplier)
 }
 function begin(m,x){
  const ids=schedule.cards.shift()
  schedule.previous=ids[0];schedule.left=gap()
  earned=points=0
  active=ids.map(id=>({
   id,t:0,end:durations[id],objects:[],next:0,count:0,failed:false,
   level:Math.min(1,Math.sqrt(m/50000)),x,m,reach:100+Math.floor(random()*401),
   target:id==='drop'?landing(m):null
  }))
  save()
 }
 function carry(e,m,x,length,duration){
  e.end=Infinity
  player.cancel()
  transport={id:e.id,m,x,length,duration,t:0}
 }
 function simulate(e,dt,m,x){
  const {id,t,objects,level}=e
  if(id==='storm'){
   if(!transport){
    x*=Math.exp(-dt*2)
    if(t>=3)carry(e,m,x,e.reach,6)
   }
  }else if(id==='herd'&&!transport){
   if(t>=e.next&&t<12){
    e.next=t+1.45-.56*level
    const lane=clamp(x+random()*1.4-.7,-2,2)
    objects.push({x:lane,m:m+24},{x:lane>0?-1.96:1.96,m:m+26.8})
   }
   for(const cow of objects){
    cow.m-=dt*(8+level*4)
    if(!cow.passed&&Math.abs(cow.m-m)<.8&&Math.abs(cow.x-x)<.88){
     cow.passed=true
     if(player.height>1.2){
      if(coins.active('rider')){carry(e,m,x,120,6);objects.length=0;break}
      player.add(5,'Прыжок')
     }else{
      player.hit('Корова',.6);e.failed=true
     }
    }
   }
   e.objects=objects.filter(c=>c.m>m-5)
  }else if(id==='ufo'){
   const follow=dt*(1.1+level*.8)
   e.x+=clamp(x-e.x,-follow,follow)
   e.m+=clamp(m-e.m,-dt*3,dt*3)
   if(t<3)e.m=m+10-10*t/3
   if(t>2&&Math.hypot(e.x-x,e.m-m)<1.25)e.count+=dt
   else e.count=Math.max(0,e.count-dt)
   if(e.count>1&&!e.failed){
    e.failed=true;gravity=8;player.hit('Захват НЛО')
   }
  }else if(id==='rain'){
   if(t>=e.next&&t<18.5){
    e.next=t+.28
    objects.push({x:x+random()*6-3,m:m+random()*6,born:t})
   }
   for(const c of objects){
    c.y=Math.max(.72,8-6*(t-c.born)**2)
    if(c.y<player.height+2&&Math.hypot(c.x-x,c.m-m)<(player.magnet||1.3)){
     c.taken=true;e.count++;prize(1,1)
    }
   }
   e.objects=objects.filter(c=>!c.taken&&t-c.born<4)
  }else if(id==='fire'){
   if(t>=e.next&&t<14){
    e.next=t+1.55-.55*level
    const impact=t+2-.55*level
    objects.push({x,m,impact},{x:x+(random()>.5?1.65:-1.65),m:m+7,impact:impact+.3})
   }
   for(const rock of objects){
    if(!rock.hit&&t>=rock.impact){
     rock.hit=true
     if(Math.hypot(rock.x-x,rock.m-m)<2&&player.height<1.6){
      e.failed=true;player.hit('Метеорит',.55)
     }
    }
   }
   e.objects=objects.filter(r=>t-r.impact<.5)
  }else if(id==='drop'){
   if(t>=4&&Math.hypot(e.target.x-x,e.target.m-m)<2){e.count=1;e.end=t}
  }
  return x
 }
 function update(dt,m,x,available,across,ahead){
  linger=Math.max(0,linger-dt);gravity=Math.max(0,gravity-dt)
  if(m>schedule.high){
   if(!transport)schedule.left-=(m-schedule.high)*(coins.active('chaos')?2:1)
   schedule.high=m
  }
  if(!active.length){
   if(warning&&Math.abs(x)<3){
    warning=Math.max(0,warning-dt)
    if(!warning)begin(m,x)
   }else if(!warning&&available&&schedule.left<=0&&Math.abs(x)<3&&goal-m>550){
    if(!schedule.cards.length)schedule.cards=deck(schedule.round++,random,schedule.previous)
    warning=coins.active('forecast')?10:5
    save()
   }
   return {meters:m,x}
  }
  for(const e of active){
   e.t+=dt
   x=simulate(e,dt,m,x)
  }
  if(transport){
   const r=transport
   r.t+=dt
   const p=Math.min(1,r.t/r.duration)
   if(r.id==='storm'&&coins.active('pilot')){
    r.length=clamp(r.length+ahead*dt*70,Math.max(100,m-r.m),500)
    r.x=clamp(r.x+across*dt*4,-2.35,2.35)
   }
   m=Math.min(goal,Math.max(m,r.m+r.length*p*p*(3-2*p)))
   x=r.x
   altitude=r.id==='storm'?13*Math.sin(Math.PI*p):.6+.08*Math.sin(40*p)
   if(p===1||m===goal){
    active[0].end=active[0].t
    schedule.high=Math.max(schedule.high,m)
    transport=null;altitude=0
   }
  }
  for(const e of active)if(e.t>=e.end){
   if(!e.failed&&(e.id!=='drop'||e.count)&&(e.id!=='rain'||e.count>=5))prize(e.id==='drop'?50:12,25)
  }
  if(active.some(e=>e.t>=e.end)){
   active=active.filter(e=>e.t<e.end)
   if(!active.length){
    result=earned?'+'+earned+' мон. · +'+points+' комбо':'Событие завершено'
    linger=3;save()
   }
  }
  return {meters:m,x}
 }
 function danger(m,x){
  return active.some(e=>e.id==='fire'&&e.objects.some(r=>!r.hit&&Math.hypot(r.x-x,r.m-m)<2))
 }
 function message(m,x,yaw=0){
  if(warning&&Math.abs(x)>=3)return 'Вернись на дорогу для события'
  if(warning)return schedule.cards[0].map(id=>titles[id]).join(' + ')+' через '+Math.ceil(warning)+' с'
  if(!active.length)return linger?result:''
  return active.map(e=>{
   const time=' · '+Math.ceil(e.end-e.t)+' с'
   if(e.id==='drop'){
    const dx=e.target.x-x,dm=e.target.m-m
    const d=dm*Math.cos(yaw)-dx*Math.sin(yaw),side=dx*Math.cos(yaw)+dm*Math.sin(yaw)
    return 'Ящик '+(Math.abs(side)>1?(side>0?'→':'←'):'')+(Math.abs(d)>1?(d>0?'↑':'↓'):'')+' '+Math.ceil(Math.hypot(side,d))+' м'+time
   }
   if(e.id==='storm')return transport?'Полёт · '+Math.round(transport.length)+' м'+(coins.active('pilot')?' · Рули стиком':''):'Торнадо · Взлёт через '+Math.ceil(3-e.t)+' с'
   if(e.id==='herd')return transport?'Верхом · 120 м':(coins.active('rider')?'Прыгни на корову':'Уходи от стада')+time
   if(e.id==='fire')return (danger(m,x)?'Выйди из круга!':'Метеориты')+time
   if(e.id==='rain')return 'Монеты '+e.count+(e.count>=5?' ✓':'/5')+time
   return (gravity?'Слабая гравитация':e.failed?'НЛО':'Уйди из луча')+time
  }).join(' • ')
 }
 return {update,save,message,danger,get active(){return active},get busy(){return !!(warning||active.length)},
  get carry(){return transport},get lift(){return altitude},get lowGravity(){return gravity>0}}
}
