in vec3 ray;
in vec3 eye;
void main(){
 vec2 uv=gl_FragCoord.xy/sizePx;
 vec2 d=uv-.5;
 float flash=pulse();
 vec2 rb=d*(.002+flash*.018);
 vec3 base=textureLod(frameTex,uv,0.).rgb;
 base.r=textureLod(frameTex,uv+rb,0.).r;
 base.b=textureLod(frameTex,uv-rb,0.).b;
 float bias=log2(sizePx.y/900.);
 vec3 g=vec3(0.);
 for(int i=0;i<5;i++){
   float j=float(i);
   vec3 s=textureLod(frameTex,uv-d*flash*j*.021,1.5+j*1.28+bias).rgb;
   g+=s*s*vec3(.28,.265,.256);
 }
 vec3 c=base+g*(.505+.1*flash);
 c+=mix(hue(),vec3(1.),.76)*flash*(.27+.13*exp(-7.*dot(d,d)));
 c=1.07*c/(1.+.12*c);
 c*=1.-.66*dot(d,d);
 color=vec4(c+.01*dither(gl_FragCoord.xy),1.);
}
