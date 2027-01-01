/* Meer und Sand mit Licht, für Spiele mit Blick über den Strand. Für jeden Bildpunkt wird ausgerechnet, wo der Blick den Boden trifft:
   Draußen liegt Wasser mit Wellen, Himmelsspiegelung und Sonnenglitzer, dann kommt der auslaufende Saum mit Schaum, der nasse Sand und der trockene mit Rippeln,
   Kuhlen und Körnern. Maße in Metern, die Wasserkante liegt bei z = 0. Ohne WebGL oder wenn es ruckelt, sagt male() falsch und das Spiel malt wie früher. */
window.StrandLicht = function (klar) {
  const VS = 'attribute vec2 a;uniform vec2 g;varying vec2 p;void main(){p=vec2((a.x*.5+.5)*g.x,(.5-a.y*.5)*g.y);gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 p;uniform sampler2D N,R;uniform vec4 cam;uniform vec4 blick;uniform float t,hoch,dicht;uniform vec3 sonne,sof,h0,h1,h2,w0,w1,w2,s0,s1,s2;
float zuf(vec2 q){q=fract(q*vec2(.1031,.1030));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x*17.);}
vec3 T(vec2 u){return texture2D(N,u).xyz*2.-1.;}
vec3 himmel(float y){y=clamp(y,0.,1.);return y<.3?mix(h2,h1,y/.3):mix(h1,h0,(y-.3)/.7);}
void main(){
float tx=(p.x-blick.x)/blick.z,ty=max(p.y-blick.y,.15)/blick.z,w=cam.y/ty;vec3 D=vec3(blick.w*tx+cam.w,-ty,blick.w-cam.w*tx);
vec2 q=cam.xz+w*D.xz;vec3 V=-normalize(D);float fern=clamp(w/70.,0.,1.),fein=1./(1.+w*.07),pix=w*dicht/blick.z;
vec3 gr=T(q/vec2(31.,23.)+t*vec2(.004,.002)),kl=T(q/7.3-t*vec2(.012,.02));
float lauf=.18+.62*sin(t*.8+gr.z*1.3)+gr.z*.5+kl.z*.16;
float tief_=q.y-lauf;vec3 f;
if(tief_>0.){
 // Wasser: zwei Lagen kleine Wellen, dazu lange Dünung, die zum Strand läuft
 vec3 a=T(q/5.1+vec2(.021,-.045)*t),b=T(vec2(q.y,-q.x)/3.4+vec2(-.04,.018)*t),c=T(q/17.+vec2(-.006,-.018)*t);
 vec3 e=T(q/1.37+vec2(.05,-.09)*t);a.xy+=e.xy*.55*clamp(1.4-w*.12,0.,1.);float ruh=smoothstep(0.,3.5,tief_);vec2 st=(a.xy*.34+vec2(-b.y,b.x)*.26+c.xy*.3)*hoch*mix(.25,1.,ruh)*mix(.55,1.,fein);
 float ph=q.y*1.05+t*1.05+gr.z*2.2+kl.z*.5,dun=sin(ph)*.5+.5;st.y+=cos(ph)*.16*ruh*fein*hoch;
 vec3 n=normalize(vec3(-st.x,1.,-st.y));float F=.03+.62*pow(1.-max(dot(n,V),0.),4.);vec3 r=reflect(-V,n);r.y=abs(r.y);
 float d=clamp(tief_/26.,0.,1.);vec3 grund=mix(w2,w1,smoothstep(0.,.3,d));grund=mix(grund,w0,smoothstep(.25,1.,d));
 grund=mix(mix(s1,w2,.25)*.97,grund,smoothstep(0.,2.6,tief_));
 grund=mix(grund,w0*.82,clamp(-st.y*1.1+.02,0.,.5)*smoothstep(1.5,7.,tief_));grund=mix(grund,w2,clamp(st.y*1.5*dun,0.,.55)*(1.-fern));
 float netz=1.-smoothstep(0.,.16,abs(a.z-b.z+c.z*.3));grund+=netz*.16*smoothstep(.1,1.,tief_)*(1.-smoothstep(3.,9.,tief_))*fein*sof;
 f=mix(grund,himmel(r.y*.9),F);
 float g=max(dot(r,sonne),0.);f+=sof*(pow(g,mix(420.,110.,fern))*1.5+pow(g,26.)*.13);
 // Schaum: der Saum am Ufer und flache Linien, die hereinrollen, mit Löchern wie Spitze
 float f1=T(q/1.9+vec2(.01,.05)*t).z,f2=T(vec2(q.y,q.x)/2.6-vec2(.06,.0)*t).z,f3=T(q/.83+vec2(0.,.07)*t).z;float spitze=1.-smoothstep(.0,.3,abs(f1-f2)+f3*.08);
 float nah=mix(1.,.5,fern),saum=(1.-smoothstep(.02,.16+.1*f1,tief_))*.95+spitze*(1.-smoothstep(.1,1.9+gr.z,tief_))*.75;
 float u=fract((q.y+gr.z*2.4+kl.z*.7+T(q/2.9).z*.35)/7.3+t*.115),li=smoothstep(.0,.05,u)*(1.-smoothstep(.05,.34,u))*smoothstep(-.25,.35,gr.z+f1*.4)*(1.-smoothstep(9.,19.,tief_))*smoothstep(.6,2.4,tief_);
 saum+=li*mix(spitze,1.,smoothstep(.16,.02,u))*.85;float kopf=smoothstep(.62,.95,c.z*.6+a.z*.5)*smoothstep(12.,30.,tief_)*(hoch-.72)*.8;saum+=kopf;
 f=mix(f,mix(vec3(1.),h2,.22),clamp(saum,0.,1.)*nah);
 f=mix(f,mix(w0,h2,.3),smoothstep(.55,1.,fern)*.55);
}else{
 // Sand: je weiter oben, desto heller. Rippeln vom Wind, zertretene Kuhlen, einzelne Körner
 float o=-q.y;vec3 k1=T(mat2(.83,.56,-.56,.83)*q/9.3),k2=T(mat2(.31,.95,-.95,.31)*q/4.1+.3),k3=T(mat2(.71,-.7,.7,.71)*q/1.7);
 float nass_=1.-smoothstep(.0,1.,(o-.35-kl.z*.14)/.75);nass_=max(nass_,(1.-smoothstep(.0,.5,-tief_))*.9);
 f=mix(s0,s1,smoothstep(.2,2.1,o+gr.z*.5));f=mix(f,s2,smoothstep(2.,11.,o+gr.z*1.5+k1.z*.8));
 float trock=1.-nass_,rz=q.y*13.+q.x*3.2+k1.z*3.6+gr.z*6.,rip=smoothstep(.1,.75,gr.x*.6+k1.z*.5+.35)*trock*clamp(1.5-w*.07,0.,1.);
 float mulde=smoothstep(.05,.6,k1.z+k2.z*.5);vec2 st=(gr.xy*.1+k1.xy*.1+k2.xy*(.03+.11*mulde)*clamp(1.5-w*.04,.15,1.)+k3.xy*.07*mulde*clamp(1.2-w*.07,0.,1.))*mix(.15,1.,trock);st+=vec2(.24,.97)*(cos(rz)+.35*cos(rz*2.+1.))*.085*rip*(1.-mulde);
 vec3 n=normalize(vec3(-st.x,1.,-st.y));vec3 L=normalize(vec3(sonne.x,max(sonne.y,.42),sonne.z));
 float li=dot(n,L)/L.y-1.;f=mix(f,f*mix(vec3(.8,.66,.62),s0,.25),clamp(-li*1.5,0.,.75)*mix(.5,1.,trock));f=mix(f,min(s2*1.06,vec3(1.)),clamp(li*1.3,0.,.7));
 f*=1.+(k2.z*.035+gr.z*.03)*trock;
 float kr=clamp(.028/pix,0.,1.)*trock;vec2 ko=floor(q/.022);float z=zuf(ko);f*=1.+(z-.5)*.11*kr;f=mix(f,s0*.72,step(.975,z)*kr*.6);f+=step(.9965,zuf(ko+7.))*kr*.5*pow(max(0.,sin(t*1.4+z*60.+cam.x*9.)),3.)*sof;
 // nass: dunkler, und der Himmel spiegelt sich darin
 vec3 m=normalize(vec3(-st.x*.5-kl.x*.03,1.,-st.y*.5-kl.y*.03)),r=reflect(-V,m);r.y=abs(r.y);float F=.05+.75*pow(1.-max(dot(m,V),0.),3.);vec3 nf=mix(f*vec3(.77,.74,.73),himmel(r.y*.9),F*.75);nf+=sof*pow(max(dot(r,sonne),0.),60.)*.5;f=mix(f,nf,nass_);
 float alt=.95+gr.z*.5+kl.z*.16,l=abs(q.y+alt*.62-.1);f=mix(f,vec3(1.),(1.-smoothstep(.0,.05+pix,l))*.4*smoothstep(-.3,.3,kl.x+k2.z*.6));
}
gl_FragColor=vec4(clamp(f,0.,1.),1.);}`;
  let cv = null, gl = null, O = {}, kaputt = false, fein = .62, uhr = 0, zaeh = 0, pause = 0, zuletzt = '', C_ = {};
  const rgb = f => C_[f] || (C_[f] = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16) / 255));
  function start() {
    if (gl) return true; if (kaputt) return false; try {
      cv = document.createElement('canvas'); const k = cv; k.addEventListener('webglcontextlost', e => { e.preventDefault(); if (cv === k) { gl = null; kaputt = true; } }); const g = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!g || g.isContextLost()) { kaputt = true; return false; }
      const S = (t, q) => { const s = g.createShader(t); g.shaderSource(s, q); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s) || 'Shader'); return s; }, P = g.createProgram(); g.attachShader(P, S(g.VERTEX_SHADER, VS)); g.attachShader(P, S(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw Error('Shader'); g.useProgram(P);
      O = {}; for (const n of 'g N cam blick t hoch dicht sonne sof h0 h1 h2 w0 w1 w2 s0 s1 s2'.split(' ')) O[n] = g.getUniformLocation(P, n); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      const [n, b] = window.WasserKarten.normalMap(); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, n, n, 0, g.RGBA, g.UNSIGNED_BYTE, b); g.generateMipmap(g.TEXTURE_2D); for (const [x, y] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.REPEAT]]) g.texParameteri(g.TEXTURE_2D, x, y); const A = g.getExtension('EXT_texture_filter_anisotropic'); if (A) g.texParameterf(g.TEXTURE_2D, A.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, g.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); g.uniform1i(O.N, 0); gl = g;
    } catch (e) { window.MERK && MERK('Strandlicht', e); kaputt = true; gl = null; } return !kaputt;
  }
  const L = { fest: null, get an() { return !!gl && !kaputt; }, get fein() { return fein; },
    male(c, W, H, k, Fo, T, zeit, hoch) { // k: Kamera, T: Farben der Tageszeit
      const j = performance.now(), d = j - uhr; uhr = j; if (L.fest === false || kaputt) return false; if (L.fest === null && d < 300) { zaeh = zaeh * .96 + (d > 27 ? .04 : 0); if (zaeh > .6 && j > pause) { zaeh = 0; pause = j + 2500; if (fein > .45) fein = .42; else if (fein > .35) fein = .3; else { kaputt = true; return false; } } } // ruckelt es, wird es erst gröber, dann bleibt es gemalt
      if (!start()) return false; const g = gl, hy = Math.max(0, Math.floor(k.hy * H)), h = H - hy; if (h < 2) return true; const q = Math.min(devicePixelRatio || 1, 2.5) * fein, w_ = Math.max(8, Math.round(W * q)), h_ = Math.max(8, Math.round(h * q)); if (cv.width !== w_ || cv.height < h_ || cv.height > h_ * 1.5) { cv.width = w_; cv.height = h_; } g.viewport(0, cv.height - h_, w_, h_);
      g.uniform2f(O.g, W, h); g.uniform4f(O.cam, k.x, k.y, k.z, Math.sin(k.a)); g.uniform4f(O.blick, W / 2, k.hy * H - hy, Fo, Math.cos(k.a)); g.uniform1f(O.t, klar ? 2 : zeit % 6000); g.uniform1f(O.hoch, hoch); g.uniform1f(O.dicht, 1 / q); const [a, e] = T.so, l = Math.hypot(1, e); g.uniform3f(O.sonne, Math.sin(a) / l, e / l, Math.cos(a) / l); g.uniform3fv(O.sof, rgb(T.so[2])); for (const i of [0, 1, 2]) { g.uniform3fv(O['h' + i], rgb(T.him[i])); g.uniform3fv(O['w' + i], rgb(T.see[i])); g.uniform3fv(O['s' + i], rgb(T.sand[i])); }
      g.drawArrays(g.TRIANGLES, 0, 3); if (!gl) return false; c.drawImage(cv, 0, 0, w_, h_, 0, hy, W, h); return true;
    } };
  return L;
};
