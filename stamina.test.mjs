import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stamina} from './stamina.js'

for(const level of [0,1,2,3]){
 test('Sprint, recovery and full energy at level '+level,()=>{
  const state=stamina()
  const duration=level?18:12
  const recovery=level>=2?9:18
  const dt=1/60
  for(let frame=0;frame<duration*60;frame++){
   assert.ok(Math.abs(state.advance(dt,true,level)-2*dt)<1e-8)
  }
  assert.equal(state.resting,true)
  assert.equal(state.energy,0)
  for(let frame=0;frame<recovery*18;frame++){
   assert.equal(state.resting,true)
   assert.equal(state.advance(dt,true,level),dt)
  }
  assert.equal(state.resting,false)
  for(let frame=0;frame<recovery*42;frame++)state.advance(dt,false,level)
  assert.equal(state.energy,1)
  assert.equal(state.advance(dt,false,level),level===3?dt*1.1:dt)
 })
}
