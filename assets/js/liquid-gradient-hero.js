/**
 * Hero « liquid gradient » — reproduction fidèle de l'effet du CodePen
 * cameronknight/pen/ogxWmBP (« Interactive Liquid Gradient using Three.js ») :
 * plan Three.js + TouchTexture (trainée pointeur) + déplacement de sommets
 * en vertex shader + dégradé animé en fragment shader.
 * Utilisé UNIQUEMENT pour la section hero (.hero-band).
 * Palette adoucie (charte Été Indien sur fond sombre) ; respecte
 * prefers-reduced-motion (dégradé statique).
 */
(function () {
  'use strict';

  // TouchTexture — trainée du pointeur (comme le pen original)
  class TouchTexture {
    constructor() {
      this.size = 64;
      this.width = this.height = this.size;
      this.maxAge = 64;
      this.radius = 0.25 * this.size;
      this.speed = 1 / this.maxAge;
      this.trail = [];
      this.last = null;
      this.initTexture();
    }
    initTexture() {
      this.canvas = document.createElement('canvas');
      this.canvas.width = this.width;
      this.canvas.height = this.height;
      this.ctx = this.canvas.getContext('2d');
      this.ctx.fillStyle = 'black';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.texture = new THREE.Texture(this.canvas);
    }
    update() {
      this.ctx.globalCompositeOperation = 'source-over';
      this.ctx.fillStyle = 'rgba(0,0,0,' + this.speed + ')';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.globalCompositeOperation = 'lighter';
      for (let i = this.trail.length - 1; i >= 0; i--) {
        const point = this.trail[i];
        const force = Math.max(0, 1 - point.age / this.maxAge);
        this.ctx.fillStyle = 'rgba(255,255,255,' + force + ')';
        this.ctx.beginPath();
        this.ctx.arc(point.x * this.size, point.y * this.size, this.radius, 0, Math.PI * 2);
        this.ctx.fill();
        point.age++;
        if (point.age > this.maxAge) this.trail.splice(i, 1);
      }
      this.texture.needsUpdate = true;
    }
    addPoint(x, y) {
      this.trail.push({ x, y, age: 0 });
      if (this.trail.length > 3) this.trail.shift();
      this.last = { x, y };
    }
  }

  function init() {
    if (typeof THREE === 'undefined') return;
    var container = document.querySelector('.hero-band .hero-canvas');
    if (!container) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var scene = new THREE.Scene();
    var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    var touchTexture = new TouchTexture();

    // Palette adoucie (fond sombre ardoise, accents chauds discrets)
    var palette = [
      new THREE.Color('#10151f'), // nuit profonde
      new THREE.Color('#1b2735'), // ardoise
      new THREE.Color('#274b63'), // bleu pétrole
      new THREE.Color('#3d6b8a'), // bleu clair
      new THREE.Color('#46617e')  // bleu ardoise clair (fin de dégradé, sans teinte chaude)
    ];

    var uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTouch: { value: touchTexture.texture },
      uC0: { value: [palette[0].r, palette[0].g, palette[0].b] },
      uC1: { value: [palette[1].r, palette[1].g, palette[1].b] },
      uC2: { value: [palette[2].r, palette[2].g, palette[2].b] },
      uC3: { value: [palette[3].r, palette[3].g, palette[3].b] },
      uC4: { value: [palette[4].r, palette[4].g, palette[4].b] }
    };

    var vertexShader = [
      'uniform sampler2D uTouch;',
      'uniform float uTime;',
      'varying vec2 vUv;',
      'void main() {',
      '  vUv = uv;',
      '  vec3 pos = position;',
      '  float touch = texture2D(uTouch, uv).r;',
      '  pos.z += touch * 0.35 + sin(uv.x * 6.2831 + uTime * 0.8) * 0.03 + cos(uv.y * 6.2831 + uTime * 0.6) * 0.03;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);',
      '}'
    ].join('\n');

    var fragmentShader = [
      'uniform float uTime;',
      'uniform vec2 uResolution;',
      'uniform sampler2D uTouch;',
      'uniform vec3 uC0;',
      'uniform vec3 uC1;',
      'uniform vec3 uC2;',
      'uniform vec3 uC3;',
      'uniform vec3 uC4;',
      'varying vec2 vUv;',
      'void main() {',
      '  vec2 uv = vUv;',
      '  uv.x *= uResolution.x / uResolution.y;',
      '  float t = uTime * 0.08;',
      '  float g = clamp(uv.x * 0.55 + uv.y * 0.45 + sin(t) * 0.12 + cos(uv.y * 3.0 - t) * 0.08, 0.0, 1.0);',
      '  vec3 col = mix(uC0, uC1, smoothstep(0.0, 0.35, g));',
      '  col = mix(col, uC2, smoothstep(0.30, 0.60, g));',
      '  col = mix(col, uC3, smoothstep(0.58, 0.82, g));',
      '  col = mix(col, uC4, smoothstep(0.80, 1.0, g));',
      '  float touch = texture2D(uTouch, vUv).r;',
      '  col += touch * vec3(0.35, 0.42, 0.50);', // halo liquide autour du pointeur
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n');

    var geometry = new THREE.PlaneGeometry(2, 2, 200, 200);
    var material = new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: vertexShader, fragmentShader: fragmentShader });
    var mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    function resize() {
      var w = container.clientWidth || window.innerWidth;
      var h = container.clientHeight || 480;
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
    }
    resize();
    window.addEventListener('resize', resize);

    function onMove(x, y) {
      var rect = container.getBoundingClientRect();
      touchTexture.addPoint((x - rect.left) / rect.width, 1 - (y - rect.top) / rect.height);
    }
    window.addEventListener('mousemove', function (e) { onMove(e.clientX, e.clientY); });
    window.addEventListener('touchmove', function (e) { if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });

    var start = performance.now();
    function render() {
      uniforms.uTime.value = (performance.now() - start) / 1000;
      touchTexture.update();
      renderer.render(scene, camera);
      if (!reduced) requestAnimationFrame(render);
    }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
