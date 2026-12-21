import * as T from './vendor/three.module.min.js'

export const shopX=5.55
export function shopLocation(meters){
 return meters<1750?1000:2500*Math.round(meters/2500)
}

export function createStall(batch,box,rock){
 const stall=new T.Group()
 const [add,finish]=batch(stall)
 const wood=0x87452b,cream=0xffedbb,red=0xdb4932,teal=0x166761
 const block=(...args)=>add(box,...args)
 // A timber forecourt between the counter and the asphalt.
 for(let i=0;i<9;i++)block(i%2?0xb48054:0xbf8e62,0,.015,1+i*.14,3.55,.05,.135)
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
 const oval=(...args)=>add(rock,...args)
 const hat=new T.CylinderGeometry(1,1,1,12)
 oval(cream,0,1.25,0,.44,.46,.31)
 oval(teal,0,1.19,.11,.38,.4,.26)
 for(const s of [-1,1]){
  oval(cream,s*.37,1.39,.1,.16,.19,.19)
  oval(skin,s*.38,1.26,.39,.11,.11,.31,.23)
  oval(skin,s*.38,1.23,.65,.13,.115,.14)
  oval(skin,s*.292,1.82,0,.07,.09,.06)
  oval(0x352328,s*.107,1.855,.248,.032,.048,.026)
  oval(wood,s*.11,1.936,.216,.071,.018,.026,0,0,s*.08)
  oval(wood,s*.056,1.73,.257,.079,.031,.033,0,0,-s*.18)
  oval(0xfac456,s*.176,1.4,.285,.035,.033,.03)
 }
 oval(skin,0,1.83,0,.32,.35,.29)
 oval(wood,0,1.88,-.13,.35,.32,.23)
 oval(0xd58c56,0,1.79,.285,.057,.051,.062)
 oval(red,0,2.067,0,.37,.2,.35)
 add(hat,red,0,2.025,.165,.345,.048,.33)
 oval(cream,0,2.13,.308,.065,.065,.027)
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
 stall.rotation.y=-Math.PI/2
 return stall
}
