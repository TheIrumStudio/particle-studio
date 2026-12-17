import * as T from 'three'

// Falling light threads and detached dust use stationary world-space emitters.
export function veil(scene,U,random){
 function layer(lines,count){
   const geometry=new T.BufferGeometry(),data=[],vertices=[]
   for(let i=0;i<count;i++){
     const seed=[random(),random(),random()]
     for(let end=0;end<(lines?2:1);end++){
       data.push(...seed)
       vertices.push(end,random(),random())
     }
   }
   geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geometry.setAttribute('seed',new T.Float32BufferAttribute(data,3))
   const mat=new T.ShaderMaterial({
    uniforms:U,defines:{THREADS:lines?1:0},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
    attribute vec3 seed;
    varying vec3 c;
    uniform vec3 tint;
    uniform float t,size,flash,intro,burst,power;
    void main(){
      float phi=seed.x*6.283;
      float rate=.74+.47*seed.y;
      float age=fract(t*rate+seed.z);
      vec3 p;
      #if THREADS
       // A broken square of light falls from the canopy to the matching plinth.
       float outside=step(.89,seed.y);
       vec2 dir=vec2(cos(phi),sin(phi));
       dir/=max(abs(dir.x),abs(dir.y));
       vec2 path=mat2(.8525,-.5227,.5227,.8525)*dir;
       float radius=mix(1.35*(.66+.34*pow(seed.y,.23)),4.1+3.*seed.z,outside);
       float head=5.28-5.23*smoothstep(2.93,3.17,t+.022*(seed.z-.5));
       float y=head+.37*sin(phi*11.)+.51*(seed.z-.5)+.16*sin(phi*51.);
       y+=position.x*(.32+2.28*seed.y*seed.y);
       p=vec3(path.x*radius,clamp(y,.32,5.24),path.y*radius);
       float tail=(.39+.56*seed.z)*(1.-position.x*.93);
       c=vec3(.47,.69,1.)*tail*flash*mix(1.,.22,outside);
       #else
       float room=step(.42,seed.z);
       float a=fract(t*(.082+.04*seed.y)+seed.z*17.);
       float r=mix(.44+1.36*seed.y+1.25*a,2.+6.*seed.y,room);
       float spin=phi+t*mix(.22,.013,room);
       p=vec3(cos(spin)*r,.34+a*mix(1.27,5.32,room),sin(spin)*r);
       p.x+=.14*sin(t*.8+phi*8.+p.z);
       p.y+=.12*sin(t*.62+seed.y*39.);
       float glint=.06+.59*pow(.5+.5*sin(t*1.8+phi*8.),5.);
       c=mix(tint,vec3(.78,.85,1.),room)*glint*intro*sin(3.14159*a)*mix(.31+burst,.28,room);
      #endif
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp(size*(.53+seed.x*.67)*9./max(1.,-v.z),1.,4.);
    }`,
    fragmentShader:`
     varying vec3 c;
     void main(){
       float f=1.;
       #if !THREADS
        vec2 q=gl_PointCoord-.5;
        f=max(0.,1.-4.*dot(q,q));
       #endif
       gl_FragColor=vec4(c*f,1.);
     }`
   })
   const obj=lines?new T.LineSegments(geometry,mat):new T.Points(geometry,mat)
   obj.frustumCulled=false;scene.add(obj)
   return obj
 }
 layer(false,5300)
 return layer(true,1850)
}
