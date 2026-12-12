import * as T from 'three';
import { light, stage } from '../../src/art.js';
import { grain, linen } from '../../src/surfaces.js';

// The three projected axes of the illustrated room, in the artist's 1024px grid.
// Local film gates use the same lens so every layer registers to the same pixel.
const px = 72.6,
  py = 43.4;
const scale = Math.SQRT2 * px;
const rise = Math.sqrt(scale * scale - 2 * py * py);
export function project(x, y, z) {
  return [512 + px * (x - z), 686 + py * (x + z) - rise * y];
}

const paint = `
  varying vec2 coord;
  varying vec3 world,norm;
  #ifdef BATCHED_ART
    varying vec4 pigment;
  #endif
  uniform mat4 sunSpace;
  uniform sampler2D shadowTex,picture,grainMap,weave;
  uniform vec3 base, sunDir, lampPos;
  uniform float dusk, night, finish, morning;
  float shadow(vec3 n){
    vec3 p=(sunSpace*vec4(world+n*.009,1.)).xyz*.5+.5;
    float a=0.;
    for(int i=0;i<16;i++){
      float t=float(i)*2.39996;
      vec2 d=vec2(cos(t),sin(t))*(.00085*sqrt(float(i)));
      a+=smoothstep(.0001,.0013,p.z-texture2D(shadowTex,p.xy+d).r);
    }
    return a/16.;
  }
  void main(){
    #ifdef MASK
      gl_FragColor=vec4(0.);return;
    #endif
    vec3 n=normalize(norm)*(gl_FrontFacing?1.:-1.);
    #ifdef BATCHED_ART
      vec3 c=pigment.rgb;
      float surface=pigment.w;
    #else
      vec3 c=base;
      float surface=finish;
    #endif
    if(surface>.9 && surface<1.1) c*=1.+(texture2D(grainMap,coord).g-.55)*.76;
    if(surface>1.8 && surface<2.2)c*=1.+(texture2D(weave,coord*2.).r-.65)*.22;
    if(surface>2.8)c*=1.+.08*sin(coord.x*44.+coord.y);
    #ifdef PAINTED
      vec4 tex=texture2D(picture,coord);
      if(tex.a<.42) discard;
      c*=tex.rgb;
    #endif
    // Use smaller steps on faces to keep the cheeks soft.
    float lit=dot(n,normalize(vec3(-.41,.84,.38)));
    float a=shadow(n);
    float k=.25*lit+.39*smoothstep(-.31,-.21,lit)+.29*smoothstep(.35,.47,lit)+.135*smoothstep(.85,.96,lit);
    vec3 rgb=c*(vec3(.864,.789,.747)+vec3(.246,.293,.277)*k);
    rgb+=vec3(.041,.032,.015)*smoothstep(.46,.51,lit);
    #ifdef PORTRAIT
      rgb=mix(rgb,c,.56);
      a*=.38;
    #endif
    #ifdef MURAL
      rgb=c;
    #endif
    #ifdef SKY
      rgb=c;
      a=0.;
    #endif
    #ifdef PAINTED
      // Preserve the ivory braid and its contrasting stitches.
      if(world.y<.08)rgb=c*.927;
    #endif
    rgb*=1.-a*vec3(.135,.185,.217);
    float sun=max(0.,dot(n,sunDir))*(1.-a);
    // Project the two window panes onto the floor and furniture. The
    // morning light falls across the rug. At dusk it reaches the back wall.
    vec3 pane=world-sunDir*(world.x+2.97)/sunDir.x;
    vec2 gap=abs(pane.zy-vec2(.499,2.565));
    float rays=(1.-smoothstep(1.12,1.48,gap.x))*(1.-smoothstep(.72,1.04,gap.y))
      *(.14+.86*smoothstep(.018,.138,gap.x))*smoothstep(-2.95,-2.36,world.x);
    rgb+=sun*vec3(.056,.041,.013);
    rgb*=1.-.052*(1.-rays)*(1.-night);
    rgb+=vec3(.158,.117,.048)*sun*rays*(1.+morning*.32)*(1.-night);
    rgb=mix(rgb,rgb*vec3(1.04,.985,.912)+vec3(.024,.012,.007),morning);
    vec3 l=lampPos-world;
    float glow=exp(-dot(l,l)*.48)*(.41+.85*max(0.,dot(n,normalize(l))));
    rgb=mix(rgb,rgb*vec3(1.048,.818,.684)+vec3(.052,.026,.097)+sun*vec3(.114,.064,.004),dusk);
    rgb=mix(rgb,rgb*vec3(.37,.47,.647)+vec3(.032,.038,.108),night);
    rgb+=vec3(.69,.336,.069)*glow*(night+.6*dusk);
    #ifdef GLOW
      rgb=mix(vec3(1.,.806,.399),vec3(1.,.955,.692),.43+.4*k+.14*night);
    #endif
    gl_FragColor=vec4(rgb,1.);
  }`;

// Depth rather than colour determines the inside edge. Wool stitches and wood
// grain keep their colours and the ink follows every moving finger and rail.
const linework = `
  varying vec2 v;
  uniform sampler2D colour,zbuf;
  uniform vec2 pitch;
  uniform float night;
  float z(vec2 p){return texture2D(zbuf,p).r*30.;}
  void main(){
    vec4 c=texture2D(colour,v);
    if(c.a<.001){gl_FragColor=vec4(0.);return;}
    float depth=z(v), edge=0.,ao=0.;
    for(int i=0;i<12;i++){
      float t=float(i)*.52359878;
      vec2 d=pitch*vec2(cos(t),sin(t));
      edge+=smoothstep(.026,.103,z(v+d)-depth);
      float delta=depth-z(v+3.1*d);
      ao+=smoothstep(.031,.158,delta)*(1.-smoothstep(.29,.64,delta));
    }
    vec3 col=c.rgb/c.a;
    vec3 ink=col*vec3(.35,.245,.242)+vec3(.158,.065,.046)*(1.-night*.7);
    col=mix(col,ink,.88*smoothstep(.3,4.7,edge));
    col*=1.-ao*.016;
    float paper=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    col+=.019*(paper-.5);
    gl_FragColor=vec4(col*c.a,c.a);
  }`;

export function press() {
  const gl = new T.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true });
  gl.setClearColor(0, 0);
  const lens = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30.1);
  lens.position.set(1, (2 * py) / rise, 1).setLength(14);
  lens.lookAt(0, 0, 0);
  lens.layers.enable(1);
  const key = new T.OrthographicCamera(-5.4, 5.4, 5.4, -5.4, 1, 23);
  const depth = new T.MeshDepthMaterial({ side: T.DoubleSide });
  const shadows = new T.WebGLRenderTarget(2048, 2048, {
    depthTexture: new T.DepthTexture(2048, 2048),
  });
  const plate = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    samples: 4,
  });
  const page = new T.Scene(),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const pitch = new T.Vector2();
  light.shadowTex.value = shadows.depthTexture;
  light.grainMap.value = grain;
  light.weave.value = linen();
  page.add(
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: {
          colour: { value: plate.texture },
          zbuf: { value: plate.depthTexture },
          pitch: { value: pitch },
          night: light.night,
        },
        vertexShader: 'varying vec2 v;void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: linework,
        depthWrite: false,
        depthTest: false,
      }),
    ),
  );
  const morningLight = { value: 0 };
  stage.traverse((o) => {
    if (o.material?.isShaderMaterial) {
      o.material.fragmentShader = paint;
      o.material.uniforms.morning = morningLight;
    }
  });
  return function print([x, y, w, h], size, dusk = 0, night = 0, morning = 0) {
    const W = Math.round(w * size),
      H = Math.round(h * size);
    if (gl.domElement.width !== W || gl.domElement.height !== H) {
      gl.setSize(W, H, false);
      plate.setSize(W, H);
    }
    pitch.set(1.26 / w, 1.26 / h);
    lens.left = (x - 512) / scale;
    lens.right = lens.left + w / scale;
    lens.top = (686 - y) / scale;
    lens.bottom = lens.top - h / scale;
    lens.updateProjectionMatrix();
    morningLight.value = morning;
    light.dusk.value = dusk;
    light.night.value = night;
    light.sunDir.value
      .set(-1, 1.17 - dusk * 0.77 - morning * 0.42, 0.04 - dusk * 0.5 - morning * 0.22)
      .normalize();
    key.position.copy(light.sunDir.value).multiplyScalar(12);
    key.lookAt(0, 0, 0);
    key.updateMatrixWorld();
    light.sunSpace.value.multiplyMatrices(key.projectionMatrix, key.matrixWorldInverse);
    stage.overrideMaterial = depth;
    gl.setRenderTarget(shadows);
    gl.render(stage, key);
    stage.overrideMaterial = null;
    gl.setRenderTarget(plate);
    gl.render(stage, lens);
    gl.setRenderTarget(null);
    gl.render(page, flat);
    return gl.domElement;
  };
}
