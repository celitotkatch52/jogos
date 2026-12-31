// A FOTOGRAFIA: brilho das luzes, raios de sol, cor final da imagem e o que cai do céu (chuva, neve, brasas e poeira).
import * as T from './three.js';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function criaFoto(render) {
  const alvo = (n, s) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: s, depthBuffer: !!s }), cheio = alvo(1, 4), a = alvo(4, 0), b = alvo(4, 0), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), cena = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; cena.add(quad);
  const mat = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false });
  const claro = mat({ t: { value: null }, corte: { value: .82 } }, 'uniform sampler2D t;uniform float corte;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(corte,corte+.6,l),1.);}');
  const borra = mat({ t: { value: null }, d: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.07;gl_FragColor=vec4(c,1.);}');
  const raios = mat({ t: { value: null }, s: { value: new T.Vector2() }, f: { value: 0 } }, 'uniform sampler2D t;uniform vec2 s;uniform float f;void main(){vec3 b=texture2D(t,v).rgb,c=vec3(0.);vec2 p=v,d=(s-v)/18.*.8;float w=1.;for(int i=0;i<18;i++){p+=d;c+=texture2D(t,p).rgb*w;w*=.93;}gl_FragColor=vec4(b+c/18.*f,1.);}');
  const fim = mat({ t: { value: null }, l: { value: null }, forca: { value: .6 }, tom: { value: new T.Color('#fff') }, q: { value: 0 } }, `uniform sampler2D t,l;uniform float forca,q;uniform vec3 tom;void main(){vec3 c=texture2D(t,v).rgb+texture2D(l,v).rgb*forca;c=mix(c,c*tom,.6);c=c/(1.+max(vec3(0.),c-.75)*.42);float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.14);c=c*c*(3.-2.*min(c,vec3(1.)))*.22+c*.8;vec2 e=v-.5;c*=1.-dot(e,e)*.55;c+=q;gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`);
  const passa = (m, para) => { quad.material = m; render.setRenderTarget(para); render.render(cena, cam); }, sol = new T.Vector3();
  return {
    ligada: true, tom: fim.uniforms.tom.value, relampago: 0, dir: new T.Vector3(0, .2, -1), raio: 1,
    mede(w, h) { cheio.setSize(w, h); const x = Math.max(2, w >> 2), y = Math.max(2, h >> 2); a.setSize(x, y); b.setSize(x, y); this.w = x; this.h = y; },
    tira(c, ca) {
      if (!this.ligada) { render.setRenderTarget(null); render.render(c, ca); return; }
      render.setRenderTarget(cheio); render.render(c, ca); claro.uniforms.t.value = cheio.texture; passa(claro, a);
      sol.copy(this.dir).multiplyScalar(500).add(ca.position).project(ca); const vis = sol.z < 1 ? Math.max(0, 1.25 - Math.max(Math.abs(sol.x), Math.abs(sol.y)) * .8) : 0; raios.uniforms.s.value.set(sol.x * .5 + .5, sol.y * .5 + .5); raios.uniforms.f.value = vis * this.raio * 1.5; raios.uniforms.t.value = a.texture; passa(raios, b);
      let x = b, y = a; for (const k of [1, 2.2]) { borra.uniforms.t.value = x.texture; borra.uniforms.d.value.set(k / this.w, 0); passa(borra, y); borra.uniforms.t.value = y.texture; borra.uniforms.d.value.set(0, k / this.h); passa(borra, x); }
      fim.uniforms.t.value = cheio.texture; fim.uniforms.l.value = x.texture; fim.uniforms.q.value = this.relampago * .1; passa(fim, null);
    },
  };
}
// partículas em volta da câmera: a caixa anda junto, e o que sai de um lado volta do outro
const TIPOS = { chuva: { vel: [4, -62, 0], cor: '#c5d6e2', op: .34, n: 1 }, neve: { vel: [5, -6, 0], cor: '#ffffff', op: .85, tam: 1.5, n: .8 }, brasa: { vel: [3, 7, 0], cor: '#ff9a3c', op: .95, tam: 1.3, n: .45 }, poeira: { vel: [6, 1, 0], cor: '#ffd9a0', op: .5, tam: .8, n: .5 }, polen: { vel: [2, 1, 0], cor: '#fff3c0', op: .6, tam: .7, n: .35 } };
export function criaQueda(cena) {
  const N = 1100, C = [70, 44, 90], sem = new Float32Array(N * 6), ponta = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const p = [Math.random(), Math.random(), Math.random()]; sem.set([...p, ...p], i * 6); ponta[i * 2 + 1] = 1; } const u = { off: { value: new T.Vector3() }, risco: { value: new T.Vector3() }, cor: { value: new T.Color() }, op: { value: 0 }, tam: { value: 1 }, alto: { value: 600 } };
  const cal = `attribute float ponta;uniform vec3 off,risco;uniform float tam,alto;varying float a;void main(){vec3 C=vec3(${C.map(x => x.toFixed(1))});vec3 p=mod(position*C-off,C)-C*.5;p+=cameraPosition+risco*ponta;vec4 m=viewMatrix*vec4(p,1.);a=smoothstep(45.,18.,-m.z)*smoothstep(1.,5.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=clamp(tam*alto*.16/max(1.,-m.z),1.,16.);}`, mk = f => new T.ShaderMaterial({ uniforms: u, vertexShader: cal, fragmentShader: 'uniform vec3 cor;uniform float op;varying float a;void main(){' + f + '\n#include <colorspace_fragment>\n}', transparent: true, depthWrite: false });
  const geo = (s, p) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(s, 3)); g.setAttribute('ponta', new T.BufferAttribute(p, 1)); return g; }, linhas = new T.LineSegments(geo(sem, ponta), mk('gl_FragColor=vec4(cor,op*a);')), pts = new T.Points(geo(new Float32Array(Array.from({ length: N * 3 }, Math.random)), new Float32Array(N)), mk('float r=length(gl_PointCoord-.5);gl_FragColor=vec4(cor,op*a*smoothstep(.5,.1,r));')); for (const o of [linhas, pts]) { o.frustumCulled = false; cena.add(o); }
  let tipo = null, forca = 0; const an = [0, 0, 0];
  return { atualiza(quer, dt, cam, v, h) { if (quer !== tipo) { forca -= dt * 1.6; if (forca <= 0) { forca = 0; tipo = quer; } } else forca = Math.min(1, forca + dt * .7); const t = TIPOS[tipo]; linhas.visible = tipo === 'chuva' && forca > 0; pts.visible = !!t && tipo !== 'chuva' && forca > 0; if (!t) return; for (let k = 0; k < 3; k++) an[k] = (an[k] + t.vel[k] * dt) % C[k]; const p = cam.position, m = (x, c) => (x % c + c) % c; u.off.value.set(m(p.x - an[0], C[0]), m(p.y - an[1], C[1]), m(p.z - an[2], C[2])); u.risco.value.set(t.vel[0] * .03, t.vel[1] * .03, v * .022); u.cor.value.set(t.cor); u.op.value = t.op * forca; u.tam.value = t.tam || 1; u.alto.value = h; (linhas.visible ? linhas : pts).geometry.setDrawRange(0, Math.floor(N * t.n) * (linhas.visible ? 2 : 1)); } };
}
