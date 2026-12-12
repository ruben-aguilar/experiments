import { woodColors, clothColors, prepareUV } from './surfaces.js';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const PI = Math.PI,
  TAU = 2 * PI;
// Match periodic movement at the seam when rendering a finite animation loop.
export const phase = (t, speed, period) =>
  period ? Math.round((speed * period) / TAU) * TAU * (t / period) : t * speed;
export const clamp = (x) => Math.min(1, Math.max(0, x));
export const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const mix = (a, b, t) => a + (b - a) * t;
let seed = 11235;
export function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
export function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}
export const stage = new T.Scene();
export const light = {
  sunDir: { value: V(-1, 0.8, -0.25).normalize() },
  sunSpace: { value: new T.Matrix4() },
  shadowTex: { value: null },
  dusk: { value: 0 },
  night: { value: 0 },
  weather: { value: 0 },
  lamp: { value: 0 },
  lampPos: { value: V(0.62, 1.12, -2.16) },
  grainMap: { value: null },
  weave: { value: null },
};
export const tint = (c) => new T.Color(c).convertLinearToSRGB();
const materials = new Map();
export function mat(color, tex = null, style = 'paper') {
  const id = color + '-' + tex?.uuid + '-' + style;
  if (materials.has(id)) return materials.get(id);
  const finish = woodColors.has(color) ? 1 : clothColors.has(color) ? 2 : 0;
  const material = new T.ShaderMaterial({
    uniforms: {
      ...light,
      finish: { value: finish },
      base: { value: tint(color) },
      picture: { value: tex },
    },
    defines: { ...(tex ? { PAINTED: 1 } : {}), [style.toUpperCase()]: 1 },
    side: T.DoubleSide,
    vertexShader: `
    varying vec2 coord;
    varying vec3 world, norm;
    #ifdef BATCHED_ART
      attribute vec4 dye;
      varying vec4 pigment;
    #endif
    void main(){
      coord=uv;
      world=(modelMatrix*vec4(position,1.)).xyz;
      norm=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
      #ifdef BATCHED_ART
        pigment=dye;
      #endif
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader: `
    uniform vec3 base, sunDir, lampPos;
    uniform mat4 sunSpace;
    uniform float dusk, night, weather, lamp, finish;
    uniform sampler2D shadowTex,picture,grainMap,weave;
    varying vec3 world,norm;
    varying vec2 coord;
    #ifdef BATCHED_ART
      varying vec4 pigment;
    #endif
    float shade(vec3 n){
      vec3 p=(sunSpace*vec4(world+n*.011,1.)).xyz*.5+.5;
      float amount=0.;
      for(int i=0;i<9;i++){
        vec2 delta=vec2(cos(float(i)*2.39996),sin(float(i)*2.39996))*sqrt(float(i))*.00125;
        float z=texture2D(shadowTex,p.xy+delta).r;
        amount+=smoothstep(-.0009,.00025,z-p.z+.00027);
      }
      return amount/9.;
    }
    void main(){
      vec3 c=base;
      #ifdef BATCHED_ART
        c=pigment.rgb;
        float surface=pigment.w;
      #else
        float surface=finish;
      #endif
      if(surface>.8 && surface<1.2){
        float grain=texture2D(grainMap,coord).g;
        c*=.995+(grain-.55)*1.12;
      }else if(surface>2.5){
        // Taper the brushed runs of colour over the crown of each lock.
        // Derivatives remove the finest strokes when the camera retreats.
        float t=coord.y;
        float a=coord.x*6.2831853+.21*sin(4.*t+.72);
        float strand=cos(a*7.+t*.84);
        float glimmer=exp(-pow(abs((t-.404-.073*sin(a*2.)-.022*strand)*13.),2.));
        float taper=smoothstep(.04,.26,t)*(1.-smoothstep(.76,.985,t));
        float detail=1.-smoothstep(.075,.32,fwidth(a));
        float comb=cos(a*18.-2.*t)*.051+cos(a*31.+4.*t)*.031;
        c*=1.+taper*detail*(strand*.084+comb);
        c+=vec3(.075,.049,.028)*taper*detail*smoothstep(.70,.99,strand);
        c+=vec3(.079,.048,.021)*glimmer*(.38+.57*detail*smoothstep(-.55,.61,strand));
      }else if(surface>1.5){
        float yarn=texture2D(weave,coord*2.).r;
        c*=.99+(yarn-.67)*.37;
      }
      #ifdef PAINTED
        vec4 paint=texture2D(picture,coord);
        if(paint.a<.45)discard;
        c*=paint.rgb;
      #endif
      #ifdef SKY
        gl_FragColor=vec4(c,1.);return;
      #endif
      vec3 n=normalize(norm)*(gl_FrontFacing?1.:-1.);
      vec3 view=normalize(cameraPosition-world);
      float side=dot(n,normalize(vec3(-.25,1.,.52)));
      float soft=.5+.5*side;
      float form=.42*soft+.35*smoothstep(.22,.37,soft)+.23*smoothstep(.67,.81,soft);
      float edged=1.-smoothstep(.06,.30,abs(dot(n,view)));
      vec3 toLamp=lampPos-world;
      float pool=lamp*(.69*exp(-dot(toLamp,toLamp)*.72)+.31*exp(-dot(toLamp,toLamp)*.119));
      float bounce=pool*(.36+.92*max(0.,dot(n,normalize(toLamp))));
      float unblocked=shade(n);
      vec3 pane=world-sunDir*(world.x+3.)/sunDir.x;
      vec2 q=abs(pane.zy-vec2(.65,2.25));
      float beam=(1.-smoothstep(1.13,1.46,q.x))*(1.-smoothstep(.86,1.10,q.y))
                *(.35+.65*smoothstep(.015,.095,q.x))*(.4+.6*smoothstep(.01,.085,q.y));
      float sun=(.22+.78*beam)*max(0.,dot(n,sunDir))*(1.-weather*.80)*unblocked;
      float occl=smoothstep(.0,.38,world.y);
      float corner=.035*max(0.,1.-abs(world.x+3.)/.48)+.035*max(0.,1.-abs(world.z+3.)/.48);
      vec3 lit=c*(.64+.265*form+.036*occl-corner);
      lit*=vec3(1.,.96,.955)+vec3(.025,.038,.045)*form;
      // Shade the indirect light, too. This keeps the shadow legible outside
      // the four patches of direct window light.
      lit*=1.-(1.-unblocked)*(.104+.05*dusk)*(1.-weather*.6);
      float rim=pow(1.-clamp(dot(n,view),0.,1.),2.)*max(0.,dot(n,sunDir));
      lit+=vec3(.23,.18,.082)*rim*unblocked;
      lit=mix(lit,lit*vec3(1.025,.775,.737)+vec3(.027,.005,.048),dusk);
      lit=mix(lit,c*vec3(.39,.48,.68)*(.64+.39*form)+vec3(.013,.029,.107),night);
      vec3 direct=mix(vec3(1.,.80,.46),vec3(1.,.45,.14),dusk);
      direct=mix(direct,vec3(.28,.49,1.),night);
      vec3 moonDir=world-vec3(-1.26,1.26,-1.55);
      float lunar=exp(-dot(moonDir,moonDir)*.525);
      lit+=night*lunar*(.45+.53*form)*vec3(.229,.335,.50)*(c+.075);
      lit+=direct*(.355*c+.034)*sun*(1.+dusk*.57-night*.045);
      lit+=vec3(.12,.15,.25)*night*rim;
      lit+=vec3(.026,.015,.006)*max(n.y,0.)*(1.-night);
      lit+=vec3(1.,.55,.158)*(.71*c+.205)*bounce;
      lit+=vec3(.061,.039,.025)*pow(max(0.,dot(n,normalize(view+sunDir))),18.)*unblocked*(1.-night);
      lit+=vec3(.04,.023,.013)*max(0.,n.y)*(1.-night);
      lit*=1.-.048*edged;
      #ifdef PORTRAIT
        // Warm bounce light under the brows and chin of each portrait.
        lit=mix(lit,c*vec3(1.,.876,.812),(.22+.12*(1.-form))*(1.-night));
        lit+=vec3(.039,.017,.005)*rim;
      #endif
      #ifdef GLOW
        lit=mix(lit,vec3(1.,.89,.59)*(.87+.09*form),lamp);
      #endif
      #ifdef GLASS
        lit=mix(lit,vec3(1.,.83,.40),.28+.65*lamp);
      #endif
      gl_FragColor=vec4(lit,1.);
    }`,
  });
  materials.set(id, material);
  return material;
}
export function group(parent, x = 0, y = 0, z = 0) {
  const obj = new T.Group();
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
export function mesh(parent, geo, c, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, c?.isMaterial ? c : mat(c));
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const spheres = [
  new T.SphereGeometry(1, 14, 10),
  new T.SphereGeometry(1, 24, 16),
  new T.SphereGeometry(1, 40, 28),
];
export function egg(p, c, x, y, z, a, b = a, d = a, detail = +(a > 0.13)) {
  const o = mesh(p, spheres[detail], c, x, y, z);
  o.scale.set(a, b, d);
  return o;
}
export function box(p, c, x, y, z, w, h, d, r = 0) {
  return mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, r > 0.065 ? 3 : 1, r) : new T.BoxGeometry(w, h, d),
    c,
    x,
    y,
    z,
  );
}
export function cyl(p, c, x, y, z, r, h, rb = r, seg = 24) {
  return mesh(p, new T.CylinderGeometry(r, rb, h, seg), c, x, y, z);
}
export function oval(p, c, x, y, z, r, tube, vertical = false) {
  const o = mesh(p, new T.TorusGeometry(r, tube, 8, 36), c, x, y, z);
  if (!vertical) o.rotation.x = PI / 2;
  return o;
}
const up = V(0, 1, 0);
export function link(o, a, b) {
  o.position.copy(a).lerp(b, 0.5);
  o.scale.y = a.distanceTo(b);
  o.quaternion.setFromUnitVectors(up, V().subVectors(b, a).normalize());
  return o;
}
export function stick(p, c, a, b, r, end = r, seg = 12) {
  return link(cyl(p, c, 0, 0, 0, end, 1, r, seg), V(...a), V(...b));
}
export function curve(p, c, points, r, seg = 16) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points.map((v) => V(...v))), seg, r, 8), c);
}
export function plane(p, c, x, y, z, w, h) {
  return mesh(p, new T.PlaneGeometry(w, h), c, x, y, z);
}
export function floor(p, c, x, y, z, w, h) {
  const m = plane(p, c, x, y, z, w, h);
  m.rotation.x = -PI / 2;
  return m;
}
export function star(p, c, x, y, z, r) {
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) {
    let t = (i * PI) / 5,
      L = r * (i % 2 ? 0.54 : 1);
    s[i ? 'lineTo' : 'moveTo'](Math.sin(t) * L, Math.cos(t) * L);
  }
  s.closePath();
  return mesh(
    p,
    new T.ExtrudeGeometry(s, {
      depth: 0.026,
      bevelThickness: r * 0.09,
      bevelSize: r * 0.08,
      bevelSegments: 2,
    }),
    c,
    x,
    y,
    z,
  );
}
export const fade = paint(128, 128, (ctx) => {
  let grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 63);
  [1, 0.76, 0.35, 0.08, 0].forEach((a, i) => grad.addColorStop(i / 4, 'rgba(255,255,255,' + a + ')'));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
});
export function shadow(p, x, y, z, w, d, a = 0.45) {
  const m = floor(
    p,
    new T.MeshBasicMaterial({
      color: 0x44202a,
      map: fade,
      transparent: true,
      opacity: a,
      depthWrite: false,
    }),
    x,
    y,
    z,
    w,
    d,
  );
  m.renderOrder = 1;
  m.layers.set(1);
  return m;
}
// Bake fixed pieces in their parent's local frame. A moving parent can still
// carry a whole set of shaded, differently coloured parts in one draw.
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const parentInverse = root.matrixWorld.clone().invert();
  const bins = new Map(),
    parts = [];
  root.traverse((o) => {
    if (!o.isMesh || o.material?.defines?.PAPER !== 1 || o.material.defines.PAINTED || o.userData.live)
      return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    const surface = o.material.uniforms.finish.value;
    prepareUV(g, surface);
    g.applyMatrix4(parentInverse.clone().multiply(o.matrixWorld));
    if (!g.attributes.dye) {
      const color = o.material.uniforms.base.value;
      const a = new Float32Array(g.attributes.position.count * 4);
      for (let i = 0; i < a.length; i += 4) {
        color.toArray(a, i);
        a[i + 3] = surface;
      }
      g.setAttribute('dye', new T.BufferAttribute(a, 4));
    }
    if (!bins.has(o.layers.mask)) bins.set(o.layers.mask, []);
    bins.get(o.layers.mask).push(g);
    parts.push(o);
  });
  parts.forEach((o) => o.removeFromParent());
  for (const [mask, geos] of bins) {
    const merged = mergeGeometries(geos);
    geos.forEach((g) => g.dispose());
    mesh(root, merged, mat('#fff', null, 'batched_art')).layers.mask = mask;
  }
  return root;
}
