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

// Pan through the photograph without bending the horizon or the reef.
void main() {
  float depth = smoothstep(0.0, 1.0, progress);
  float visibleHeight = 0.49;
  float visibleWidth = clamp(aspect / imageAspect * 0.78, 0.40, 1.0);
  float centerX = mix(0.62, 0.5, smoothstep(0.40, 0.85, visibleWidth));
  vec2 sceneUV = vec2(centerX + (uv.x - 0.5) * visibleWidth,
    mix(0.002, 1.0 - visibleHeight, depth) + uv.y * visibleHeight);
  vec3 color = texture2D(cove, sceneUV).rgb;

  // Confine moving reflections to the foreground strip of open water.
  float openWater = smoothstep(0.422, 0.443, sceneUV.y)
    * (1.0 - smoothstep(0.482, waterline, sceneUV.y));
  float silver = sin(sceneUV.x * 63.0 + sceneUV.y * 378.0 - time * 2.1);
  float swell = sin(sceneUV.x * 31.0 - sceneUV.y * 177.0 + time * 1.3);
  float reflection = smoothstep(0.34, 0.85, silver * swell);
  float highlight = smoothstep(0.19, 0.55, dot(color, vec3(0.2126, 0.7152, 0.0722)));
  color += vec3(0.06, 0.085, 0.081) * openWater * reflection * highlight * motion;

  float submerged = smoothstep(waterline, waterline + 0.075, sceneUV.y);
  float ray = 0.5 + 0.5 * sin(sceneUV.x * 43.0 + sceneUV.y * 13.0 + time * 0.7);
  color += vec3(0.016, 0.038, 0.033) * pow(ray, 3.0) * submerged * motion;
  color *= mix(vec3(1.0), vec3(0.89, 0.97, 1.0), submerged * depth);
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
