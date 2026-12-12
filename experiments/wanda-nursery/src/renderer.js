import * as T from 'three';
import { light, stage, mix, clamp } from './art.js';

export function makeRenderer(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0, 0);
  const camera = new T.OrthographicCamera(-4.6, 4.6, 4, -4, 0.1, 30);
  camera.layers.enable(1);
  const sun = new T.OrthographicCamera(-5.4, 5.4, 5.4, -5.4, 1, 23);
  const depthMaterial = new T.MeshDepthMaterial({ side: T.DoubleSide });
  const shadows = new T.WebGLRenderTarget(1536, 1536, {
    depthTexture: new T.DepthTexture(1536, 1536),
  });
  light.shadowTex.value = shadows.depthTexture;
  const output = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    samples: renderer.capabilities.maxSamples >= 4 ? 4 : 0,
  });
  const screen = new T.Scene(),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const uniforms = {
    img: { value: output.texture },
    zmap: { value: output.depthTexture },
    texel: { value: new T.Vector2() },
    inkSize: { value: 1 },
    night: light.night,
  };
  // Depth discontinuities supply the ink, including the changing silhouettes
  // between fingers, crib rails, pendants, and other moving parts.
  const ink = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    varying vec2 v;
    uniform sampler2D img,zmap;
    uniform vec2 texel;
    uniform float night,inkSize;
    float depth(vec2 coord){return texture2D(zmap,coord).x*29.9;}
    float paper(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){
      vec4 c=texture2D(img,v);
      if(c.a<.004){gl_FragColor=vec4(0.);return;}
      vec2 unit=texel*inkSize;
      float z=depth(v);
      float edge=0.,ao=0.;
      for(int i=0;i<8;i++){
        float f=float(i)*.7853982;
        vec2 ray=vec2(cos(f),sin(f))*unit;
        float near=depth(v+ray*.92)-z;
        edge+=smoothstep(.04,.19,near);
        float a=z-depth(v+ray*3.1),b=z-depth(v+ray*9.5);
        ao+=smoothstep(.028,.12,a)*(1.-smoothstep(.22,.6,a));
        ao+=smoothstep(.083,.24,b)*(1.-smoothstep(.32,.68,b));
      }
      // Several neighbouring samples contribute to a stroke. This keeps
      // fine contours from blinking on and off as the camera moves.
      edge=smoothstep(.0,3.8,edge);
      vec3 col=c.rgb;
      col*=1.-min(.26,ao*.031);
      col=mix(col,col*vec3(.39,.30,.34)+vec3(.125,.06,.045)*(1.-night*.7)*c.a,.62*edge);
      col+=.014*(paper(gl_FragCoord.xy)-.5)*c.a;
      gl_FragColor=vec4(col,c.a);
    }`,
  });
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), ink));
  function resize(w, h) {
    if (canvas.width !== w || canvas.height !== h) {
      renderer.setSize(w, h, false);
      output.setSize(w, h);
      uniforms.texel.value.set(1 / w, 1 / h);
    }
  }
  function draw({ yaw, pitch, zoom, target }) {
    const aspect = canvas.width / canvas.height;
    const fullHeight =
      4.14 * Math.cos(pitch) + 6.35 * (Math.cos(yaw) + Math.sin(yaw)) * Math.sin(pitch);
    // Only the wide shot needs extra headroom as the camera tilts.
    // Use a fixed lens in close-up so changing activities keeps Luna at scale.
    const fit = Math.max(8.48, fullHeight + 0.42, 9.54 / aspect);
    const height = mix(fit, 8.52, clamp((zoom - 1) / 0.7)) / zoom;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.right = (height * aspect) / 2;
    camera.left = -camera.right;
    camera.position.setFromSphericalCoords(14, Math.PI / 2 - pitch, yaw).add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    uniforms.inkSize.value = Math.max(1, (canvas.height / 840) * Math.sqrt(zoom));
    sun.position.copy(light.sunDir.value).multiplyScalar(12);
    sun.lookAt(0, 0, 0);
    sun.updateMatrixWorld();
    light.sunSpace.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse);
    stage.overrideMaterial = depthMaterial;
    renderer.setRenderTarget(shadows);
    renderer.render(stage, sun);
    stage.overrideMaterial = null;
    renderer.setRenderTarget(output);
    renderer.render(stage, camera);
    renderer.setRenderTarget(null);
    renderer.render(screen, flat);
  }
  return { draw, resize, renderer, camera, output };
}
