const RINGS = 10;
const RING_SECONDS = 3.6;
export const LEAD = 56;

const vertex = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }`;

const fragment = `#version 300 es
precision highp float;
uniform vec2 view;
uniform float scale;
uniform vec4 scene;
uniform float squash;
uniform float phase;
uniform float stir;
uniform vec3 ink;
uniform vec4 rings[${RINGS}];
uniform sampler2D picture;
out vec4 color;

void main() {
  vec2 p = vec2(gl_FragCoord.x / scale, view.y - gl_FragCoord.y / scale - ${LEAD.toFixed(1)});
  float depth = clamp(p.y / (view.y - ${LEAD.toFixed(1)}), 0., 1.);
  float near = 34. + max(p.y, 0.) * .55;
  float row = 900. * log(near);

  float a = row * .046 + sin(p.x * .011 + phase * .4) * 1.3 - phase;
  float b = row * .097 - p.x * .017 + sin(p.x * .021 - phase * .3) + phase * 1.4;
  float c = row * .021 + p.x * .009 + phase * .7;
  vec2 slope = vec2(cos(a) + .55 * cos(b), .7 * cos(c) + .4 * cos(b)) * (.22 + stir);

  float line = 0.;
  for (int i = 0; i < ${RINGS}; i++) {
    vec4 ring = rings[i];
    if (ring.w <= 0.) continue;
    vec2 away = vec2(p.x - ring.x, (p.y - ring.y) * 3.1);
    float far = length(away);
    float front = ring.z * 62.;
    float wave = sin((far - front) * .30) * exp(-pow((far - front + 14.) / (15. + ring.z * 7.), 2.)) * ring.w * exp(-ring.z * 1.15);
    slope += away / max(far, 1.) * wave * 3.2;
    line += wave;
  }

  vec4 seen = vec4(0.);
  if (p.y > 0.) {
    vec2 at = p + slope * vec2(1.2 + depth * 8., 1. + depth * 5.);
    vec2 uv = vec2((at.x - scene.x) / scene.z, (scene.y - max(at.y, 0.) / squash) / scene.w);
    float blur = depth * 3.;
    vec2 step = vec2(1.2, 2.2) * (depth * 3.) / scene.zw;
    seen = textureLod(picture, uv, blur) * .4
      + (textureLod(picture, uv + step, blur) + textureLod(picture, uv - step, blur)
      + textureLod(picture, uv + vec2(step.x, -step.y), blur) + textureLod(picture, uv - vec2(step.x, -step.y), blur)) * .15;
    vec2 inside = step + .002;
    seen *= smoothstep(0., inside.x, uv.x) * smoothstep(0., inside.x, 1. - uv.x) * smoothstep(0., inside.y, uv.y);
    float broken = smoothstep(.1, 1.7, cos(b + sin(p.x * .043 + a * .5) * 1.1) + .6 * cos(a * 1.7 + sin(p.x * .029 - b * .3) * 1.4));
    seen *= mix(.62, .4, depth) * (1. - broken * smoothstep(.02, .7, depth) * .75) * (1. - smoothstep(.86, 1., depth));
  }
  float edge = smoothstep(-${LEAD.toFixed(1)}, -10., p.y) * (1. - smoothstep(.75, 1., depth));
  float glint = (abs(line) * .5 + max(line, 0.) * .6) * edge;
  color = seen + vec4(ink, 1.) * clamp(glint, 0., .34) * (1. - seen.a);
}`;

export type Water = ReturnType<typeof createWater>;

/** Still water drawn over the page: it mirrors a picture and carries rings. Returns null without WebGL 2. */
export function createWater(canvas: HTMLCanvasElement, picture: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [view, scale, scene, squash, phase, stir, ink, ringList] = ["view", "scale", "scene", "squash", "phase", "stir", "ink", "rings"].map(at);

  const rings = Array.from({ length: RINGS }, () => ({ x: 0, y: 0, age: RING_SECONDS, force: 0 }));
  const packed = new Float32Array(RINGS * 4);
  let clock = 0;
  let stirred = 0;

  return {
    lost: () => gl.isContextLost(),
    resize(width: number, height: number, density: number, box: { x: number; y: number; width: number; height: number }, mirror: number) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(view, width, height);
      gl.uniform1f(scale, density);
      gl.uniform4f(scene, box.x, box.y, box.width, box.height);
      gl.uniform1f(squash, mirror);
    },
    tint: ([r, g, b]: number[]) => gl.uniform3f(ink, r, g, b),
    ring(x: number, y: number, force: number) {
      const oldest = rings.reduce((a, b) => (b.age > a.age ? b : a));
      Object.assign(oldest, { x, y, force, age: 0 });
      stirred = Math.min(stirred + force * 0.25, 0.8);
    },
    stir: (amount: number) => { stirred = Math.max(stirred, amount); },
    still() {
      stirred = 0;
      rings.forEach((ring) => { ring.age = RING_SECONDS; });
    },
    /** Moves the water on and says whether it is still moving. */
    step(seconds: number) {
      stirred = stirred < 0.012 ? 0 : stirred * Math.exp(-seconds / 1.7);
      clock += seconds * Math.min(stirred * 5, 1.5);
      rings.forEach((ring) => { ring.age += seconds; });
      return stirred > 0 || rings.some((ring) => ring.age < RING_SECONDS);
    },
    draw(changed: boolean) {
      if (changed) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      rings.forEach(({ x, y, age, force }, i) => packed.set([x, y, age, age < RING_SECONDS ? force * Math.min((RING_SECONDS - age) * 2, 1) : 0], i * 4));
      gl.uniform4fv(ringList, packed);
      gl.uniform1f(phase, clock);
      gl.uniform1f(stir, stirred);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
