/* The stage: one dune field, one sun, one cloud of grains that becomes each thing in turn. WebGL 1, no library.
   Stage.start(canvas, {base, rtl, calm}) ; the page tells it where the scroll is with stage.to(place). */
(() => {
  const V = {
    add: (a, b) => a.map((v, i) => v + b[i]), sub: (a, b) => a.map((v, i) => v - b[i]), mul: (a, k) => a.map(v => v * k), dot: (a, b) => a.reduce((s, v, i) => s + v * b[i], 0),
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor: a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, mix: (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
  };
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255), D = Math.PI / 180, dir = (az, el) => [Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), Math.cos(az * D) * Math.cos(el * D)];
  const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const GAP = 80, BIG = -560;

  /* one line = one hour. cam: [target x,y,z, distance, azimuth, elevation, drift of the azimuth]; at: where the subject sits on the screen (-1..1). p = upright phone, l = wide screen */
  const S = [
    { form: 'caravan', off: [0, 0, -6.4], walk: 2.6, sun: [212, 23], disc: 0, top: '#ff9d86', hor: '#ffd9b8', lit: '#ffb184', shade: '#7a3f86', amb: [.42, .27, .5], glow: [1.05, .82, .62], p: { cam: [0, 0, -.7, 25.2, 0, 57, 3], at: [0, .325], fov: 50 }, l: { cam: [0, 0, 0, 24, 0, 52, 4], at: [0, .13], fov: 40 } },
    { form: 'souk', off: [0, 0, 0], walk: 0, sun: [42, 34], disc: 0, top: '#0a3fa6', hor: '#3682cc', lit: '#ffd596', shade: '#b97a5a', amb: [.44, .52, .82], glow: [.72, .62, .4], p: { cam: [0, 2.6, 0, 23, -9, 5, 9], at: [0, -.3], sink: -.62, fov: 50 }, l: { cam: [0, 3, 0, 25, -10, 6, 10], at: [.3, -.52], sink: -.2, fov: 40 } },
    { form: 'porter', off: [0, 0, 0], walk: 4.6, sun: [58, 42], disc: 0, top: '#ffb400', hor: '#ffdf66', lit: '#ffe08a', shade: '#e0762a', amb: [.46, .36, .4], glow: [.72, .68, .6], p: { cam: [0, .95, 0, 5.6, 22, 7, -14], at: [0, -.36], fov: 50 }, l: { cam: [0, .95, 0, 5.2, 26, 7, -16], at: [.42, -.12], fov: 40 } },
    { form: 'bike', off: [0, 0, 0], walk: 3.4, sun: [62, 46], disc: 0, top: '#ffa61a', hor: '#ffd474', lit: '#ffdc8c', shade: '#dc6c2c', amb: [.46, .36, .42], glow: [.72, .68, .6], p: { cam: [0, .85, 0, 5.4, -20, 8, 16], at: [0, -.36], fov: 50 }, l: { cam: [0, .9, 0, 4.7, -24, 8, 16], at: [.42, -.12], fov: 40 } },
    { form: 'moped', off: [0, 0, 0], walk: 0, sun: [70, 48], disc: 0, top: '#ff9430', hor: '#ffcb88', lit: '#ffd48e', shade: '#d0602f', amb: [.46, .36, .44], glow: [.72, .68, .58], p: { cam: [0, .85, 0, 5.8, 26, 9, -16], at: [0, -.36], fov: 50 }, l: { cam: [0, .85, 0, 4.9, 28, 8, -18], at: [.42, -.12], fov: 40 } },
    { form: 'car', off: [0, 0, 0], walk: 0, sun: [74, 40], disc: 0, top: '#ff7f45', hor: '#ffbf8c', lit: '#ffca90', shade: '#c25f3c', amb: [.44, .34, .46], glow: [.74, .68, .54], p: { cam: [0, .9, 0, 11.6, -32, 9, 20], at: [0, -.32], fov: 50 }, l: { cam: [0, .95, 0, 8.6, -34, 9, 22], at: [.38, -.14], fov: 40 } },
    { form: 'gazelles', off: [0, 0, 0], walk: 8.5, bob: .3, sun: [152, 13], disc: 1, discAt: [186, 9], top: '#f2543d', hor: '#ffbf7a', lit: '#ffc27e', shade: '#cb6850', amb: [.66, .36, .42], glow: [.95, .7, .45], p: { cam: [0, 1, 0, 14.5, 6, 6, -12], at: [0, -.16], sink: .36, fov: 50 }, l: { cam: [0, 1.1, 0, 12, 8, 5, -14], at: [-.4, -.46], fov: 40 } },
    { form: 'slide', off: [0, 0, 0], walk: 0, noflip: 1, sun: [80, 15], disc: 1, discAt: [205, 7], top: '#d8285a', hor: '#ff7a4e', lit: '#ff7a45', shade: '#4b1450', amb: [.46, .2, .42], glow: [.95, .55, .36], p: { cam: [.6, .2, 0, 11, 16, 14, 8], at: [0, -.2], fov: 50 }, l: { cam: [1, .2, 0, 13, 20, 12, 10], at: [.34, -.34], fov: 40 } },
    { form: 'page', off: [0, 2.2, -10], walk: 0, noflip: 1, emit: 1, sun: [150, 30], disc: 0, stars: 1, top: '#07093a', hor: '#2f3ca0', lit: '#3340a8', shade: '#0b0d45', amb: [.3, .3, .6], glow: [.5, .55, .8], p: { cam: [0, 4.4, -8, 23.5, 0, -7, 0], at: [0, .33], fov: 50 }, l: { cam: [0, 4.6, -8, 16.5, 0, -9, 0], at: [-.36, .06], fov: 40 } },
    { form: 'caravan', off: [0, 0, 0], walk: 2.6, sun: [168, 10], disc: 1, discAt: [176, 6], top: '#0f9aa0', hor: '#fff0c4', lit: '#ffe0ac', shade: '#62b8b4', amb: [.2, .36, .46], glow: [.9, .72, .5], p: { cam: [0, 1.6, 0, 18, 0, 6, 4], at: [0, .5], fov: 50 }, l: { cam: [0, 2, 0, 19, 0, 6, 6], at: [0, .5], fov: 40 } }
  ];
  S.forEach((s, i) => { s.z = -GAP * i; for (const k of ['top', 'hor', 'lit', 'shade']) s[k] = hex(s[k]); });

  const crest = z => 5 * Math.sin(z * .09) - 3, bigJ = (x, z) => { const l = z - BIG; if (Math.abs(l) > 110) return 0; const s = x - crest(l), e = Math.exp(-(l * l) / 1600); return 11 * e * (s < 0 ? Math.pow(Math.max(0, 1 + s / 40), 1.3) : Math.max(0, 1 - s / 19)); };
  const ridge = u => { u -= Math.floor(u); if (u < .68) { const s = u / .68; return s * s * (1.6 - .6 * s); } const s = (u - .68) / .32; return (1 - s) * (1 - s) * .35 + (1 - s) * .65; }, m80 = v => { v = (v + 40) % 80; return (v < 0 ? v + 80 : v) - 40; };
  const ground = (x, z) => { const k = 2 * Math.PI / 80, a = x * k, b = z * k, w = Math.sin(a + 1.3) * .35 + Math.sin(b * 2 + a + .6) * .22 + Math.sin(a * 3 - b) * .08; return (ridge((x + z * 2) / 80 + w * .55) * (.65 + .35 * Math.sin(a * 2 - b + 2)) * 6 + ridge((5 * z - x) / 80 + w * .9 + .3) * (.5 + .5 * Math.sin(a * 2 + b)) * 1.3) * smooth(8, 31, Math.hypot(m80(x) * .8, m80(z) - 9 * Math.cos(m80(z) * Math.PI / 80))) + bigJ(x, z); };

  const LAND = `
const float TAU=6.2831853;
float ridge(float u){u=fract(u);if(u<.68){float s=u/.68;return s*s*(1.6-.6*s);}float s=(u-.68)/.32;return (1.-s)*(1.-s)*.35+(1.-s)*.65;}
float land(vec2 p){vec2 q=p*(TAU/80.);float w=sin(q.x+1.3)*.35+sin(q.y*2.+q.x+.6)*.22+sin(q.x*3.-q.y)*.08;
 float g=ridge((p.x+p.y*2.)/80.+w*.55)*(.65+.35*sin(q.x*2.-q.y+2.));float m=ridge((5.*p.y-p.x)/80.+w*.9+.3)*(.5+.5*sin(q.x*2.+q.y));
 vec2 s=mod(p+40.,80.)-40.;s.x*=.8;s.y-=9.*cos(s.y*TAU/160.);return (g*6.+m*1.3)*smoothstep(8.,31.,length(s));}
float big(vec2 p){float l=p.y+560.;if(abs(l)>110.)return 0.;float s=p.x-(5.*sin(l*.09)-3.),e=exp(-l*l/1600.);return 11.*e*(s<0.?pow(max(0.,1.+s/40.),1.3):max(0.,1.-s/19.));}
`;
  const SKY_V = `attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,1.,1.);}`;
  const BAKE_F = `precision highp float;varying vec2 v;uniform float uK;${LAND}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(mod(i,64.),vec2(127.1,311.7)),dot(mod(i+vec2(1,0),64.),vec2(127.1,311.7)),dot(mod(i+vec2(0,1),64.),vec2(127.1,311.7)),dot(mod(i+1.,64.),vec2(127.1,311.7))))*43758.5);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float rip(vec2 u){float w=sin(u.x*TAU)*.16+sin(u.x*TAU*2.+u.y*TAU)*.09+(n1(u*8.)-.5)*.0;float a=ridge(u.y*7.+w*2.2+sin((u.x*3.-u.y)*TAU)*.09);float b=.55+.45*sin(TAU*(u.x-u.y)+1.);return a*b;}
void main(){vec2 u=v*.5+.5;if(uK<.5){vec2 p=u*80.;float e=.07,h=land(p);vec2 d=vec2(land(p+vec2(e,0))-h,land(p+vec2(0,e))-h)/e;vec3 n=normalize(vec3(-d.x,1.,-d.y));gl_FragColor=vec4(n.x*.5+.5,n.z*.5+.5,clamp(h/8.,0.,1.),1.);}
 else{float e=1./256.,h=rip(u);vec2 d=vec2(rip(u+vec2(e,0))-h,rip(u+vec2(0,e))-h)*4.;gl_FragColor=vec4(clamp(-d*.5+.5,0.,1.),fract(sin(dot(floor(u*256.),vec2(12.98,78.23)))*43758.5),1.);}}`;
  const SKY_F = `precision highp float;varying vec2 v;uniform vec3 uR,uU,uF,uTop,uHor,uDisc,uGlow;uniform vec4 uP;uniform float uDiscK,uNight,uT;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 d=normalize(uF+uR*((v.x-uP.z)*uP.x)+uU*((v.y-uP.w)*uP.y));float e=max(0.,d.y);vec3 c=mix(uHor,uTop,pow(smoothstep(0.,.72,e),.62));
 float s=dot(d,uDisc),r=acos(clamp(s,-1.,1.));c+=(uHor*.5+.2)*exp(-r*3.4)*.55*uDiscK;c=mix(c,mix(uHor,vec3(1.,.97,.86),.82),(1.-smoothstep(.118,.121,r))*uDiscK);
 if(uNight>.01){vec2 g=vec2(atan(d.x,-d.z)*26.,asin(d.y)*26.),i=floor(g),f=fract(g)-.5;float k=h2(i);vec2 o=vec2(h2(i+7.),h2(i+13.))-.5;float z=length(f-o*.7);c+=vec3(1.,.95,.85)*uNight*step(.62,k)*smoothstep(.07,.0,z)*(.45+.55*sin(uT*1.3+k*60.))*k;}
 c+=(h2(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(c,1.);}`;
  const LAND_V = `precision highp float;attribute vec2 a;uniform mat4 uM;uniform vec3 uCam;uniform vec4 uG;uniform float uFan;varying vec3 w;${LAND}
void main(){float d=uG.z+190.*a.y*a.y*a.y+a.y*24.;vec2 f=uG.xy,r=vec2(-f.y,f.x);vec2 p=uCam.xz+f*d+r*a.x*(uG.w+max(0.,d)*uFan);float q=max(0.,d-6.)*.02;/* far crests are rounded, or they show teeth */float h=land(p);h=q>0.?(h+land(p+r*q)+land(p-r*q)+land(p+f*q)+land(p-f*q))*.2:h;w=vec3(p.x,h+big(p),p.y);gl_Position=uM*vec4(w,1.);}`;
  const LAND_F = `precision highp float;varying vec3 w;uniform sampler2D uN,uRip,uName;uniform vec3 uCam,uS,uLit,uShade,uHor;uniform vec4 uBox;uniform float uRel,uFogK,uNight;${LAND}
float nm(vec2 u){vec2 k=step(vec2(0.),u)*step(u,vec2(1.));return texture2D(uName,u).r*k.x*k.y;}
void main(){vec3 t=texture2D(uN,w.xz/80.).xyz;vec3 n;n.xz=(t.xy*2.-1.);n.y=sqrt(max(.02,1.-dot(n.xz,n.xz)));float dist=length(uCam-w),l0=w.z+560.;
 if(abs(l0)<100.){float e=.05,h=big(w.xz);vec2 g=vec2(big(w.xz+vec2(e,0.))-h,big(w.xz+vec2(0.,e))-h)/e;n=normalize(vec3(n.x/n.y-g.x,1.,n.z/n.y-g.y));}
 float near=1.-smoothstep(6.,46.,dist);vec3 r=texture2D(uRip,w.xz*.16).xyz,r2=texture2D(uRip,w.zx*vec2(.043,-.043)).xyz;vec2 rp=(r.xy*2.-1.)*.42*near+(r2.xy*2.-1.)*.16*(1.-smoothstep(20.,90.,dist));
 float sh=1.,cr=0.;if(uRel>.01){vec2 u=(w.xz-uBox.xy)/uBox.zw+.5;if(u.x>-.6&&u.x<1.6&&u.y>-.9&&u.y<1.9){vec2 px=vec2(1.6/768.);float h=nm(u);vec2 g=vec2(nm(u+vec2(px.x,0.))-nm(u-vec2(px.x,0.)),nm(u+vec2(0.,px.y))-nm(u-vec2(0.,px.y)))/(2.*px*uBox.zw);
   rp*=1.-.75*smoothstep(.0,.25,h);n=normalize(vec3(n.x-g.x*.62*uRel,n.y,n.z-g.y*.62*uRel));
   vec2 st=uS.xz/uBox.zw*.13;float tn=uS.y*.13/.62;float o=0.;for(int i=1;i<11;i++){float f=float(i);o=max(o,(nm(u+st*f*(1.+f*.06))-h-tn*f*(1.+f*.06))*9.);}sh=1.-clamp(o,0.,1.)*uRel;cr=smoothstep(.72,.95,h)*uRel;}}
 n=normalize(vec3(n.x+rp.x,n.y,n.z+rp.y));float l=dot(n,uS);float k=smoothstep(-.02,.52,l)*sh;
 vec3 c=mix(uShade,uLit,k);c=mix(c,uLit*1.12+.03,smoothstep(.55,.95,l)*sh*.6+cr*k*.8);c=mix(c,c*.93+uHor*.07,t.z);
 vec3 vd=normalize(uCam-w);float sp=step(.985,r.z)*pow(max(0.,dot(reflect(-uS,normalize(n+(vec3(r.z,r.x,r.y)-.5)*.5)),vd)),6.)*near;c+=sp*.7*sh*uLit;
 float fg=1.-exp(-pow(dist*uFogK,1.6));c=mix(c,uHor,fg);gl_FragColor=vec4(c,1.);}`;
  const DOT_V = `precision highp float;attribute vec3 pA,pB;attribute vec4 nA,nB,cA,cB,jA,jB;uniform mat4 uM;uniform vec3 uCam,uS,oA,oB,uAmb,uGlow,uShade,uHor;uniform vec4 uK,uZ,uPt;uniform vec2 uW,uEm,uBob;uniform float uMix,uT,uSh,uPx,uFogK,uWind;varying vec3 vC;${LAND}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void pose(inout vec3 p,inout vec3 n,float kn,vec4 j,float t,float bob){
 if(j.z>5.){float a=-uT*2.1*(j.z-6.);p.xy=rot(p.xy-j.xy,a)+j.xy;n.xy=rot(n.xy,a);}
 else{float a=j.z*sin(t+j.w);if(kn>.5){float ky=kn/126.*2.4;if(p.y<ky){float b=-1.3*j.z*max(0.,cos(t+j.w));vec2 o=vec2(j.x,ky);p.xy=rot(p.xy-o,b)+o;n.xy=rot(n.xy,b);}}
  if(j.z!=0.){p.xy=rot(p.xy-j.xy,a)+j.xy;n.xy=rot(n.xy,a);}
  if(bob>0.)p.y+=bob*abs(sin(t*.5+floor((p.z+4.)/1.5)*1.7));}}
void main(){float ch=fract(nA.w*1.008+sin(dot(pA,vec3(12.9,78.2,37.7)))*43.7),c2=fract(ch*17.31),c3=fract(ch*91.7);vec3 a=pA,b=pB,na=nA.xyz,nb=nB.xyz;pose(a,na,floor(cA.a*255.+.5),jA,uW.x,uBob.x);pose(b,nb,floor(cB.a*255.+.5),jB,uW.y,uBob.y);
 a.x*=uK.x;na.x*=uK.x;b.x*=uK.y;nb.x*=uK.y;a+=oA;b+=oB;
 float d=ch*.42+c2*.08,m=smoothstep(d,d+.5,uMix),lift=sin(m*3.14159);vec3 p=mix(a,b,m);vec3 n=normalize(mix(na,nb,m)+1e-4);
 if(lift>.001){vec3 q=p*.21+vec3(ch*3.,0.,c2*3.);vec3 f=vec3(sin(q.z*2.1+uT*.9+ch*6.)+sin(q.y*3.+c3*6.),sin(q.x*1.7+uT*.7+c2*6.)*.7+.5,cos(q.x*2.3-uT*.8+c3*6.));p+=f*lift*vec3(3.4*c2+.6,1.7*c3+.3,5.*c3);p.x+=uK.z*lift*(3.+6.*c2);p.y+=lift*lift*1.4;}
 if(c3>.975&&uEm.x+uEm.y<.5){float g=fract(ch*7.+uT*(.12+c2*.2));p+=vec3(-uK.z*g*2.1,g*(c2-.35)*.8,(ch-.5)*g*1.5)*uWind;}
 float z=mix(uZ.x,uZ.y,m)*(1.-lift*.35)*(.75+.5*c2);float em=mix(uEm.x,uEm.y,m);if(ch>.3)z*=1.-em;else z*=1.+em*(c2>.93?1.6:0.);
 if(uSh>.5){float g=big(p.xz);float k=(p.y-g)/max(uS.y,.13);p.xz-=uS.xz*k;p.y=g>.2?big(p.xz)+.03:.02;z*=1.5*(1.-lift)*(1.-em)*(jA.w>8.9||jB.w>8.9&&m>.5?0.:1.);vC=mix(uShade,uShade*.86,.5);}
 gl_Position=uM*vec4(p,1.);
 if(uPt.w>.01){vec2 s=gl_Position.xy/gl_Position.w,e=(s-uPt.xy)*vec2(uPt.z,1.);float k=exp(-dot(e,e)*26.)*uPt.w;if(uSh<.5)gl_Position.xy+=(normalize(e+1e-4)/vec2(uPt.z,1.)*(.10+.14*c2)*k+vec2(0.,.05*k*c3))*gl_Position.w;}
 float px=z*uPx/gl_Position.w;if(uSh<.5){vec3 vv=normalize(uCam-p);z*=1.-smoothstep(.12,.3,-dot(n,vv))*(1.-lift)*(1.-em);px=z*uPx/gl_Position.w;px*=smoothstep(.6,2.4,gl_Position.w);}gl_PointSize=z<.0005?0.:clamp(px,uZ.z,uZ.w);if(z<.0005)gl_Position=vec4(2.,2.,2.,1.);
 if(uSh<.5){gl_Position.z-=.0006*gl_Position.w;vec3 al=mix(cA.rgb,cB.rgb,m);al*=al*.35+.65;float l=dot(n,uS);float k=smoothstep(-.25,.75,l);vec3 c=al*(uAmb+uAmb*.25*n.y+uGlow*k)+uGlow*.12*smoothstep(.75,1.,l);
  vec3 st=al*(.62+.5*sin(uT*1.6+ch*50.)*c2);c=mix(c,st*1.25,em);float fg=1.-exp(-pow(length(uCam-p)*uFogK,1.6));vC=mix(c,uHor,fg*(1.-em));}else gl_Position.z-=.0002*gl_Position.w;}`;
  const DOT_F = `precision mediump float;varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;if(dot(p,p)>.25)discard;gl_FragColor=vec4(vC,1.);}`;
  const DUST_V = `precision highp float;attribute vec4 a;uniform mat4 uM;uniform vec3 uCam,uF;uniform float uT,uK,uPx,uX;varying float vA;void main(){vec3 b=vec3(22.,5.,22.),c=uCam+uF*12.;vec3 p=a.xyz*b+vec3(uX*uT*(1.6+a.w*2.6),sin(uT*.8+a.w*40.)*.3,uT*.3);p=mod(p-c+b*.5,b)+c-b*.5;gl_Position=uM*vec4(p,1.);float d=gl_Position.w;gl_PointSize=clamp(.02*uPx/d*(.6+a.w),1.,5.);vA=uK*(.25+.5*a.w)*smoothstep(1.,3.,d)*(1.-smoothstep(12.,20.,d));}`;
  const DUST_F = `precision mediump float;varying float vA;uniform vec3 uLit;void main(){vec2 p=gl_PointCoord-.5;if(dot(p,p)>.25)discard;gl_FragColor=vec4(uLit*vA,vA);}`;

  function start(cv, o) {
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const small = matchMedia('(pointer: coarse)').matches || innerWidth < 900, mem = navigator.deviceMemory || 4, N = o.N || (small ? mem < 4 ? 30000 : 44000 : 100000), X = o.rtl ? -1 : 1;
    let dead = false, ok = false, res = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.6), W = 1, H = 1, tall = true;
    const prog = (v, f, names) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); }
      (names || ['a']).forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    let sky, land, dot, dust, quad, grid, gridI, gridN, dustB, texN, texR, texName, bufs = {};
    const forms = {}, asked = {}; let nameImg = null, nameTall = null;
    const buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
    const set = (p, vals) => { gl.useProgram(p.p); for (const k in vals) { const l = p.u[k]; if (l === undefined) continue; const v = vals[k]; typeof v === 'number' ? gl.uniform1f(l, v) : v.length === 2 ? gl.uniform2fv(l, v) : v.length === 3 ? gl.uniform3fv(l, v) : v.length === 4 ? gl.uniform4fv(l, v) : gl.uniformMatrix4fv(l, false, v); } };
    const attr = (i, b, n, t = gl.FLOAT, norm = false, stride = 0, off = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, stride, off); };
    const only = n => { for (let i = n; i < 8; i++) gl.disableVertexAttribArray(i); };

    function build() {
      sky = prog(SKY_V, SKY_F); land = prog(LAND_V, LAND_F); dot = prog(DOT_V, DOT_F, ['pA', 'nA', 'cA', 'jA', 'pB', 'nB', 'cB', 'jB']); dust = prog(DUST_V, DUST_F); const bake = prog(SKY_V, BAKE_F);
      quad = buf(new Float32Array([-1, -1, 3, -1, -1, 3]));
      const cw = small ? 100 : 170, ch = small ? 270 : 380, g = new Float32Array((cw + 1) * (ch + 1) * 2), ix = new Uint16Array(cw * ch * 6); let k = 0;
      for (let y = 0; y <= ch; y++) for (let x = 0; x <= cw; x++) { g[k++] = x / cw * 2 - 1; g[k++] = y / ch; } k = 0;
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const a = y * (cw + 1) + x, b = a + cw + 1; ix[k++] = a; ix[k++] = a + 1; ix[k++] = b; ix[k++] = b; ix[k++] = a + 1; ix[k++] = b + 1; }
      grid = buf(g); gridI = buf(ix, gl.ELEMENT_ARRAY_BUFFER); gridN = ix.length;
      const q = new Float32Array(4 * (small ? 260 : 900)); for (let i = 0; i < q.length; i++) q[i] = Math.random(); dustB = buf(q);
      const fb = gl.createFramebuffer(), tex = (n, kind) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, n, n); gl.disable(gl.DEPTH_TEST); set(bake, { uK: kind }); only(1); attr(0, quad, 2); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, small ? 2 : 8); return t; };
      texN = tex(small ? 1024 : 2048, 0); texR = tex(256, 1); texName = gl.createTexture(); nameTex(); bufs = {}; for (const k in forms) bufs[k] = buf(forms[k].buf);
    }
    function nameTex() { if (!texName) return; gl.bindTexture(gl.TEXTURE_2D, texName); if (nameImg) gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, nameImg); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array([0])); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
    function loadName() { if (nameTall === tall) return; nameTall = tall; const im = new Image(), was = tall; im.onload = () => { if (was !== tall) return; nameImg = im; if (!dead) nameTex(); wake(); }; im.src = o.base + 'assets/name-' + (tall ? 't' : 'w') + '.webp'; }

    const wk = new Worker(o.base + 'assets/forms.js'); let queue = [], busy = false;
    const ask = n => { if (!n || asked[n]) return; asked[n] = 1; queue.push(n); next(); }, next = () => { if (busy || !queue.length) return; busy = true; wk.postMessage({ name: queue.shift(), N, url: new URL(o.base + 'assets/stars.bin', location.href).href }); };
    wk.onmessage = e => { busy = false; const d = e.data; if (d.fail) { console.warn(d.name, d.fail); } else { forms[d.name] = d; if (!dead) bufs[d.name] = buf(d.buf); born[d.name] = now; } next(); wake(); };
    const born = {};

    let now = 0, last = 0, want = 0, at = 0, q = S.map(() => .5), calm = !!o.calm, pageA = 0, pageB = 0, pageM = 1, sunAz = 0, sunWant = 0, ptr = [0, 0, 0, 0], ptrK = 0, raf = 0, slow = 0, seen = 0, dirty = true, flash = 0;
    const nameOf = (i, pg) => S[i].form === 'page' ? 'page' + pg : S[i].form;
    const view = i => S[i][tall ? 'p' : 'l'];
    const eye = i => { const v = view(i), c = v.cam, s = S[i], k = calm ? 0 : q[i] - .5; let t = [c[0] * X, c[1], c[2] + s.z]; if (s.form === 'slide') { const r = rider(i); t = V.add(t, r); t[0] = c[0] + r[0]; } const side = s.noflip ? 1 : X; const e = dir((c[4] + c[6] * k) * side, c[5]); let d = c[3]; if (tall) d *= Math.max(1, .47 / (W / H)); else d *= Math.max(1, 1.45 / (W / H)); if (s.form === 'souk') d -= k * 5; return { t, p: V.add(t, V.mul(e, d)), at: [v.at[0] * (tall ? 1 : X), v.at[1] + (v.sink || 0) * smooth(.2, .75, calm ? 0 : q[i])], fov: v.fov }; };
    const rider = i => { const k = calm ? .5 : q[i], x = crest(0) + 2.2 + k * 8; return [x, bigJ(x, BIG), 0]; };
    const put = i => { const s = S[i]; let f = [...s.off]; if (s.form === 'caravan') f[0] = X * (((calm ? 0 : now * .32) + 24 + (i ? -3 : 0)) % 48 - 24); if (s.form === 'slide') f = rider(i); if (s.form === 'gazelles') f[0] = X * Math.sin(calm ? 0 : now * .25) * .8; return [f[0], f[1], f[2] + s.z]; };

    function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; W = Math.max(1, Math.round(w * res)); H = Math.max(1, Math.round(h * res)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } tall = w / h < .9; loadName(); dirty = true; }

    function draw() {
      if (dead) return; const n = S.length - 1, st = clamp(at, 0, n), i = Math.min(n - 1, Math.floor(st)), f = st - i, A = S[i], B = S[i + 1], k = smooth(0, 1, f);
      [i - 1, i, i + 1, i + 2].forEach(j => S[j] && ask(nameOf(j, pageB))); if (S[i].form === 'page' || B.form === 'page') ask('page' + pageB);
      const a = eye(i), b = eye(i + 1), g = x => V.mix(A[x], B[x], k), h = x => (A[x] || 0) + ((B[x] || 0) - (A[x] || 0)) * k;
      const t = V.mix(a.t, b.t, k), p = V.mix(a.p, b.p, k); p[1] += Math.sin(k * Math.PI) * 5; p[1] = Math.max(p[1], ground(p[0], p[2]) + .55);
      const F = V.nor(V.sub(t, p)), R = V.nor(V.cross(F, [0, 1, 0])), U = V.cross(R, F), fov = a.fov + (b.fov - a.fov) * k, ty = Math.tan(fov * D / 2), tx = ty * W / H, sx = a.at[0] + (b.at[0] - a.at[0]) * k, sy = a.at[1] + (b.at[1] - a.at[1]) * k, ne = .3, fa = 420;
      const P = [1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, -sx, -sy, -(fa + ne) / (fa - ne), -1, 0, 0, -2 * fa * ne / (fa - ne), 0], Vw = [R[0], U[0], -F[0], 0, R[1], U[1], -F[1], 0, R[2], U[2], -F[2], 0, -V.dot(R, p), -V.dot(U, p), V.dot(F, p), 1], M = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) M[c * 4 + r] = P[r] * Vw[c * 4] + P[4 + r] * Vw[c * 4 + 1] + P[8 + r] * Vw[c * 4 + 2] + P[12 + r] * Vw[c * 4 + 3];
      const s0 = V.mix(dir(A.sun[0] * 1, A.sun[1]), dir(B.sun[0], B.sun[1]), k), own = 1 - smooth(0, .8, st), az = (sunAz + (calm ? 0 : Math.sin(now * .22) * 9)) * own * D, sun = V.nor([(s0[0] * Math.cos(az) - s0[2] * Math.sin(az)) * (st < 6.5 ? X : 1), s0[1], s0[0] * Math.sin(az) + s0[2] * Math.cos(az)]);
      const da = A.discAt || B.discAt || [180, 5], db = B.discAt || da, disc = V.nor(V.mix(dir(da[0], da[1]), dir(db[0], db[1]), k)); if (st < 6.5) disc[0] *= X;
      const fogK = 1 / 100, night = h('stars'), C = { uTop: g('top'), uHor: g('hor'), uLit: g('lit'), uShade: g('shade'), uAmb: g('amb'), uGlow: g('glow'), uCam: p, uM: M, uS: sun, uT: calm ? 1.3 : now, uFogK: fogK, uNight: night };
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
      only(1); set(sky, { ...C, uR: R, uU: U, uF: F, uP: [tx, ty, sx, sy], uDisc: disc, uDiscK: h('disc') }); attr(0, quad, 2); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 2);
      const fl = Math.hypot(F[0], F[2]) || 1, hd = [F[0] / fl, F[2] / fl], box = tall ? [0, 2.2, 9.8, 9.8] : [0, 1.9, 19, 19 * 448 / 1024], alt = Math.max(1, p[1] - ground(p[0], p[2]));
      gl.useProgram(land.p); gl.uniform1i(land.u.uN, 0); gl.uniform1i(land.u.uRip, 1); gl.uniform1i(land.u.uName, 2); [texN, texR, texName].forEach((x, j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.activeTexture(gl.TEXTURE0);
      set(land, { ...C, uFan: tx * (1 + Math.abs(sx)) * 1.25 + .06, uG: [hd[0], hd[1], -alt * .4 - 2, 5 + alt * .9], uBox: box, uRel: nameImg ? 1 - smooth(.02, .6, st) : 0 }); attr(0, grid, 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gridI); gl.drawElements(gl.TRIANGLES, gridN, gl.UNSIGNED_SHORT, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
      // the grains
      let na = nameOf(i, pageB), nb = nameOf(i + 1, pageB), mix = f, ia = i, ib = i + 1;
      if (A.form === 'page' && f < .001 || B.form === 'page' && f > .999) { const j = A.form === 'page' ? i : i + 1; ia = ib = j; na = 'page' + pageA; nb = 'page' + pageB; mix = pageM; if (!forms[nb]) nb = na; }
      if (!forms[na] && forms[nb]) { na = nb; ia = ib; } if (!forms[nb] && forms[na]) { nb = na; ib = ia; }
      if (forms[na] && bufs[na] && bufs[nb]) {
        const fa = forms[na], fb = forms[nb], sa = S[ia], sb = S[ib], t = calm ? 1.1 : now, U2 = { ...C, oA: put(ia), oB: put(ib), uK: [sa.noflip ? 1 : X, sb.noflip ? 1 : X, X, 0], uZ: [fa.size, fb.size, res * (S[ia].emit && S[ib].emit ? 1.15 : 1.25), 9 * res], uPt: [ptr[0], ptr[1], W / H, calm ? 0 : ptrK], uW: [t * sa.walk, t * sb.walk], uEm: [sa.emit || 0, sb.emit || 0], uBob: [sa.bob || 0, sb.bob || 0], uMix: mix, uPx: H / (2 * ty), uWind: tall ? 1 : .55 };
        [[0, na], [4, nb]].forEach(([j, m]) => { const x = bufs[m]; attr(j, x, 3, gl.FLOAT, false, 36, 0); attr(j + 1, x, 4, gl.BYTE, true, 36, 12); attr(j + 2, x, 4, gl.UNSIGNED_BYTE, true, 36, 16); attr(j + 3, x, 4, gl.FLOAT, false, 36, 20); });
        const cnt = Math.min(fa.N, fb.N); if (!(sa.emit && sb.emit)) { set(dot, { ...U2, uSh: 1 }); gl.drawArrays(gl.POINTS, 0, cnt); } set(dot, { ...U2, uSh: 0 }); gl.drawArrays(gl.POINTS, 0, cnt); ok = true;
      }
      if (!calm) { only(1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); set(dust, { ...C, uF: F, uX: X, uK: (.35 + .65 * Math.sin(f * Math.PI)) * (1 - night * .7), uPx: H / (2 * ty) }); attr(0, dustB, 4); gl.drawArrays(gl.POINTS, 0, small ? 260 : 900); gl.depthMask(true); }
      if (ok && nameImg && !seen) { seen = 1; o.ready && o.ready(); }
    }
    function step(ts) {
      raf = 0; const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
      if (calm) { at = Math.round(want); pageA = pageB; pageM = 1; sunAz = sunWant; draw(); dirty = false; return; }
      now += dt; const e = 1 - Math.exp(-dt * 7); if (Math.abs(want - at) > 1.6) at = want - Math.sign(want - at) * 1.2; at += (want - at) * e; if (Math.abs(want - at) < .0008) at = want; sunAz += (sunWant - sunAz) * e; ptrK *= Math.exp(-dt * 1.8); if (pageM < 1) pageM = Math.min(1, pageM + dt / 1.7);
      draw();
      // a phone that cannot follow gets fewer points of light, never a broken scene
      const ms = ts - (step.t || ts); step.t = ts; if (ms > 4 && ms < 200 && seen && now > 2) { slow = slow * .95 + ms * .05; if (slow > 27 && res > 1 && ts - (step.r || 0) > 2500) { res = Math.max(1, res * .85); step.r = ts; slow = 18; size(); } }
      if (!document.hidden && !dead) raf = requestAnimationFrame(step);
    }
    const wake = () => { dirty = true; if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(step); };
    build(); size(); ask('caravan');
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; }); cv.addEventListener('webglcontextrestored', () => { dead = false; build(); wake(); });
    document.addEventListener('visibilitychange', () => { last = 0; step.t = 0; wake(); }); addEventListener('resize', () => { const h = cv.clientHeight, w = cv.clientWidth; if (w !== size.w || Math.abs(h - size.h) > 1) { size.w = w; size.h = h; size(); wake(); } });
    wake();
    return {
      to(place, inside) { const was = Math.round(want); want = place; if (inside) q = inside; if (!calm) wake(); else if (was !== Math.round(place) || dirty) { wake(); } },
      page(n) { if (pageB === n) return; pageA = pageB; pageB = n; pageM = 0; ask('page' + n); wake(); },
      sun(d) { sunWant = clamp(sunWant + d, -75, 75); wake(); }, touch(x, y) { ptr[0] = x; ptr[1] = y; ptrK = Math.min(1, ptrK + .5); },
      set calm(v) { calm = v; at = want; wake(); }, get calm() { return calm; },
      photo(x, y, w, h, out) { draw(); const k = cv.width / cv.clientWidth, c = document.createElement('canvas'); c.width = out; c.height = Math.round(out * h / w); c.getContext('2d').drawImage(cv, x * k, y * k, w * k, h * k, 0, 0, c.width, c.height); return c; },
      info: () => ({ res, N, W, H, ms: slow, at, forms: Object.keys(forms) }), jump(p) { want = at = p; wake(); }
    };
  }
  window.Stage = { start, S };
})();
