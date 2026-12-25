// 紙・水彩・世界のシェーダー。一枚の絵を「紙の上の絵」から「入れる場所」へ連続して変える
const VS = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const FS_NOISE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
vec2 h2(vec2 p){ vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973)); a+=dot(a,a.yzx+33.33); return fract((a.xx+a.yz)*a.zy); }
float g(vec2 i,vec2 f,vec2 k,float per){ return dot(h2(mod(i+k,per)+per)*2.-1.,f-k); }
float pn(vec2 p,float per){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(g(i,f,vec2(0,0),per),g(i,f,vec2(1,0),per),u.x),mix(g(i,f,vec2(0,1),per),g(i,f,vec2(1,1),per),u.x),u.y); }
float fb(vec2 p,float per){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*pn(p*per,per); per*=2.; a*=.52; } return s*.95+.5; }
void main(){ o=vec4(fb(uv,4.),fb(uv+.37,9.),fb(uv+.61,40.),fb(uv+.13,22.)); }`;
const FS_PAGE = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D N,P,M,O,T; uniform float asp,t,S,rev,wd,txt,washB,washA,land,seed,dim,lit,snow; uniform int kind; uniform vec2 foc,ctr,look; uniform vec3 paperC,washC; uniform vec4 rip[8]; uniform vec3 ripC[8];
const vec3 INK=vec3(.235,.190,.165);
vec4 n(vec2 p){ return texture(N,p); }
float h1(vec2 p){ return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55); }
vec3 paper(vec2 p){ vec4 a=n(p*.5+seed),b=n(p*3.3+seed); vec3 c=paperC*(.985+.03*(a.r-.5)*2.+.018*(b.b-.5)*2.); return c; }
vec3 sample3(vec2 q,float lod){ return textureLod(P,q,lod).rgb; }
void main(){
  vec2 p=(uv-.5)*vec2(asp,1.); vec4 a=n(p*.6+seed*.7),b=n(p*2.1+.3); vec3 pap=paper(p),c=pap;
  if(kind>0){
    vec2 q=foc+vec2((p.x-ctr.x)/(S*1.5),-(p.y-ctr.y)/S); vec4 m=texture(M,q);
    for(int i=0;i<3;i++){ m=texture(M,q); vec2 q0=foc+vec2((p.x-ctr.x)/(S*1.5),-(p.y-ctr.y)/S); q=q0+(m.r-.35)*wd*(look*vec2(.050,.030)-(q0-foc)*.10); }
    float live=smoothstep(.15,.7,wd); vec2 e=vec2(0.); vec3 add=vec3(0.); float mul=1.;
    // さわった所：水なら輪、草木なら揺れ
    for(int i=0;i<8;i++){ if(rip[i].w<=0.) continue; vec2 d=(p-rip[i].xy); float ag=rip[i].z,wet=rip[i].w>1.5?1.:0.; vec2 dd=d*vec2(1.,mix(1.,2.3,wet)); float L=length(dd); float r=ag*.16; float ring=exp(-pow((L-r)/.016,2.))+.6*exp(-pow((L-r*.62)/.013,2.)); float fa=exp(-ag*1.7)*live;
      e+=wet*d/(L+.01)*ring*fa*.014; add+=wet*vec3(1.)*ring*fa*.30; float sw=(1.-wet)*exp(-L*L*70.)*fa; e+=vec2(sin(ag*17.)*.013,0.)*sw; add+=ripC[i]*exp(-L*L*150.)*fa*.38; }
    // 夜の森：葉と小川が、しずかにゆれる
    if(kind==2){ float s=m.b; e.x+=((n(q*2.2+vec2(t*.022,0.)).r-.5)*.009+sin(t*1.1+q.x*24.+q.y*9.)*.0009)*s; e+=(n(q*vec2(9.,5.)+vec2(-t*.13,-t*.08)).rg-.5)*.010*m.g; add+=vec3(.55,.70,1.)*smoothstep(.50,.78,n(vec2((q.x+q.y*.55)*1.7,.2+t*.008)).r)*(1.-smoothstep(.1,.8,q.y))*.10; add+=vec3(.7,.85,1.)*smoothstep(.40,.47,n(q*vec2(16.,11.)+vec2(-t*.11,t*.03)).b*n(q*9.+t*.05).r*1.7)*m.g*.25; }
    else if(kind==5){ e.x+=(sin(t*.7+q.x*7.+q.y*3.)*.007+sin(t*1.9+q.x*19.)*.0018)*m.b*smoothstep(.86,.42,q.y); vec2 md=(q-vec2(.667,.233))*vec2(1.5,1.); add+=vec3(1.,.93,.70)*exp(-dot(md,md)*26.)*(.20+.05*sin(t*.8)); }
    else if(kind==1){ add+=vec3(1.,.70,.32)*m.g*(.05+.05*sin(t*2.1)+.04*sin(t*5.3+1.)); vec2 md=(q-vec2(.714,.216))*vec2(1.5,1.); add+=vec3(1.,.93,.70)*exp(-dot(md,md)*26.)*(.10+.04*sin(t*.8)); }
    vec2 qq=q+e*live; float edge=min(min(q.x,1.-q.x)*1.5,min(q.y,1.-q.y));
    // 白紙に水彩がにじんで絵になる
    float R=length((p-ctr)/vec2(max(asp,.7),.9)); float f=R*.95+(a.r-.5)*1.05+(b.g-.5)*.35, rv=rev*2.0-.42; float on=smoothstep(rv+.02,rv-.16,f),wet=on*(1.-smoothstep(rv-.16,rv-.95,f)); 
    vec3 im=sample3(clamp(qq,.002,.998),wet*5.*(1.-step(.999,rev)));
    if(kind==5||kind==1){ vec2 g=q*vec2(66.,44.),id=floor(g); float hh=h1(id); if(hh>.955&&q.y<.52){ float dd=length(fract(g)-.3-.4*vec2(h1(id+3.),h1(id+7.))); add+=vec3(1.,.95,.8)*smoothstep(.10,.0,dd)*(.25+.75*pow(.5+.5*sin(t*(1.+hh*2.)+hh*90.),2.))*smoothstep(.10,.16,edge); }
    }
    // 部屋：火のゆらぎ、窓の雪、灯りを落としたときの青い暗がり
    if(kind==9){ if(m.g>.02){ vec2 fq=q; fq.x+=(n(vec2(q.x*3.,q.y*2.+t*.35)).r-.5)*.035*smoothstep(.73,.60,q.y); fq.y+=(n(vec2(q.x*4.+3.,q.y*2.+t*.5)).g-.5)*.05*smoothstep(.73,.60,q.y); im=mix(im,sample3(fq,0.),m.g); im*=1.+.10*sin(t*7.)*m.g*n(vec2(t*.3,.2)).r; }
      if(snow>.01&&m.b>.02) for(int i=0;i<2;i++){ float fi=float(i),sc=46.+fi*22.; vec2 g=q*vec2(1.5,1.)*sc; g.y-=t*(2.2-fi*.5); g.x+=sin(t*.5+floor(g.y)*1.7)*.35; vec2 id=floor(g); float hh=h1(id+fi*17.); vec2 d=fract(g)-.3-.4*vec2(h1(id+3.),h1(id+7.)); im=mix(im,vec3(.95,.97,1.),smoothstep(.20,.08,length(d))*step(.62,hh)*m.b*.85); } }
    // 絵の上に置いたもの（props.js）
    vec4 ov=texture(O,qq); im=im*(1.-ov.a)+ov.rgb;
    if(kind==9){ float fl=.86+.10*sin(t*6.3)*n(vec2(t*.4,.7)).r+.06*sin(t*11.); vec2 fd=(q-vec2(.805,.68))*vec2(1.5,1.); float fg=exp(-dot(fd,fd)*5.5)*fl; vec2 wd2=(q-vec2(.36,.62))*vec2(1.5,.9); float mg=exp(-dot(wd2,wd2)*4.2); vec3 nt=im*vec3(.26,.32,.60)*(1.+.75*mg)+im*vec3(1.05,.55,.24)*fg*.95; nt=mix(nt,im*.92,max(m.b*.8,m.g)*(1.-ov.a)); vec3 dy=im*(1.+.06*fg*vec3(1.,.6,.2)); im=mix(nt,dy,lit); }
    else im*=mix(vec3(.46,.52,.74),vec3(1.),lit);
    float pres=smoothstep(.03,.16,length(im-paperC)); im=(im+add*live*mix(.0,1.,pres))*mix(1.,mul,live*pres); vec3 ww=mix(im,im*im*(3.-2.*im),.10*wd);
    // 雪
    if(snow>.01&&kind!=9) for(int i=0;i<3;i++){ float fi=float(i),sc=11.+fi*8.; vec2 g=p*sc+look*vec2(.5,-.4)*(1.-fi*.3); g.y+=t*(.95-fi*.12); g.x+=sin(t*.35+floor(g.y)*2.1+fi)*.35+t*.05; vec2 id=floor(g); float hh=h1(id+fi*31.); vec2 d=fract(g)-.25-.5*vec2(h1(id+3.),h1(id+7.)); ww=mix(ww,vec3(.97,.98,1.),smoothstep(.11+.05*hh,.03,length(d))*step(1.-.42*snow,hh)*(.85-.18*fi)*live); }
    float inP=smoothstep(.0,.012,edge); c=mix(pap,mix(pap,ww,inP),on); c=mix(c,c*mix(vec3(1.),im,.55)*1.02,wet*.45); c*=1.-.10*exp(-pow((f-rv+.03)/.030,2.))*step(rev,.998)*step(.001,rev);
    if(kind==9) for(int i=0;i<9;i++){ float fi=float(i); vec2 mo=vec2(fract(sin(fi*12.9)*437.5)+sin(t*.17+fi*2.)*.05,fract(sin(fi*7.3)*917.3+t*(.010+.007*fract(fi*.37)))); mo=(mo-.5)*vec2(max(asp,1.),1.); float d=length(p-mo); c+=vec3(1.,.97,.80)*exp(-d*d*30000.)*.45*live*smoothstep(.05,.2,length(c-paperC))*(.5+.5*sin(t*1.1+fi*4.)); }
    // 下（横持ちでは右）は紙へもどり、文章の場所になる
    float w=land>.5?1.-uv.x:uv.y; w+=((n(vec2(land>.5?p.y:p.x,seed)*.55).r-.5)*.085+(n(vec2(land>.5?p.y:p.x,w)*1.9).g-.5)*.035)*washA; float wa=smoothstep(washB+.050,washB-.045,w)*washA; vec3 wcP=washC*(pap/paperC); { float nv=washC.r<.5?1.:0.; c=c*(1.-wa)*mix(1.,1.-wa,nv)+wcP*mix(wa,wa*sqrt(wa),nv); } c*=1.-.035*exp(-pow((w-washB-.030)/.012,2.))*washA*on*smoothstep(.05,.2,length(c-paperC));
  } else {
    // 紙のページ：さわると水彩がひとしずく落ちて、乾いて消える
    for(int i=0;i<8;i++){ if(rip[i].w<=0.) continue; float ag=rip[i].z; float L=length(p-rip[i].xy)+(b.r-.5)*.05+(a.g-.5)*.05; float r=.085*(1.-exp(-ag*3.)); float k=smoothstep(r,r-.012,L)*exp(-ag*.75); float ri=exp(-pow((L-r+.006)/.006,2.))*exp(-ag*.75); c*=mix(vec3(1.),ripC[i],k*.62+ri*.25); }
    c*=1.-.05*smoothstep(.55,1.1,length(p/vec2(max(asp,.6),1.)));
  }
  vec2 tu=vec2(uv.x,1.-uv.y); vec4 g=texture(T,tu),gb=textureLod(T,tu,2.5); vec4 gc=textureLod(T,tu,1.); float ob=gb.a>.05?gb.g/gb.a:gc.a>.03?gc.g/gc.a:g.a>.02?g.g/g.a:1.; float k=clamp((txt*1.05-ob)*16.,0.,1.); vec4 g2=textureLod(T,tu+(b.rg-.5)*.006*(1.-k),2.2*(1.-k)); float hh=g2.a>.004?g2.b/g2.a:0.; float dark=1.-smoothstep(.35,.6,dot(washC,vec3(.33))); vec3 ti=mix(INK,vec3(1.,.965,.87),dark);
  vec3 sp=hh<.12?ti:hh<.3?vec3(.20,.42,.66):hh<.5?vec3(.80,.38,.24):hh<.7?vec3(.78,.27,.47):hh<.88?vec3(.27,.52,.30):vec3(.47,.40,.36); if(hh>=.12) sp=mix(sp,sp*.45+.58,dark); c=mix(c,sp,g2.a*smoothstep(0.,.55,k));
  o=vec4(mix(paperC,c,dim),1.);
}`;
const FS_FINAL = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D A,Bp,N; uniform float asp,k,phi,t,stack,shut; uniform vec3 paperC;
vec3 back(vec2 q,float sh){ vec4 a=texture(N,q*.6+.4),b=texture(N,q*3.1); vec3 c=paperC*(.965+.05*(a.r-.5)*2.+.03*(b.b-.5)); vec3 gh=textureLod(A,q/vec2(asp,1.),0.).rgb; return c*(.90+.10*gh)*sh; }
bool in1(vec2 q){ return q.x>=0.&&q.x<=asp&&q.y>=0.&&q.y<=1.; }
void main(){ vec2 p=uv*vec2(asp,1.); vec3 c; vec3 ca=texture(A,uv).rgb; if(k<=.0005) c=ca; else {
    vec2 n=vec2(cos(phi),-sin(phi)); float R=mix(.035,.17,sin(min(k,1.)*3.14159))*min(1.,asp*1.25+.2); float c0=asp*cos(phi)+.001,c1=-sin(phi)-R*3.3; float s=dot(p,n)-mix(c0,c1,k);
    c=ca; if(s>0.){ c=texture(Bp,uv).rgb; float sd=max(s-R*.75,0.); c*=1.-vec3(.42,.46,.50)*exp(-sd*mix(26.,8.,smoothstep(0.,.3,k))); }
    if(s>=0.&&s<=R){ float th=asin(clamp(s/R,0.,.9995)); vec2 q1=p+(R*th-s)*n; if(in1(q1)){ c=texture(A,q1/vec2(asp,1.)).rgb*(1.-.32*pow(clamp(s/R,0.,1.),2.)); vec2 qe=p+(R*(3.14159-th)-s)*n; vec2 e=max(max(-qe,qe-vec2(asp,1.)),0.); c*=1.-vec3(.26,.28,.30)*exp(-length(e)*20.); } vec2 q2=p+(R*(3.14159-th)-s)*n; if(in1(q2)) c=back(q2,.66+.38*pow(max(cos(th),0.),.55)); }
    if(s<0.){ vec2 q=p+(3.14159*R-2.*s)*n; if(in1(q)) c=back(q,1.02-.06*smoothstep(0.,-.25,s)); else { vec2 e=max(max(-q,q-vec2(asp,1.)),0.); c*=1.-vec3(.26,.28,.30)*exp(-length(e)*20.); } } }
  float g=uv.x*asp; c*=1.-vec3(.30,.36,.42)*exp(-g*34.); float sw=(.010+.014*stack)*min(1.,asp*1.1),e=asp-g; if(e<sw){ float l=e/sw; float ln=texture(N,vec2(e*9.,uv.y*.23)).b; c=mix(vec3(.93,.87,.75),vec3(.72,.62,.48),pow(1.-l,2.))*(.92+.25*(ln-.5)*2.+.08*step(.5,fract(e*300.)))*smoothstep(1.02,.86,l); } else c*=1.-vec3(.20,.23,.26)*exp(-(e-sw)*90.);
  if(shut>0.){ float x=uv.x*asp; float ed=asp*(1.-shut*1.08); float d=x-ed; vec3 cv=vec3(.62,.36,.22)*(.90+.25*(texture(N,p*1.3).g-.5)*2.); cv*=.86+.20*smoothstep(0.,asp,d)+.10*exp(-abs(d-.006)*300.); cv*=1.-.30*exp(-pow((d-asp*.085)/.006,2.)); cv=mix(cv,vec3(1.,.88,.66),.55*smoothstep(.004,.002,abs(max(abs(d-asp*.56)-asp*.36,abs(uv.y-.5)-.43)))); c=mix(c*(1.-.35*exp(min(d,0.)*9.)),cv,step(0.,d)); }
  float gr=fract(sin(dot(gl_FragCoord.xy+fract(t)*91.,vec2(12.9898,78.233)))*43758.5453)-.5; o=vec4(c+gr*.012,1.); }`;
