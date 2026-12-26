(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const introPhoto = $('.intro .me'), introCopy = $('.intro-copy');
  if (introPhoto && introCopy) {
    const textRange = document.createRange();
    const alignIntroPhoto = () => {
      let textRight = -Infinity;
      const textNodes = document.createTreeWalker(introCopy, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = textNodes.nextNode())) {
        const text = node.textContent, start = text.search(/\S/), end = text.search(/\s*$/);
        if (start < 0 || end <= start) continue;
        textRange.setStart(node, start);
        textRange.setEnd(node, end);
        for (const rect of textRange.getClientRects()) {
          if (rect.width && rect.height) textRight = Math.max(textRight, rect.right);
        }
      }
      if (Number.isFinite(textRight)) {
        introPhoto.style.marginRight = `${Math.max(0, introCopy.getBoundingClientRect().right - textRight)}px`;
      }
    };
    new ResizeObserver(alignIntroPhoto).observe(introCopy);
    document.fonts.ready.then(alignIntroPhoto);
    alignIntroPhoto();
  }
  const L = $('.sheet'), ink = () => $$('.sign,.doodle', L).forEach((e, i) => setTimeout(() => e.classList.add('in'), i ? 700 : 250));
  if (document.documentElement.classList.contains('walk')) {
    const mo = new MutationObserver(() => {
      if (L.classList.contains('in')) {
        mo.disconnect();
        ink();
      }
    });
    mo.observe(L, { attributes: true, attributeFilter: ['class'] });
  } else ink();
  const M = 'roshan.shivnani@gmail.com', b = $('.copy'), label = b.textContent.trim(); let tm; b.addEventListener('click', async () => { let ok = false; try { await navigator.clipboard.writeText(M); ok = true } catch (e) { const a = document.createElement('textarea'); a.value = M; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy') } catch (e) { } a.remove(); b.focus({ preventScroll: true }) } b.textContent = ok ? 'email copied' : M; clearTimeout(tm); tm = setTimeout(() => b.textContent = label, 500) });
  const dialog = $('#request-resume'), form = $('#resume-form'), email = $('#resume-email');
  const status = $('#resume-status'), success = $('#resume-success'), send = $('#resume-send');
  const cancel = $('#resume-cancel'), done = $('#resume-done');
  let opener = null, sending = false, requestId = 0, requestController = null;

  $$('[data-open-resume]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    opener = link;
    form.reset();
    form.hidden = false;
    success.hidden = true;
    status.textContent = '';
    status.classList.remove('is-error');
    send.disabled = false;
    send.textContent = 'send';
    sending = false;
    if (!dialog.open) dialog.showModal();
    email.focus({ preventScroll: true });
  }));
  [cancel, done].forEach(button => button.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    requestId++;
    requestController?.abort();
    requestController = null;
    sending = false;
    opener?.focus({ preventScroll: true });
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    sending = true;
    const currentRequest = ++requestId;
    requestController = new AbortController();
    status.textContent = 'sending...';
    status.classList.remove('is-error');
    send.disabled = true;
    send.textContent = 'sending...';
    try {
      const response = await fetch('https://formspree.io/f/mqpbwbwl', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
        signal: requestController.signal
      });
      if (currentRequest !== requestId || !dialog.open) return;
      if (!response.ok) throw new Error(`Form submission failed with status ${response.status}`);
      status.textContent = '';
      form.hidden = true;
      success.hidden = false;
      done.focus({ preventScroll: true });
    } catch {
      if (currentRequest !== requestId || !dialog.open) return;
      status.textContent = "couldn't submit right now. please try again.";
      status.classList.add('is-error');
      send.disabled = false;
      send.textContent = 'send';
    } finally {
      if (currentRequest === requestId) {
        requestController = null;
        sending = false;
      }
    }
  });
})();
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, A = document.querySelector('.host.a'), root = document.documentElement, letter = document.querySelector('.sheet'), hint = document.querySelector('.hint'), walk = root.classList.contains('walk');
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { antialias: false, premultipliedAlpha: true }); if (!gl) return;
  const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const LIB = `#version 300 es
precision highp float;out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
`;
  /* pass 1: the town, seen by a camera that can travel to one building */
  const FS1 = LIB + `uniform vec2 res,cam,span;uniform float t,night,rain,mx,zm,cot,hr,mn;uniform vec2 act;uniform sampler2D hills,town,near,lights,doorT,doorL,titleT;uniform vec4 tR;uniform float tA;
const float HZ=.70;const vec2 BD=vec2(350./1280.,590./1280.);
vec3 world(vec2 u,vec2 uh){
 vec3 top=mix(vec3(.265,.195,.205),vec3(.028,.040,.068),night),low=mix(vec3(.93,.60,.38),vec3(.150,.142,.170),night);
 float g=smoothstep(.02,HZ,uh.y);vec3 sky=mix(top,low,pow(g,2.1));float cl=fb(vec2(uh.x*2.6+t*.012,uh.y*6.-t*.004)),c2=fb(vec2(uh.x*5.-t*.008,uh.y*13.+3.)),cov=mix(.4,1.,rain);
 sky=mix(sky,mix(vec3(.33,.235,.235),vec3(.062,.070,.095),night),smoothstep(.36,.72,cl)*.75*cov);sky+=mix(vec3(.20,.10,.05),vec3(.03,.025,.02),night)*smoothstep(.45,.75,c2)*g*cov;
 vec2 sg=uh*vec2(150.,94.);sky+=vec3(1.,.9,.75)*step(.985,h1(floor(sg)))*smoothstep(.42,.0,length(fract(sg)-.5))*(1.-rain)*night*(.55+.45*sin(t*1.3+h1(floor(sg))*50.))*(1.-smoothstep(.2,.62,uh.y));
 vec3 day=mix(vec3(.66,.52,.46),vec3(.20,.20,.235),night),haze=mix(sky,low,.5);if(tA>.002){vec2 tq=(uh-tR.xy)/tR.zw+.5;if(tq.x>0.&&tq.x<1.&&tq.y>0.&&tq.y<1.){float cn=fb(uh*vec2(7.,19.)+vec2(t*.022,-t*.008));vec2 tw=tq+(vec2(cn,fb(uh*vec2(11.,23.)-t*.02))-.47)*vec2(.006,.020)*(1.+(1.-tA)*9.);vec2 tm=texture(titleT,tw).rg;float br=smoothstep((1.-tA)*.95-.30,(1.-tA)*.95+.12,cn);
  sky=mix(sky,vec3(1.,.74,.50),tm.g*.20*tA*br);sky=mix(sky,vec3(1.,.90,.74),tm.r*br*(.70+.26*smoothstep(.30,.62,cn))*tA);}}
 vec4 a=texture(hills,uh);vec3 c=mix(sky,mix(a.rgb*day,haze,.55+.2*rain*(1.-night)),a.a);
 vec2 v=vec2(u.x,(u.y-BD.x)/BD.y);float ins=step(0.,v.y)*step(v.y,1.)*step(0.,v.x)*step(v.x,1.);
 float near1=exp(-pow((u.x-act.x)/max(act.y,.001),2.)*1.1),foc=act.y>0.?mix(.42,1.,near1):1.;
 a=texture(town,v)*ins;vec3 L=texture(lights,v).rgb*ins;vec2 dv=(u*vec2(2048.,1280.)-vec2(964.,690.))/vec2(440.,250.);float dm=smoothstep(1.5,2.4,zm)*step(0.,dv.x)*step(dv.x,1.)*step(0.,dv.y)*step(dv.y,1.);if(dm>0.){a=mix(a,texture(doorT,dv),dm);L=mix(L,texture(doorL,dv).rgb,dm);}vec3 B=textureLod(lights,v,5.4).rgb,B2=textureLod(lights,v,7.2).rgb;float fy=smoothstep(-.35,.1,v.y)*smoothstep(1.35,.9,v.y);fy*=mix(1.,cot,smoothstep(.178,.190,u.x)*smoothstep(.256,.244,u.x));B*=fy;B2*=fy;
 float cm=min(L.r,L.b),ch=min(L.g,L.b);L.r-=cm;L.b-=cm;L.g-=ch;L.b-=ch;float bm=min(B.r,B.b*2.)*0.;
 vec3 lit=a.rgb*day*1.12+a.rgb*vec3(1.,.62,.32)*(B.r+B.g*.7+B.b*3.)*.85*foc;c=mix(c,mix(lit,haze,.12*(1.+rain)*(1.-night*.6)/zm),a.a);
 float gx=floor(u.x*62.);float sl=t*.045+h1(vec2(gx,3.))*9.;float on=step(.38,mix(h1(vec2(gx,floor(sl))),h1(vec2(gx,floor(sl)+1.)),smoothstep(.0,.03,fract(sl))));
 float warm=.90+.10*ns(vec2(u.x*300.,u.y*200.));float e=mix(.95,1.12,night)*foc;
 c+=(vec3(1.,.66,.33)*L.r+vec3(1.,.72,.40)*L.g*on)*e*warm+vec3(1.,.82,.58)*L.b*1.5*e;
 c+=vec3(1.,.80,.50)*ch*(.35+.85*step(.5,fract(u.x*170.-t*1.1)))*e+vec3(1.,.70,.38)*cm*cot*warm;
 c+=vec3(1.,.54,.24)*(max(B.r-B.b*.5,0.)+B.g*.5+B.b*1.6)*.30*e+vec3(1.,.54,.26)*(B2.r+B2.g*.5+B2.b*3.)*.42*e;
 vec2 px=u*vec2(2048.,1280.);for(int i=0;i<4;i++){vec2 ch=i==0?vec2(478.,826.):i==1?vec2(812.,684.):i==2?vec2(157.,676.):vec2(1930.,700.);float h=ch.y-px.y;if(h>0.&&h<190.&&abs(px.x-ch.x)<100.){float x=ch.x+sin(h*.04-t*1.2+float(i))*7.+h*h*.0017;float wd=7.+h*.17;float d=smoothstep(wd,0.,abs(px.x-x))*(1.-h/190.)*smoothstep(.3,.72,fb(vec2((px.x-x)*.055+float(i)*9.,(px.y+t*20.)*.038)));c=mix(c,mix(vec3(.72,.60,.54),vec3(.40,.39,.44),night),d*.85);}}
 c=mix(c,vec3(1.,.82,.54)+vec3(0.,.06,.10)*smoothstep(.35,.62,fract(dv.y*.999)),dm*smoothstep(.965,.995,L.r)*.9);
 // the tower clock keeps the visitor's time
 vec2 k=(u*vec2(2048.,1280.)-vec2(1184.,608.));float rr=length(k);if(rr<22.){float s=0.;vec2 dh=vec2(sin(hr),-cos(hr)),dm=vec2(sin(mn),-cos(mn));float ah=dot(k,dh),am=dot(k,dm);s=max(s,smoothstep(1.9,1.1,abs(k.x*dh.y-k.y*dh.x))*step(-3.,ah)*step(ah,11.));s=max(s,smoothstep(1.4,.7,abs(k.x*dm.y-k.y*dm.x))*step(-4.,am)*step(am,17.));float an=atan(k.x,-k.y)*12./6.28318;s=max(s,smoothstep(.13,.05,abs(fract(an+.5)-.5))*smoothstep(16.8,17.4,rr)*step(rr,20.5));c=mix(c,vec3(.10,.06,.04),s*.92);}
 float cx=fract(t*.021)*3.4-1.1,cx2=1.6-fract(t*.0137+.4)*3.1;for(int i=0;i<2;i++){float x=i==0?cx:cx2;vec2 d=(u-vec2(x,HZ-.004))*vec2(1.6,1.);vec3 w=(i==0?vec3(1.,.86,.62):vec3(1.,.22,.10)*.7)*smoothstep(2.2,1.2,zm);c+=w*(exp(-length(d)*190.)+exp(-length(d-vec2(.012,0.))*190.)+.09*exp(-length(d)*20.));}
 return c;}
void main(){vec2 q=gl_FragCoord.xy/res;vec2 u=cam+(q-.5)*span;vec2 uh=mix(vec2(.5,.5)+(q-.5)*span*zm,u,.42);uh.x+=mx*.003;vec3 c;
 if(u.y>HZ){float dp=clamp((u.y-HZ)/(1.-HZ),0.,1.);float r=ns(vec2(u.x*30.,u.y*170.-t*.5))-.5,r2=ns(vec2(u.x*130.,u.y*420.+t*2.))-.5;vec2 w=vec2(u.x+r*.018*dp+r2*.005,HZ-(u.y-HZ)*1.15-.006+r2*.02*dp);vec3 k=world(w,vec2(w.x,HZ-(u.y-HZ)));
  vec3 gr=mix(vec3(.13,.10,.085),vec3(.024,.028,.038),night)*(.7+.6*fb(vec2(u.x*14.,u.y*60.)));float wet=.36+.34*smoothstep(.35,.65,fb(vec2(u.x*5.,u.y*20.)+4.));c=mix(gr,k,wet*(1.-dp*.35));vec2 z=vec2(u.x*46.,u.y*150.),id=floor(z);float ph=fract(t*.8+h1(id));vec2 f=fract(z)-.5-(vec2(h1(id+3.),h1(id+5.))-.5)*.4;float rg=smoothstep(.06,.0,abs(length(f)-ph*.45))*(1.-ph)*step(.45,h1(id+floor(t*.8+h1(id))))*rain;c+=rg*mix(vec3(.5,.36,.26),vec3(.24,.24,.3),night);}
 else c=world(u,uh);
 // foreground pines slide out of the way as the view moves in
 float s=sin(t*.7+u.y*4.)*.5+sin(t*1.13+u.x*9.)*.35+ns(vec2(t*.6,u.y*3.))*1.2-.6;vec2 un=vec2(.5,.62)+(u-cam)*pow(zm,-.75)+vec2(0.,(cam.y-.62)*exp(1.-zm));un+=vec2(mx*.014+s*.0055*(1.05-un.y),0.);
 if(un.x>0.&&un.x<1.){vec4 n=texture(near,un);c=mix(c,n.rgb*mix(vec3(.46,.36,.34),vec3(.11,.12,.15),night),n.a*smoothstep(3.6,2.2,zm));}
 float ar=res.x/res.y;for(int i=0;i<3;i++){float f=float(i);vec2 z=vec2(q.x*ar*(30.+f*22.)+q.y*(2.2+f),q.y*(1.7+f*.7)-t*(3.4+f*1.1));vec2 id=floor(z);z=fract(z);float k=h1(id+f*7.);float a=step(1.-.40*rain,k)*smoothstep(.09,.0,abs(z.x-.3-.4*k))*smoothstep(0.,.5,z.y)*smoothstep(1.,.85,z.y);c+=mix(vec3(.30,.23,.21),vec3(.15,.135,.14),night)*a*(.40-.1*f);}
 o=vec4(pow(max(c,0.),vec3(.96)),1.);}`;
  /* the glass: drops, breath, and an edge where breath turns into paper */
  const FS2 = LIB + `uniform vec2 res,vp,off;uniform float t,night,up,dn,go,flood;uniform vec2 door;uniform sampler2D scene,drops,fogT;
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res*vp,uv=p/vp,s=uv*.98+.01+off;vec2 ud=door+(uv-door)/(1.+go*2.6);vec4 dr=texture(drops,ud);float m=smoothstep(.32,.62,dr.a);vec2 n=(dr.rg-.5)*2.;
 float n1=fb(vec2(p.x*.0040,p.y*.0066)+t*.012),n2=fb(p*.021),e=1.,near=0.;
 if(dn>0.){float y=(vp.y-p.y)/dn;e=smoothstep(.20,.66,y+(n1-.47)*.62+(n2-.5)*.16)*smoothstep(0.,.16,y);near=1.-smoothstep(.3,1.75,y);}
 if(up>0.){float y=p.y/up;e*=smoothstep(.20,.66,y+(n1-.47)*.62+(n2-.5)*.16)*smoothstep(0.,.16,y);near=max(near,1.-smoothstep(.3,1.75,y));}
 float f=0.;
 vec3 paper=vec3(.953,.914,.843),ft=mix(vec3(.93,.80,.66),vec3(.52,.47,.45),night);vec3 c=textureLod(scene,s,.15+4.8*f*f).rgb;c=mix(c,c*.40+ft*.62,f*.88);
 vec3 d3=textureLod(scene,clamp(s-n*vec2(.12,.16),.02,.98),1.4).rgb;float fr=pow(clamp(length(n),0.,1.),3.);d3=d3*(1.14-.6*fr);d3+=smoothstep(.80,.97,dot(normalize(vec3(n,1.-.6*length(n))),normalize(vec3(-.55,-.65,.62))))*.5*(1.-night*.4);c=mix(c,d3,m*e*(1.-smoothstep(.12,.42,go)));
 float gr=ns(p*.85)*.55+ns(p*.31)*.45;c*=.965+.07*gr;float wk=1.-step(1.,up+dn);c*=mix(mix(.70,.30,wk),1.,min(1.,smoothstep(vp.y*.02*wk,vp.y*.17,p.y)+step(1.,up)));if(wk>0.){vec2 hq=(p-vec2(vp.x*.5,vp.y-78.))/vec2(250.,74.);c*=1.-.80*exp(-dot(hq,hq)*.75)*(1.-smoothstep(0.,.2,go));}
 float rim=e*(1.-e)*4.;c=mix(c,c*vec3(.86,.78,.70),rim*.42);float al=e*mix(1.,smoothstep(.22,.62,gr*.7+e*.62),.7);
 // the doorway's light fills the room, and the light is paper
 if(flood>0.){vec2 q=(p-door*vp)/vp.y;q.y*=.8;float d=length(q)+(n1-.5)*.30+(n2-.5)*.07,R=flood*flood*(1.25+.55*max(vp.x/vp.y-1.,0.));float g1=smoothstep(R+.06,R-.42,d),g2=smoothstep(R-.16,R-.62,d);g2=max(g2,smoothstep(.86,1.,flood));c+=vec3(1.,.66,.32)*exp(-d*2.4)*flood*.55;c=mix(c,vec3(1.,.90,.70),g1*.96);al*=1.-g2;}
 o=vec4(c*al,al);}`;
  /* evening light on the paper: the window's shape, rain running through it, then a lamp */
  const FS3 = LIB + `uniform vec2 res,vp;uniform float t,pr,sc;
void main(){vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res*vp;float U=max(vp.x,820.);vec2 w=vec2(p.x-vp.x*.5,p.y)/U;vec2 k=vec2(w.x+w.y*.36+.10-pr*.42,w.y-.02+pr*.10);
 float b=.035,q=smoothstep(-.43,-.43+b,k.x)*smoothstep(.40,.40-b,k.x)*smoothstep(-.06,.0,k.y)*smoothstep(.74,.66,k.y);q*=smoothstep(.0,.020,abs(k.x+.01)-.006)*smoothstep(.0,.020,abs(k.y-.30)-.006);
 float r=fb(vec2(w.x*30.+fb(w*9.)*2.2,w.y*5.-t*.10));float r2=fb(vec2(w.x*64.,w.y*9.-t*.24));float run=smoothstep(.44,.70,r)*.65+smoothstep(.50,.74,r2)*.35;
 float day=1.-smoothstep(.25,.75,pr),sh=(1.-q*(1.-run*.75))*.055*day;
 float lamp=length((p-vec2(vp.x*.5,vp.y*.40))/vec2(vp.x*.62+160.,vp.y*.78));float dim=smoothstep(.30,1.15,lamp)*.13*smoothstep(.2,.9,pr);float g=(ns(p*.8)-.5)*.016;
 float al=clamp(sh+dim+g+.012,0.,.3);o=vec4(mix(vec3(.30,.27,.30),vec3(.42,.22,.08),smoothstep(.2,.9,pr))*al,al);}`;
  const mkS = (ty, s) => { const x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x };
  const prog = fs => { const p = gl.createProgram(); gl.attachShader(p, mkS(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mkS(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k) } return { p, u } };
  const P1 = prog(FS1), P2 = prog(FS2);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (mip, src) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (src) put(t, src, mip); return t };
  const put = (t, s, mip) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); if (mip) gl.generateMipmap(gl.TEXTURE_2D) };
  let SW = 16, SH = 16; const sceneT = tex(true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SW, SH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneT, 0);
  const c2 = () => { const c = document.createElement('canvas'); return [c, c.getContext('2d')] };
  const [dc, dg] = c2(), [bc, bg] = c2(), [fc, fg] = c2(), [ic, ig] = c2(); const dropsT = tex(), fogT = tex(), inkT = tex();
  /* a drop is a small dome: red and green hold its surface direction, alpha its height */
  const dome = (() => { const S = 72, [c, g] = c2(); c.width = c.height = S; const d = g.createImageData(S, S); for (let y = 0; y < S; y++)for (let x = 0; x < S; x++) { const u = (x + .5) / S * 2 - 1, v = (y + .5) / S * 2 - 1, r = Math.hypot(u, v), i = (y * S + x) * 4; if (r < 1) { d.data[i] = 128 + u * 126; d.data[i + 1] = 128 + v * 126; d.data[i + 2] = 255; d.data[i + 3] = 255 * Math.min(1, (1 - r) * 1.75) } } g.putImageData(d, 0, 0); return c })();

  /* "come in" walks you there; any scroll of your own takes over */
  { let go = 0; const stop = () => { go = 0 }; for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, stop, { passive: true }); hint && hint.addEventListener('click', e => { if (!walk) return; e.preventDefault(); const a = scrollY, b = document.querySelector('.steps').offsetHeight, s = performance.now(), me = go = s; root.style.scrollBehavior = 'auto'; (function f(n) { if (go !== me) { root.style.scrollBehavior = ''; return } const q = Math.min(1, (n - s) / 3600); scrollTo(0, a + (b - a) * (q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q))); q < 1 ? requestAnimationFrame(f) : (root.style.scrollBehavior = '', letter.focus({ preventScroll: true })) })(s) }) }
  /* the paper's light has its own small, cheap canvas */
  const lc = document.querySelector('#light'), g3 = lc.getContext('webgl2', { antialias: false, premultipliedAlpha: true }); let U3 = null; if (g3) { const mk = (ty, s) => { const x = g3.createShader(ty); g3.shaderSource(x, s); g3.compileShader(x); if (!g3.getShaderParameter(x, g3.COMPILE_STATUS)) console.error(g3.getShaderInfoLog(x)); return x }, q = g3.createProgram(); g3.attachShader(q, mk(g3.VERTEX_SHADER, VS)); g3.attachShader(q, mk(g3.FRAGMENT_SHADER, FS3)); g3.bindAttribLocation(q, 0, 'p'); g3.linkProgram(q); g3.useProgram(q); g3.bindBuffer(g3.ARRAY_BUFFER, g3.createBuffer()); g3.bufferData(g3.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g3.STATIC_DRAW); g3.enableVertexAttribArray(0); g3.vertexAttribPointer(0, 2, g3.FLOAT, false, 0, 0); U3 = {}; for (const k of ['res', 'vp', 't', 'pr', 'sc']) U3[k] = g3.getUniformLocation(q, k) }
  let host = null, W = 1, H = 1, mob = false, K = 1, F = 4, runs = [], mouse = { x: .5, y: .5, sx: .5, sy: .5 }, Q = 1, prog_ = 0, cot = 0;
  const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, t) => a + (b - a) * t, cl = x => Math.min(1, Math.max(0, x)), ez = x => x * x * (3 - 2 * x);
  function bead(x, y, r, sy = 1) { bg.drawImage(dome, (x - r) * K, (y - r * sy) * K, r * 2 * K, r * 2 * sy * K) }
  function sizeC() { const d = Math.min(devicePixelRatio || 1, 1.5) * Q; cv.width = W * d; cv.height = H * d }
  function size() { W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; mob = W < 821; sizeC(); K = mob ? 1.3 : 1; const m = Math.min(1, 1500 / Math.max(W, H)) * Math.max(.7, Q); SW = Math.round(W * m); SH = Math.round(H * m); gl.bindTexture(gl.TEXTURE_2D, sceneT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SW, SH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const c of [dc, bc]) { c.width = W * K; c.height = H * K } title(); runs = []; for (let i = 0; i < W * H / 1300; i++)bead(rnd(0, W), rnd(0, H), Math.pow(Math.random(), 3.2) * 3.8 + .8); if (!still) for (let i = 0; i < 60; i++)sim(.035) }
  function light() { const l = Math.min(1, 460 / innerWidth); lc.width = Math.ceil(innerWidth * l); lc.height = Math.ceil(innerHeight * l) }
  function sim(dt) {
    if (Math.random() < .6) bead(rnd(0, W), rnd(0, H), Math.pow(Math.random(), 2.6) * 2.8 + .7);
    if (Math.random() < dt * (mob ? 1.4 : 2.8) && runs.length < 26) runs.push({ x: rnd(0, W), y: rnd(-10, H * .6), r: rnd(3, 6.2), v: 0, z: rnd(0, 1.4) }); dg.clearRect(0, 0, dc.width, dc.height); dg.drawImage(bc, 0, 0);
    for (let i = runs.length; i--;) {
      const q = runs[i]; q.z -= dt; if (q.z < 0) { if (Math.random() < dt * .9) q.z = rnd(.1, .9); q.v += (52 * q.r - q.v * 1.5) * dt } else q.v *= Math.exp(-dt * 7); const py = q.y; q.y += q.v * dt; q.x += Math.sin(q.y * .045 + q.r * 9) * q.v * dt * .10; const dy = q.y - py;
      if (dy > .2) { bg.globalCompositeOperation = 'destination-out'; bg.lineCap = 'round'; bg.lineWidth = q.r * 1.9 * K; bg.beginPath(); bg.moveTo(q.x * K, py * K); bg.lineTo(q.x * K, q.y * K); bg.stroke(); bg.globalCompositeOperation = 'source-over'; if (Math.random() < dy * .05) { const r = rnd(.9, q.r * .42); bead(q.x, py - q.r * .9, r, 1.15); q.r -= r * .055 } }
      const st = 1 + Math.min(.75, q.v / 420); dg.drawImage(dome, (q.x - q.r * 1.25) * K, (q.y - q.r * 1.25 * st) * K, q.r * 2.5 * K, q.r * 2.5 * st * K); if (q.y > H + 20 || q.r < 1.4) runs.splice(i, 1)
    }
  }
  addEventListener('pointermove', e => { if (!host) return; const r = host.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / W; mouse.y = cl((e.clientY - r.top) / H) }, { passive: true });
  /* the title sits where the opening camera sees open sky */
  const titleT = tex(true); let tR = [0, 0, 1, 1];
  function title() {
    const c = document.createElement('canvas'), g = c.getContext('2d'), two = mob, F = 170, L = two ? ['Roshan’s', 'Realm'] : ['Roshan’s Realm']; g.font = F + 'px Bask'; g.letterSpacing = two ? '2px' : '10px'; const w = Math.max(...L.map(x => g.measureText(x).width)); c.width = w + 160; c.height = L.length * F * 1.12 + 150; g.font = F + 'px Bask'; g.letterSpacing = two ? '2px' : '10px'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter'; L.forEach((x, i) => { const y = 75 + F * .86 + i * F * 1.12; g.filter = 'blur(26px)'; g.fillStyle = '#0f0'; g.fillText(x, c.width / 2, y); g.filter = 'blur(1.6px)'; g.fillStyle = '#f00'; g.fillText(x, c.width / 2, y) }); put(titleT, c, true);
    const As = W / H, bw = As > 1.6 ? 1 : As / 1.6, bh = As > 1.6 ? 1.6 / As : 1, z0 = 1.04, cx = mob ? .578 : .5, cy = Math.min(1 - bh / z0 / 2, .70 - (mob ? .27 : .21) * bh / z0), ux = bw * (.58 + .42 / z0), uy = bh * (.58 + .42 / z0),
      fw0 = (two ? .74 : Math.min(.50, .62 * H * 1.6 / W)) * c.width / w;
    /* fit the name into the sky between the top links and the tower's weathervane */
    const tip = (.280 - cy) / (bh / z0) + .5, top = 58 / H, room = tip - .032 - top, tall = f => f * W * (F * (.86 + .23 + 1.12 * (L.length - 1) - .12)) / c.width / H,
      fw = Math.min(fw0, fw0 * room / tall(fw0)), sy = top + tall(fw) / 2 + (room - tall(fw)) * .93;
    tR = [.29 + .42 * cx, .29 + .42 * cy + (sy - .5) * uy, fw * ux, fw * W / H * (c.height / c.width) * uy]
  }
  const T = {}; let t0 = performance.now(), last = 0, n = 0, refog = 0, slow = 0, fr = 0, sp = 0, lt = 0; const bind = (u, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i) };
  function pick() { let want = null; if (walk ? prog_ < .997 || goalA() < .997 : A.getBoundingClientRect().bottom > 0) want = A; if (want && want !== host) { host = want; host.prepend(cv); size(); prog_ = goal(); cot = 0 } return want }
  const span_ = () => document.querySelector('.steps').offsetHeight, goalA = () => walk ? cl(scrollY / Math.max(1, span_())) : cl(-A.getBoundingClientRect().top / (A.offsetHeight * .8));
  /* how far through this view you have scrolled, 0 to 1 */
  const goal = () => { if (host === A) return goalA(); const r = host.getBoundingClientRect(); return cl((innerHeight - r.top) / (r.height * 1.02)) };
  let dX = .5, dY = .5, gF = 0, gG = 0; const DX = 1184 / 2048, DY = 866 / 1280, ss = (a, b, x) => ez(cl((x - a) / (b - a))); let pr0 = -1;
  /* letter and hint ride on the same eased number as the camera */
  function reveal() { const p = walk ? prog_ : 1; if (p === pr0) return; pr0 = p; if (!walk) return; const o = ss(.80, .97, p); letter.style.opacity = o.toFixed(3); letter.style.visibility = o > .01 ? 'visible' : 'hidden'; letter.style.transform = o < 1 ? `scale(${(.955 + .045 * o).toFixed(4)})` : ''; hint.style.opacity = (1 - ss(.0, .16, p)).toFixed(3); hint.style.visibility = p > .16 ? 'hidden' : 'visible'; root.classList.toggle('inside', p > .72); if (p > .93) letter.classList.add('in') }
  function scene(dt) {
    const g = goal(); prog_ = still ? 0 : lerp(prog_, g, 1 - Math.exp(-dt * 6.5)); if (Math.abs(g - prog_) < .0008) prog_ = g; const p = walk ? prog_ : 1, t = still ? 14 : (performance.now() - t0) / 1000 + 8;
    const As = W / H, bw = As > 1.6 ? 1 : As / 1.6, bh = As > 1.6 ? 1.6 / As : 1; let z, sw, sh, cx, cy, night, rain, go = 0, flood = 0;
    if (!walk) { z = 1.02; sw = bw / z; sh = bh / z; const st = .56; cx = Math.min(1 - sw / 2, Math.max(sw / 2, mob ? .585 : .50)); cy = Math.min(1.05 - sh / 2, Math.max(sh / 2 - .08, .70 - (st - .5) * sh)); night = .05; rain = 1 }
    else {/* walk: slow off the kerb, steady across the green, up the steps */
      const z0 = 1.04, w = cl(p / .90), e = .30 * w * w + .70 * ez(w), z1 = Math.max(2048 * bw / 92, 1280 * bh / 104); z = Math.exp(lerp(Math.log(z0), Math.log(z1), e)); sw = bw / z; sh = bh / z; const x0 = mob ? .578 : .50, y0 = Math.min(1 - bh / z0 / 2, .70 - (mob ? .27 : .21) * bh / z0), k = (1 - ss(0, .72, w)) * z0 / z; cx = DX + (x0 - DX) * k; cy = DY + (y0 - DY) * k; const bob = Math.sin(w * 26) * .0035 * Math.sin(w * 3.14) * sh; cy += bob; night = lerp(.05, .42, ss(0, .7, p)); rain = 1; go = w; flood = cl((p - .50) / .44)
    }
    dX = ((DX - cx) / sw + .5); dY = ((DY - cy) / sh + .5); gF = flood; gG = go;
    cot = 0; mouse.sx += (mouse.x - mouse.sx) * .04; mouse.sy += (mouse.y - mouse.sy) * .04;
    if (!still) { sim(dt); } else { dg.clearRect(0, 0, dc.width, dc.height); dg.drawImage(bc, 0, 0) } put(dropsT, dc);
    const d = new Date, mm = d.getMinutes() + d.getSeconds() / 60;
    if (n++ % 2 == 0 || still || Math.abs(g - prog_) > .002) { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SW, SH); gl.useProgram(P1.p); const u = P1.u; gl.uniform2f(u.res, SW, SH); gl.uniform2f(u.cam, cx, cy); gl.uniform2f(u.span, sw, sh); gl.uniform1f(u.zm, z); gl.uniform2f(u.act, .5, 0); gl.uniform1f(u.t, t); gl.uniform1f(u.night, night); gl.uniform1f(u.rain, rain); gl.uniform1f(u.cot, cot); gl.uniform1f(u.hr, (d.getHours() % 12 + mm / 60) * Math.PI / 6); gl.uniform1f(u.mn, mm * Math.PI / 30); gl.uniform1f(u.mx, (mouse.sx - .5) * -2); bind(u.hills, 0, T.hills); bind(u.town, 1, T.town); bind(u.near, 2, T.near); bind(u.lights, 3, T.lights); bind(u.doorT, 4, T.doorT); bind(u.doorL, 5, T.doorL); bind(u.titleT, 6, titleT); gl.uniform4f(u.tR, ...tR); gl.uniform1f(u.tA, !walk ? 0 : 1 - ss(.02, .30, p)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sceneT); gl.generateMipmap(gl.TEXTURE_2D) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(P2.p); const v = P2.u; gl.uniform2f(v.res, cv.width, cv.height); gl.uniform2f(v.vp, W, H); gl.uniform2f(v.off, (mouse.sx - .5) * -.01, (mouse.sy - .5) * -.006); gl.uniform1f(v.t, t); gl.uniform1f(v.night, night); gl.uniform1f(v.up, 0); gl.uniform1f(v.dn, walk ? 0 : H * .42); gl.uniform1f(v.go, gG); gl.uniform1f(v.flood, gF); gl.uniform2f(v.door, dX, dY); bind(v.scene, 0, sceneT); bind(v.drops, 1, dropsT); bind(v.fogT, 2, fogT); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  function paper(now) { if (!g3 || now - lt < 40 && !still) return; lt = now; const pr = walk ? .30 : .2; sp = still ? pr : lerp(sp, pr, .12); g3.viewport(0, 0, lc.width, lc.height); g3.uniform2f(U3.res, lc.width, lc.height); g3.uniform2f(U3.vp, innerWidth, innerHeight); g3.uniform1f(U3.t, still ? 5 : now / 1000); g3.uniform1f(U3.pr, sp); g3.drawArrays(g3.TRIANGLES, 0, 3) }
  function loop(now) { if (!still) requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (document.hidden) return; paper(now); const on = pick(); reveal(); if (!on) return; if (++fr > 50) { slow = slow * .95 + (dt > .028 ? .05 : 0); if (slow > .6 && Q > .5) { Q *= .8; slow = 0; fr = 0; sizeC() } } scene(dt) }
  const load = k => new Promise(r => { const i = new Image; i.onload = () => { T[k] = tex(true, i); r() }; i.src = TEX[k] });
  Promise.all([...Object.keys(TEX).map(load), document.fonts.load('100px Bask')]).then(() => { light(); root.classList.add('gl'); let ow = innerWidth, oh = innerHeight; addEventListener('resize', () => { if (innerWidth !== ow || Math.abs(innerHeight - oh) > 120) { ow = innerWidth; oh = innerHeight; light(); if (host) size(); if (still) loop(performance.now()) } }); if (still) { const f = () => loop(performance.now()); f(); addEventListener('scroll', () => requestAnimationFrame(f), { passive: true }) } else requestAnimationFrame(loop) });
})();
