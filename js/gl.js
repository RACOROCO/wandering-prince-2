// WANDERING PRINCE 2 — small WebGL2 renderer (no libraries): skinned toy-like models, PBR + soft toon light, shadow map, bloom, grading
'use strict';
const $=id=>document.getElementById(id), TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sst=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);}, rnd=(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a), hyp=Math.hypot;
const angD=(a,b)=>{let d=(b-a)%TAU; if(d>Math.PI)d-=TAU; if(d<-Math.PI)d+=TAU; return d;};
const hex=h=>{h=h.replace('#',''); if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];return [parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];};
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)], C3=c=>typeof c==='string'?hex(c):c;
const srnd=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
/* ---- affine 3x4, row major ---- */
const AI=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0]);
function aTRS(o,x,y,z,rx=0,ry=0,rz=0,s=1){ const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
 o[0]=(c*e+d*b*f)*s;o[1]=(-c*f+d*b*e)*s;o[2]=d*a*s;o[3]=x; o[4]=a*f*s;o[5]=a*e*s;o[6]=-b*s;o[7]=y; o[8]=(-d*e+c*b*f)*s;o[9]=(d*f+c*b*e)*s;o[10]=c*a*s;o[11]=z; return o; }
function aMul(o,a,b){ for(let r=0;r<12;r+=4){ const x=a[r],y=a[r+1],z=a[r+2],w=a[r+3]; o[r]=x*b[0]+y*b[4]+z*b[8]; o[r+1]=x*b[1]+y*b[5]+z*b[9]; o[r+2]=x*b[2]+y*b[6]+z*b[10]; o[r+3]=x*b[3]+y*b[7]+z*b[11]+w; } return o; }
const aPt=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]];
/* ---- mat4 column major ---- */
function mOrtho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);}
function mLook(e,c,u){ let z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],l=hyp(...z);z=z.map(v=>v/l); let x=[u[1]*z[2]-u[2]*z[1],u[2]*z[0]-u[0]*z[2],u[0]*z[1]-u[1]*z[0]];l=hyp(...x);x=x.map(v=>v/l); const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
 return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1]); }
function mMul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}

const NB=26, QS=new URLSearchParams(location.search), COARSE=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
const R={gl:null,cv:null,w:0,h:0,scale:1,q:+(QS.get('q')||(COARSE?1:2)),time:0,cam:{x:0,y:0,z:0,vh:12.5,pitch:.63,yaw:0},lights:[],envs:{},env:null,shk:0,dark:0,flash:0,flashC:[1,1,1],stats:{draw:0,tri:0},focus:[0,0,0]};

const GLSL_COMMON=`
uniform vec3 uEye,uSunD,uSunC,uSky,uGnd,uFogC; uniform vec4 uPL[6]; uniform vec3 uPC[6]; uniform highp sampler2DShadow uSh; uniform sampler2D uN; uniform float uT,uDark; uniform vec4 uFoc;
float shadow(vec4 s,float ndl){ vec3 c=s.xyz/s.w*.5+.5; if(c.x<.01||c.x>.99||c.y<.01||c.y>.99||c.z>1.) return 1.; c.z-=.0016+.002*(1.-ndl); float r=0.; const float e=1./SHS;
 r+=texture(uSh,c+vec3(-.7,-.35,0)*e); r+=texture(uSh,c+vec3(.35,-.7,0)*e); r+=texture(uSh,c+vec3(.7,.35,0)*e); r+=texture(uSh,c+vec3(-.35,.7,0)*e); return r*.25; }
vec3 bump(vec3 n,vec3 wp,float h,float k){ vec3 dx=dFdx(wp),dy=dFdy(wp); float hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(dy,n),r2=cross(n,dx); float d=dot(dx,r1); vec3 g=sign(d)*(hx*r1+hy*r2); return normalize(abs(d)*n-k*g+n*1e-7); }
vec3 lit(vec3 alb,vec3 n,vec3 wp,float ro,float me,float ao,float toon,float sh,float rimk){
 vec3 v=uEye; float nl=dot(n,uSunD), nv=max(dot(n,v),.02); float d=mix(max(nl,0.),smoothstep(-.06,.34,nl)*.86,toon);
 vec3 h=normalize(uSunD+v); float nh=max(dot(n,h),0.); float a=ro*ro+.002,a2=a*a; float D=a2/(3.14*pow(nh*nh*(a2-1.)+1.,2.)); vec3 F0=mix(vec3(.04),alb,me); vec3 F=F0+(1.-F0)*pow(1.-max(dot(h,v),0.),5.);
 vec3 dif=alb*(1.-me); vec3 col=(dif+min(D*.25,6.)*F*step(0.,nl))*uSunC*d*sh;
 vec3 hemi=mix(uGnd,uSky,n.y*.5+.5); vec3 rf=reflect(-v,n); vec3 envc=mix(uGnd*1.1,uSky*1.5+uSunC*.55*pow(max(dot(rf,uSunD),0.),mix(24.,3.,ro)),smoothstep(-.35,.5,rf.y+.15*sin(rf.x*5.)));
 col+=(dif*hemi+envc*(F0+(1.-ro)*.12*(1.-F0))*(1.-ro*.62)*1.25)*ao;
 float rim=pow(1.-nv,3.)*rimk; col+=rim*(uSunC*.42*smoothstep(-.7,.5,nl)+uSky*.55)*(alb*.6+.4)*ao;
 for(int i=0;i<NPL;i++){ if(uPL[i].w<=0.) continue; vec3 l=uPL[i].xyz-wp; float q=dot(l,l); float at=max(1.-q/(uPL[i].w*uPL[i].w),0.); at*=at; l*=inversesqrt(q+.01); float dl=max(dot(n,l)*.75+.25,0.); vec3 h2=normalize(l+v); col+=(dif*dl+F0*pow(max(dot(n,h2),0.),mix(60.,6.,ro))*(1.-ro)*2.)*uPC[i]*at; }
 return col; }
vec3 fogit(vec3 c,vec3 wp){ float f=smoothstep(-1.5,-9.,wp.y)*.92; c=mix(c,uFogC,f); return c*(1.-uDark*.78); }
`;
const VS_MESH=`layout(location=0) in vec3 aP; layout(location=1) in vec4 aNr; layout(location=2) in vec4 aS; layout(location=3) in vec4 aC; layout(location=4) in vec4 aM; layout(location=5) in uvec4 aJ; layout(location=6) in vec2 aU;
uniform mat4 uVP,uLS; uniform vec3 uEye; uniform float uOut; uniform float uBlink;
#ifdef SKIN
uniform vec4 uB[${NB*3}];
#endif
out vec3 vW,vN,vP,vNl; out vec4 vC,vM,vL; out vec2 vU;
void main(){ vec4 p=vec4(aP,1.); vec3 n=aNr.xyz,s=aS.xyz;
#ifdef SKIN
 int a=int(aJ.x)*3,b=int(aJ.y)*3; float w=float(aJ.z)/255.; vec4 r0=mix(uB[a],uB[b],w),r1=mix(uB[a+1],uB[b+1],w),r2=mix(uB[a+2],uB[b+2],w);
 vec3 q=vec3(dot(r0,p),dot(r1,p),dot(r2,p)); n=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n)); s=vec3(dot(r0.xyz,s),dot(r1.xyz,s),dot(r2.xyz,s));
#else
 vec3 q=p.xyz;
#endif
#ifdef OUTLINE
 q+=normalize(s)*uOut-uEye*.03;
#endif
 vW=q; vN=n; vP=aP; vNl=aNr.xyz; vC=aC; vM=aM; vU=aU; vL=uLS*vec4(q,1.); 
#ifdef SHADOW
 gl_Position=vL;
#else
 gl_Position=uVP*vec4(q,1.);
#endif
}`;
const FS_MESH=`in vec3 vW,vN,vP,vNl; in vec4 vC,vM,vL; in vec2 vU; out vec4 o; uniform sampler2D uFace; uniform vec4 uTint; uniform vec4 uGlow; uniform float uGhost,uBlink; ${GLSL_COMMON}
void main(){
#ifdef STATICM
 { vec3 d=vW-uFoc.xyz; float front=dot(d,uEye); vec3 pl=d-uEye*front; float r=length(pl*vec3(1.,.8,1.)); if(front>1.2&&r<uFoc.w){ float dz=fract(52.98*fract(.0671*floor(gl_FragCoord.x)+.00584*floor(gl_FragCoord.y))); if(dz>smoothstep(uFoc.w*.45,uFoc.w,r)+.16) discard; } }
#endif
 vec3 n=normalize(vN); vec3 alb=vC.rgb*vC.rgb; float ro=vM.x,me=vM.y,em=vC.a,ao=1.; int det=int(vM.z*255.+.5); float sc=vM.w*8.;
 vec3 an=abs(vNl); vec2 uv=an.y>.72?vP.xz:(an.x>an.z?vP.zy:vP.xy); vec4 t=texture(uN,uv*sc); float h=0.,k=0.;
 if(det==1){ h=t.r; k=.010; alb*=.8+.4*t.r; ro=clamp(ro+t.b*.12,0.,1.); }            // cloth
 else if(det==2){ h=t.r; k=.006; alb*=.8+.36*t.a; ro=clamp(ro+(t.r-.5)*.42,.12,1.); alb=mix(alb,alb*vec3(.55,.42,.34),smoothstep(.62,.86,t.r)*.6); }  // worn metal
 else if(det==3){ h=t.r*.6+t.g*.4; k=.006; alb*=.74+.5*t.r; }                                        // leather
 else if(det==4){ float s=texture(uN,vec2(uv.x*sc*1.6,uv.y*sc*.22)).a; h=s; k=.0; alb*=.74+.46*s; ro+=s*.15; } // fur, hair
 else if(det==5){ vec4 t2=texture(uN,uv*sc*.31+.37); h=t2.g*.9+t.r*.3; k=.016; alb*=.55+.5*t2.r+.35*t.r; ao=mix(.55,1.,smoothstep(.12,.42,t2.g)); } // stone, cracks
 else if(det==6){ h=t.r*.6+t.g*.4; k=.007; alb*=.76+.34*t.r; alb=mix(alb*vec3(.55,.4,.26),alb,smoothstep(.1,.38,t.g)); } // bone
 else if(det==7){ float s=texture(uN,vec2(uv.x*sc*1.5,uv.y*sc*.16)).a; h=s+t.g*.3; k=.006; alb*=.55+.75*s; }  // wood
 else if(det==8){ vec4 f=texture(uFace,vec2(vU.x,vU.y+(uBlink>.5?.5:0.))); if(vU.x>.001) alb=mix(alb,f.rgb*f.rgb/max(f.a*f.a,.0001),f.a); alb*=1.; }
 else if(det==10){ alb*=.8+.4*t.r; }
 else if(det==11){ float s=smoothstep(.80,.9,texture(uN,uv*sc*.9).b)*smoothstep(.45,.6,t.r); em=max(em,s*.9); alb=mix(alb,vec3(.8,.85,1.),s); h=t.r;k=.01; } // star cloth
 if(k>0.) n=bump(n,vW,h,k);
 if(!gl_FrontFacing) n=-n;
 float nl=dot(n,uSunD); float sh=shadow(vL,max(nl,0.)); float toon=det==5?.25:.7; if(det==8||det==9){ sh=mix(sh,1.,.25); }
 vec3 c=lit(alb*uTint.rgb,n,vW,ro,me,ao*(.72+.28*smoothstep(0.,.5,vW.y)),toon,sh,uTint.a);
 if(det==8||det==9) c+=alb*alb*vec3(.5,.18,.12)*.35;
 c+=alb*uTint.rgb*em*(2.6+.5*sin(uT*3.+vP.y*4.)); float fr=pow(1.-max(dot(n,uEye),0.),2.); c+=uGlow.rgb*uGlow.a*(fr*1.6+.12); c=fogit(c,vW);
 float al=1.; if(uGhost>0.){ c=mix(c,uGlow.rgb*(.35+fr*2.2),.75*uGhost); al=1.-uGhost*(.62-.4*fr); }
 o=vec4(c*al,al); }`;
const VS_TER=`layout(location=0) in vec3 aP; layout(location=1) in vec4 aNr; layout(location=3) in vec4 aC; uniform mat4 uVP,uLS; out vec3 vW,vN; out vec4 vC,vL; void main(){ vW=aP; vN=aNr.xyz; vC=aC; vL=uLS*vec4(aP,1.); gl_Position=uVP*vec4(aP,1.); }`;
const FS_TER=`in vec3 vW,vN; in vec4 vC,vL; out vec4 o; uniform sampler2D uG,uG2; uniform vec3 uCa,uCb,uCr,uCg; ${GLSL_COMMON}
void main(){ vec3 n=normalize(vN); float st=smoothstep(.80,.62,n.y); vec2 p=vW.xz; vec4 big=texture(uN,p*.021),mid=texture(uN,p*.09+.3);
 vec4 a=texture(uG,p*.135),b=texture(uG,mat2(.8,-.6,.6,.8)*p*.057+.41); vec4 g=mix(a,b,.38); vec2 nm=(g.xy*2.-1.)*1.25;
 vec3 alb=mix(uCa,uCb,smoothstep(.3,.72,big.r*.6+mid.r*.4)); alb*=.5+.75*g.w; alb=mix(alb,uCb*1.28,smoothstep(.60,.80,mid.r)*.45); float ao=mix(.4,1.,smoothstep(.12,.45,g.z)); float ro=.92;
 // dry grass
 float gr=vC.y*smoothstep(.35,.6,mid.r+vC.y*.35); vec4 f=texture(uN,p*vec2(.7,.42)); alb=mix(alb,uCg*(.5+.9*f.a),gr*.8);
 // trodden path
 float pa=smoothstep(.2,.75,vC.x+(mid.r-.5)*.7); alb=mix(alb,uCb*1.12*(.72+.45*f.r),pa*.8); nm*=1.-pa*.55; ao=mix(ao,1.,pa*.5);
 // paved plaza
 float pv=smoothstep(.3,.6,vC.z+(big.g-.5)*.35); if(pv>.01){ vec4 s=texture(uG2,p*.17); nm=mix(nm,(s.xy*2.-1.)*1.5,pv); alb=mix(alb,uCr*1.25*(.45+.85*s.w),pv); ao=mix(ao,mix(.3,1.,smoothstep(.1,.5,s.z)),pv); ro=mix(ro,.7,pv); }
 n=normalize(n+vec3(nm.x,0.,nm.y)*(1.-st));
 if(st>.01){ vec2 q=abs(n.x)>abs(n.z)?vW.zy:vW.xy; vec4 r1=texture(uN,q*vec2(.10,.17)),r2=texture(uN,q*vec2(.42,.5)); float ly=.5+.5*sin(vW.y*3.4+r1.r*7.); vec3 rc=uCr*(.45+.5*r1.r+.35*r2.r)*mix(.72,1.16,ly); rc*=mix(.5,1.,smoothstep(.1,.34,r1.g)); { vec3 U=abs(n.x)>abs(n.z)?vec3(0.,0.,1.):vec3(1.,0.,0.); const float e=.05; float h0=r1.g*.8+r2.g*.3; vec2 qx=q+vec2(e,0.),qy=q+vec2(0.,e); float hx=texture(uN,qx*vec2(.10,.17)).g*.8+texture(uN,qx*vec2(.42,.5)).g*.3-h0,hy=texture(uN,qy*vec2(.10,.17)).g*.8+texture(uN,qy*vec2(.42,.5)).g*.3-h0; n=normalize(normalize(vN)-clamp((U*hx+vec3(0.,1.,0.)*hy)*3.6,-.8,.8)); } alb=mix(alb,rc,st); ao=mix(ao,1.,st); ro=mix(ro,.85,st); }
 alb*=1.-vC.w*.55; float sh=shadow(vL,max(dot(n,uSunD),0.)); vec3 c=lit(alb,n,vW,ro,0.,ao,0.,sh,0.); o=vec4(fogit(c,vW),1.); }`;
const VS_FX=`layout(location=0) in vec3 aP; layout(location=1) in vec2 aU; layout(location=2) in vec4 aC; layout(location=3) in vec4 aX; uniform mat4 uVP; out vec2 vU; out vec4 vC,vX; out vec3 vW; void main(){ vU=aU; vC=aC; vX=vec4(floor(aX.x*255.+.5),aX.yzw); vW=aP; gl_Position=uVP*vec4(aP,1.); }`;
// aX.x: 0 atlas sprite, 1 streak ribbon, 2 solid soft ribbon (beam) ; aX.y additive ; aX.z heat (colour gain)
const FS_FX=`in vec2 vU; in vec4 vC,vX; in vec3 vW; out vec4 o; uniform sampler2D uAt,uN; uniform float uT; void main(){ vec4 c; vec3 vK=vC.rgb*vC.rgb*(.75+.25*vC.rgb); if(vX.x<.5){ c=texture(uAt,vU); c.rgb*=vK; c*=vC.a; }
 else if(vX.x<1.5){ float x=vU.x,y=vU.y; float n=texture(uN,vec2(x*.55-uT*.9,y*.35+vX.w)).a; float edge=smoothstep(0.,.10,1.-y)*smoothstep(0.,.75,y); float tail=smoothstep(0.,.75,x)*smoothstep(1.,.94,x); float core=smoothstep(.55,.97,y)*smoothstep(1.,.95,y); float a=edge*tail*(.35+.85*n); c.rgb=vK*a*1.15+mix(vK,vec3(1.),.42)*core*tail*.85; c.a=a; c*=vC.a; }
 else { float y=abs(vU.y*2.-1.); float n=texture(uN,vec2(vU.x*.35-uT*2.2,vU.y*.3+vX.w)).r; float a=smoothstep(1.,.1,y+(n-.5)*.6); float core=smoothstep(.42,.05,y); c.rgb=vK*a+mix(vK,vec3(1.),.38)*core*.7; c.a=a; c*=vC.a; }
 o=vec4(c.rgb*(1.+vX.z*2.6),c.a*(1.-vX.y*.42)); }`;
const VS_Q=`out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }`;
const FS_BR=`in vec2 v; out vec4 o; uniform sampler2D uA; uniform vec2 uP; void main(){ vec3 c=texture(uA,v+uP*vec2(-.5,-.5)).rgb+texture(uA,v+uP*vec2(.5,-.5)).rgb+texture(uA,v+uP*vec2(-.5,.5)).rgb+texture(uA,v+uP*vec2(.5,.5)).rgb; c*=.25; float l=max(c.r,max(c.g,c.b)); o=vec4(min(c*smoothstep(1.15,2.4,l),vec3(6.)),1.); }`;
const FS_BL=`in vec2 v; out vec4 o; uniform sampler2D uA; uniform vec2 uP; void main(){ vec3 c=texture(uA,v).rgb*.227; c+=(texture(uA,v+uP*1.385).rgb+texture(uA,v-uP*1.385).rgb)*.316; c+=(texture(uA,v+uP*3.23).rgb+texture(uA,v-uP*3.23).rgb)*.0703; o=vec4(c,1.); }`;
const FS_CO=`in vec2 v; out vec4 o; uniform sampler2D uA,uBl,uB2,uN; uniform vec3 uShC,uHiC,uRay,uFl; uniform vec4 uP; uniform float uT; uniform vec2 uAsp; void main(){ vec3 c=texture(uA,v).rgb; c+=texture(uBl,v).rgb*.55+texture(uB2,v).rgb*.6;
 // sun shafts from the upper left
 vec2 d=v-vec2(-.12,1.18); float an=atan(d.y,d.x*uAsp.x); float r=length(d*vec2(uAsp.x,1.)); float sh=texture(uN,vec2(an*1.7+uT*.004,.31)).r*.6+texture(uN,vec2(an*4.1-uT*.007,.77)).r*.4; c+=uRay*smoothstep(.42,.8,sh)*smoothstep(1.75,.1,r)*uP.x;
 c*=uP.y; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(.4545)); float l=dot(c,vec3(.3,.59,.11)); c=mix(c,c*uShC,(1.-smoothstep(0.,.55,l))*.55); c=mix(c,c*uHiC,smoothstep(.4,1.,l)*.6); c=mix(vec3(l),c,uP.z); c=mix(c,smoothstep(0.,1.,c),.30);
 vec2 q=v-.5; c*=1.-dot(q,q)*.62; c+=uFl; c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)*.012; o=vec4(c,1.); }`;
const FS_NOISE=`in vec2 v; out vec4 o; float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13+p.y*3.7); }
float vn(vec2 p,float w){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); vec2 a=mod(i,w),b=mod(i+1.,w); return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y); }
float fb(vec2 p,float w){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p,w); p=p*2.+vec2(0.,0.); w*=2.; a*=.5; } return s/.97; }
vec2 h2(vec2 p){ return vec2(h1(p+3.1),h1(p+17.7)); }
vec3 vor(vec2 p,float w){ vec2 i=floor(p),f=p-i; float a=9.,b=9.,id=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=mod(i+g,w); vec2 r=g+h2(c)*.86+.07-f; float d=length(r); if(d<a){ b=a; a=d; id=h1(c+5.); } else if(d<b) b=d; } return vec3(a,b-a,id); }
#if MODE==0
void main(){ float f=fb(v*5.,5.); vec2 w=vec2(fb(v*4.+0.,4.),fb(v.yx*4.,4.))*.9; vec3 c=vor(v*5.+w*1.0,5.); float cr=smoothstep(0.,.22,c.y+(f-.5)*.12); float fine=vn(v*128.,128.); float st=fb(vec2(v.x*48.,v.y*3.),3.); st=vn(vec2(v.x*64.,v.y*4.),64.)*.6+vn(vec2(v.x*128.,v.y*8.),128.)*.4; o=vec4(clamp((f-.5)*1.7+.5,0.,1.),cr,fine,st); }
#else
float H(vec2 u){ u=fract(u); vec2 w=vec2(fb(u*4.,4.),fb(u.yx*4.,4.)); float f=fb(u*8.,8.);
#if MODE==1
 vec3 c=vor(u*7.+w*1.1,7.),c2=vor(u*17.+w*1.6,17.); float h=smoothstep(0.,.13,c.y)*.52+smoothstep(0.,.10,c2.y)*.13*step(.42,c.z)+c.z*.09+f*.36; vec3 pb=vor(u*30.,30.); h+=step(.80,pb.z)*smoothstep(.36,.10,pb.x)*.26; vec3 pt=vor(u*9.+3.,9.); h-=step(.72,pt.z)*smoothstep(.42,.1,pt.x)*.20; return h*.8;
#else
 vec3 c=vor(u*6.+w*.35,6.); return smoothstep(.02,.20,c.y)*.62+c.z*.14+f*.24;
#endif
}
void main(){ const float e=1./700.; float h=H(v),a=H(v+vec2(e,0.)),b=H(v+vec2(0.,e)); vec2 n=vec2(h-a,h-b)*5.; n=clamp(n,-1.,1.); o=vec4(n*.5+.5,h,clamp(.35+h*.62+(fb(v*16.,16.)-.5)*.55,0.,1.)); }
#endif
`;
function glProg(vs,fs,def=''){ const g=R.gl,hd='#version 300 es\nprecision highp float;precision highp int;\n#define NPL '+(R.q>1?6:4)+'\n#define SHS '+R.shs+'.\n'+def+'\n'; const p=g.createProgram(); const S=[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]].map(([t,s])=>{ const o=g.createShader(t); g.shaderSource(o,hd+s); g.compileShader(o); g.attachShader(p,o); return o; }); g.linkProgram(p); return {p,S,u:null}; }
function glDone(q){ const g=R.gl; if(q.u) return q; if(!g.getProgramParameter(q.p,g.LINK_STATUS)){ console.error('shader',q.S.map(s=>g.getShaderInfoLog(s)).join('\n'),g.getProgramInfoLog(q.p)); } q.u={}; const n=g.getProgramParameter(q.p,g.ACTIVE_UNIFORMS)||0; for(let i=0;i<n;i++){ const a=g.getActiveUniform(q.p,i),k=a.name.replace('[0]',''); q.u[k]=g.getUniformLocation(q.p,a.name); } return q; }
function tex(w,h,fmt,opt={}){ const g=R.gl,t=g.createTexture(); g.bindTexture(g.TEXTURE_2D,t); const [i,f,ty]=fmt; g.texImage2D(g.TEXTURE_2D,0,i,w,h,0,f,ty,null); const fl=opt.near?g.NEAREST:g.LINEAR; g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,fl); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,fl); const wr=opt.rep?g.REPEAT:g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,wr); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,wr); return t; }
function fbo(t){ const g=R.gl,f=g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER,f); if(t) g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0); return f; }
function canvasTex(cv,mip,pre=true){ const g=R.gl,t=g.createTexture(); g.bindTexture(g.TEXTURE_2D,t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true); g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,cv); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR); if(mip) g.generateMipmap(g.TEXTURE_2D); return t; }

function glInit(cv){
 const g=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:QS.has('keep')}); if(!g) return false; R.gl=g; R.cv=cv; R.hdr=!!g.getExtension('EXT_color_buffer_float'); g.getExtension('OES_texture_float_linear'); R.aniso=g.getExtension('EXT_texture_filter_anisotropic');
 R.shs=R.q>1?2048:1024; const P=R.P={};
 P.skin=glProg(VS_MESH,FS_MESH,'#define SKIN'); P.stat=glProg(VS_MESH,FS_MESH,'#define STATICM'); P.oSkin=glProg(VS_MESH,'out vec4 o; in vec4 vC; in vec3 vW; uniform vec4 uGlow; uniform float uDark; void main(){ o=vec4((vC.rgb*vC.rgb*.10+vec3(.006,.004,.008)+uGlow.rgb*uGlow.a*.5)*(1.-uDark*.6),1.); }','#define SKIN\n#define OUTLINE');
 P.sSkin=glProg(VS_MESH,'void main(){}','#define SKIN\n#define SHADOW'); P.sStat=glProg(VS_MESH,'void main(){}','#define SHADOW'); P.ter=glProg(VS_TER,FS_TER); P.fx=glProg(VS_FX,FS_FX); P.br=glProg(VS_Q,FS_BR); P.bl=glProg(VS_Q,FS_BL); P.co=glProg(VS_Q,FS_CO);
 const gen=[0,1,2].map(m=>glProg(VS_Q,FS_NOISE,'#define MODE '+m)); R.vao0=g.createVertexArray(); g.bindVertexArray(R.vao0);
 const U8=[g.RGBA8,g.RGBA,g.UNSIGNED_BYTE]; const out=gen.map((q,i)=>{ const s=i?(R.q>1?1024:512):512; const t=tex(s,s,U8,{rep:1}); const f=fbo(t); g.viewport(0,0,s,s); g.useProgram(glDone(q).p); g.drawArrays(g.TRIANGLES,0,3); g.bindTexture(g.TEXTURE_2D,t); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR); if(R.aniso) g.texParameterf(g.TEXTURE_2D,R.aniso.TEXTURE_MAX_ANISOTROPY_EXT,4); g.deleteFramebuffer(f); return t; });
 [R.tN,R.tG,R.tG2]=out;
 const st=R.tSh=g.createTexture(); g.bindTexture(g.TEXTURE_2D,st); g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,R.shs,R.shs,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null); [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]].forEach(([a,b])=>g.texParameteri(g.TEXTURE_2D,a,b));
 R.fSh=g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER,R.fSh); g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,st,0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE);
 // fx buffer
 R.fxN=0; R.fxMax=9000; R.fxF=new Float32Array(R.fxMax*4*7); R.fxU=new Uint8Array(R.fxF.buffer); R.fxV=g.createVertexArray(); g.bindVertexArray(R.fxV); R.fxB=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,R.fxB); g.bufferData(g.ARRAY_BUFFER,R.fxF.byteLength,g.DYNAMIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0,3,g.FLOAT,false,28,0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1,2,g.FLOAT,false,28,12); g.enableVertexAttribArray(2); g.vertexAttribPointer(2,4,g.UNSIGNED_BYTE,true,28,20); g.enableVertexAttribArray(3); g.vertexAttribPointer(3,4,g.UNSIGNED_BYTE,true,28,24);
 const ix=new Uint16Array(R.fxMax*6); for(let i=0;i<R.fxMax;i++){ const o=i*4; ix.set([o,o+1,o+2,o+2,o+1,o+3],i*6); } g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW); g.bindVertexArray(null);
 return true; }
function glSize(){ const g=R.gl,cv=R.cv,dpr=Math.min(window.devicePixelRatio||1,R.q>1?1.5:1.25); let w=Math.round(cv.clientWidth*dpr*R.scale),h=Math.round(cv.clientHeight*dpr*R.scale); const cap=R.q>1?1080:760; if(h>cap){ w=Math.round(w*cap/h); h=cap; } w=Math.max(w,16); h=Math.max(h,16); if(w===R.w&&h===R.h) return; R.w=cv.width=w; R.h=cv.height=h; (R.del||[]).forEach(f=>f()); R.del=[];
 const F=R.hdr?[g.R11F_G11F_B10F,g.RGB,g.HALF_FLOAT]:[g.RGBA8,g.RGBA,g.UNSIGNED_BYTE]; const ms=Math.min(g.getParameter(g.MAX_SAMPLES),R.q>1?4:2); const mk=(w,h)=>{ const t=tex(w,h,F),f=fbo(t); R.del.push(()=>{g.deleteTexture(t);g.deleteFramebuffer(f);}); return {t,f,w,h}; };
 const rc=g.createRenderbuffer(),rd=g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER,rc); g.renderbufferStorageMultisample(g.RENDERBUFFER,ms,F[0],w,h); g.bindRenderbuffer(g.RENDERBUFFER,rd); g.renderbufferStorageMultisample(g.RENDERBUFFER,ms,g.DEPTH_COMPONENT24,w,h); R.fMS=g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER,R.fMS); g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,rc); g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,rd); const fm=R.fMS; R.del.push(()=>{ g.deleteRenderbuffer(rc); g.deleteRenderbuffer(rd); g.deleteFramebuffer(fm); });
 R.rt=mk(w,h); const a=w>>2,b=h>>2; R.b1=mk(a,b); R.b1b=mk(a,b); R.b2=mk(a>>2,b>>2); R.b2b=mk(a>>2,b>>2); }

/* ---- camera ---- */
function camUpd(){ const c=R.cam,cp=Math.cos(c.pitch),sp=Math.sin(c.pitch); R.eye=[Math.sin(c.yaw)*cp,sp,Math.cos(c.yaw)*cp]; const asp=R.w/R.h; const vh=c.vh,vw=vh*asp; let sx=0,sy=0; if(R.shk>.002){ sx=(Math.random()-.5)*R.shk; sy=(Math.random()-.5)*R.shk; } const t=[c.x+sx,c.y,c.z+sy]; const e=[t[0]+R.eye[0]*60,t[1]+R.eye[1]*60,t[2]+R.eye[2]*60]; R.V=mLook(e,t,[0,1,0]); R.VP=mMul(mOrtho(-vw/2,vw/2,-vh/2,vh/2,10,130),R.V); R.vw=vw;
 R.rgt=[Math.cos(c.yaw),0,-Math.sin(c.yaw)]; R.up=[-Math.sin(c.yaw)*sp,cp,-Math.cos(c.yaw)*sp];
 const S=R.env.sun,ext=Math.max(vw,vh*1.7)*.56+1.5,k=2*ext/R.shs; const LV=mLook([S[0]*50,S[1]*50,S[2]*50],[0,0,0],[0,1,0]); let lx=LV[0]*t[0]+LV[4]*t[1]+LV[8]*t[2],ly=LV[1]*t[0]+LV[5]*t[1]+LV[9]*t[2]; lx=Math.round(lx/k)*k; ly=Math.round(ly/k)*k; const lz=LV[2]*t[0]+LV[6]*t[1]+LV[10]*t[2]; R.LS=mMul(mOrtho(lx-ext,lx+ext,ly-ext,ly+ext,-lz+10,-lz+90),LV); }
function toScreen(x,y,z){ const m=R.VP; const a=m[0]*x+m[4]*y+m[8]*z+m[12],b=m[1]*x+m[5]*y+m[9]*z+m[13]; return [(a*.5+.5)*R.cv.clientWidth,(.5-b*.5)*R.cv.clientHeight]; }
function toGround(px,py){ const nx=px/R.cv.clientWidth*2-1,ny=1-py/R.cv.clientHeight*2,c=R.cam,vh=c.vh,vw=R.vw; const r=R.rgt,u=R.up,x=c.x+r[0]*nx*vw/2+u[0]*ny*vh/2,y=c.y+u[1]*ny*vh/2,z=c.z+r[2]*nx*vw/2+u[2]*ny*vh/2; const t=-y/-R.eye[1]; return [x-R.eye[0]*y/R.eye[1],z-R.eye[2]*y/R.eye[1]]; }
function onView(x,z,r=2){ const p=toScreen(x,0,z),m=r/R.cam.vh*R.cv.clientHeight; return p[0]>-m&&p[0]<R.cv.clientWidth+m&&p[1]>-m&&p[1]<R.cv.clientHeight+m*1.6; }

/* ---- mesh upload ---- */
function meshGL(m){ const g=R.gl,v=g.createVertexArray(); g.bindVertexArray(v); const b=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,m.buf,g.STATIC_DRAW); const S=36; g.enableVertexAttribArray(0); g.vertexAttribPointer(0,3,g.FLOAT,false,S,0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1,4,g.BYTE,true,S,12); g.enableVertexAttribArray(2); g.vertexAttribPointer(2,4,g.BYTE,true,S,16); g.enableVertexAttribArray(3); g.vertexAttribPointer(3,4,g.UNSIGNED_BYTE,true,S,20); g.enableVertexAttribArray(4); g.vertexAttribPointer(4,4,g.UNSIGNED_BYTE,true,S,24); g.enableVertexAttribArray(5); g.vertexAttribIPointer(5,4,g.UNSIGNED_BYTE,S,28); g.enableVertexAttribArray(6); g.vertexAttribPointer(6,2,g.UNSIGNED_SHORT,true,S,32); const ib=g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER,m.idx,g.STATIC_DRAW); g.bindVertexArray(null); return {v,b,ib,n:m.idx.length,t:m.idx.BYTES_PER_ELEMENT===4?g.UNSIGNED_INT:g.UNSIGNED_SHORT,bb:m.bb}; }

/* ---- frame ---- */
function common(q,dep){ const g=R.gl,u=glDone(q).u; g.useProgram(q.p); if(u.uVP) g.uniformMatrix4fv(u.uVP,false,R.VP); if(u.uLS) g.uniformMatrix4fv(u.uLS,false,R.LS); if(u.uEye) g.uniform3fv(u.uEye,R.eye); const E=R.env; if(u.uSunD) g.uniform3fv(u.uSunD,E.sun); if(u.uSunC) g.uniform3fv(u.uSunC,E.sunC); if(u.uSky) g.uniform3fv(u.uSky,E.sky); if(u.uGnd) g.uniform3fv(u.uGnd,E.gnd); if(u.uFogC) g.uniform3fv(u.uFogC,E.fog); if(u.uT) g.uniform1f(u.uT,R.time); if(u.uDark) g.uniform1f(u.uDark,R.dark);
 if(u.uPL){ g.uniform4fv(u.uPL,R.pl); g.uniform3fv(u.uPC,R.pc); } if(u.uFoc) g.uniform4f(u.uFoc,R.focus[0],R.focus[1]+.9,R.focus[2],1.9);
 if(u.uN) g.uniform1i(u.uN,0); if(u.uSh) g.uniform1i(u.uSh,1); if(u.uFace) g.uniform1i(u.uFace,2); if(u.uG) g.uniform1i(u.uG,3); if(u.uG2) g.uniform1i(u.uG2,4); if(u.uAt) g.uniform1i(u.uAt,5); return u; }
const mdraw=m=>{ const g=R.gl; g.bindVertexArray(m.v); g.drawElements(g.TRIANGLES,m.n,m.t,0); R.stats.draw++; R.stats.tri+=m.n/3; };
// scene: {ground:[mesh], stat:[mesh], chars:[{mesh,B(Float32Array NB*12),tint,glow,ghost,blink,out}], fx(): fills buffers}
function render(S){ const g=R.gl; R.stats.draw=R.stats.tri=0; glSize(); camUpd();
 R.pl=new Float32Array(24); R.pc=new Float32Array(18); const cx=R.cam.x,cz=R.cam.z; R.lights.sort((a,b)=>(b.p||0)-(a.p||0)||((a.x-cx)**2+(a.z-cz)**2)-((b.x-cx)**2+(b.z-cz)**2)); R.lights.slice(0,6).forEach((l,i)=>{ R.pl.set([l.x,l.y,l.z,l.r],i*4); R.pc.set([l.c[0]*l.i,l.c[1]*l.i,l.c[2]*l.i],i*3); });
 g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,R.tN); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D,R.tFace); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D,R.tG); g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D,R.tG2); g.activeTexture(g.TEXTURE5); g.bindTexture(g.TEXTURE_2D,R.tAt); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,null);
 // shadows
 g.bindFramebuffer(g.FRAMEBUFFER,R.fSh); g.viewport(0,0,R.shs,R.shs); g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5,3); g.disable(g.CULL_FACE);
 common(R.P.sStat); for(const m of S.stat) mdraw(m); let u=common(R.P.sSkin); for(const c of S.chars){ if(c.ghost>.6||c.nosh) continue; g.uniform4fv(u.uB,c.B); mdraw(c.mesh); } g.disable(g.POLYGON_OFFSET_FILL);
 // colour
 g.bindFramebuffer(g.FRAMEBUFFER,R.fMS); g.viewport(0,0,R.w,R.h); g.bindTexture(g.TEXTURE_2D,R.tSh); const E=R.env; const dk=1-R.dark*.78; g.clearColor(E.fog[0]*dk,E.fog[1]*dk,E.fog[2]*dk,1); g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 if(S.ground.length){ u=common(R.P.ter); g.uniform3fv(u.uCa,E.ca); g.uniform3fv(u.uCb,E.cb); g.uniform3fv(u.uCr,E.cr); g.uniform3fv(u.uCg,E.cg); for(const m of S.ground) mdraw(m); }
 u=common(R.P.stat); g.uniform4f(u.uTint,1,1,1,.35); g.uniform4f(u.uGlow,0,0,0,0); g.uniform1f(u.uGhost,0); for(const m of S.stat) mdraw(m);
 u=common(R.P.skin); const gh=[]; for(const c of S.chars){ if(c.ghost>0){ gh.push(c); continue; } g.uniform4fv(u.uB,c.B); g.uniform4fv(u.uTint,c.tint||[1,1,1,1]); g.uniform4fv(u.uGlow,c.glow||[0,0,0,0]); g.uniform1f(u.uGhost,0); g.uniform1f(u.uBlink,c.blink?1:0); mdraw(c.mesh); }
 if(R.q>0){ const wo=1.35*R.cam.vh/R.cv.clientHeight; u=common(R.P.oSkin); g.enable(g.CULL_FACE); g.cullFace(g.FRONT); for(const c of S.chars){ if(c.ghost>0||c.noout) continue; g.uniform4fv(u.uB,c.B); g.uniform1f(u.uOut,wo*(c.out||1)); g.uniform4fv(u.uGlow,c.glow||[0,0,0,0]); mdraw(c.mesh); } g.disable(g.CULL_FACE); }
 g.enable(g.BLEND); g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 if(gh.length){ u=common(R.P.skin); for(const c of gh){ g.uniform4fv(u.uB,c.B); g.uniform4fv(u.uTint,c.tint||[1,1,1,1]); g.uniform4fv(u.uGlow,c.glow||[.5,.5,1,.5]); g.uniform1f(u.uGhost,c.ghost); g.uniform1f(u.uBlink,0); mdraw(c.mesh); } }
 g.depthMask(false); R.fxN=0; S.fx&&S.fx(); if(R.fxN){ common(R.P.fx); g.bindVertexArray(R.fxV); g.bindBuffer(g.ARRAY_BUFFER,R.fxB); g.bufferSubData(g.ARRAY_BUFFER,0,R.fxF,0,R.fxN*28); g.drawElements(g.TRIANGLES,R.fxN*6,g.UNSIGNED_SHORT,0); R.stats.draw++; } g.depthMask(true); g.disable(g.BLEND);
 g.bindFramebuffer(g.READ_FRAMEBUFFER,R.fMS); g.bindFramebuffer(g.DRAW_FRAMEBUFFER,R.rt.f); g.blitFramebuffer(0,0,R.w,R.h,0,0,R.w,R.h,g.COLOR_BUFFER_BIT,g.NEAREST); g.disable(g.DEPTH_TEST); g.bindVertexArray(R.vao0);
 const pass=(q,src,dst,px,py)=>{ g.useProgram(glDone(q).p); g.bindFramebuffer(g.FRAMEBUFFER,dst.f); g.viewport(0,0,dst.w,dst.h); g.activeTexture(g.TEXTURE6); g.bindTexture(g.TEXTURE_2D,src.t); g.uniform1i(q.u.uA,6); g.uniform2f(q.u.uP,px,py); g.drawArrays(g.TRIANGLES,0,3); };
 pass(R.P.br,R.rt,R.b1,2/R.w,2/R.h); pass(R.P.bl,R.b1,R.b1b,1/R.b1.w,0); pass(R.P.bl,R.b1b,R.b1,0,1/R.b1.h); pass(R.P.bl,R.b1,R.b2,1/R.b1.w*2,0); pass(R.P.bl,R.b2,R.b2b,1/R.b2.w,0); pass(R.P.bl,R.b2b,R.b2,0,1/R.b2.h); pass(R.P.bl,R.b2,R.b2b,2/R.b2.w,0); pass(R.P.bl,R.b2b,R.b2,0,2/R.b2.h);
 const q=glDone(R.P.co),v=q.u; g.useProgram(q.p); g.bindFramebuffer(g.FRAMEBUFFER,null); g.viewport(0,0,R.w,R.h); [[R.rt,6,v.uA],[R.b1,7,v.uBl],[R.b2,8,v.uB2]].forEach(([t,i,l])=>{ g.activeTexture(g.TEXTURE0+i); g.bindTexture(g.TEXTURE_2D,t.t); g.uniform1i(l,i); }); g.uniform1i(v.uN,0); g.uniform3fv(v.uShC,E.shC); g.uniform3fv(v.uHiC,E.hiC); g.uniform3fv(v.uRay,E.ray); g.uniform4f(v.uP,E.rayK*(1-R.dark),E.exp||1,E.sat||1,0); g.uniform1f(v.uT,R.time); g.uniform2f(v.uAsp,R.w/R.h,1); const fk=R.flash; g.uniform3f(v.uFl,R.flashC[0]*fk,R.flashC[1]*fk,R.flashC[2]*fk); g.drawArrays(g.TRIANGLES,0,3); g.activeTexture(g.TEXTURE0); }

/* ---- fx quads ---- */
function fxV(o,x,y,z,u,v,c32,x32){ const F=R.fxF; F[o]=x;F[o+1]=y;F[o+2]=z;F[o+3]=u;F[o+4]=v; R.fxI[o+5]=c32; R.fxI[o+6]=x32; }
const pack=(r,g,b,a)=>((clamp(r,0,1)*255|0)|(clamp(g,0,1)*255|0)<<8|(clamp(b,0,1)*255|0)<<16|(clamp(a,0,1)*255|0)<<24)>>>0;
function fxQuad(p,uv,c,x){ if(R.fxN>=R.fxMax) return; if(!R.fxI) R.fxI=new Uint32Array(R.fxF.buffer); const o=R.fxN*28; for(let i=0;i<4;i++) fxV(o+i*7,p[i*3],p[i*3+1],p[i*3+2],uv[i*2],uv[i*2+1],Array.isArray(c)?c[i]:c,x); R.fxN++; }
