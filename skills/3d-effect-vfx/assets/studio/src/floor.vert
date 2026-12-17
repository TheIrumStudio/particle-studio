out vec3 ray;
out vec3 eye;
void main(){
    mat3 axes;float lens;viewFrame(eye,axes,lens);
    ray=axes*vec3(a.x*sizePx.x/sizePx.y,a.y,-2.*lens);
    gl_Position=vec4(a.xy,.99999,1.);
}
