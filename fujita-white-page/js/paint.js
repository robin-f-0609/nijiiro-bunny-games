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
uniform sampler2D N,P,M,K,Q,T; uniform float asp,t,S,rev,wd,txt,washB,washA,land,seed,dim,rain,light,nite,needle,rb,crease,storm,ppl,earth,dk,rubE; uniform int kind,win; uniform vec2 foc,ctr,look; uniform vec3 paperC,washC; uniform vec4 rip[8]; uniform vec3 ripC[8];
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
    if(kind==1){ float k=clamp((q.y-.318)/.5,0.,1.),g=m.g; e.x+=(n(vec2(q.x*1.6,q.y*5.+t*.03)).r-.5)*(.004+.012*k)*g; e.y+=sin(t*.75+q.x*8.+q.y*22.)*k*.0055*g; float sw=smoothstep(.55,.68,q.y)*(1.-smoothstep(.82,.93,q.y)); e.y-=(sin(t*.62+q.x*5.+n(vec2(q.x*1.2,.3)).r*5.)*.5+.5)*.024*sw;
      e.x+=sin(t*.05)*.010*(1.-smoothstep(.26,.318,q.y));
      float gx=exp(-pow((q.x-.57)/(.05+.17*k),2.)); float gl=n(vec2(q.x*7.,q.y*34./(1.+k*4.))+vec2(t*.030,-t*.05)).r*n(vec2(q.x*9.,q.y*40./(1.+k*4.))-vec2(t*.034,t*.02)).g; add+=vec3(1.,.98,.88)*smoothstep(.34,.42,gl)*g*(.16+gx*.60)*(1.-smoothstep(.50,.62,q.y)); }
    else if(kind==2){ float s=m.b; e.x+=((n(q*2.2+vec2(t*.030,0.)).r-.5)*.011+sin(t*1.5+q.x*24.+q.y*9.)*.0011)*s; e+=(n(q*vec2(9.,5.)+vec2(-t*.16,-t*.10)).rg-.5)*.012*m.g; float dp=n(q*1.5+vec2(t*.010,t*.006)).g; mul+=(smoothstep(.40,.70,dp)-.42)*.34*(1.-m.g*.5); float sh=n(vec2((q.x+q.y*.55)*1.7,.2+t*.008)).r; add+=vec3(1.,.95,.66)*smoothstep(.50,.78,sh)*(1.-smoothstep(.1,.8,q.y))*.30; add+=vec3(1.)*smoothstep(.40,.47,n(q*vec2(16.,11.)+vec2(-t*.13,t*.03)).b*n(q*9.+t*.05).r*1.7)*m.g*.4; }
    else if(kind==3){ e.x+=((n(q*2.2+vec2(t*(.05+.22*storm),0.)).r-.5)*(.010+.030*storm)+sin(t*(2.2+5.*storm)+q.x*24.)*(.0014+.0030*storm)-.006*storm)*m.b*(.4+rain); mul-=rain*.10; }
    else if(kind==5){ e.x+=(sin(t*.9+q.x*7.+q.y*3.)*.010+sin(t*2.3+q.x*19.)*.0025)*m.b*smoothstep(.86,.42,q.y); vec2 md=(q-vec2(.667,.233))*vec2(1.5,1.); add+=vec3(1.,.93,.70)*exp(-dot(md,md)*26.)*(.20+.05*sin(t*.8)); }
    vec2 qq=q+e*live; float edge=min(min(q.x,1.-q.x)*1.5,min(q.y,1.-q.y));
    // 白紙に水彩がにじんで絵になる
    float R=length((p-ctr)/vec2(max(asp,.7),.9)); float f=R*.95+(a.r-.5)*1.05+(b.g-.5)*.35, rv=rev*2.0-.42; float on=smoothstep(rv+.02,rv-.16,f),wet=on*(1.-smoothstep(rv-.16,rv-.95,f)); 
    vec3 im=sample3(clamp(qq,.002,.998),wet*5.*(1.-step(.999,rev)));
    if(kind==3&&light>0.) im=mix(im,im*vec3(1.10,1.06,.92)+vec3(.05,.045,.0),light);
    if(kind==4){ vec2 el=(q-vec2(.503,.69)); float r1=length(el/vec2(.445,.52)),r2=length(el/vec2(.335,.359)); float arch=smoothstep(1.05,.985,r1)*smoothstep(.93,1.0,r2)*step(q.y,.70); float an=1.-atan(-el.y*1.0,el.x*1.1)/3.14159; float hid=arch*(1.-smoothstep(an-.02,an+.10,rb*1.14-.06)); vec3 bl=sample3(vec2(.503,.69)+el*(.56+.10*r1),3.2); im=mix(im,bl,hid*.97); float gl=n(vec2(an*3.-t*.03,r1*1.5)).r; add+=im*arch*(1.-hid)*(smoothstep(.45,.75,gl)*.22); float fr=exp(-pow((an-(rb*1.14-.02))/.022,2.))*arch*step(.01,rb)*step(rb,.99); add+=vec3(1.,.97,.85)*fr*.17; }
    if(kind==5){ vec2 g=q*vec2(66.,44.),id=floor(g); float hh=h1(id); if(hh>.955&&q.y<.52){ float dd=length(fract(g)-.3-.4*vec2(h1(id+3.),h1(id+7.))); add+=vec3(1.,.95,.8)*smoothstep(.10,.0,dd)*(.25+.75*pow(.5+.5*sin(t*(1.+hh*2.)+hh*90.),2.))*smoothstep(.10,.16,edge); }
      if(ppl>0.) for(int i=0;i<7;i++){ float fi=float(i); vec2 lp=vec2(.40+fi*.047+.02*sin(fi*7.)+sin(t*.25+fi)*.003,.735+.012*sin(fi*3.)+ppl*.035+abs(sin(t*2.1+fi*1.7))*-.004*ppl); vec2 d=(q-lp)*vec2(1.5,1.)/(.55+ppl*.65); add+=vec3(1.,.70,.32)*(exp(-dot(d,d)*24000.)*1.2+exp(-dot(d,d)*1500.)*.42)*smoothstep(fi*.1,fi*.1+.35,ppl); } }
    if(kind==6){ vec2 wq=(q-vec2(.5,.3583))*vec2(1.5,1.)/.2333; float W=m.b; vec3 wc=vec3(.75,.88,.93); 
      if(win==0){ vec2 u=vec2(.56,.42)+wq*vec2(.17,.25)+look*.012; u.x+=(n(vec2(u.x*2.,u.y*5.+t*.04)).r-.5)*.010; wc=textureLod(Q,u,mix(4.2,.8,earth)).rgb; wc+=vec3(1.)*smoothstep(.36,.46,n(u*vec2(8.,30.)+t*.05).r*n(u*vec2(9.,26.)-t*.04).g)*.5*step(.318,u.y); }
      else if(win==1){ vec2 u=vec2(.63,.30)+wq*vec2(.16,.22)+look*.012; wc=textureLod(Q,u,1.).rgb; }
      else if(win==4){ float ez=clamp((earth-.40)/.60,0.,1.),al=ez*ez*(3.-2.*ez),z=mix(.26,1.15,al)+.10*earth; vec2 cc=mix(vec2(.507,.722),vec2(.60,.36),al); vec2 u=cc+wq*vec2(.16,.22)*z; wc=textureLod(Q,clamp(u,.05,.93),.8).rgb; for(int i=0;i<6;i++){ float fi=float(i); vec2 lp=vec2(.468+fi*.015+(fi>2.?.012:0.),.738+.004*sin(fi*5.)); vec2 d=(u-lp)*vec2(1.5,1.); wc+=vec3(1.,.72,.36)*(exp(-dot(d,d)*70000.)*1.1+exp(-dot(d,d)*5200.)*.40); } vec2 d=(u-vec2(.5075,.742))*vec2(1.5,1.); float ht=clamp((-.0050-d.y)/.0100,0.,1.); float hw=d.y<-.0050?.0074*pow(max(1.-ht*ht*ht,0.),.5):mix(.0080,.0106,clamp((d.y+.0050)/.0070,0.,1.)); float hat=smoothstep(.0012,.0,max(abs(d.x)-hw,max(-.0150-d.y,d.y-.0028))); float bd=smoothstep(.0014,.0,max(abs(d.x)-.0052-max(d.y,0.)*.22,abs(d.y-.012)-.0125)); wc=mix(wc,vec3(.07,.07,.13),max(hat,bd*smoothstep(.024,.004,d.y)*.92)); }
      // 月の上（5）と、月を飛び立つ（6）。earth=高さ ppl=生徒のわくわく
      else if(win>=5){ float e=win==6?earth:0.,ee=e*e*(3.-2.*e); wc=mix(vec3(.07,.09,.21),vec3(.17,.17,.36),n(wq*.22+.3).r); vec2 g=wq*8.+vec2(0.,ee*2.),id=floor(g); float hh=h1(id); wc+=vec3(1.,.96,.85)*step(.80,hh)*smoothstep(.12,.02,length(fract(g)-.5))*(.45+.45*sin(t*2.+hh*60.));
        vec2 d=wq-vec2(.10,-.22-ee*2.6); float r=.37+.012*ppl*sin(t*2.6),L=length(d)/r; if(L<1.06){ float ld=n(d/r*.20+vec2(.22+t*.0015,.4)).r,cl=n(d/r*.34+vec2(-t*.003,.1)).g; vec3 ec=mix(vec3(.22,.52,.84),vec3(.44,.72,.48),smoothstep(.50,.55,ld)); ec=mix(ec,vec3(.98),smoothstep(.54,.68,cl)*.88); ec*=1.10-.30*L*L; ec*=mix(1.,.66,smoothstep(-.1,1.1,dot(d/r,vec2(.62,.55)))); wc=mix(wc,ec,smoothstep(1.01,.97,L)); } wc+=vec3(.42,.70,1.)*exp(-max(L-1.,0.)*(6.-3.2*ppl))*smoothstep(.97,1.02,L)*(.34+.50*ppl);
        float R=exp(mix(1.65,-.62,ee)),top=mix(.42,-.40,ee); vec2 mc=vec2(mix(-.2,0.,ee),top+R),md=(wq-mc)/R; float an=atan(md.x,-md.y),hl=(n(vec2(an*R*.22+.1,.3)).r-.5)*.34/R*(1.-ee*.92),ML=length(md)-hl,aa=.010/R; float tx=n(md*R*.24).r*.55+n(md*.50+.2).g*.62; vec3 mo=mix(vec3(.97,.95,.89),vec3(.66,.66,.76),mix(smoothstep(.38,.82,tx),smoothstep(.50,.62,n(md*.085+vec2(.31,.62)).r+(tx-.55)*.10)*.62,smoothstep(.15,.8,ee))); for(int i=0;i<3;i++){ float cs=i==0?2.3:(i==1?5.2:13.),cw=i==0?ee:(i==1?1.-.55*ee:1.-smoothstep(.10,.55,ee)); vec2 sq=vec2(1.,mix(2.4,1.,ee)),cg=md*cs*sq+7.,ci=floor(cg); float h=h1(ci),cr=.13+.24*h1(ci+4.); vec2 cf=fract(cg)-.5-.22*(vec2(h,h1(ci+9.))-.5); float cd=length(cf)/cr; cw*=step(.35,h); mo*=1.-.15*cw*smoothstep(1.,.70,cd); mo+=.06*cw*exp(-pow((cd-1.02)/.13,2.)); } mo=mix(mo,mo*vec3(1.06,1.02,.90)+vec3(.07,.06,.02),ee); mo*=1.-.34*smoothstep(.50,1.,ML)*ee; mo*=1.-.22*smoothstep(-.4,.9,md.x)*ee;
        if(win==6){ float h0=(n(vec2(.045*R*.22+.1,.3)).r-.5)*.34/R*(1.-ee*.92); vec2 s=(md-vec2(.045,-.999-h0+.010+.026*ee))/.052; float b1=length(s+vec2(0.,.35))-.80,b2=max(abs(s.x)-1.9,abs(s.y+.22)-.48),b3=max(abs(s.x+1.42)-.25,abs(s.y+.85)-.95),sd=min(min(b1,b2),b3); float w=.03+.03/R; vec3 sc=mix(vec3(.96,.93,.88),vec3(.52,.60,.80),max(smoothstep(w,-w,max(b1,s.y+.72)),smoothstep(w,-w,max(b3,s.y+1.45)))); vec2 wf=vec2(fract(s.x*2.1)-.5,(s.y+.25)*2.); sc=mix(sc,vec3(1.,.82,.42),smoothstep(.26,.18,abs(wf.x))*smoothstep(.34,.24,abs(wf.y))*step(abs(s.x),1.78)); sc=mix(sc,vec3(.32,.28,.34),smoothstep(-.11,-.03,sd)*.75); wc=mix(wc,sc,smoothstep(w,-w,sd)); wc=mix(wc,mo,smoothstep(1.+aa,1.-aa,ML+.004*(1.-ee))); wc=mix(wc,vec3(.97,.95,.92),smoothstep(.30,.0,e)*smoothstep(.40,.72,n(wq*.55+vec2(t*.05,t*.22)).r)*smoothstep(-.5,.7,wq.y)*.85); }
        else wc=mix(wc,mo,smoothstep(1.+aa,1.-aa,ML)); }
      else { wc=mix(vec3(.10,.13,.30),vec3(.20,.20,.42),n(wq*.2+.3).r); vec2 g=wq*9.+vec2(0.,t*.25*step(win==2?0.:9.,1.)),id=floor(g); float hh=h1(id); wc+=vec3(1.,.96,.85)*step(.80,hh)*smoothstep(.13,.02,length(fract(g)-.5))*(.5+.5*sin(t*2.+hh*60.));
        if(win==2){ vec2 d=wq-vec2(.10,.12+(1.-earth)*.25); float r=mix(.10,1.05,earth),L=length(d)/r; if(L<1.){ float ld=n(d/r*.23+vec2(.2+t*.002,.4)).r,cl=n(d/r*.35+vec2(-t*.003,.1)).g; vec3 ec=mix(vec3(.30,.60,.86),vec3(.47,.74,.52),smoothstep(.50,.56,ld)); ec=mix(ec,vec3(.98),smoothstep(.54,.68,cl)*.85); wc=ec*(1.08-.35*L*L); } wc+=vec3(.55,.78,1.)*exp(-pow(max(L-1.,0.)*7.,1.))*step(1.,L)*.45; }
        if(win==3){ float hz=.25+.05*sin(wq.x*4.)+.03*sin(wq.x*11.); vec2 d=wq-vec2(-.35,-.42); if(length(d)<.17){ float ld=n(d*1.3+.4).r; wc=mix(vec3(.36,.62,.88),vec3(.55,.76,.55),smoothstep(.5,.56,ld)); } wc=mix(wc,mix(vec3(.93,.91,.84),vec3(.72,.70,.74),smoothstep(.1,.7,n(vec2(wq.x*.5,wq.y*1.4)).r)),smoothstep(hz-.012,hz+.012,wq.y)); } }
      float rr=length(wq); wc*=1.-.22*smoothstep(.72,1.,rr); wc+=vec3(1.)*.16*smoothstep(.03,.0,abs(dot(wq,normalize(vec2(1.,.75)))+.45))*smoothstep(1.,.6,rr); float spill=exp(-max(rr-1.05,0.)*2.4); im*=mix(vec3(1.),vec3(.56,.58,.80),nite); im+=nite*vec3(.20,.20,.26)*spill*(1.-W); im+=(1.-nite)*vec3(.03,.05,.06)*spill;
      vec2 dp=(q-vec2(.5,.8417))*vec2(1.5,1.); float dial=smoothstep(.166,.160,length((q-vec2(.5,.8208))*vec2(1.5,1.))); im=mix(im,im+vec3(.34,.30,.20)*nite,dial); float an=3.14159*(1.-needle*.5); vec2 nd=vec2(cos(an),-sin(an)); float al=dot(dp,nd),pe=abs(dot(dp,vec2(-nd.y,nd.x))); float ne=smoothstep(.0050,.0030,pe+max(al-.03,0.)*.022)*step(-.018,al)*step(al,.105); float hb=smoothstep(.0145,.012,length(dp)); im=mix(im,vec3(.72,.24,.18),max(ne,0.)); im=mix(im,vec3(.36,.25,.19),hb);
      im=mix(im,wc,W); }
    // 絵の上の書きこみ（えんぴつ）
    vec4 k=texture(K,qq); if(k.a>.004){ vec3 kc=k.rgb/k.a; float ord=smoothstep(kc.g-.02,kc.g+.05,dk*1.06); float wh=kc.b; vec3 col=mix(mix(vec3(.10,.30,.14),vec3(1.,.985,.93),wh),mix(INK,vec3(.15,.33,.60),wh),kc.r); im=mix(im,mix(im*.25+col*.75,col,wh),k.a*ord*.92); }
    float pres=smoothstep(.03,.16,length(im-paperC)); im=(im+add*live*mix(.0,1.,pres))*mix(1.,mul,live*pres); vec3 ww=mix(im,im*im*(3.-2.*im),.10*wd); ww*=1.-.10*crease*smoothstep(.0045,.0,min(abs(q.x-.335),abs(q.x-.668))); ww+=.05*crease*smoothstep(.010,.0,min(abs(q.x-.341),abs(q.x-.674)));
    if(kind==3&&storm>.01){ float cl=n(vec2(q.x*.8-t*.045,q.y*1.5)).r*.65+n(vec2(q.x*2.-t*.09,q.y*3.)).g*.45; ww*=mix(vec3(1.),vec3(.60,.66,.80),storm*.80*live); ww=mix(ww,mix(vec3(.24,.28,.38),vec3(.52,.56,.66),smoothstep(.40,.72,cl)),storm*live*(1.-smoothstep(.10,.44,q.y))*.72*(1.-m.b*.75)); }
    // 雨
    if(kind==3&&rain>.01){ for(int i=0;i<3;i++){ float fi=float(i),sc=13.+fi*9.; vec2 g=vec2(p.x-p.y*(.62*storm-.12*(1.-storm)),p.y)*vec2(sc,sc*.13); g.y+=t*(2.6-fi*.45)*(1.+.55*step(.5,storm))+h1(vec2(floor(g.x),fi))*9.; vec2 id=floor(g),fr=fract(g); float hh=h1(id+fi*31.); float ln=smoothstep(.10,.0,abs(fr.x-.5))*smoothstep(0.,.25,fr.y)*smoothstep(.75,.35,fr.y)*step(1.-rain*.62,hh); ww=mix(ww,vec3(.93,.96,.99),ln*(.50-fi*.10)*live); }
      vec2 g=vec2(q.x*30.,q.y*48.),id=floor(g); float hh=h1(id),ph=fract(t*(.7+hh*.5)+hh*7.); vec2 d=(fract(g)-.5)*vec2(1.,1.6); float rg=smoothstep(.07,.0,abs(length(d)-ph*.42))*(1.-ph)*step(1.-rain*.6,h1(id+floor(t*(.7+hh*.5)+hh*7.)))*step(.66,q.y); ww+=vec3(.5)*rg*live; }
    if(kind==3&&light>0.){ float sh=n(vec2((q.x+q.y*.5)*1.4,.7+t*.01)).r; ww+=vec3(1.,.93,.70)*smoothstep(.46,.76,sh)*light*.30*(1.-q.y*.7); }
    float inP=smoothstep(.0,.012,edge); c=mix(pap,mix(pap,ww,inP),on); c=mix(c,c*mix(vec3(1.),im,.55)*1.02,wet*.45); c*=1.-.10*exp(-pow((f-rv+.03)/.030,2.))*step(rev,.998)*step(.001,rev);
    if(kind==2||kind==4||kind==7) for(int i=0;i<12;i++){ float fi=float(i); vec2 mo=vec2(fract(sin(fi*12.9)*437.5)+sin(t*.17+fi*2.)*.05,fract(sin(fi*7.3)*917.3+t*(.010+.007*fract(fi*.37)))); mo=(mo-.5)*vec2(max(asp,1.),1.); float d=length(p-mo); c+=vec3(1.,.97,.80)*exp(-d*d*30000.)*.75*live*smoothstep(.05,.2,length(c-paperC))*(.5+.5*sin(t*1.1+fi*4.)); }
    // 下（横持ちでは右）は紙へもどり、文章の場所になる
    float w=land>.5?1.-uv.x:uv.y; w+=((n(vec2(land>.5?p.y:p.x,seed)*.55).r-.5)*.085+(n(vec2(land>.5?p.y:p.x,w)*1.9).g-.5)*.035)*washA; float wa=smoothstep(washB+.050,washB-.045,w)*washA; vec3 wcP=washC*(pap/paperC); c=mix(c,wcP,wa); c*=1.-.035*exp(-pow((w-washB-.030)/.012,2.))*washA*on*smoothstep(.05,.2,length(c-paperC));
  } else {
    // 紙のページ：さわると水彩がひとしずく落ちて、乾いて消える
    for(int i=0;i<8;i++){ if(rip[i].w<=0.) continue; float ag=rip[i].z; float L=length(p-rip[i].xy)+(b.r-.5)*.05+(a.g-.5)*.05; float r=.085*(1.-exp(-ag*3.)); float k=smoothstep(r,r-.012,L)*exp(-ag*.75); float ri=exp(-pow((L-r+.006)/.006,2.))*exp(-ag*.75); c*=mix(vec3(1.),ripC[i],k*.62+ri*.25); }
    c*=1.-.05*smoothstep(.55,1.1,length(p/vec2(max(asp,.6),1.)));
  }
  vec2 tu=vec2(uv.x,1.-uv.y); vec4 g=texture(T,tu),gb=textureLod(T,tu,2.5); float ob=gb.a>.004?gb.g/gb.a:1.; float k=clamp((txt*1.05-ob)*16.,0.,1.); vec4 g2=textureLod(T,tu+(b.rg-.5)*.006*(1.-k),2.2*(1.-k)); float hh=g2.a>.004?g2.b/g2.a:0.; float dark=1.-smoothstep(.35,.6,dot(washC,vec3(.33))); vec3 ti=mix(INK,vec3(1.,.965,.87),dark);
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
