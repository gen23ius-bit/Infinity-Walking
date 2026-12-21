import test from 'node:test'
import assert from 'node:assert/strict'
import {layout,walk,blocked} from './explore.js'

const goal=1_000_000
test('streaming slots stay distinct on the way out and back',()=>{
 const first=Array.from({length:16},(_,n)=>layout(n))
 assert.equal(new Set(first).size,16)
 for(let start=-4;start<=25000;start+=37){
  const ids=Array.from({length:8},(_,i)=>layout(start+i))
  assert.equal(new Set(ids).size,8)
  for(let i=7;i>=0;i--){
   assert.equal(layout(start+i),ids[i])
   assert.equal(ids[i]%8,((start+i)%8+8)%8)
  }
 }
})
test('a long step cannot skip a fence but can pass through the gate',()=>{
 const fence={visible:true,position:{z:-80},userData:{blocks:[{x:7,z:10.5,w:.33,d:7.83}]}}
 assert.ok(walk([fence],0,71,10,0,goal).x<7)
 assert.deepEqual(walk([fence],0,81,10,0,goal),{x:10,meters:81})
 fence.visible=false
 assert.equal(blocked([fence],7,71),false)
})
test('sideways travel is bounded and the finish is on the road',()=>{
 for(const sign of [-1,1]){
  assert.deepEqual(walk([],0,80,sign*50,0,goal),{x:42*sign,meters:80})
  assert.ok(walk([],sign*10,goal-23,0,30,goal).meters<goal-22)
  assert.equal(walk([],sign*2,goal-23,0,30,goal).meters,goal)
 }
})
