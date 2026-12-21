import test from 'node:test'
import assert from 'node:assert/strict'
import {arcade} from './arcade.js'
import {traffic} from './traffic.js'
import {walk} from './explore.js'
import {clears,obstacle} from './hazards.js'
import {stamina} from './stamina.js'
import {setupCoins} from './coins.js'

test('dash moves 5 metres in the chosen direction and respects cooldown',()=>{
 for(const quick of [true,false]){
  const p=arcade(()=>quick)
  p.action('dash',3,4,1)
  assert.deepEqual(p.move(.3,0,0,1),{dx:3,dm:4})
  p.tick(1)
  p.action('dash',0,1,1)
  assert.equal(p.move(.1,0,0,1).dm,0)
  assert.equal(p.cooldown,quick?1:3)
 }
})
test('jump clears fences and low hazards, second jump requires training',()=>{
 const fence=[{visible:true,position:{z:-40},userData:{blocks:[{x:7,z:0,w:.33,d:2,fence:true}]}}]
 for(const trained of [true,false]){
  const p=arcade(()=>trained)
  assert.ok(walk(fence,6,41,2,0,1e6).x<7)
  assert.equal(walk(fence,7,41,1,0,1e6).x,8)
  assert.equal(walk(fence,7,41,-1,0,1e6).x,6)
  p.action('jump');p.tick(.55)
  assert.equal(walk(fence,6,41,2,0,1e6,p.height).x,8)
  for(let i=0;i<4;i++)assert.ok(clears(i,p))
  p.action('jump');p.tick(.6)
  assert.equal(p.height>0,trained)
  p.tick(2);assert.equal(p.height,0)
 }
})
test('slide keeps momentum under the barrier, not over logs',()=>{
 const p=arcade(()=>false)
 p.action('slide',0,1,4)
 assert.ok(clears(1,p))
 assert.ok(!clears(0,p))
 assert.equal(p.move(.5,0,0,1).dm,2)
 assert.notEqual(obstacle(3,1).x,obstacle(3,2).x)
})
test('combo thresholds, expiry, protection and extended frenzy',()=>{
 for(const trained of [false,true]){
  const p=arcade(()=>trained)
  p.add(10);assert.equal(p.speed,1.1)
  p.tick(10);assert.equal(p.score,10)
  p.tick(2);assert.equal(p.score,trained?9:8)
  p.add(25-p.score);assert.equal(p.quarters,1)
  p.add(25);assert.equal(p.speed,1.3)
  p.add(50);assert.equal(p.quarters,4)
  p.hit('hit');assert.equal(p.score,trained?50:0)
  p.add(150-p.score);assert.equal(p.magnet,trained?10:6)
  assert.equal(p.fury,trained?30:20)
  p.tick(p.fury);assert.equal(p.magnet,0);assert.equal(p.score,0)
 }
 const energy=stamina()
 assert.equal(energy.advance(20,true,0,false,false,true),40)
 assert.equal(energy.energy,1)
})
test('each car grants one jump or dodge bonus, or breaks the chain',()=>{
 for(const action of ['jump','dodge','hit']){
  const p=arcade(()=>false)
  const cars=traffic(1e6,{active:()=>false},()=>{},p)

  let x=-1.48,acted=false
  for(let i=0;i<800;i++){
   if(!acted&&cars.phase==='incoming'&&cars.car<107){
    acted=true;p.add(2)
    if(action==='jump')p.action('jump')
    if(action==='dodge')x=0
   }
   p.tick(.025)
   x=cars.update(.025,100,x,true).x
  }
  assert.equal(p.score,action==='hit'?0:action==='jump'?12:7)
 }
})
test('quarter rewards accumulate and frenzy collects across lanes',()=>{
 const p=arcade(()=>false)
 const coins=setupCoins({add(){}},[1,2].map(i=>({visible:true,position:{z:-40*i}})),1e6,{animate(){}},()=>{},p)
 p.add(24)
 for(const m of [26,36,46,56])for(const x of [-1.65,0,1.65])coins.update(m,x,0)
 assert.equal(coins.balance,5)
 p.add(122)
 coins.update(66,2,0)
 assert.equal(coins.balance,7)
})

test('finishing a ride awards 15 points once',()=>{
 const p=arcade(()=>false)
 const cars=traffic(1e6,{active:id=>id==='charm'},()=>{},p)
 for(let i=0;i<1000&&cars.phase!=='offer';i++)cars.update(.25,300,0,true)
 cars.accept()
 let m=300
 for(let i=0;i<32;i++)m=cars.update(.25,m,0,false).meters
 assert.equal(m,400)
 assert.equal(p.score,15)
})
