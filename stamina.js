// Energy is a fraction so buying a level never resets the current charge.
export function stamina(){
 let energy=1,resting=false
 return {
  get energy(){return energy},
  get resting(){return resting},
  advance(dt,wantsRun,level,fastRecovery=level>=2,fullBoost=level>=3,infinite=false){
   if(infinite){energy=1;resting=false;return dt*(wantsRun?2:fullBoost?1.1:1)}
   if(wantsRun&&!resting){
    const duration=level>=1?18:12
    const sprint=Math.min(dt,energy*duration)
    energy=Math.max(0,energy-sprint/duration)
    if(energy<1e-8){energy=0;resting=true}
    return dt+sprint
   }
   energy=Math.min(1,energy+dt/(fastRecovery?9:18))
   if(energy>1-1e-8)energy=1
   if(energy>=.3-1e-8)resting=false
   return dt*(fullBoost&&energy===1?1.1:1)
  }
 }
}
