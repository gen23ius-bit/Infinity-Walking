import test from 'node:test'
import assert from 'node:assert/strict'
import {setupCoins} from './coins.js'

test('Ride collection covers the full 100 m once, including the last coin',()=>{
 const sections=Array.from({length:13},(_,i)=>({position:{z:-(i+24)*40},visible:true}))
 const wallet={animate(){}}
 const coins=setupCoins({add(){}},sections,1e6,wallet,()=>{})
 coins.update(1106,0,0,1006)
 assert.equal(coins.balance,0)
 for(let m=1006;m<1406;m+=10){
  for(const lane of [-1.65,0,1.65])coins.update(m,lane,0)
 }
 // Use a fresh stretch of road for the ride.
 for(const group of sections)group.position.z-=400
 assert.equal(coins.balance,40)
 coins.buy('collector')
 assert.equal(coins.balance,0)
 coins.toggle('collector')
 coins.update(1506,0,0,1406)
 assert.equal(coins.balance,0)
 coins.toggle('collector')
 coins.update(1450,-1.65,0,1406)
 assert.equal(coins.balance,4)
 coins.update(1506,-1.65,0,1450)
 assert.equal(coins.balance,10)
 coins.update(1506,1.65,0,1406)
 assert.equal(coins.balance,10)
})
