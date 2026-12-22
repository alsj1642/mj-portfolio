// 첫 화면 유리의 셰이더 (그래픽카드에서 도는 그림 코드). 쓰는 곳: GlassStage.tsx
// 색은 여기 말고 GlassStage.tsx의 COLORS에서 바꾸기.

export const VERTEX = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;

/** 1단계: 유리 덩어리 하나를 첫 화면 크기의 판에 그림 (색 + 면이 기울어진 방향) */
export const ORB = `#version 300 es
precision highp float;in vec2 v;layout(location=0)out vec4 o;layout(location=1)out vec4 g;uniform float T,px,ink;uniform vec3 C[10];uniform vec2 tilt;uniform vec3 M;uniform vec2 F;uniform vec4 K[3];uniform vec2 R;uniform vec3 G;   // M: 마우스 자리와 세기
float band(float x,float w){return smoothstep(w,0.,abs(x));}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float body(vec3 p){vec2 q=p.xy-M.xy;float dd=dot(q,q),near=M.z*exp(-dd*2.6);
 // 둥근 공을 지키면서 표면에만 물결이 지나감. 마우스 둘레에서는 동심원으로 퍼짐
 float w=.055*sin(p.x*1.5+T*.45)*cos(p.y*1.3-T*.36);
 w+=.026*sin(dot(p,vec3(1.5,2.9,1.8))+T*1.05+1.6*sin(p.x*1.6-p.z*1.2+T*.4));
 w+=.013*sin(dot(p,vec3(-3.,1.4,3.2))-T*.9+1.4*sin(p.y*2.1+T*.5));
 w+=.03*M.z*exp(-dd*1.1)*sin(sqrt(dd+.02)*10.-T*3.4);
 // 스크롤하면 위아래로 지나가는 물결 (F: 세기, 흐른 정도)
 w+=F.x*(.068*sin(p.y*5.2-F.y+.9*sin(p.x*2.1+T*.6))+.032*sin(p.x*4.1+p.y*3.4-F.y*1.35+p.z*2.));
 return length(p)-1.-w-near*.09;}
// 떨어져 나온 방울들: K = 자리(x, y, z)와 반지름
float drops(vec3 p,out vec4 who){float d=9.,W=1e-6;who=vec4(0,0,0,1e-6);
 for(int i=0;i<3;i++){vec3 q=p-K[i].xyz;float w=K[i].w,e=length(q)-w*(1.+.05*sin(q.x/w*1.4+T*1.3+float(i))*cos(q.y/w*1.2-T));
  if(w>.02)d=sm(d,e,min(.3,w*1.6));float h=exp(-max(e,-.3)*12.)*step(.02,w);who+=K[i]*h;W+=h;}   // 붙은 방울끼리 색이 끊기지 않게 섞음
 who/=W;who.w=max(who.w,.05);return d;}
float map(vec3 p){vec4 w;float d=sm(body(p),drops(p,w),.5);return d*.7;}
vec3 nor(vec3 p){vec2 e=vec2(.004,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
// 유리 둘레의 스튜디오: 위는 하늘빛, 아래는 분홍, 비스듬한 짙은 띠가 있어야 유리의 굴곡이 드러남
vec3 env(vec3 d){float y=d.y+d.x*.3;vec3 c=mix(C[5],C[2],smoothstep(-.75,.7,y));c=mix(c,C[0],band(y+.05,.5)*.7);
 c*=mix(vec3(1),vec3(.68,.72,.97),band(d.y*.8-d.x*.6-.42,.36)*.75);c*=mix(vec3(1),vec3(1.,.78,.84),band(d.y*.9-d.x*.5+.55,.32)*.6);
 c=mix(c,vec3(1),smoothstep(.45,.95,dot(d,normalize(vec3(-.45,.75,-.4))))*.9);return mix(c,vec3(1),smoothstep(.6,1.,dot(d,normalize(vec3(.75,.1,-.6))))*.6);}
void main(){vec2 u=vec2(v.x*R.x-G.x,G.y-(1.-v.y)*R.y)/G.z;   // G: 유리 자리와 반지름 (css px)
 bool hit=length(u)<1.95;for(int i=0;i<3;i++)hit=hit||(K[i].w>.02&&length(u-K[i].xy)<K[i].w*1.15+.3);if(!hit){o=vec4(0);g=vec4(.5,.5,1,0);return;}   // 빈 자리는 계산하지 않음
 vec3 ro=vec3(u,5),rd=vec3(0,0,-1);float t=3.4,best=9.,bt=0.;
 for(int i=0;i<64;i++){float d=map(ro+rd*t);if(d<best){best=d;bt=t;}if(d<.0012)break;t+=d;if(t>6.7)break;}
 float al=1.-smoothstep(0.,px*1.6,best-.0012);if(al<=0.){o=vec4(0);g=vec4(.5,.5,1,0);return;}
 vec3 p=ro+rd*bt,n=nor(p);
 vec4 who;float dd=drops(p,who),drop=smoothstep(-.1,.35,body(p)-dd);g=vec4(n.xy*.5+.5,1.-drop,1);   // 셋째 값: 몸통 1, 떨어진 방울 0
 vec3 lp=mix(p,(p-who.xyz)/who.w,drop);float f=1.-max(dot(-rd,n),0.);
 // 빛이 유리 속을 지나는 길: 앞면에서 꺾여 들어가 뒷면에서 다시 꺾여 나감. 길이가 곧 두께
 vec3 r=refract(rd,n,.74);float tt=.05;for(int i=0;i<11;i++){float d=-map(p+r*tt)*1.6;if(d<.006)break;tt+=d;if(tt>2.8)break;}
 vec3 m=-nor(p+r*tt),z=reflect(r,m);float ci=-dot(m,r),kk=1.-1.82*(1.-ci*ci);vec3 e=normalize(1.35*r+(1.35*ci-sqrt(max(kk,0.)))*m);
 vec3 col=vec3(env(normalize(e+m*.05)).r,env(e).g,env(normalize(e-m*.05)).b);   // 색깔마다 조금 다르게 꺾임
 col=mix(env(z),col,smoothstep(0.,.55,kk));   // 안에서 되비치는 자리와 부드럽게 이어지게
 col*=exp(-tt*vec3(.09,.1,.01));   // 두꺼운 곳일수록 색이 고임
 vec2 q=lp.xy-n.xy*.3,L=vec2(.05+.16*sin(T*.23),-.32+.1*sin(T*.31))+tilt*.35;float dw=length(q-L);
 col=mix(col,C[4],exp(-dw*dw*4.)*.5);   // 속에 켜진 따뜻한 불빛
 f=1.-max(n.z,0.);vec3 h=reflect(rd,n);
 col=mix(col,env(h),.05+.75*pow(f,3.));   // 겉면에 비친 주변
 float key=dot(h,normalize(vec3(-.52,.66,.54)));
 col=mix(vec3(1),col,ink*mix(.72,1.3,smoothstep(.15,.8,f)));   // 가운데는 맑게 비치고 두꺼운 가장자리로 갈수록 색이 고임
 col=mix(col,vec3(1),smoothstep(.72,.99,key)*.85);   // 왼쪽 위 큰 창 하나
 col+=vec3(1.,.93,.86)*pow(max(dot(n,normalize(vec3(.5,-.62,.5))),0.),7.)*.22;   // 빛이 지나가 반대쪽에 모인 자리
 o=vec4(clamp(col,0.,1.),1)*al;}`;

/** 2단계: 바탕 → 유리 → 글자를 겹치고, 마우스가 닿은 쪽만 유리가 글자를 꺾음 */
export const COMPOSITE = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec2 R;uniform vec4 B;uniform float dep,T,tone;uniform float E;uniform vec4 L[32];uniform vec2 P[32];uniform int N;uniform vec4 S;   // S: 첫 화면 칸의 폭 · 높이, 스크롤, 아래를 흐릴지
uniform vec3 C[10];uniform vec3 D;uniform sampler2D orb,txt,geo;
// 좌표는 모두 css px, 왼쪽 위가 0
vec4 ob(vec2 p){vec2 u=p/R;return texture(orb,vec2(u.x,1.-u.y));}
float tx(vec2 p){vec2 q=p+vec2(0,S.z),u=q/S.xy;if(u.y>1.)return 0.;if(E>.5)return texture(txt,u).r;
 // 글자마다 자기 칸 안에서만 보임. 올라올 때는 줄째로, 사라질 때는 한 자씩 아래로 가라앉음 (L: 칸의 왼쪽 · 위 · 오른쪽 · 아래, P: 내려간 정도와 진하기)
 for(int i=0;i<N;i++){vec4 l=L[i];if(q.x>=l.x&&q.x<l.z&&q.y>l.y&&q.y<l.w){float y=q.y-P[i].x*(l.w-l.y);return y>l.y?texture(txt,vec2(u.x,y/S.y)).r*P[i].y:0.;}}
 return 0.;}
vec3 bg(vec2 p){float lit=tone*(1.-S.w*smoothstep(R.y*.78,R.y,p.y));   // 멈춘 화면에서만 아래쪽을 흰색으로
 vec2 q=(p-B.xy)/B.z;vec2 w=(q-vec2(.05,1.12))*vec2(.85,3.6),z=q*vec2(.62,.7);
 vec3 c=mix(vec3(1),C[8],exp(-dot(z,z)*.9)*.9*lit);c=mix(c,C[9],exp(-dot(w,w)*1.5)*.5*lit);
 // 유리 모양을 따라 오른쪽 아래로 지는 부드러운 그림자
 float s=0.,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283;
 for(int i=0;i<14;i++){float a=float(i)*2.4+j,k=sqrt((float(i)+.5)/14.);s+=ob(p-B.z*(vec2(.07,.17)+.2*k*vec2(cos(a),sin(a)))).a;}
 return c*mix(vec3(1),vec3(.8,.79,.93),s/14.*.42*(1.-S.w*smoothstep(R.y*.86,R.y,p.y)));}
vec3 base(vec2 p){vec4 b=ob(p);return bg(p)*(1.-b.a)+b.rgb;}
vec3 scene(vec2 p){vec3 c=base(p);return mix(c,vec3(.086),tx(p));}
void main(){vec2 p=vec2(v.x,1.-v.y)*R;vec3 c=scene(p);vec2 u=p/R;
 {vec4 k=texture(geo,vec2(u.x,1.-u.y));
  if(k.a>0.){vec2 n=(k.xy*2.-1.)*vec2(1,-1);float rad=B.z,l=length(p-D.xy)/rad,near=D.z*exp(-l*l*1.5),drop=1.-k.z,w=mix(near,1.,drop)*dep;
   if(w>.004){
   // 볼록 렌즈: 마우스 쪽은 커 보이고, 방울 가장자리로 갈수록 바깥 글자까지 휘어 들어옴
   vec2 off=(n*(.1+.62*dot(n,n))+(D.xy-p)/rad*.24*k.z+.055*vec2(sin(p.y/rad*4.2+T*1.4)+sin((p.x+p.y)/rad*2.6-T),cos(p.x/rad*3.8-T*1.2)))*min(rad*.72,215.)*w*mix(1.,.42,drop);
   vec3 b0=base(p),a=vec3(0),W=vec3(0);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
   for(int i=0;i<16;i++){float x=(float(i)+j)/16.;vec3 h=max(1.-abs(x*2.-vec3(.25,1.,1.75))*vec3(1.35),0.);float s=tx(p+off*(.74+.52*x));a+=mix(b0,vec3(.086),s)*h;W+=h;}   // 빛을 색깔별로 조금씩 다르게 꺾음
   c=mix(c,a/W,k.a);}}}
 o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.,1);}`;
