const vertexSource = `
attribute vec2 point;
varying vec2 uv;
void main() {
  uv = vec2(point.x, -point.y) * 0.5 + 0.5;
  gl_Position = vec4(point, 0.0, 1.0);
}
`;

const fragmentSource = `
precision mediump float;
uniform sampler2D cove;
uniform float time;
uniform float motion;
uniform float progress;
uniform float aspect;
uniform float imageAspect;
const float waterline = 0.492;
varying vec2 uv;

// The same animated waterline divides both photographic layers.
void main() {
  float x = uv.x;
  float y = uv.y;
  float depth = smoothstep(0.0, 0.91, progress);
  float line = mix(1.02, -0.09, depth);
  line += motion * (0.021 * sin(x * 11.0 - time * 1.4)
        + 0.009 * sin(x * 24.0 + time * 1.05));
  float distanceToWater = y - line;
  float crop = clamp(aspect / imageAspect * 1.33, 0.46, 1.0);
  float sourceX = mix(0.61, 0.5, smoothstep(0.46, 1.0, crop)) + (x - 0.5) * crop / (1.0 + depth * 0.15);
  float surfaceY = clamp(waterline + distanceToWater * (waterline - 0.03), 0.003, waterline);
  float surfaceWave = motion * smoothstep(0.38, 0.48, surfaceY);
  vec3 surface = texture2D(cove, vec2(
    sourceX + surfaceWave * 0.009 * sin(y * 36.0 + x * 14.0 - time * 2.5),
    surfaceY + surfaceWave * 0.007 * sin(x * 19.0 + y * 35.0 - time * 2.1))).rgb;

  float reefY = clamp(distanceToWater * 0.9, 0.0, 1.0);
  vec2 reefUV = vec2(sourceX + motion * 0.004 * sin(y * 19.0 + time * 1.2),
    mix(waterline + 0.008, 0.985, reefY));
  vec3 reef = texture2D(cove, reefUV).rgb;
  float ray = pow(0.5 + 0.5 * sin(x * 47.0 + y * 12.0 + time * 0.45), 7.0);
  reef += vec3(0.08, 0.16, 0.13) * ray * (1.0 - y) * motion;
  float shimmer = sin(x * 77.0 + y * 64.0 + time * 1.2)
    * sin(x * 49.0 - y * 45.0 - time * 0.8);
  reef += vec3(0.06, 0.12, 0.09) * smoothstep(0.6, 0.95, shimmer)
    * smoothstep(0.35, 1.0, reefY) * motion;
  reef *= mix(vec3(1.0), vec3(0.78, 0.94, 0.98), depth * 0.46);
  float glass = 1.0 - smoothstep(0.0, 0.014, abs(distanceToWater));
  float glint = 0.52 + 0.48 * sin(x * 45.0 - time * 1.8);
  vec3 color = mix(surface, reef, smoothstep(-0.006, 0.006, distanceToWater));
  color += glass * glint * vec3(0.09, 0.23, 0.22);
  gl_FragColor = vec4(color, 1.0);
}
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader));
  }
  return shader;
}

export function createOcean(canvas, image) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const point = gl.getAttribLocation(program, 'point');
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const uniforms = Object.fromEntries(
    ['time', 'motion', 'progress', 'aspect', 'imageAspect'].map(name => [name, gl.getUniformLocation(program, name)])
  );
  const imageAspect = image.naturalWidth / image.naturalHeight;
  gl.uniform1f(uniforms.imageAspect, imageAspect);

  return (time, progress, motion) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uniforms.time, time);
    gl.uniform1f(uniforms.progress, progress);
    gl.uniform1f(uniforms.motion, motion);
    gl.uniform1f(uniforms.aspect, canvas.width / canvas.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
