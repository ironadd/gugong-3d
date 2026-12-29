import {
  Vector3,
  WebGLRenderer,
  PCFSoftShadowMap,
  ACESFilmicToneMapping,
  Scene,
  PerspectiveCamera,
  SphereGeometry,
  Mesh,
  Color,
  ShaderMaterial,
  BackSide,
  HemisphereLight,
  DirectionalLight,
  Fog,
  PMREMGenerator,
  TOUCH,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCity } from './city.js';
import { mountExplorer } from './explorer.js';
function start() {
  const started = performance.now();
  var progress = document.getElementById('ldS'),
    Vec = Vector3,
    pixelRatio = Math.min(window.devicePixelRatio || 1, innerWidth < 720 ? 1.5 : 1.8),
    renderer = new WebGLRenderer({
      antialias: pixelRatio < 2,
      powerPreference: 'high-performance',
      logarithmicDepthBuffer: true,
    });
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  document.getElementById('app').appendChild(renderer.domElement);
  var scene = new Scene(),
    camera = new PerspectiveCamera(50, innerWidth / innerHeight, 0.65, 9e3);
  const { terrain, materials, hits, doorTexture } = createCity(scene);
  var skyUniforms = {
      top: {
        value: new Color(),
      },
      bottom: {
        value: new Color(),
      },
      sunDir: {
        value: new Vec(),
      },
      sunCol: {
        value: new Color(),
      },
    },
    skyMaterial = new ShaderMaterial({
      uniforms: skyUniforms,
      side: BackSide,
      depthWrite: false,
      fog: false,
      vertexShader:
        'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }',
      fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vD;
    void main(){ float h = clamp(vD.y,0.,1.); vec3 c = mix(bottom, top, pow(h, .55));
      float s = max(dot(normalize(vD), sunDir), 0.); c += sunCol * (pow(s, 600.)*3. + pow(s, 12.)*.25);
      gl_FragColor = vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
    }),
    sky = new Mesh(new SphereGeometry(4e3, 32, 16), skyMaterial);
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);
  var ambient = new HemisphereLight(16777215, 16777215, 1);
  scene.add(ambient);
  var sun = new DirectionalLight(16777215, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -400,
    right: 400,
    top: 400,
    bottom: -400,
    near: 10,
    far: 2e3,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -5e-4;
  sun.shadow.normalBias = 0.21;
  sun.shadow.radius = 3;
  sun.target.position.set(0, 0, -20);
  scene.add(sun, sun.target);
  scene.fog = new Fog(16777215, 1e3, 3800);
  var pmrem = new PMREMGenerator(renderer),
    environmentScene = new Scene(),
    environmentSky = new Mesh(new SphereGeometry(100, 32, 16), skyMaterial);
  environmentScene.add(environmentSky);
  var environmentMap = null,
    modes = {
      day: {
        top: 5214166,
        bottom: 14937330,
        fog: 14542314,
        sun: 16773336,
        si: 2.4,
        sp: [-380, 520, 330],
        hs: 14412031,
        hg: 9272418,
        hi: 0.75,
        exp: 0.84,
        em: 0,
      },
      dusk: {
        top: 2042460,
        bottom: 15967332,
        fog: 14261112,
        sun: 16753756,
        si: 2,
        sp: [-620, 150, 260],
        hs: 10258104,
        hg: 5192236,
        hi: 0.75,
        exp: 1.08,
        em: 0.55,
      },
    },
    lightMode = 'day';
  function applyMode(i) {
    let e = modes[i];
    ((lightMode = i),
      skyUniforms.top.value.set(e.top),
      skyUniforms.bottom.value.set(e.bottom),
      skyUniforms.sunCol.value.set(e.sun),
      sun.color.set(e.sun),
      (sun.intensity = e.si),
      sun.position.set(e.sp[0], e.sp[1], e.sp[2] - 20),
      skyUniforms.sunDir.value.copy(sun.position).sub(sun.target.position).normalize(),
      ambient.color.set(e.hs),
      ambient.groundColor.set(e.hg),
      (ambient.intensity = e.hi),
      scene.fog.color.set(e.fog),
      (renderer.toneMappingExposure = e.exp),
      materials.door.emissive.set(16752704),
      (materials.door.emissiveIntensity = e.em),
      (materials.door.emissiveMap = e.em ? doorTexture : null),
      (materials.door.needsUpdate = true),
      environmentMap && environmentMap.dispose(),
      (environmentMap = pmrem.fromScene(environmentScene, 0, 0.1, 200)),
      (scene.environment = environmentMap.texture),
      (renderer.shadowMap.needsUpdate = true));
    let t = document.getElementById('btnSky');
    ((t.innerHTML = i === 'day' ? '<b>☀</b>白天' : '<b>☾</b>黄昏'),
      t.classList.toggle('on', i === 'dusk'));
  }
  var controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = 1.46;
  controls.minDistance = 12;
  controls.maxDistance = 1800;
  controls.screenSpacePanning = false;
  controls.autoRotateSpeed = 0.6;
  controls.zoomSpeed = 1.1;
  controls.rotateSpeed = 0.7;
  controls.touches = {
    ONE: TOUCH.ROTATE,
    TWO: TOUCH.DOLLY_PAN,
  };

  applyMode('day');
  mountExplorer({ renderer, scene, camera, controls, sky, hits, terrain, applyMode, range: 1200 });
  window.__ready = true;
  window.__buildMs = Math.round(performance.now() - started);
  document.getElementById('loading').remove();
}
setTimeout(() => {
  try {
    start();
  } catch (error) {
    console.error(error);
    document.getElementById('ldT').textContent = '场景未能加载';
    document.getElementById('ldS').textContent = error.message;
  }
}, 25);
