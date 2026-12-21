import test from 'node:test'
import assert from 'node:assert/strict'
import {traffic} from './traffic.js'
for(const reflex of [true,false]){
 test('A hit stops movement for '+(reflex?1:3)+' seconds',()=>{
  let horns=0
  const cars=traffic(1e6,{active:id=>id==='reflex'&&reflex},()=>horns++)
  for(let i=0;i<200&&!cars.blocked;i++)cars.update(.25,100,-1.48,true)
  assert.equal(horns,1)
  assert.ok(cars.blocked)
  for(let i=0;i<(reflex?4:12);i++)cars.update(.25,100,0,true)
  assert.ok(!cars.blocked)
 })
}
test('Fourth car offers a ride, landing exactly 100 m ahead',()=>{
 const cars=traffic(1e6,{active:id=>id==='charm'},()=>{})
 let horns=0,previous
 for(let i=0;i<3000&&cars.phase!=='offer';i++){
  cars.update(.1,1200,0,true)
  if(previous!==cars.phase&&cars.phase==='incoming')horns++
  previous=cars.phase
 }
 assert.equal(horns,3)
 assert.equal(cars.phase,'offer')
 cars.accept()
 let m=1200
 for(let i=0;i<70;i++)m=cars.update(.1,m,0,false).meters
 assert.equal(m,1300)
})
test('Horn precedes impact, changing lanes avoids the stun',()=>{
 let horns=0,x=-1.48
 const cars=traffic(1e6,{active:()=>false},()=>horns++)
 for(let i=0;i<120;i++){
  cars.update(.25,250,x,true)
  assert.equal(cars.blocked,false)
  if(cars.message){assert.match(cars.message,/слева/);x=1.5}
 }
 assert.equal(horns,1)
})
test('Disabling charm pauses the counter and a declined lift consumes one offer',()=>{
 let enabled=true
 const cars=traffic(1e6,{active:id=>id==='charm'&&enabled},()=>{})
 for(let i=0;i<800;i++){
  cars.update(.25,300,0,true)
  if(cars.passes===2)enabled=false
 }
 assert.equal(cars.passes,2)
 enabled=true
 for(let i=0;i<600&&cars.phase!=='offer';i++)cars.update(.25,300,0,true)
 assert.equal(cars.phase,'offer')
 cars.decline()
 assert.equal(cars.passes,0)
 assert.equal(cars.update(.1,300,0,true).meters,300)
 assert.equal(cars.blocked,false)
})

test('Quiet roads clear traffic and preserve progress until traffic resumes',()=>{
 let quiet=false,horns=0
 const cars=traffic(1e6,{active:id=>id==='charm'||(id==='quiet'&&quiet)},()=>horns++)
 for(let i=0;i<100&&!cars.message;i++)cars.update(.25,300,0,true)
 assert.equal(cars.passes,1)
 quiet=true
 for(let i=0;i<600;i++)cars.update(.25,300,-1.48,true)
 assert.equal(cars.phase,'waiting')
 assert.equal(cars.message,'')
 assert.equal(cars.blocked,false)
 assert.equal(horns,1)
 assert.equal(cars.passes,1)
 quiet=false
 for(let i=0;i<600&&cars.phase!=='offer';i++)cars.update(.25,300,0,true)
 assert.equal(cars.phase,'offer')
 cars.accept()
 const {meters}=cars.update(3,300,0,true)
 assert.ok(meters>300&&meters<400)
 quiet=true
 assert.equal(cars.update(1,meters,0,true).meters,meters)
 assert.equal(cars.phase,'waiting')
})
