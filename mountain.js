import * as T from './vendor/three.module.min.js'

// Most of the approach happens in the final few hundred metres.
// The slope reaches one metre per step at the foot of the mountain.
export function approach(meters,goal){
 const remaining=goal-meters
 return 26*meters/goal+26*Math.exp(-remaining/12000)+110*Math.exp(-remaining/110)
}

export function mountain(){
 const vertices=[],colors=[],clearColors=[]
 const light=new T.Vector3(1,.35,-.18).normalize()
 const haze=new T.Color(0xffdcaf)
 let seed=937
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function face(a,b,c){
  const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
  const exposure=T.MathUtils.smoothstep(normal.dot(light),-.32,.75)
  const altitude=(a.y+b.y+c.y)/3
  const snow=altitude>81+random()*17-22*normal.y
  const color=new T.Color(snow?0x9fb7da:0x536687)
  color.lerp(new T.Color(snow?0xfff5df:0xd9987e),exposure)
  for(const point of [a,b,c]){
   vertices.push(...point.toArray())
   clearColors.push(...color.toArray())
   const mist=1-.93*T.MathUtils.smoothstep(point.y,0,98)
   colors.push(...color.clone().lerp(haze,mist).toArray())
  }
 }
 // Carry sharp spurs from each summit down through the snow line.
 function peak(x,z,height,width){
  const count=32
  const ridges=Array.from({length:count},()=>.56+random()*.58)
  const summit=new T.Vector3(x,height,z)
  let previous=Array(count).fill(summit)
  for(let layer=1;layer<=10;layer++){
   const t=layer/10
   const ring=ridges.map((ridge,i)=>{
    const angle=i*2*Math.PI/count+.16*t
    const radius=width*Math.pow(t,1.28)*(ridge+random()*.12)
    return new T.Vector3(x+Math.cos(angle)*radius+Math.sin(t*6)*width*.055,
     height*(1-t*1.08+(random()-.5)*.085),z+Math.sin(angle)*radius*.58)
   })
   for(let i=0;i<count;i++){
    const j=(i+1)%count
    face(previous[i],ring[j],ring[i])
    if(layer>1)face(previous[i],previous[j],ring[j])
   }
   previous=ring
  }
 }
 peak(-86,-273,79,139)
 peak(67,-269,73,114)
 peak(-5,-263,121,167)
 peak(-29,-242,91,104)
 peak(24,-244,89,99)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setAttribute('clearColor',new T.Float32BufferAttribute(clearColors,3))
 return new T.Mesh(geometry,new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,uniforms:{clarity:{value:0}},
  vertexShader:`
   attribute vec3 clearColor;
   uniform float clarity;
   varying vec3 shade;
   void main(){
    shade=mix(color,clearColor,clarity);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 shade;
   void main(){
    gl_FragColor=vec4(shade,1.);
    #include <colorspace_fragment>
   }`
 }))
}
