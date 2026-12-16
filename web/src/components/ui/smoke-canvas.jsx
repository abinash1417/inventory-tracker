// Live smoke background (WebGL). Shader from "Smoke Login" by Aakash Mehra, 21st.dev,
// recoloured to light blue. Fills its nearest positioned parent.
import { useEffect, useRef } from "react"
import { cn } from "cn"

// Smoke is all soft gradients, so render small and let the browser upscale it
const RENDER_SCALE = 0.4

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;

float hash(vec2 p){ p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  mat2 r = mat2(.8, .6, -.6, .8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.02 + vec2(1.7, 9.2); a *= .5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float ar = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * ar, uv.y) * 1.25;
  float t = uTime * .07;

  // The pointer stirs a slow eddy into the smoke
  vec2 d = p - vec2(uMouse.x * ar, uMouse.y) * 1.25;
  float k = exp(-dot(d, d) * 1.6);
  p += vec2(-d.y, d.x) * k * .55;

  // Two rounds of domain warping give curling, billowing plumes
  vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, 1.3) - t * .8));
  vec2 r = vec2(fbm(p + 3. * q + vec2(1.7, 9.2) + t * 1.2), fbm(p + 3. * q + vec2(8.3, 2.8) - t));
  float f = fbm(p + 2.6 * r + vec2(t * .4, -t * .3));

  float smoke = smoothstep(.3, .85, f);
  float vein = (1. - smoothstep(.0, .04, abs(f - .58))) * smoothstep(.42, .62, r.y);

  // Light blue only: the darkest smoke must stay light enough for dark text on top
  vec3 col = mix(vec3(.88, .95, 1.), vec3(.35, .67, .94), smoke);
  col = mix(col, vec3(1.), vein * .6); // white thread along a plume edge
  col += (hash(gl_FragCoord.xy + fract(t)) - .5) / 255.; // dither against banding
  gl_FragColor = vec4(col, 1.);
}`

function SmokeCanvas({ className }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false })
    if (!gl) return // no WebGL: the parent's background colour shows instead

    const shader = (type, src) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const program = gl.createProgram()
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT))
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Smoke shader failed:", gl.getProgramInfoLog(program))
      return
    }
    gl.useProgram(program)

    // One triangle that covers the whole canvas
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, "a")
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(program, "uRes")
    const uTime = gl.getUniformLocation(program, "uTime")
    const uMouse = gl.getUniformLocation(program, "uMouse")

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const mouse = { x: 0.7, y: 0.4, tx: 0.7, ty: 0.4 }
    let time = 40 // start mid-drift so the first frame is already full of smoke
    let raf = 0
    let last = 0

    const draw = () => {
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, time)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (now - last < 1000 / 30 - 2) return // slow smoke doesn't need more than 30fps
      const dt = Math.min((now - last) / 1000, 0.1)
      last = now
      time += dt
      // Ease towards the pointer so the smoke glides rather than snaps
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 2.2)
      mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 2.2)
      draw()
    }
    // Reduced motion: one still frame instead of the loop
    const play = () => {
      cancelAnimationFrame(raf)
      if (reduce.matches) draw()
      else raf = requestAnimationFrame(loop)
    }

    const onMove = (e) => {
      const b = canvas.getBoundingClientRect()
      mouse.tx = (e.clientX - b.left) / b.width
      mouse.ty = 1 - (e.clientY - b.top) / b.height
    }

    const ro = new ResizeObserver(() => {
      const s = Math.min(window.devicePixelRatio || 1, 2) * RENDER_SCALE
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * s))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * s))
      gl.viewport(0, 0, canvas.width, canvas.height)
      draw()
    })
    ro.observe(canvas)
    canvas.addEventListener("pointermove", onMove)
    reduce.addEventListener("change", play)
    play()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener("pointermove", onMove)
      reduce.removeEventListener("change", play)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={cn("absolute inset-0 size-full", className)} />
}

export { SmokeCanvas }
