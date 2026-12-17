// The horizon and bank are static meshes. The mirror camera tracks the main
// camera every frame, using a coarser set of needles for the water pass.
const TAU = Math.PI * 2;
const surfaceY = -.20;

function generator(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// One turn spans two mirrored repeats. Each join has identical edge pixels
// and the village stays fixed in world space as the eye moves around the fir.
function eveningSky(T,panorama) {
  const texture = new T.Texture(panorama);
  texture.wrapS = T.MirroredRepeatWrapping;
  texture.needsUpdate = true;
  const material = new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, transparent:true, toneMapped:false,
    uniforms:{landscape:{value:texture}, amount:{value:0}, time:{value:0}, twilight:{value:0}},
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D landscape;
      uniform float amount,time,twilight;
      varying vec2 st;
      void main(){
        // Reserve the upper part of the cylinder for tall screens.
        float rise=st.y*2.1-.14;
        float v=.125+max(0.,rise);
        vec2 p=vec2(4.*st.x+.46,v);
        vec3 c=texture2D(landscape,vec2(p.x,min(p.y,.998))).rgb;
        float haze=smoothstep(.83,1.,v);
        c=mix(c,vec3(.018,.045,.143),haze);
        float aurora=smoothstep(.34,.68,v)*(1.-haze);
        c.gb*=1.+aurora*.12*sin(p.x*25.13-time*.43+v*9.);
        c*=vec3(.63,.72,.82);
        c+=vec3(.08,.022,.042)*twilight*max(0.,1.-v);
        float glints=smoothstep(.49,.63,c.r)*(1.-smoothstep(.14,.26,v));
        c+=vec3(.48,.29,.12)*glints*(.84+.16*sin(p.x*188.5+time*2.));
        gl_FragColor=vec4(c,amount);
      }`
  });
  const sky=new T.Mesh(new T.CylinderGeometry(51,51,62,144,1,true),material);
  sky.position.y=26.7;
  sky.renderOrder=-12;
  return sky;
}


// Small gifts arranged around the trunk share three draws, including all bows.
// Each tuple describes a position on the bank, yaw, size, paper and ribbon.
const presents=[
  [-.74,.36,-.23,.48,.39,.40,0x9c142b,0xffd073],
  [-.38,.70,.16,.32,.26,.32,0xeac799,0xaa0b2e],
  [.58,.37,.35,.43,.43,.38,0x14534c,0xffc362],
  [.95,.64,-.24,.31,.24,.32,0xb01b31,0xffdf8a],
  [.80,-.38,-.3,.38,.25,.43,0xeab058,0x8f1939],
  [.16,-.79,.38,.47,.4,.39,0xb61833,0xffdc77],
  [-.32,-.73,-.34,.3,.25,.3,0x246164,0xffd38a],
  [-.84,-.39,.13,.40,.34,.39,0xf2c997,0x8b1532]
];

function giftRing(T) {
  const ring=new T.Group();
  // Darken the lower edges and the creases just under each lid.
  const boxes=new T.BoxGeometry(1,1,1,1,6,1);
  const pos=boxes.attributes.position, colorFalloff=[];
  for(let i=0;i<pos.count;i++){
    const y=.5+pos.getY(i);
    const light=.53+.55*y-.38*Math.pow(y,10);
    colorFalloff.push(light,light,light);
  }
  boxes.setAttribute('color',new T.Float32BufferAttribute(colorFalloff,3));
  const satin=new T.MeshStandardMaterial({metalness:.51,roughness:.28});
  const paper=new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.46});
  const batch=(shape,mat,n)=>{
    const mesh=new T.InstancedMesh(shape,mat,presents.length*n);
    mesh.count=0;ring.add(mesh);return mesh;
  };
  const wrapped=batch(boxes,paper,2),bands=batch(new T.BoxGeometry(),satin,3);
  const loops=batch(new T.TorusGeometry(1,.21,6,16),satin,2);
  const pivot=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4(),color=new T.Color();
  function add(mesh,ink,x,y,w,h,d,tilt=0){
    part.position.set(x,y,0);part.rotation.z=tilt;part.scale.set(w,h,d);part.updateMatrix();
    mesh.setMatrixAt(mesh.count,matrix.multiplyMatrices(pivot.matrix,part.matrix));
    mesh.setColorAt(mesh.count++,color.setHex(ink));
  }
  for(const [x,z,yaw,w,h,d,ink,trim] of presents){
    pivot.position.set(x,-.033,z);pivot.rotation.y=yaw;pivot.updateMatrix();
    add(wrapped,ink,0,h*.41-.055,w,h*.82+.11,d);
    add(wrapped,ink,0,h*.914,w+.024,h*.172,d+.024);
    add(bands,trim,0,h*.852,w+.026,.008,d+.026);
    add(bands,trim,0,h*.5-.055,.057,h+.118,d+.03);
    add(bands,trim,0,h*.5-.055,w+.03,h+.119,.062);
    for(const side of [-1,1])add(loops,trim,side*.052,h+.039,.071,.031,.089,side*.46);
  }
  return ring;
}

function snowBank(T) {
  const pos = [], tint = [], shaded = [], idx = [], rings = 55, spokes = 184;
  const base = new T.Color(), gold = new T.Color('#ffd191'), ice = new T.Color('#99c4fb');
  for (let j = 0; j <= rings; j++) {
    for (let i = 0; i <= spokes; i++) {
      const a = i / spokes * TAU, t = j / rings;
      const rim = 1.84 + .21 * Math.sin(3*a+.2) + .15 * Math.cos(5*a-.7) + .065*Math.cos(13*a)+.025*Math.sin(29*a);
      const r = t * rim, x = r*Math.cos(a), z = .85*r*Math.sin(a);
      const grain = Math.sin(8*x + Math.cos(z*11)) * Math.cos(6*z);
      const y = .044 - .071*t - .30*t**5 + .039*t*Math.sin(a*4+t*3) + .018*grain*t;
      pos.push(x,y,z);
      base.copy(ice).lerp(gold, Math.exp(-r*r*1.8)*.8 + .13*(1 + Math.sin(2*a)*t));
      const trunkShadow=Math.exp(-(x*x*10+z*z*19))*.44;
      const castShadow=Math.exp(-((x+.28)**2*2.4+(z+.24)**2*3.3))*.23;
      // Keep the unoccupied bank pristine while the parcels emerge.
      const light=.91+.10*grain-.69*t**4-trunkShadow-castShadow;
      tint.push(base.r*light,base.g*light,base.b*light);
      let shade=0;
      for(const [px,pz,,w,,d] of presents){
        shade+=.67*Math.exp(-2.3*(((x-px)/w)**2+((z-pz)/d)**2));
      }
      base.multiplyScalar(Math.max(.12,light-shade));
      shaded.push(base.r,base.g,base.b);
      if (j && i) {
        const k=j*(spokes+1)+i;
        idx.push(k-spokes-2,k-1,k,k-spokes-2,k,k-spokes-1);
      }
    }
  }
  const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  // Three r180 declares morph uniforms only for a position target. Reuse
  // the exact bank vertices so only the contact shadows change on reveal.
  g.morphAttributes.position=[g.attributes.position];
  g.morphAttributes.color=[new T.Float32BufferAttribute(shaded,3)];
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
  const flecks=[],rand=generator(6912);
  for(let i=0;i<170;i++){
    const a=rand()*TAU,t=rand()**.75*.79, r=t*(1.84+.21*Math.sin(3*a+.2)+.15*Math.cos(5*a-.7)+.065*Math.cos(13*a)+.025*Math.sin(29*a));
    const x=r*Math.cos(a),z=.85*r*Math.sin(a),lean=rand()*TAU;
    const y=.048-.071*t-.30*t**5+.039*t*Math.sin(a*4+t*3)+.018*t*Math.sin(8*x+Math.cos(z*11))*Math.cos(6*z);
    flecks.push(x,y,z,x+Math.cos(lean)*.035,y+.002,z+.035*Math.sin(lean));
  }
  const debris=new T.BufferGeometry();debris.setAttribute('position',new T.Float32BufferAttribute(flecks,3));
  mesh.add(new T.LineSegments(debris,new T.LineBasicMaterial({color:0xc0e8ff,transparent:true,opacity:.35})));
  return mesh;
}

const waterVertex = `
  uniform mat4 mirrorView;
  varying vec3 place;
  varying vec4 reflected;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    place=p.xyz; reflected=mirrorView*p; gl_Position=projectionMatrix*viewMatrix*p;
  }`;

const waterFragment = `
  uniform sampler2D reflection;
  uniform float time, amount, rose, snow, wind, wake;
  varying vec3 place;
  varying vec4 reflected;
  float hash(vec2 p){
    vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
  float noise(vec2 p){
    vec2 cell=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(cell),hash(cell+vec2(1,0)),f.x),mix(hash(cell+vec2(0,1)),hash(cell+1.),f.x),f.y);
  }
  void main(){
    vec2 p=place.xz; float range=length(p);
    vec2 sight=normalize(cameraPosition.xz+vec2(.0001));
    float across=dot(p,vec2(sight.y,-sight.x));
    float fresnel=1.-clamp(normalize(cameraPosition-place).y,0.,1.);
    // Waves stay anchored in the lake as the camera turns. Suppress ripples
    // smaller than a pixel at grazing angles to keep the far bank stable.
    float footprint=length(fwidth(p));
    float broad=1.-smoothstep(.036,.18,footprint);
    float detail=1.-smoothstep(.012,.065,footprint);
    vec2 drift=vec2(time*.15+wind*.28,time*-.39);
    float windward=sight.y*sight.y;
    float waves=mix(noise(p.yx*vec2(1.35,10.)+drift),noise(p*vec2(1.35,10.)+drift),windward);
    waves=mix(.5,waves,broad);
    float fine=mix(.5,noise(p*24.+time*.23),detail);
    float front=(range-1.5-wake*1.15)*2.1;
    float ring=sin(range*16.-wake*13.)*exp(-front*front-wake*.7)*broad;
    vec2 uv=reflected.xy/reflected.w*.5+.5;
    uv.x+=(waves-.5)*(.004+.005*snow)+ring*.005;
    uv.y+=(fine-.5)*.0022;
    vec3 mirror=texture2D(reflection,clamp(uv,vec2(.002),vec2(.998))).rgb;
    float valid=smoothstep(0.,.018,min(uv.x,1.-uv.x))*step(0.,uv.y)*step(uv.y,1.)*step(0.,reflected.w);
    float stripe=smoothstep(.20,.80,waves*.74+fine*.26);
    vec3 base=mix(vec3(.021,.052,.108),vec3(.086,.209,.304),pow(fresnel,4.));
    base+=vec3(.012,.034,.047)*noise(p*.53);
    base+=vec3(.024,.040,.059)*smoothstep(.61,.88,waves);
    vec3 reflectedLight=pow(max(vec3(0.),mirror),vec3(.67));
    float bank=smoothstep(3.,14.,range);
    base+=reflectedLight*valid*mix((.32+.38*stripe)*(.50+.50*fresnel),.38,bank);
    float path=exp(-abs(across)*1.15-range*.16);
    base+=mix(vec3(.23,.135,.050),vec3(.32,.136,.068),rose)*path*(.05+.58*stripe);
    base+=vec3(.22,.115,.048)*rose*exp(-range*range*.47)*(.46+.54*stripe);
    base+=vec3(.25,.19,.12)*max(0.,ring)*.42;
    base=mix(base,vec3(.28,.40,.51),snow*.20*pow(fresnel,3.));
    // Smooth contact under the island irrespective of the orbit angle.
    float contact=exp(-dot(p,p)*.32)*smoothstep(.46,.92,amount)*(1.-rose*.5);
    gl_FragColor=vec4(base*(1.-.61*contact),amount);
  }`;

export function createLake(T,panorama) {
  const group = new T.Group(), sky = eveningSky(T,panorama);
  const island = snowBank(T), mirrorCamera = new T.PerspectiveCamera();
  const gifts=giftRing(T);
  const viewTarget = new T.Vector3(), mirrorView = new T.Matrix4();
  const target = new T.WebGLRenderTarget(384,256,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});
  const uniforms={reflection:{value:target.texture},mirrorView:{value:mirrorView},time:{value:0},amount:{value:0},
    rose:{value:0},snow:{value:0},wind:{value:0},wake:{value:30}};
  const water = new T.Mesh(new T.CircleGeometry(52,120),new T.ShaderMaterial({
    uniforms,vertexShader:waterVertex,fragmentShader:waterFragment,transparent:true,depthWrite:false
  }));
  water.rotation.x=-Math.PI/2;water.position.y=surfaceY;water.renderOrder=-5;
  // Blowing snow softens the far bank first; the foreground still has crisp flakes.
  const veil=new T.Mesh(new T.CylinderGeometry(26,26,32,72,1,true),new T.ShaderMaterial({
    uniforms,side:T.BackSide,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 spot;
      void main(){spot=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(spot,1.);}`,
    fragmentShader:`uniform float snow, time; varying vec3 spot;
      void main(){
        float drift=sin(spot.x*.32+time*.16)+sin(spot.z*.55-spot.y*.55-time*.14);
        float mist=exp(-abs(spot.y-1.4+drift*.72)*.11)*(.23+.021*drift);
        gl_FragColor=vec4(.47,.49,.60,snow*mist);
      }`
  }));
  veil.position.y=10;veil.renderOrder=-7;
  group.add(sky,veil,water,island,gifts);
  // Shared objects use layer 0. Fir details use 1 and their lighter proxies use 2.
  mirrorCamera.layers.enable(2);
  function resizeTarget(renderer){
    const width=renderer.domElement.width, height=renderer.domElement.height;
    const scale=Math.min(1,640/Math.max(width,height));
    const rw=Math.max(1,Math.round(width*scale)),rh=Math.max(1,Math.round(height*scale));
    if(rw!==target.width||rh!==target.height)target.setSize(rw,rh);
  }
  let wakeAge=30;
  function update(s, amount, renderer, scene, camera) {
    camera.layers.enable(1);
    group.visible = amount>.001;
    if (!group.visible) {wakeAge=30;return;}
    sky.material.uniforms.time.value=s.time;
    sky.material.uniforms.twilight.value=Math.max(s.scatter,s.illumination);
    const shore=T.MathUtils.smoothstep(amount,.47,.94);
    island.visible=shore>.001;
    island.scale.setScalar(shore);
    island.position.y = -.21*(1-shore)-.247*s.scatter;
    island.material.color.setScalar(1-.36*Math.max(s.scatter,s.illumination));
    const show=T.MathUtils.smoothstep(s.growth,.17,.73)*(1-T.MathUtils.smoothstep(s.scatter,0,.40));
    island.morphTargetInfluences[0]=show;
    gifts.visible=show>.001;
    gifts.scale.y=show;
    gifts.position.y=island.position.y;
    uniforms.time.value=s.time; uniforms.amount.value=amount;
    uniforms.rose.value=Math.max(s.scatter,s.illumination);uniforms.snow.value=s.snow;uniforms.wind.value=s.aimX-.5;
    veil.visible=s.snow>.004;
    uniforms.wake.value=wakeAge;wakeAge=Math.min(30,wakeAge+s.dt);
    resizeTarget(renderer);
    camera.getWorldDirection(viewTarget).add(camera.position);
    mirrorCamera.position.copy(camera.position);mirrorCamera.position.y=2*surfaceY-camera.position.y;
    viewTarget.y=2*surfaceY-viewTarget.y;mirrorCamera.up.set(0,-1,0);mirrorCamera.lookAt(viewTarget);
    mirrorCamera.projectionMatrix.copy(camera.projectionMatrix);
    // The upside-down view also reverses the horizontal axis. Mirror the
    // principal point to cover the whole lake in landscape and split layouts.
    mirrorCamera.projectionMatrix.elements[8]*=-1;
    mirrorCamera.projectionMatrixInverse.copy(mirrorCamera.projectionMatrix).invert();
    mirrorCamera.updateMatrixWorld();mirrorView.multiplyMatrices(mirrorCamera.projectionMatrix,mirrorCamera.matrixWorldInverse);
    const previous=renderer.getRenderTarget();
    // Attenuate the panorama in the mirror without dimming the lamps on the fir.
    sky.material.uniforms.amount.value=amount*.12;
    water.visible=island.visible=veil.visible=false;
    try{
      renderer.setRenderTarget(target);
      renderer.render(scene,mirrorCamera);
    }finally{
      renderer.setRenderTarget(previous);
      sky.material.uniforms.amount.value=amount;
      water.visible=true;
      island.visible=shore>.001;
      veil.visible=s.snow>.004;
    }
  }
  // Offscreen passes use linear output, which needs separate shader programs.
  function prepareMirror(renderer,scene,camera,objects) {
    resizeTarget(renderer);
    renderer.initTexture(sky.material.uniforms.landscape.value);
    const previous=renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    try{
      for(const object of [sky,gifts,...objects])renderer.compile(object,camera,scene);
    }finally{
      renderer.setRenderTarget(previous);
    }
  }
  return {group,update,prepareMirror,ripple(){wakeAge=0;}};
}
