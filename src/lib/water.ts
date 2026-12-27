import { FLOATS, SHOAL_LIMIT, type Shoal } from "@/lib/mahseer";

const RINGS = 10;
const RING_SECONDS = 3.6;
export const LEAD = 56;
const DAY_BLUE = [0.6, 0.79, 0.89, 0.72];
const NIGHT_BLUE = [0.05, 0.16, 0.3, 0.92];
const clamp = (n: number, low: number, high: number) => Math.min(Math.max(n, low), high);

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
uniform vec4 blue;
uniform vec4 rings[${RINGS}];
uniform sampler2D picture;
uniform sampler2D shoal;
uniform vec4 pond;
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
  vec4 below = vec4(0.);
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
    vec2 under = (p + slope * vec2(2.6, 1.3) - pond.xy) / pond.zw;
    below = texture(shoal, vec2(under.x, 1. - under.y)) * (1. - smoothstep(.8, 1., depth)) * (1. - min(seen.a * 1.25, .8));
  }
  float edge = smoothstep(-${LEAD.toFixed(1)}, -10., p.y) * (1. - smoothstep(.75, 1., depth));
  float glint = (abs(line) * .5 + max(line, 0.) * .6) * edge;
  float deep = pow(depth, 1.35) * blue.a + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255. * step(.001, depth);
  color = seen + below * (1. - seen.a);
  color += vec4(blue.rgb, 1.) * max(deep, 0.) * (1. - color.a);
  color += vec4(ink, 1.) * clamp(glint, 0., .34) * (1. - color.a);
}`;

const fishVertex = `#version 300 es
in vec2 place;
in vec4 skin;
in vec2 lit;
uniform vec4 pond;
out vec3 body;
out vec2 sheen;
flat out int fish;
void main() {
  body = skin.xyz;
  sheen = lit;
  fish = int(skin.w);
  vec2 at = (place - pond.xy) / pond.zw;
  gl_Position = vec4(at.x * 2. - 1., 1. - at.y * 2., 0., 1.);
}`;

const fishFragment = `#version 300 es
precision highp float;
in vec3 body;
in vec2 sheen;
flat in int fish;
uniform float night;
uniform float scales;
uniform vec2 moods[${SHOAL_LIMIT}];
out vec4 color;

const vec3 olive = vec3(.27, .29, .15);
const vec3 gold = vec3(.93, .71, .25);
const vec3 silver = vec3(.88, .87, .79);
const vec3 shine = vec3(1., .97, .85);

void main() {
  float s = body.x;
  float v = body.y;
  float near = moods[fish].x;
  float bright = mix(.8, .97, near);
  if (body.z > 1.5) {
    color = vec4(mix(olive, gold, .35 * s), 1.) * bright;
    return;
  }
  if (body.z > .5) {
    float rays = .84 + .16 * sin(v * 24.);
    vec3 web = mix(mix(gold, olive, .3), mix(gold, silver, .35), s);
    color = vec4(mix(web, shine, sheen.y * .35), 1.) * rays * mix(1., .74, s) * (1. - smoothstep(1. - fwidth(s) * 1.5, 1., s)) * bright;
    return;
  }
  vec2 px = vec2(fwidth(s), fwidth(v));
  float rows = scales * .4;
  vec2 cell = vec2((s - .25) * scales / .75, v * rows * .5);
  vec2 fine = vec2(px.x * scales / .75, px.y * rows * .5);
  float net = 1.;
  float grade = 1.;
  float own = 0.;
  for (int i = 0; i < 2; i++) {
    vec2 part = cell + .5 * float(i);
    vec2 at = fract(part) - vec2(0., .5);
    float rim = at.x - (1. - 2.2 * at.y * at.y);
    net = min(net, abs(rim) / length(vec2(fine.x, 4.4 * at.y * fine.y)));
    float back = rim > 0. ? rim : rim + 1.;
    if (back < grade) {
      grade = back;
      own = fract(sin(dot(floor(part) + step(0., rim) * vec2(1., 0.) + float(i) * 7., vec2(41.3, 17.7))) * 913.7);
    }
  }
  float scaled = smoothstep(.25, .27, s) * (1. - smoothstep(.93, .98, s)) * mix(.3, 1., smoothstep(3., 8., 1. / fine.y));
  float seam = (1. - smoothstep(.3, .95, net)) * scaled;
  float gill = abs(s - .235 + .035 * v * v) / px.x;
  float eye = length(vec2((s - .1) / px.x, (abs(v) - .5) / px.y));

  float ridge = .5 * sheen.x;
  float round_ = abs(v - ridge) / (1. + abs(ridge));
  vec3 tone = mix(olive, gold, smoothstep(.04, .36, round_));
  tone = mix(tone, silver, smoothstep(.55, .95, round_));
  tone = mix(tone, mix(olive, gold, .45), (1. - smoothstep(.2, .25, s)) * .6);
  tone *= 1. + (.22 * grade - .1) * scaled;

  float flank = exp(-pow((round_ - .42) / .34, 2.));
  float slide = smoothstep(.3, 1., sheen.y + (own - .5) * .3 * scaled);
  float glint = exp(-pow((s - moods[fish].y) / .075, 2.)) * (.6 + .4 * own);
  tone = mix(tone, shine, clamp(slide * .7 + glint * .85, 0., .88) * flank);

  tone = mix(tone, olive * .62, seam * .72);
  tone = mix(tone, olive * .5, max((1. - smoothstep(.5, 1.3, gill)) * .8, 1. - smoothstep(.9, 1.7, eye)));
  tone *= mix(1., .86, night);
  float soft = px.y * mix(2.2, 1.5, near);
  color = vec4(tone, 1.) * (1. - smoothstep(1. - soft, 1., abs(v))) * bright;
}`;

/** Still water drawn over the page: it mirrors a picture, carries rings and shows the fish beneath. Returns null without WebGL 2. */
export function createWater(canvas: HTMLCanvasElement, picture: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl) return null;

  const build = (sources: [string, string]) => {
    const program = gl.createProgram();
    sources.forEach((source, i) => {
      const shader = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    return program;
  };
  const program = build([vertex, fragment]);
  const swim = build([fishVertex, fishFragment]);
  if (![program, swim].every((each) => gl.getProgramParameter(each, gl.LINK_STATUS))) return null;

  const fins = gl.createVertexArray();
  const triangles = gl.createBuffer();
  gl.bindVertexArray(fins);
  gl.bindBuffer(gl.ARRAY_BUFFER, triangles);
  for (const [name, size, from] of [["place", 2, 0], ["skin", 4, 2], ["lit", 2, 6]] as const) {
    const slot = gl.getAttribLocation(swim, name);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, size, gl.FLOAT, false, FLOATS * 4, from * 4);
  }
  const depths = gl.createTexture();
  const pool = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, depths);
  for (const [name, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, name, value);
  gl.activeTexture(gl.TEXTURE0);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(swim);
  const swimAt = (name: string) => gl.getUniformLocation(swim, name);
  const [swimPond, swimNight, swimScales, moodList] = ["pond", "night", "scales", "moods"].map(swimAt);

  const surface = gl.createVertexArray();
  gl.bindVertexArray(surface);
  gl.useProgram(program);
  gl.uniform1i(gl.getUniformLocation(program, "shoal"), 1);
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
  const [view, scale, scene, squash, phase, stir, ink, blue, pondBox, ringList] = ["view", "scale", "scene", "squash", "phase", "stir", "ink", "blue", "pond", "rings"].map(at);
  let basin = { width: 1, height: 1 };

  const rings = Array.from({ length: RINGS }, () => ({ x: 0, y: 0, age: RING_SECONDS, force: 0 }));
  const packed = new Float32Array(RINGS * 4);
  let clock = 0;
  let stirred = 0;

  return {
    lost: () => gl.isContextLost(),
    resize(width: number, height: number, density: number, box: { x: number; y: number; width: number; height: number }, mirror: number, pond: { left: number; right: number; height: number }) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(view, width, height);
      gl.uniform1f(scale, density);
      gl.uniform4f(scene, box.x, box.y, box.width, box.height);
      gl.uniform1f(squash, mirror);
      const box4 = [pond.left, 0, pond.right - pond.left, pond.height] as const;
      gl.uniform4f(pondBox, ...box4);
      basin = { width: Math.round(box4[2] * density), height: Math.round(box4[3] * density) };
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, basin.width, basin.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, pool);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, depths, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(swim);
      gl.uniform4f(swimPond, ...box4);
      gl.useProgram(program);
    },
    tint(tone: number[], night: boolean) {
      gl.uniform3fv(ink, tone);
      gl.uniform4fv(blue, night ? NIGHT_BLUE : DAY_BLUE);
      gl.useProgram(swim);
      gl.uniform1f(swimNight, Number(night));
      gl.useProgram(program);
    },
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
      clock += seconds * clamp(stirred * 5, 0.14, 1.5);
      rings.forEach((ring) => { ring.age += seconds; });
      return stirred > 0 || rings.some((ring) => ring.age < RING_SECONDS);
    },
    draw(changed: boolean, { mesh, moods, scales }: Shoal) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, pool);
      gl.viewport(0, 0, basin.width, basin.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(swim);
      gl.bindVertexArray(fins);
      gl.bindBuffer(gl.ARRAY_BUFFER, triangles);
      gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.DYNAMIC_DRAW);
      gl.uniform2fv(moodList, moods);
      gl.uniform1f(swimScales, scales);
      gl.enable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, mesh.length / FLOATS);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindVertexArray(surface);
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
