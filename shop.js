import * as T from './vendor/three.module.min.js'

export function shopLocation(meters){
 return meters<1750?1000:2500*Math.round(meters/2500)
}

export function createStall(batch,box,rock){
 const stall=new T.Group()
 const [add,finish]=batch(stall)
 const wood=0x87452b,cream=0xffedbb,red=0xdb4932,teal=0x166761
 const block=(...args)=>add(box,...args)
 block(wood,0,.15,0,3.4,.34,1.95)
 for(const x of [-1.44,1.44]){
  block(wood,x,1.4,.52,.13,2.8,.13)
  block(cream,x,2.22,.52,.17,.13,.17)
 }
 block(teal,0,.63,.63,3,.9,.48)
 block(wood,0,1.07,.63,3.3,.12,.75)
 block(cream,0,.48,.89,3,.06,.06)
 for(let i=-4;i<=4;i++){
  const c=i%2?cream:red
  block(c,i*.4,2.76,0,.401,.12,2.42,.18)
  block(c,i*.4,2.46,1.16,.401,.23,.12)
 }
 // Merchant in an apron and cap.
 const skin=0xe3a16b
 block(cream,0,1.23,0,.63,.76,.44)
 block(teal,0,1.24,.24,.44,.56,.08)
 for(const s of [-1,1]){
  block(cream,s*.38,1.39,.09,.19,.32,.32)
  block(skin,s*.38,1.24,.35,.17,.17,.48)
  add(rock,skin,s*.38,1.23,.63,.13,.115,.14)
 }
 block(skin,0,1.83,0,.56,.55,.51)
 block(wood,0,1.87,-.16,.61,.48,.29)
 for(const x of [-.12,.12])block(0x39232a,x,1.87,.26,.055,.075,.03)
 block(wood,0,1.72,.26,.14,.03,.025)
 block(red,0,2.12,0,.64,.21,.61)
 block(red,0,2.04,.33,.64,.06,.29)
 for(const x of [-.95,.95]){
  block(cream,x,1.18,.66,.59,.09,.28)
  block(red,x,1.28,.66,.55,.14,.25)
  block(red,x-.14,1.39,.66,.27,.14,.25)
  block(cream,x,1.29,.79,.07,.15,.02,0,0,-.5)
 }
 finish()
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=128
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#15534c';ctx.fillRect(0,0,512,128)
 ctx.fillStyle='#ffedbb';ctx.textAlign='center';ctx.font='bold 85px sans-serif'
 ctx.fillText('ЛАВКА',256,96)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(2.45,.61),new T.MeshBasicMaterial({map}))
 sign.position.set(0,3.1,.55)
 stall.add(sign)
 stall.rotation.y=-1.12
 return stall
}
