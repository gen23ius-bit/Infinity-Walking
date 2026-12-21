import test from 'node:test'
import assert from 'node:assert/strict'
import {runner,gesture,onRoad} from './runner.js'
import {arcade} from './arcade.js'
import {stamina} from './stamina.js'
import {blocked} from './explore.js'
import {shopX} from './shop.js'

test('road always advances at full pace regardless of camera, strafe or reverse input',()=>{
 const r=runner()
 for(const x of [-3,0,3])for(const f of [-1,0,1]){
  assert.deepEqual(r.direction(x,f,1,Math.PI,false),{ahead:1,across:0})
 }
 assert.equal(r.direction(3.1,0,0,0,false).ahead,0)
 assert.equal(r.direction(-5,-1,0,0,false).ahead,-1)
 assert.equal(r.direction(1,-1,0,0,true).ahead,-1)
})
test('one swipe per lane, then exit to free movement on either side',()=>{
 for(const sign of [-1,1]){
  let x=0
  const r=runner()
  for(let i=0;i<2;i++){
   r.swipe(sign)
   for(let n=0;n<16&&onRoad(x);n++)x+=r.steer(x,0,.025,true)
   if(!i)assert.equal(x,sign*1.65)
  }
  assert.ok(!onRoad(x))
  assert.equal(r.direction(x,0,0,0,false).ahead,0)
 }
})
test('holding the stick continues outwards except at the finish',()=>{
 for(const canExit of [true,false]){
  let x=-1.65
  const r=runner()
  for(let i=0;i<80&&onRoad(x);i++)x+=r.steer(x,1,.025,canExit)
  assert.equal(onRoad(x),!canExit)
 }
})
test('swipes and slower camera drags are distinct',()=>{
 assert.equal(gesture(50,10,120),'right')
 assert.equal(gesture(-60,10,130),'left')
 assert.equal(gesture(0,-60,100),'jump')
 assert.equal(gesture(0,70,90),'slide')
 assert.equal(gesture(10,15,90),null)
 assert.equal(gesture(65,0,300),null)
})
test('takeoff speed survives exhaustion and double jump until landing',()=>{
 const p=arcade(()=>true),energy=stamina()
 energy.advance(11.9,true,0)
 p.action('jump',0,1,3.3)
 for(let i=0;i<60;i++){
  p.tick(.025)
  const pace=1.65*energy.advance(.025,true,0)/.025
  if(i===20)p.action('jump',0,1,pace)
  assert.equal(p.move(.025,0,1,pace).dm,.025*3.3)
 }
 assert.ok(energy.resting)
 p.tick(1)
 assert.equal(p.move(.025,0,1,1.65).dm,.025*1.65)
})
test('neither stall nor collision box intrudes on the running lanes',()=>{
 for(const m of [1000,2500,5000,997500]){
  for(const x of [-3,0,3,3.7])assert.equal(blocked([],x,m),false)
  assert.equal(blocked([],shopX,m),true)
 }
})
