import test from 'node:test'
import assert from 'node:assert/strict'
import {deck,events} from './events.js'
import {arcade} from './arcade.js'

test('each deck has six different events, occasional pairs and no boundary repeat',()=>{
 let previous,pairs=0
 for(let round=0;round<30;round++){
  const cards=deck(round,Math.random,previous)
  assert.equal(cards.flat().length,6)
  assert.equal(new Set(cards.flat()).size,6)
  assert.notEqual(cards[0][0],previous)
  pairs+=cards.filter(c=>c.length===2).length
  previous=cards.at(-1)[0]
 }
 assert.equal(pairs,10)
})
function run(ids,perks=[],left=0){
 let money=0,score=0,hits=0
 const coins={active:id=>perks.includes(id),reward:n=>money+=n}
 const player={cancel(){},height:0,add:n=>score+=n,hit:()=>hits++}
 let data=JSON.stringify({left,high:200,round:0,cards:[ids]})
 const storage={getItem:()=>data,setItem:(k,v)=>data=v}
 const create=()=>events(200,1e6,coins,player,m=>({x:12,m}),()=>.5,storage)
 const game=create()
 const pos={x:0,meters:200}
 function tick(seconds,available=true,across=0,ahead=0){
  for(let i=0;i<Math.round(seconds*40);i++){
   Object.assign(pos,game.update(.025,pos.meters,pos.x,available,across,ahead))
  }
 }
 return {game,tick,pos,player,create,get money(){return money},get score(){return score},get hits(){return hits}}
}
test('scheduling respects car priority, high water mark, reload, chaos and forecast',()=>{
 const r=run(['storm'],['forecast','chaos'],200)
 r.pos.meters=299;r.tick(1)
 r.pos.meters=200;r.tick(1)
 r.pos.meters=299;r.tick(1)
 assert.ok(!r.game.busy)
 r.pos.meters=300;r.tick(1,false)
 assert.ok(!r.game.busy)
 r.game.save()
 const restored=r.create()
 restored.update(.025,300,0,true)
 assert.match(restored.message(300,0),/10 с/)
 r.tick(9);assert.equal(r.game.active.length,0)
 r.tick(2);assert.equal(r.game.active.length,1)
})
test('tornado landing is bounded, pilot steers and the same flight cannot repeat',()=>{
 for(const pilot of [true,false]){
  const r=run(['storm'],pilot?['pilot']:[])
  r.tick(10,true,1,1);assert.ok(r.game.lift>0)
  r.tick(6,true,1,1)
  assert.ok(!r.game.busy)
  assert.equal(r.pos.meters,pilot?700:500)
  assert.equal(r.pos.x,pilot?2.35:0)
  assert.equal(r.money,12);assert.equal(r.score,25)
 }
})
test('jumping on a cow with rider gives a 120 m ride',()=>{
 const r=run(['herd'],['rider'])
 r.player.height=2
 r.tick(9);assert.equal(r.game.carry.id,'herd')
 r.tick(8);assert.equal(r.pos.meters,320);assert.ok(!r.game.busy)
})
test('airdrop requires reaching the landed crate and pays the doubled reward once',()=>{
 const r=run(['drop'],['extreme'])
 r.tick(10);assert.equal(r.money,0)
 r.pos.x=12;r.tick(5)
 assert.equal(r.money,100);assert.equal(r.score,50)
 assert.ok(!r.game.busy)
})
test('UFO capture changes gravity temporarily and makes a jump last longer',()=>{
 const r=run(['ufo'])
 r.tick(10);assert.equal(r.hits,1);assert.ok(r.game.lowGravity)
 const p=arcade(()=>false)
 p.action('jump');p.tick(1.3,r.game.lowGravity)
 assert.ok(p.height>0)
 r.tick(11);assert.ok(!r.game.lowGravity);assert.equal(r.money,0)
})
test('meteor targets lock in place and rain outlasts the meteor shower',()=>{
 const r=run(['fire','rain'])
 r.player.magnet=8
 r.tick(6)
 assert.ok(r.game.danger(200,0))
 assert.ok(!r.game.danger(195,0))
 r.tick(17)
 assert.ok(r.hits>0)
 assert.deepEqual(r.game.active.map(e=>e.id),['rain'])
 r.tick(3)
 assert.ok(r.money>12);assert.ok(!r.game.busy)
})
