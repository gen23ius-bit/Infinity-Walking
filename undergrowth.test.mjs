import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from './vendor/three.module.min.js'
import {landscape} from './countryside.js'
import {undergrowth} from './undergrowth.js'

test('outer crowns clear even the nearest slope on either side',()=>{
 const box={},leaf={}
 let edge=0,slope=Infinity
 for(const side of [-1,1])for(const j of [side<0?4:2,7,8,9,10,11,12,13,14,15]){
  const group=new T.Group()
  group.userData.blocks=[]
  landscape(group,j,side,(shape,c,x,y,z,w)=>{
   if(shape===leaf)edge=Math.max(edge,Math.abs(x)+w)
   if(shape.type==='SphereGeometry')slope=Math.min(slope,Math.abs(x)-w)
  },null,box,{},leaf,{})
 }
 assert.ok(edge>48&&edge<slope)
})

test('detail reaches both edges of the walkable area and leaves the pond clear',()=>{
 for(const side of [-1,1]){
  const group={userData:{blocks:[{x:side*23,z:0,w:11,d:13}]}}
  const plants=[]
  const batch=()=>[(g,c,x,y,z)=>plants.push([side*x,z]),()=>{}]
  undergrowth(group,15,15,side,batch,{})
  assert.ok(plants.some(([x])=>x>40&&x<42))
  assert.ok(plants.every(([x,z])=>x<12||x>34||Math.abs(z)>13))
 }
})
