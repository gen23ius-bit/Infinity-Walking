export const onRoad=x=>Math.abs(x)<=3
const laneWidth=1.65
const clamp=(x,limit)=>Math.max(-limit,Math.min(limit,x))

export function runner(){
 let lane=null,held=0,repeat=0,queued=0
 function reset(){
  lane=null;held=repeat=queued=0
 }
 function step(x,sign){
  lane=clamp((lane??clamp(Math.round(x/laneWidth),1))+sign,2)
 }
 function steer(x,input,dt,canExit){
  const sign=Math.abs(input)>.35?Math.sign(input):0
  if(queued){step(x,queued);queued=0}
  if(sign&&(!held||sign!==held||repeat<=0)){
   step(x,sign)
   repeat=.38
  }
  held=sign
  repeat-=dt
  if(!canExit&&lane!==null)lane=clamp(lane,1)
  const target=(lane??clamp(Math.round(x/laneWidth),1))*laneWidth
  return clamp(target-x,dt*7.5)
 }
 function direction(x,f,s,angle,carried){
  // Side steps on the road never consume forward velocity.
  if(onRoad(x)&&!carried)return {across:0,ahead:1}
  reset()
  const scale=Math.max(1,Math.hypot(f,s))
  return {across:(s*Math.cos(angle)-f*Math.sin(angle))/scale,
          ahead:(f*Math.cos(angle)+s*Math.sin(angle))/scale}
 }
 return {reset,steer,direction,swipe(sign){queued=sign}}
}

export function gesture(dx,dy,ms){
 if(ms>210||Math.max(Math.abs(dx),Math.abs(dy))<36)return null
 if(Math.abs(dx)>Math.abs(dy))return dx>0?'right':'left'
 return dy>0?'slide':'jump'
}
