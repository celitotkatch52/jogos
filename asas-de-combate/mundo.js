// O MUNDO do Asas de Combate: o caminho do desfiladeiro, o relevo, o céu, os túneis e a vegetação.
// Tudo no jogo usa "coordenadas do caminho": u = para o lado, a partir do meio; y = altura; z = distância voada.
import * as T from './three.js';
export const ZONA = 4200, TUNEL = 380; // tamanho de cada cenário; o fim de cada um é um túnel, e o seguinte começa na saída
// ceu: alto, meio e horizonte. astro: direção do sol ou da lua. nuvem: cor e quantidade. cai: o que voa no ar. tom: cor final da imagem
export const LUGARES = [
  { nome: 'Serra ao amanhecer', foto: 'fotos/musgo.jpg', ceu: ['#3a74b4', '#a4c6da', '#ffdcac'], astro: [-.3, .2, -1], sol: '#ffd79a', nuvem: ['#f4dccb', .5], luz: '#ffe9cf', sombra: '#5f7a4a', claro: 1.8, longe: 620, cai: 'polen', tom: '#fff3e0', rocha: ['#5d5a4a', '#7b7660', '#6a6552', '#8a8468'], topo: '#4e8f38', chao: '#6aa544', rio: '#2f8fa8', forma: 0, alto: 46, largo: 34, enfeite: 'arvore' },
  { nome: 'Deserto ao pôr do sol', ceu: ['#40427f', '#d9705f', '#ffb765'], astro: [-.24, .13, -1], sol: '#ff9a45', nuvem: ['#8a4f6c', .62], luz: '#e6bcc6', sombra: '#75505f', claro: 1.75, longe: 680, cai: 'poeira', tom: '#fff0e0', rocha: ['#9c4426', '#c9683a', '#e0935a', '#b5532c'], topo: '#d98a50', chao: '#e2b271', rio: null, foto: 'fotos/arenito.jpg', forma: 1, alto: 54, largo: 25, enfeite: 'cacto' },
  { nome: 'Vale do temporal', foto: 'fotos/musgo.jpg', ceu: ['#27323d', '#46545f', '#8a99a3'], astro: [.2, .5, -1], sol: '#8fa5b5', nuvem: ['#333e48', 1], luz: '#a9bccb', sombra: '#3d4a41', claro: 1.7, longe: 420, cai: 'chuva', raios: true, tom: '#eaf3fa', rocha: ['#3f4540', '#575e56', '#4a514b', '#666e64'], topo: '#3c6b3c', chao: '#4a7a42', rio: '#4d6a6c', forma: 2, alto: 58, largo: 32, enfeite: 'arvore' },
  { nome: 'Picos da aurora', foto: 'fotos/gelo.jpg', ceu: ['#060d28', '#12305a', '#3d7396'], astro: [.34, .36, -1], sol: '#d3e2ff', lua: true, aurora: true, nuvem: ['#1c3556', .28], luz: '#9dc0ee', sombra: '#38507a', claro: 1.75, longe: 640, cai: 'neve', tom: '#eaf4ff', rocha: ['#4b5564', '#667385', '#566274', '#7b899b'], topo: '#f4f9fd', chao: '#e6eff6', rio: '#6fb2cc', forma: 2, alto: 62, largo: 38, enfeite: 'pinheiro' },
  { nome: 'Vale do vulcão', foto: 'fotos/lava.jpg', ceu: ['#1d1128', '#6d2a35', '#e8743f'], astro: [.12, .08, -1], sol: '#ff7a35', nuvem: ['#2c1c26', .85], luz: '#d9a2a0', sombra: '#6a3a3a', claro: 2.3, longe: 560, cai: 'brasa', tom: '#fff0e6', rocha: ['#2f262d', '#453640', '#3a2d33', '#574048'], topo: '#4d3a40', chao: '#3b2f34', rio: '#ff7a1f', lava: true, forma: 2, alto: 52, largo: 30, enfeite: 'pedra' },
];
export const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mist = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t);
export const sorte = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const bola = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const onda = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = suave(x - i), v = suave(y - j); return mist(mist(bola(i, j), bola(i + 1, j), u), mist(bola(i, j + 1), bola(i + 1, j + 1), u), v); };
export const zona = z => Math.max(0, Math.floor(z / ZONA)), lugar = z => LUGARES[zona(z) % LUGARES.length];
// o meio do desfiladeiro serpenteia; na largada é reto
export const meio = z => { const k = suave(lim(z / 500, 0, 1)); return k * (74 * Math.sin(z / 260) + 15 * Math.sin(z / 131 + 1.3)); };
export const rumo = z => (meio(z + 3) - meio(z - 3)) / 6;
export const RAIO = 14; // do túnel
// 0 = céu aberto, 1 = dentro do túnel
export const noTunel = z => { const r = z % ZONA; return z > 0 && r > ZONA - TUNEL; };
const perto = z => { const r = z % ZONA, d = r > ZONA / 2 ? ZONA - TUNEL - r : z < ZONA ? 999 : r; return 1 - suave(lim(d / 130, 0, 1)); };
export const largura = z => mist(23 - Math.min(5, zona(z)) + 6 * (onda(z / 130, 9) - .5), RAIO, perto(z));
export function altura(u, z) {
  const l = lugar(z), x = meio(z) + u, d = Math.abs(u), n = onda(x / 17, z / 17), n2 = onda(x / 6.5 + 40, z / 6.5), e = d - largura(z) - (n - .5) * 7 * (1 - perto(z));
  const chao = l.rio ? (d < 7 + n * 3 ? -1.6 : .5 + n2 * 1.3) : .2 + n * 2.6 + n2 * .7; if (e <= 0) return chao;
  let t = Math.min(1, e / l.largo), h; if (l.forma === 1) { const q = t * 4, i = Math.floor(q); h = (i + suave(lim((q - i) * 2.6, 0, 1))) / 4; } else h = l.forma === 2 ? Math.pow(t, .82) : suave(Math.pow(t, .75));
  return chao + h * (l.alto + (onda(x / 60, z / 60) - .4) * 34) + (n2 - .5) * 8 * Math.min(1, t * 3) * (l.forma === 2 ? 1.7 : 1);
}

/* ---------- texturas feitas na hora ---------- */
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const brilho = new T.CanvasTexture(tela(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#ffffffcc'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
export const fumaca = new T.CanvasTexture(tela(96, 96, g => { for (let i = 0; i < 26; i++) { const a = bola(i, 3) * 6.3, d = bola(i, 5) * 24, x = 48 + Math.cos(a) * d, y = 48 + Math.sin(a) * d, R = 10 + bola(i, 8) * 14, r = g.createRadialGradient(x, y, 0, x, y, R); r.addColorStop(0, '#ffffff55'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 96, 96); } }));
const grao = new T.CanvasTexture(tela(256, 256, (g, w) => { const d = g.createImageData(w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { let v = 0, a = .5, f = 8; for (let o = 0; o < 5; o++) { const m = f, X = x / w * f, Y = y / w * f, i = Math.floor(X), j = Math.floor(Y), s = suave(X - i), t = suave(Y - j), q = (p, r) => bola((p % m) + o * 77, (r % m) + 13); v += a * mist(mist(q(i, j), q(i + 1, j), s), mist(q(i, j + 1), q(i + 1, j + 1), s), t); a *= .55; f *= 2; } const racha = Math.abs(v - .5) < .018 ? -46 : 0, c = 178 + (v - .5) * 230 + racha, k = (y * w + x) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = lim(c, 60, 255); d.data[k + 3] = 255; } g.putImageData(d, 0, 0); }));
grao.wrapS = grao.wrapT = T.RepeatWrapping; grao.anisotropy = 4;
const correnteza = new T.CanvasTexture(tela(128, 256, (g, w, h) => { g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { g.fillStyle = bola(i, 1) > .5 ? '#ffffff88' : '#7a7a7a55'; g.fillRect(bola(i, 2) * w, bola(i, 3) * h, 1 + bola(i, 4) * 3, 8 + bola(i, 5) * 34); } })); correnteza.wrapS = correnteza.wrapT = T.RepeatWrapping;

/* ---------- cena ---------- */
export function criaMundo(cena) {
  const cor = h => new T.Color(h), P = LUGARES.map(l => ({ ...l, rocha: l.rocha.map(cor), nuv: cor(l.nuvem[0]), dir: new T.Vector3(...l.astro).normalize(), topo: cor(l.topo), chao: cor(l.chao), ceu: l.ceu.map(cor), sol: cor(l.sol), luz: cor(l.luz), sombra: cor(l.sombra), rio: l.rio && cor(l.rio) }));
  const hemi = new T.HemisphereLight('#fff', '#555', 1.7), sol = new T.DirectionalLight('#fff', 2.5); sol.position.set(-60, 90, 30); cena.add(hemi, sol, sol.target); cena.fog = new T.Fog('#d3ecf4', 120, 640);
  const uni = { a: { value: new T.Color() }, m: { value: new T.Color() }, b: { value: new T.Color() }, s: { value: new T.Color() }, nu: { value: new T.Color() }, q: { value: new T.Vector3(0, .3, -1) }, t: { value: 0 }, nq: { value: .5 }, noite: { value: 0 }, au: { value: 0 }, rel: { value: 0 } };
  const ceu = new T.Mesh(new T.SphereGeometry(900, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: uni, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 a,m,b,s,nu,q;uniform float t,nq,noite,au,rel;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float f4(vec2 p){return n(p)*.5+n(p*2.1)*.26+n(p*4.3)*.15+n(p*8.9)*.09;}
    void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(b,m,smoothstep(0.,.26,y));c=mix(c,a,smoothstep(.16,.75,y));float k=max(dot(d,normalize(q)),0.);
    if(noite>.01){vec2 g=vec2(atan(d.x,-d.z)*90.,d.y*90.);float e=h(floor(g));vec2 r=fract(g)-.5;c+=vec3(.9,.95,1.)*step(.985,e)*smoothstep(.35,.0,length(r))*(.6+.4*sin(t*3.+e*900.))*noite*smoothstep(.05,.3,d.y);}
    if(au>.01){float x=atan(d.x,-d.z);for(int i=0;i<3;i++){float o=float(i),w=.27+o*.11+.09*sin(x*2.3+t*.16+o*2.)+.05*sin(x*5.1-t*.22+o);float r=d.y-w,z=smoothstep(-.012,.02,r)*exp(-max(r,0.)*8.5);c+=mix(vec3(.12,1.,.55),vec3(.55,.25,1.),clamp(r*4.5,0.,1.))*z*(.35+.65*n(vec2(x*26.+o*9.,t*.5)))*au*(.62-o*.13);}}
    c+=s*(pow(k,mix(1300.,2600.,noite))*7.+pow(k,mix(90.,240.,noite))*.55+pow(k,9.)*.3*(1.-noite*.6));
    if(d.y>.015){vec2 p=d.xz/(d.y+.13)*vec2(1.1,1.7)+vec2(t*.012,t*.03);float f=f4(p),q2=f4(p+vec2(-.12,.2));float o=smoothstep(.62-nq*.42,.86-nq*.3,f)*smoothstep(.015,.16,d.y);vec3 l=mix(nu,nu*.55+s*.75,clamp((q2-f)*2.6+.35+pow(k,5.)*.7,0.,1.));l+=vec3(.75,.85,1.)*rel*n(p*.8+rel);c=mix(c,l,o*.9);}
    c+=vec3(.5,.6,.8)*rel*.35;gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); ceu.renderOrder = -9; cena.add(ceu);

  // relevo: pedaços que são reaproveitados conforme o avião avança
  const PED = 60, FILA = 13, N = 12, U = []; for (let u = 0; u <= 9; u += 4.5) U.push(u); for (let u = 13; u < 60; u += 3.4) U.push(u); for (const u of [66, 76, 90, 112, 140]) U.push(u); const LADO = [...U.slice(1).reverse().map(u => -u), ...U], C = LADO.length;
  const chaoMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, map: grao }), jaTem = {}, fotos = LUGARES.map(l => { if (!l.foto) return null; if (jaTem[l.foto]) return jaTem[l.foto]; const f = jaTem[l.foto] = new T.TextureLoader().load(l.foto); f.wrapS = f.wrapT = T.RepeatWrapping; f.colorSpace = T.SRGBColorSpace; f.anisotropy = 6; return f; }), aguaMat = new T.MeshPhongMaterial({ map: correnteza, shininess: 90, specular: '#a8c4cc', transparent: true, opacity: .93 }), lavaMat = new T.MeshBasicMaterial({ map: correnteza });
  // onde o lugar tem foto de rocha, ela cobre os paredões; o chão e os topos continuam pintados
  const chaoDe = fotos.map((f, i) => { if (!f) return chaoMat; const m = chaoMat.clone(); m.customProgramCacheKey = () => 'foto'; m.onBeforeCompile = s => { s.uniforms.foto = { value: f }; s.vertexShader = 'varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;'); s.uniforms.lava = { value: LUGARES[i].lava ? 1 : 0 }; s.uniforms.solo = { value: LUGARES[i].forma === 1 ? 0 : 1 }; s.fragmentShader = 'varying vec3 vL;uniform sampler2D foto;uniform float lava,solo;float brasa=0.;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.26,.04)*brasa*5.;').replace('#include <color_fragment>', `#include <color_fragment>
    {vec3 nn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));float cima=abs(dot(nn,(viewMatrix*vec4(0.,1.,0.,0.)).xyz));vec3 a=texture2D(foto,vec2(vL.z/30.,vL.y/30.)).rgb,b=texture2D(foto,vec2(vL.z/12.+.3,vL.y/12.)).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,mix(a,texture2D(foto,vec2(vL.x/26.,vL.z/30.)).rgb*1.12,smoothstep(.62,.95,cima))*(.62+b.r*.75)*1.25,smoothstep(2.,6.5,vL.y)*(1.-solo*smoothstep(.72,.9,cima)));brasa=max(0.,a.r-a.g*1.5-.12)*smoothstep(2.,6.5,vL.y)*(1.-smoothstep(.7,.9,cima))*lava;}`); }; return m; });
  // água: ondinhas que quebram o reflexo do sol, e o céu espelhado quando se olha de lado
  aguaMat.shininess = 42; const reflexo = { value: new T.Color() }; aguaMat.onBeforeCompile = s => { s.uniforms.reflexo = reflexo; s.fragmentShader = 'uniform vec3 reflexo;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    {vec3 w=texture2D(map,vMapUv*vec2(2.,1.7)).rgb,w2=texture2D(map,vMapUv*vec2(5.,3.1)+.37).rgb;normal=normalize(normal+vec3((w.r-w2.r)*.5,0.,(w.g+w2.g-1.45)*.35));float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.2);diffuseColor.rgb=mix(diffuseColor.rgb,reflexo,fr*.8);}`); };
  const POR = 26, enf = {}, pinta = (g, h) => { const c = cor(h), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
  const mov = (g, x, y, z, sx = 1, sy = sx, sz = sx) => { g.scale(sx, sy, sz); g.translate(x, y, z); return g; }, bolaG = (r, h, x, y, z, sy = .8) => pinta(mov(new T.IcosahedronGeometry(r, 1), x, y, z, 1, sy, 1), h);
  const GEO = {
    arvore: T.mergeGeometries([pinta(mov(new T.CylinderGeometry(.25, .45, 4, 5), 0, 2, 0), '#6b4a2f'), bolaG(2.4, '#2f7a2f', 0, 5, 0), bolaG(1.8, '#4a9a38', 1.3, 6, .5), bolaG(1.6, '#3b8a34', -1.4, 5.7, -.5)]),
    cacto: T.mergeGeometries([pinta(mov(new T.CylinderGeometry(.5, .6, 5, 7), 0, 2.5, 0), '#4f8a4a'), pinta(mov(new T.CylinderGeometry(.32, .32, 1.5, 6).rotateZ(1.57), 1, 2.4, 0), '#4f8a4a'), pinta(mov(new T.CylinderGeometry(.32, .32, 1.7, 6), 1.7, 3.1, 0), '#5c9a55'), pinta(mov(new T.CylinderGeometry(.32, .32, 1.2, 6).rotateZ(1.57), -.9, 3, 0), '#4f8a4a'), pinta(mov(new T.CylinderGeometry(.32, .32, 1.4, 6), -1.5, 3.6, 0), '#5c9a55')]),
    pinheiro: T.mergeGeometries([pinta(mov(new T.CylinderGeometry(.25, .35, 1.6, 5), 0, .8, 0), '#5a4030'), pinta(mov(new T.ConeGeometry(2, 3.4, 7), 0, 2.8, 0), '#2c5a4e'), pinta(mov(new T.ConeGeometry(1.5, 2.9, 7), 0, 4.6, 0), '#3f7466'), pinta(mov(new T.ConeGeometry(1, 2.2, 7), 0, 6.3, 0), '#f1f7fb')]),
    pedra: T.mergeGeometries([pinta(mov(new T.IcosahedronGeometry(1.7, 0), 0, .8, 0, 1, 1.5, 1), '#463840'), pinta(mov(new T.IcosahedronGeometry(1, 0), 1.6, .3, .6), '#5c4850')]),
  };
  const enfMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }); for (const k in GEO) { const m = enf[k] = new T.InstancedMesh(GEO[k], enfMat, POR * N); m.frustumCulled = false; cena.add(m); }
  const M = new T.Matrix4(), O = new T.Object3D(), Z0 = new T.Matrix4().makeScale(0, 0, 0), tmp = new T.Color();
  const pedacos = Array.from({ length: N }, (_, i) => {
    const g = new T.BufferGeometry(), n = C * FILA; for (const [k, q] of [['position', 3], ['color', 3], ['uv', 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * q), q)); const ix = []; for (let r = 0; r < FILA - 1; r++) for (let c = 0; c < C - 1; c++) { const a = r * C + c, b = a + 1, d = a + C, e = d + 1; (r + c) % 2 ? ix.push(a, b, d, b, e, d) : ix.push(a, b, e, a, e, d); } g.setIndex(ix);
    const m = new T.Mesh(g, chaoMat); m.frustumCulled = false; const w = new T.BufferGeometry(); w.setAttribute('position', new T.BufferAttribute(new Float32Array(FILA * 6), 3)); w.setAttribute('uv', new T.BufferAttribute(new Float32Array(FILA * 4), 2)); const nn = new Float32Array(FILA * 6); for (let k = 1; k < nn.length; k += 3) nn[k] = 1; w.setAttribute('normal', new T.BufferAttribute(nn, 3)); const wi = []; for (let r = 0; r < FILA - 1; r++) wi.push(r * 2, r * 2 + 1, r * 2 + 2, r * 2 + 1, r * 2 + 3, r * 2 + 2); w.setIndex(wi);
    const rio = new T.Mesh(w, aguaMat); rio.frustumCulled = false; cena.add(m, rio); return { i, m, rio, n: null };
  });
  function molda(p, n) {
    p.n = n; const z0 = n * PED, l = P[LUGARES.indexOf(lugar(z0 + 1))], a = p.m.geometry.attributes, r = sorte(n * 31 + 7); let k = 0;
    for (let f = 0; f < FILA; f++) { const z = z0 + f * PED / (FILA - 1), m = meio(z); let corre = 0, ant = 0; for (let c = 0; c < C; c++, k++) {
      const u = LADO[c], h = altura(u, z), incl = Math.abs(altura(u + 1.6, z) - h) / 1.6, x = m + u; if (c) corre += Math.hypot(u - LADO[c - 1], h - ant); ant = h; a.position.setXYZ(k, x, h, -(z - z0)); a.uv.setXY(k, corre / 15, z / 15);
      const n1 = onda(x / 9, z / 9); if (h < 3.4 && incl < 1.2) tmp.copy(l.chao).lerp(l.topo, n1 * .5); else if (incl < (l.forma === 2 ? 1.25 : .85)) tmp.copy(l.topo).lerp(l.chao, n1 * .4); else { const q = h / 5.5 + n1 * 1.6, i = Math.floor(q); tmp.copy(l.rocha[i & 3]).lerp(l.rocha[i + 1 & 3], suave(q - i)); } if (l.rio && h < 0) tmp.copy(l.lava ? l.rio : l.chao); const v = .88 + n1 * .26; a.color.setXYZ(k, tmp.r * v, tmp.g * v, tmp.b * v);
    } } for (const q of ['position', 'color', 'uv']) a[q].needsUpdate = true; p.m.geometry.computeVertexNormals(); p.m.position.z = p.rio.position.z = -z0; p.m.material = chaoDe[P.indexOf(l)];
    p.rio.visible = !!l.rio; if (l.rio) { const w = p.rio.geometry.attributes; for (let f = 0; f < FILA; f++) { const z = z0 + f * PED / (FILA - 1), m = meio(z); w.position.setXYZ(f * 2, m - 12, -.15, -(z - z0)); w.position.setXYZ(f * 2 + 1, m + 12, -.15, -(z - z0)); w.uv.setXY(f * 2, 0, z / 30); w.uv.setXY(f * 2 + 1, 1.5, z / 30); } w.position.needsUpdate = w.uv.needsUpdate = true; p.rio.material = l.lava ? lavaMat : aguaMat; (l.lava ? lavaMat : aguaMat).color.copy(l.rio); if (l.lava) lavaMat.color.multiplyScalar(1.5); }
    for (const t in enf) { const e = enf[t]; for (let j = 0; j < POR; j++) { let mm = Z0; if (t === l.enfeite) { const z = z0 + r() * PED, lado = r() < .5 ? -1 : 1, u = lado * (r() < .35 ? largura(z) * (.62 + r() * .4) : largura(z) + 6 + r() * 62), h = altura(u, z), incl = Math.abs(altura(u + 1.5, z) - h) / 1.5; if (h > .3 && incl < 1.5 && !noTunel(z)) { const s = (t === 'pedra' ? .7 : .75) + r() * .9; O.position.set(meio(z) + u, h - .3, -z); O.rotation.set(0, r() * 6.3, 0); O.scale.set(s, s * (.85 + r() * .4), s); O.updateMatrix(); mm = O.matrix; } } e.setMatrixAt(p.i * POR + j, mm); } e.instanceMatrix.needsUpdate = true; }
  }

  // túnel: um tubo de rocha com arcos de luz, e a boca aberta na montanha
  const tunMat = new T.MeshLambertMaterial({ color: '#8d8a86', map: grao, side: T.BackSide, flatShading: true }), tuneis = new Map(), luzMat = new T.MeshBasicMaterial({ color: '#ffd27a' });
  function tunel(n) {
    const g = new T.Group(), ini = n * ZONA + ZONA - TUNEL, F = 48, S = 18, pos = [], uv = [], ix = []; for (let f = 0; f <= F; f++) { const z = ini + f * TUNEL / F, m = meio(z); for (let s = 0; s <= S; s++) { const a = s / S * Math.PI * 1.24 - .12 * Math.PI, R = RAIO + 1.2 + (onda(s * .9 + 5, z / 7) - .5) * 2.4; pos.push(m + Math.cos(a) * R, 7 + Math.sin(a) * R, -(z - ini)); uv.push(s / 4, z / 15); } }
    for (let f = 0; f < F; f++) for (let s = 0; s < S; s++) { const a = f * (S + 1) + s, b = a + S + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); G.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); G.setIndex(ix); G.computeVertexNormals(); const M1 = tunMat.clone(); M1.side = T.DoubleSide; M1.color.set(fotos[n % LUGARES.length] ? '#fff' : LUGARES[n % LUGARES.length].rocha[1]); if (fotos[n % LUGARES.length]) M1.map = fotos[n % LUGARES.length]; const tubo = new T.Mesh(G, M1); tubo.frustumCulled = false; g.add(tubo);
    const anel = new T.TorusGeometry(RAIO + .2, .28, 5, 22, Math.PI * 1.1); for (let z = 14; z < TUNEL; z += 38) { const a = new T.Mesh(anel, luzMat); a.position.set(meio(ini + z), 7, -z); a.rotation.z = -.05 * Math.PI; g.add(a); }
    const s = new T.Shape(), pt = []; for (let k = 0; k <= 26; k++) { const u = -120 + k * 240 / 26; pt.push([u, 58 + onda(k * .7, n + 3) * 34]); } s.moveTo(-120, -8); s.lineTo(120, -8); for (const [u, h] of pt.reverse()) s.lineTo(u, h); s.closePath(); const furo = new T.Path(); for (let k = 0; k <= 22; k++) { const a = k / 22 * Math.PI * 1.24 - .12 * Math.PI; furo[k ? 'lineTo' : 'moveTo'](Math.cos(a) * (RAIO + .3), 7 + Math.sin(a) * (RAIO + .3)); } furo.closePath(); s.holes.push(furo);
    const face = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 9, bevelEnabled: false }), new T.MeshLambertMaterial({ color: fotos[n % LUGARES.length] ? '#fff' : LUGARES[n % LUGARES.length].rocha[1], map: fotos[n % LUGARES.length] || grao, flatShading: true })); const uvf = face.geometry.attributes.uv; for (let k = 0; k < uvf.count; k++) uvf.setXY(k, uvf.getX(k) / 18, uvf.getY(k) / 18); face.position.set(meio(ini), 0, -9); g.add(face); g.position.z = -ini; cena.add(g); return g;
  }
  const direcao = P[0].dir.clone(), CLIMA = { nq: .5, noite: 0, au: 0, longe: 620, claro: 1.8 }; for (const [k, c] of [['a', P[0].ceu[0]], ['m', P[0].ceu[1]], ['b', P[0].ceu[2]], ['s', P[0].sol], ['nu', P[0].nuv]]) uni[k].value.copy(c); hemi.color.copy(P[0].luz); hemi.groundColor.copy(P[0].sombra); sol.color.copy(P[0].sol); let raio = 0, falta = 3;
  return {
    refaz() { for (const p of pedacos) p.n = null; },
    atualiza(z, dt, cam) {
      const b = Math.floor((z - 40) / PED); let feitos = 0; for (let n = b; n < b + N; n++) { const p = pedacos[(n % N + N) % N]; if (p.n !== n && (feitos < 2 || n < b + 4 || p.n === null)) { molda(p, n); feitos++; } }
      const t0 = zona(z); for (const n of [t0 - 1, t0]) if (n >= 0 && !tuneis.has(n) && z > n * ZONA + ZONA - TUNEL - 760 && z < (n + 1) * ZONA + 80) tuneis.set(n, tunel(n)); for (const [n, g] of tuneis) if (z > (n + 1) * ZONA + 80 || z < n * ZONA + ZONA - TUNEL - 800) { cena.remove(g); g.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== luzMat) o.material.dispose(); }); tuneis.delete(n); }
      const l = P[t0 % P.length], prox = P[(t0 + 1) % P.length], q = z % ZONA > ZONA - TUNEL * .6 ? prox : l, k = 1 - Math.exp(-dt * 2.2), dentro = noTunel(z) && z % ZONA > ZONA - TUNEL + 20;
      for (const [n, c] of [['a', q.ceu[0]], ['m', q.ceu[1]], ['b', q.ceu[2]], ['s', q.sol], ['nu', q.nuv]]) uni[n].value.lerp(c, k); direcao.lerp(q.dir, k).normalize(); uni.q.value.copy(direcao); for (const [n, v] of [['nq', q.nuvem[1]], ['noite', q.lua ? 1 : 0], ['au', q.aurora ? 1 : 0], ['longe', q.longe], ['claro', q.claro]]) CLIMA[n] += (v - CLIMA[n]) * k; uni.nq.value = CLIMA.nq; uni.noite.value = CLIMA.noite; uni.au.value = CLIMA.au; uni.t.value += dt;
      // relâmpagos do temporal
      let trovao = false; raio = Math.max(0, raio - dt * 3.2); if (q.raios && !dentro) { falta -= dt; if (falta <= 0) { falta = Math.random() < .35 ? .16 : 3.5 + Math.random() * 5; raio = 1; trovao = falta > 1; } } uni.rel.value = raio;
      cena.fog.color.copy(uni.b.value).lerp(uni.m.value, .25); cena.fog.far = CLIMA.longe; cena.fog.near = CLIMA.longe * .13; reflexo.value.copy(uni.m.value).lerp(uni.b.value, .5); aguaMat.specular.copy(uni.s.value);
      hemi.color.lerp(q.luz, k); hemi.groundColor.lerp(q.sombra, k); sol.color.lerp(q.sol, k); hemi.intensity += ((dentro ? 1.2 : CLIMA.claro) - hemi.intensity) * k * 2; sol.intensity += ((dentro ? .5 : q.raios ? 1.3 : 3.1) - sol.intensity) * k * 2; hemi.intensity += raio * .5;
      const estado = { trovao, raio, cai: dentro ? null : q.cai, tom: q.tom, dir: direcao, forca: dentro ? 0 : q.lua || q.raios ? .35 : 1 };
      ceu.position.copy(cam.position); sol.target.position.set(cam.position.x, 0, cam.position.z - 40); sol.position.set(cam.position.x + direcao.x * 130 - 30, 34 + direcao.y * 90, cam.position.z - 40 + direcao.z * 75); correnteza.offset.y += dt * .25; return estado;
    },
    rochaDe: z => ({ grao, foto: fotos[zona(z) % LUGARES.length] }),
  };
}
