import * as T from 'three'
import atmosphere from './gallery/atmosphere.glsl'
export function lens(renderer,U,random){
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const haze=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const noise=new T.Data3DTexture(Uint8Array.from({length:64**3},()=>255*random()),64,64,64)
 noise.format=T.RedFormat;noise.magFilter=noise.minFilter=T.LinearFilter
 noise.wrapS=noise.wrapT=noise.wrapR=T.RepeatWrapping;noise.needsUpdate=true
 const cam=new T.Camera(),quad=new T.PlaneGeometry(2,2),inv=new T.Matrix4(),eye=new T.Vector3()
 const pass=(uniforms,fragmentShader)=>new T.Mesh(quad,new T.ShaderMaterial({uniforms,fragmentShader,
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',depthWrite:false,depthTest:false
 }))
 const air=pass({...U,invView:{value:inv},eye:{value:eye},cloud:{value:noise},depthMap:{value:target.depthTexture}},atmosphere)
 const focus=new T.Vector3()
 const screen=pass({...U,focus:{value:focus},src:{value:target.texture},haze:{value:haze.texture}},`
    varying vec2 st;
    uniform sampler2D src,haze;
    uniform vec3 tint;
    uniform float flash,gravity;
    uniform vec3 focus;
    uniform vec2 pixels;
    vec3 bright(float l){
      vec3 a=textureLod(src,st,l).rgb;
      return max(vec3(0.),a-vec3(.117,.127,.152));
    }
    void main(){
      vec2 uv=st;
      float horizon=0.;
      if(gravity>0.){
       vec2 d=(st-focus.xy)*pixels/focus.z;
       float r=length(d);
       float amount=smoothstep(.22,1.,gravity);
       uv-=.085*amount*(st-focus.xy)*exp(-.93*abs(r-1.));
       horizon=(1.-smoothstep(.89,1.,r))*amount;
       horizon*=smoothstep(.02,.076,abs(d.y-.19*d.x));
      }
      vec3 c=textureLod(src,uv,0.).rgb;
      vec4 air=texture2D(haze,st);
      vec3 light=bright(1.35)*.22+bright(2.6)*.31+bright(4.2)*.44+bright(5.7)*.61+bright(7.25)*.58;
      c=c*(1.-air.a)+air.rgb+light*(.74+.26*tint);
      c+=vec3(.034,.049,.105)*flash;
      // A soft shoulder keeps medium-bright filaments separate in the core.
      vec3 peak=max(c-.38,0.);
      c=min(c,vec3(.38))+.62*(1.-exp(-1.64*peak));
      c*=1.-.41*dot(st-.5,st-.5);
      c*=1.-.996*horizon;
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      gl_FragColor=vec4(c+.011*(grain-.5),1.);
    }`)
 return {target,resize(x,y){
   target.setSize(x,y);haze.setSize(Math.ceil(x/3),Math.ceil(y/3))
 },show(camera){
   focus.set(0,2.76,0).applyMatrix4(camera.matrixWorldInverse)
   const r=.64*camera.projectionMatrix.elements[5]*target.height/(-2*focus.z)
   focus.applyMatrix4(camera.projectionMatrix).multiplyScalar(.5).addScalar(.5)
   focus.z=r
   eye.copy(camera.position)
   inv.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
   renderer.setRenderTarget(haze);renderer.render(air,cam)
   renderer.setRenderTarget(null);renderer.render(screen,cam)
 }}
}
