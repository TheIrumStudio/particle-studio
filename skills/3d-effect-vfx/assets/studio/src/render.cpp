// Offscreen movie export. The interactive player uses the same packed geometry and GLSL.
#define GL_SILENCE_DEPRECATION
#include <OpenGL/OpenGL.h>
#include <OpenGL/gl3.h>
#include <algorithm>
#include <vector>
#include <string>
#include <cstdio>
#include <cstdlib>
#include <cmath>
using namespace std;
void check(bool success,const char* msg){if(!success){fprintf(stderr,"%s\n",msg);exit(2);}}
void initGL(){
 CGLPixelFormatAttribute attr[]={kCGLPFAOpenGLProfile,(CGLPixelFormatAttribute)kCGLOGLPVersion_3_2_Core,(CGLPixelFormatAttribute)0};
 CGLPixelFormatObj pix;GLint n;CGLContextObj ctx;
 check(!CGLChoosePixelFormat(attr,&pix,&n)&&n,"CGLChoosePixelFormat");
 check(!CGLCreateContext(pix,nullptr,&ctx)&&!CGLSetCurrentContext(ctx),"CGLCreateContext");
 CGLDestroyPixelFormat(pix);
}
FILE* input;
void bytes(void* data,size_t len){check(fread(data,1,len,input)==len,"truncated package");}
unsigned num(){unsigned x;bytes(&x,4);return x;}
GLuint shader(GLenum type){
 string s(num(),' ');bytes(s.data(),s.size());s="#version 410 core\n"+s;
 auto id=glCreateShader(type);const char* p=s.c_str();glShaderSource(id,1,&p,0);glCompileShader(id);
 GLint pass;glGetShaderiv(id,GL_COMPILE_STATUS,&pass);
 if(!pass){char log[8192];glGetShaderInfoLog(id,sizeof(log),0,log);check(false,log);}
 return id;
}
unsigned buffer(GLenum type){
 unsigned count=num();vector<unsigned> v(count);bytes(v.data(),count*4);
 GLuint id;glGenBuffers(1,&id);glBindBuffer(type,id);glBufferData(type,count*4,v.data(),GL_STATIC_DRAW);
 return count;
}
struct Pass{
 GLuint program,vao;
 int mode,count,timeloc,camloc,which,sceneloc,mirrorloc;
 void load(int w,int h){
   mode=num();which=mode/10;mode%=10;program=glCreateProgram();
   glAttachShader(program,shader(GL_VERTEX_SHADER));glAttachShader(program,shader(GL_FRAGMENT_SHADER));
   glLinkProgram(program);GLint pass;glGetProgramiv(program,GL_LINK_STATUS,&pass);
   if(!pass){char log[8192];glGetProgramInfoLog(program,sizeof(log),0,log);check(false,log);}
   glUseProgram(program);glUniform2f(glGetUniformLocation(program,"sizePx"),w,h);
   glUniform1i(glGetUniformLocation(program,"frameTex"),1);
   sceneloc=glGetUniformLocation(program,"scene");mirrorloc=glGetUniformLocation(program,"mirror");
   timeloc=glGetUniformLocation(program,"time");camloc=glGetUniformLocation(program,"camera");
   glGenVertexArrays(1,&vao);glBindVertexArray(vao);
   buffer(GL_ARRAY_BUFFER);count=buffer(GL_ELEMENT_ARRAY_BUFFER);
   for(size_t i=0;i<3;i++){glEnableVertexAttribArray(i);glVertexAttribPointer(i,4,GL_FLOAT,GL_FALSE,48,(void*)(16*i));}
 }
 void draw(float t,int cam,int scene,int mirror){
   if(which && which!=scene)return;
   if(mode==0||mode==4)glDisable(GL_BLEND);else glEnable(GL_BLEND);
   glBlendFunc(mode==2?GL_ONE_MINUS_DST_COLOR:GL_SRC_ALPHA,mode==2?GL_ONE:GL_ONE_MINUS_SRC_ALPHA);glDepthMask(mode!=2);
   glUseProgram(program);glBindVertexArray(vao);
   glUniform1i(mirrorloc,mirror);glUniform1i(sceneloc,scene);glUniform1i(camloc,cam);glUniform1f(timeloc,t);glDrawElements(GL_TRIANGLES,count,GL_UNSIGNED_INT,0);
 }
};
int main(int argc,char** argv){
 check(argc==10,"width height start fps frames camera samples rate scene");
 int w=atoi(argv[1]),h=atoi(argv[2]),frames=atoi(argv[5]),camera=atoi(argv[6]),samples=atoi(argv[7]);
 double start=atof(argv[3]),fps=atof(argv[4]),rate=atof(argv[8]);
 check(w>0&&h>0&&fps>0&&samples>=1&&samples<=32,"bad settings");
 int scene=atoi(argv[9]);check(scene>0&&scene<=3,"invalid scene");
 initGL();GLuint fb,depth;
 GLuint surfaces[3];
 glGenTextures(3,surfaces);
 for(GLuint id:surfaces){
   glBindTexture(GL_TEXTURE_2D,id);
   glTexImage2D(GL_TEXTURE_2D,0,GL_RGBA8,w,h,0,GL_RGBA,GL_UNSIGNED_BYTE,nullptr);
   glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,id==surfaces[1]?GL_LINEAR_MIPMAP_LINEAR:GL_LINEAR);
   glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);
   for(auto axis:{GL_TEXTURE_WRAP_S,GL_TEXTURE_WRAP_T})glTexParameteri(GL_TEXTURE_2D,axis,GL_CLAMP_TO_EDGE);
 }
 glGenFramebuffers(1,&fb);glBindFramebuffer(GL_FRAMEBUFFER,fb);
 glFramebufferTexture2D(GL_FRAMEBUFFER,GL_COLOR_ATTACHMENT0,GL_TEXTURE_2D,surfaces[0],0);
 glGenRenderbuffers(1,&depth);glBindRenderbuffer(GL_RENDERBUFFER,depth);
 glRenderbufferStorage(GL_RENDERBUFFER,GL_DEPTH_COMPONENT24,w,h);glFramebufferRenderbuffer(GL_FRAMEBUFFER,GL_DEPTH_ATTACHMENT,GL_RENDERBUFFER,depth);
 check(glCheckFramebufferStatus(GL_FRAMEBUFFER)==GL_FRAMEBUFFER_COMPLETE,"no FBO");
 input=fopen(".build/scene.bin","rb");check(input,"run node src/pack.mjs first");
 vector<unsigned char> noise(512*512*4);bytes(noise.data(),noise.size());
 GLuint id;glGenTextures(1,&id);glBindTexture(GL_TEXTURE_2D,id);
 glTexImage2D(GL_TEXTURE_2D,0,GL_RGBA8,512,512,0,GL_RGBA,GL_UNSIGNED_BYTE,noise.data());
 glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,GL_LINEAR);glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);
 vector<Pass> passes(num());for(auto& p:passes)p.load(w,h);fclose(input);
 glViewport(0,0,w,h);glEnable(GL_DEPTH_TEST);glDepthFunc(GL_LEQUAL);
 vector<unsigned char> frame(w*h*4);vector<unsigned short> sum(frame.size());
 for(int i=0;i<frames;i++){
    if(samples>1)fill(sum.begin(),sum.end(),0);
    for(int j=0;j<samples;j++){
      float t=start+(i+.54*((j+.5)/samples-.5))*rate/fps;
      glActiveTexture(GL_TEXTURE1);
      for(int stage=0;stage<3;stage++){
        glFramebufferTexture2D(GL_FRAMEBUFFER,GL_COLOR_ATTACHMENT0,GL_TEXTURE_2D,surfaces[stage],0);
        glBindTexture(GL_TEXTURE_2D,stage?surfaces[stage-1]:id);
        if(stage==2)glGenerateMipmap(GL_TEXTURE_2D);
        glDepthMask(GL_TRUE);glClear(GL_COLOR_BUFFER_BIT|GL_DEPTH_BUFFER_BIT);
        for(auto& p:passes)if((stage==2)==(p.mode==4))p.draw(t,camera,scene,stage==0);
      }
      glReadPixels(0,0,w,h,GL_RGBA,GL_UNSIGNED_BYTE,frame.data());
      check(!glGetError(),"GL error");
      if(samples>1) for(size_t k=0;k<frame.size();k++)sum[k]+=frame[k];
    }
    if(samples>1)for(size_t k=0;k<frame.size();k++)frame[k]=(sum[k]+samples/2)/samples;
    for(int row=h-1;row>=0;row--)check(fwrite(frame.data()+4*row*w,4,w,stdout)==(size_t)w,"pipe closed");
 }
}
