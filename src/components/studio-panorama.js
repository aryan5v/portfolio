const lakeShader = `// Light on the lake
float ripple(vec2 uv, float time) {
  float wave = sin(uv.y * 920.0 + time);
  float wind = sin(uv.x * 84.0 - time * 0.6);
  return wave * wind * 0.0006;
}`;
export function mountPanorama({ canvas, monitorButton, turn, motion, signal }) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const PI = Math.PI;
  const monitor = {left:797/1774, top:456/887, right:975/1774, bottom:519/887};
  const lakeMask = {inner:.303, outer:.313, top:.566, bottom:.668};
  const gl = canvas.getContext("webgl",{alpha:false,antialias:false});
  const deskPitch = -.21;
  let yaw=0, pitch=deskPitch, target=null, pointer=null;
  const fov = () => Math.tan((canvas.clientWidth < canvas.clientHeight ? 108 : 84)*PI/360);
  function aim(angle) {
    const delta = Math.atan2(Math.sin(angle-yaw), Math.cos(angle-yaw));
    target = {yaw:yaw+delta,pitch:angle === 0 ? deskPitch : 0};
    if(reduced.matches || motion.getAttribute("aria-pressed") === "true"){yaw=target.yaw;pitch=target.pitch;target=null;}
  }
  turn.onclick = () => aim(Math.cos(yaw) >= 0 ? PI : 0);
  canvas.addEventListener("studio:turn", (event) => {
    aim(event.detail === "outside" ? PI : 0);
  }, { signal });
  canvas.onpointerdown=e=>{target=null;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{
    if(pointer?.id!==e.pointerId)return;
    const scale=2*fov()/canvas.clientHeight;
    yaw-=(e.clientX-pointer.x)*scale;pitch=Math.max(-1.15,Math.min(1.15,pitch+(e.clientY-pointer.y)*scale));
    pointer.x=e.clientX;pointer.y=e.clientY;
  };
  canvas.onlostpointercapture=()=>{pointer=null;};
  canvas.onkeydown=e=>{
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
    e.preventDefault();target=null;
    yaw+=(e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0)*.12;
    pitch=Math.max(-1.15,Math.min(1.15,pitch+(e.key==="ArrowUp"?1:e.key==="ArrowDown"?-1:0)*.10));
  };
  // The desk is front-facing in the artwork. Project this part on a plane
  // so monitor edges stay straight as the visitor pans across the desk.
  const deskScale = .19;
  function angleAt(u, v) {
    const x = (u - .5) / deskScale;
    const y = (.5 - v) / (2 * deskScale);
    return [Math.atan(x), Math.atan2(y, Math.hypot(1, x))];
  }
  function project(u,v) {
    const [a,b]=angleAt(u,v), dx=Math.sin(a-yaw)*Math.cos(b), dy=Math.sin(b), dz=Math.cos(a-yaw)*Math.cos(b);
    const z=dz*Math.cos(pitch)+dy*Math.sin(pitch);
    if(z<=.1)return null;
    const s=canvas.clientHeight/(2*fov()*z);
    return [canvas.clientWidth/2+dx*s,canvas.clientHeight/2-(dy*Math.cos(pitch)-dz*Math.sin(pitch))*s];
  }
  function placeHit(){
    const a=project(monitor.left,monitor.top), b=project(monitor.right,monitor.bottom), btn=monitorButton;
    btn.hidden=!a||!b||b[0]<0||a[0]>canvas.clientWidth||b[1]<0||a[1]>canvas.clientHeight;
    if(btn.hidden)return;
    Object.assign(btn.style,{left:(a[0]+b[0])/2+"px",top:(a[1]+b[1])/2+"px",width:Math.max(16,b[0]-a[0])+"px",height:Math.max(12,b[1]-a[1])+"px"});
  }
  function createProgram(){
    const vertex="attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}";
    const fragment=`precision highp float;
    uniform vec2 size,angles; uniform float lens,t; uniform sampler2D photo,code;
    uniform vec4 screen,water;
    ${lakeShader}
    void main(){
      vec2 xy=(2.*gl_FragCoord.xy-size)/size.y*lens;
      vec3 r=normalize(vec3(xy,1.));
      float c=cos(angles.y),s=sin(angles.y);
      vec3 d=vec3(r.x,r.y*c+r.z*s,r.z*c-r.y*s);
      float heading=mod(atan(d.x,d.z)+angles.x+3.14159265,6.2831853)-3.14159265;
      float a=abs(heading), edge=0.959931, scale=${deskScale.toFixed(2)};
      float edgeU=scale*tan(edge);
      float offset=a<edge ? scale*tan(a) : mix(edgeU,.5,(a-edge)/(3.14159265-edge));
      float elevation=asin(clamp(d.y,-1.,1.));
      float planeY=.5-2.*scale*tan(elevation)/cos(min(a,edge));
      float v=mix(planeY,.5-elevation/3.14159265,smoothstep(edge,1.66,a));
      vec2 uv=vec2(.5+sign(heading)*offset,clamp(v,0.,1.));
      float zone=smoothstep(water.x,water.y,abs(uv.x-.5))*smoothstep(water.z,water.z+.008,uv.y)*(1.-smoothstep(water.w-.008,water.w,uv.y));
      vec2 pos=uv;pos.y+=zone*ripple(uv,t);
      vec3 col=texture2D(photo,pos).rgb;
      if(uv.x>.975)col=mix(col,texture2D(photo,vec2(1.-uv.x,pos.y)).rgb,smoothstep(.975,1.,uv.x));
      vec2 sc=(uv-screen.xy)/(screen.zw-screen.xy);
      if(min(sc.x,sc.y)>=0. && max(sc.x,sc.y)<=1.)col=texture2D(code,sc).rgb;
      gl_FragColor=vec4(col,1.);
    }`;
    const prog=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(prog,sh);
    }
    gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);return prog;
  }
  function texture(unit){
    const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const [key,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,key,value);
    return tex;
  }
  function drawCode(time,display){
    const ctx=display.getContext("2d");ctx.fillStyle="#15201f";ctx.fillRect(0,0,display.width,display.height);
    ctx.fillStyle="#273431";ctx.fillRect(0,0,display.width,33);ctx.font="16px monospace";ctx.fillStyle="#d7ddc9";ctx.fillText("aryan@studio",20,23);
    const lines = ["$ ls", "experience   writing   education", "$ help"];ctx.font="25px monospace";
    lines.forEach((line,i)=>{ctx.fillStyle=i===0?"#91a398":i===1?"#e8c897":"#b6d7ce";ctx.fillText(line,18,72+i*28);});
    if(Math.floor(time)%2===0){ctx.fillStyle="#c4dbbc";ctx.fillRect(18,80+lines.length*28,9,18);}
  }
  async function start(){
    if(!gl)throw Error("WebGL unavailable");
    const image = new Image();
    image.src = "/studio-room.webp";
    await image.decode();
    if (signal.aborted) return;
    const p=createProgram(),loc=n=>gl.getUniformLocation(p,n);
    const points=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,points);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(p,"p");gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    const panoramaTexture = texture(0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);gl.uniform1i(loc("photo"),0);
    const display=document.createElement("canvas");display.width=960;display.height=360;const codeTexture = texture(1);gl.uniform1i(loc("code"),1);
    gl.uniform4f(loc("screen"),monitor.left,monitor.top,monitor.right,monitor.bottom);
    gl.uniform4f(loc("water"),lakeMask.inner,lakeMask.outer,lakeMask.top,lakeMask.bottom);
    const size=loc("size"),ang=loc("angles"),lens=loc("lens"),t=loc("t");
    let prev = 0;
    let shown = -1;
    let time = 0;
    let visible = false;
    let paused = reduced.matches;
    let frameId = 0;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { rootMargin: "60px" });
    observer.observe(canvas);

    function showMotionState() {
      motion.setAttribute("aria-pressed", String(paused));
      motion.textContent = paused ? "Play motion" : "Pause motion";
    }
    motion.onclick = () => {
      paused = !paused;
      showMotionState();
    };
    showMotionState();
    turn.hidden = false;
    motion.hidden = false;

    signal.addEventListener("abort", () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      gl.deleteProgram(p);
      gl.deleteBuffer(points);
      gl.deleteTexture(panoramaTexture);
      gl.deleteTexture(codeTexture);
    }, { once: true });
    function frame(ms){
      frameId = requestAnimationFrame(frame);
      const dt = Math.min(.05, (ms-prev)/1000);
      prev = ms;
      if ((!visible && shown !== -1) || document.hidden) return;
      if (!paused) time += dt;
      if(target){const step=1-Math.exp(-dt*5);yaw+=(target.yaw-yaw)*step;pitch+=(target.pitch-pitch)*step;if(Math.abs(target.yaw-yaw)+Math.abs(target.pitch-pitch)<.001)target=null;}
      const ratio=Math.min(1.75,devicePixelRatio),w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
      if(shown!==Math.floor(time)){shown=Math.floor(time);drawCode(time,display);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,display);}
      gl.uniform2f(size,w,h);gl.uniform2f(ang,yaw,pitch);gl.uniform1f(lens,fov());gl.uniform1f(t,time);gl.drawArrays(gl.TRIANGLES,0,3);
      placeHit();
      const label = Math.cos(yaw) >= 0 ? "Look outside" : "Return to desk";
      if (turn.textContent !== label) turn.textContent = label;
      canvas.dataset.ready = "true";
    }
    frameId = requestAnimationFrame(frame);
  }
  start().catch(() => {
    canvas.hidden = true;
    monitorButton.hidden = true;
    turn.hidden = true;
    motion.hidden = true;
  });
}
