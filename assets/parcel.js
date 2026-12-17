// All surfaces, paper prints, ribbon folds and ornaments are generated in the browser.
export function createParcel(THREE, recipient='') {
  const group = new THREE.Group();
  group.name = 'Wrapped winter present';
  const width = 2.55, depth = 2.05, top = 1.75, lidHeight = .26;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const smooth = (v, a, b) => {
    const n = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return n * n * (3 - 2 * n);
  };
  let seed = 5491;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

  function texture(w, h, paint) {
    const surface = document.createElement('canvas');
    surface.width = w; surface.height = h;
    paint(surface.getContext('2d'), w, h);
    const map = new THREE.CanvasTexture(surface);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  }
  function sprig(ctx, x, y, size, angle) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(size, size);
    ctx.lineWidth = 1.2; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(0, 14); ctx.quadraticCurveTo(-1, 0, 1, -18);
    for (let i = 0; i < 8; i++) {
      const v = 9 - i * 3.1, l = (9 - i) * .96;
      ctx.moveTo(0, v); ctx.quadraticCurveTo(-l * .78, v - 2, -l, v - 7);
      ctx.moveTo(.4, v - 1); ctx.quadraticCurveTo(l * .68, v - 4, l, v - 7.5);
    }
    ctx.stroke(); ctx.restore();
  }
  function littleStar(ctx, x, y, radius) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, r = (i % 2 ? .23 : 1) * radius;
      const px = x + Math.sin(a) * r * .75, py = y + Math.cos(a) * r;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  // Stamp the paper at print resolution. The same stroke mask also drives the
  // raised varnish and foil response, so the pattern catches the studio lights.
  const fibre = texture(192, 192, (ctx,w,h) => {
    const data = ctx.createImageData(w,h), pixels = data.data;
    for (let i=0; i<pixels.length; i+=4) {
      const v = rand()*2-1;
      pixels[i]=pixels[i+1]=pixels[i+2]=v>0 ? 255 : 0;
      pixels[i+3]=Math.abs(v)*10;
    }
    ctx.putImageData(data,0,0);
  }).image;

  function snowCrystal(ctx,x,y,r) {
    ctx.save(); ctx.translate(x,y); ctx.scale(r,r);
    ctx.strokeStyle=ctx.fillStyle='#ffdb89';
    ctx.lineWidth=.048; ctx.lineCap='round'; ctx.lineJoin='round';
    for(let arm=0; arm<6; arm++) {
      ctx.rotate(Math.PI/3);
      ctx.beginPath();
      ctx.moveTo(0,.08);ctx.lineTo(0,.90);
      for(const [rise,reach] of [[.31,.23],[.50,.18],[.67,.12]]) {
        ctx.moveTo(-reach,rise+reach);ctx.lineTo(0,rise);ctx.lineTo(reach,rise+reach);
      }
      ctx.moveTo(0,.24);ctx.lineTo(-.13,.12);ctx.lineTo(0,.03);ctx.lineTo(.13,.12);ctx.closePath();
      ctx.stroke();
      littleStar(ctx,0,.94,.108);
      ctx.beginPath();ctx.arc(.345,.60,.036,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function wreath(ctx,x,y,r) {
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);
    ctx.fillStyle=ctx.strokeStyle='#fcd68b';
    for(const side of [-1,1]) {
      ctx.save();ctx.scale(side,1);
      ctx.lineWidth=.016;ctx.beginPath();ctx.arc(0,0,1,-1.13,1.73);ctx.stroke();
      for(let i=0;i<13;i++) {
        const a=1.4-i*.201;
        ctx.save();ctx.rotate(a);ctx.translate(1,0);
        for(const sign of [-1,1]) {
          ctx.save();ctx.scale(sign,1);ctx.beginPath();ctx.moveTo(0,0);
          ctx.bezierCurveTo(0,-.095,.037,-.14,.129,-.202);
          ctx.quadraticCurveTo(.098,-.066,0,0);ctx.fill();ctx.restore();
        }
        if(i%3===1){ctx.beginPath();ctx.arc(.16,-.083,.033,0,Math.PI*2);ctx.fill()}
        ctx.restore();
      }
      ctx.restore();
    }
    littleStar(ctx,0,-1,.195);
    littleStar(ctx,0,1,.123);
    ctx.restore();
    snowCrystal(ctx,x,y,r*.737);
  }

  function paperMap(aspect, lining = false, medallion = false) {
    const h = lining ? 384 : 768, w = Math.round(h * aspect);
    return texture(w, h, ctx => {
      const wash = ctx.createLinearGradient(0, 0, w*.65, h);
      wash.addColorStop(0, lining ? '#946845' : '#062d27');
      wash.addColorStop(.53, lining ? '#f9ddab' : '#0b5544');
      wash.addColorStop(1, lining ? '#d6ad78' : '#042f29');
      ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
      ctx.fillStyle=ctx.createPattern(fibre,'repeat');ctx.fillRect(0,0,w,h);
      const foil=ctx.createLinearGradient(0,0,w,h*.25);
      for(const [offset,color] of [[0,'#ad7334'],[.22,'#ffe7a9'],[.47,'#bd863f'],[.77,'#ffebaf'],[1,'#c08841']]) {
        foil.addColorStop(offset,color);
      }
      ctx.strokeStyle=ctx.fillStyle=lining?'#a57d43':foil;
      const cx=w*.233,cy=h*.562,r=h*.234;
      const cols=Math.round(w/(lining?64:135)),rows=lining?5:4;
      const dx=w/(cols+1),dy=h/(rows+1);
      for(let row=0;row<=rows;row++) for(let col=0;col<=cols;col++) {
        const x=dx*(col+.5),y=dy*(row+.5);
        if(medallion&&Math.hypot(x-cx,y-cy)<r*1.38)continue;
        ctx.globalAlpha=lining?.26:.87;
        if(!lining&&(col+row)%4===1) {
          snowCrystal(ctx,x,y,36);
        }else{
          littleStar(ctx,x,y,lining?7:row%2===col%2?19:11);
        }
        if(!lining&&col<cols&&row<rows) {
          ctx.beginPath();ctx.arc(x+dx*.5,y+dy*.5,4,0,2*Math.PI);ctx.fill();
        }
      }
      ctx.globalAlpha=1;
      if(medallion)wreath(ctx,cx,cy,r);
      ctx.lineWidth=lining?2:4;
      ctx.strokeRect(13,13,w-26,h-26);
      if(!lining){
        ctx.lineWidth=2.6;
        ctx.beginPath();ctx.moveTo(62,27);
        ctx.lineTo(w-62,27);ctx.arc(w-27,27,35,Math.PI,Math.PI/2,true);
        ctx.lineTo(w-27,h-62);ctx.arc(w-27,h-27,35,-Math.PI/2,-Math.PI,true);
        ctx.lineTo(62,h-27);ctx.arc(27,h-27,35,0,-Math.PI/2,true);
        ctx.lineTo(27,62);ctx.arc(27,27,35,Math.PI/2,0,true);ctx.closePath();ctx.stroke();
        for(const x of [31,w-31]) for(const y of [31,h-31]) littleStar(ctx,x,y,11);
      }
    });
  }
  const silkMap = texture(256, 192, (ctx, w, h) => {
    const g=ctx.createLinearGradient(0,0,w,0);
    for(const [position,color] of [[0,'#46091b'],[.043,'#9a1028'],[.14,'#c0152a'],[.42,'#73051c'],[.69,'#a60a22'],[.89,'#c72237'],[.96,'#860619'],[1,'#4f0719']])g.addColorStop(position,color);
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.fillStyle=ctx.createPattern(fibre,'repeat');ctx.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=2){
      ctx.fillStyle=y%4?'#ffccaa19':'#24030e21';ctx.fillRect(0,y,w,1);
    }
    for(const x of [7,w-12]){
      ctx.fillStyle='#ffe4a8';ctx.fillRect(x,0,5,h);
      ctx.fillStyle='#dda655';ctx.fillRect(x+(x<w/2?9:-6),0,2,h);
    }
  });
  silkMap.wrapT=THREE.RepeatWrapping;
  const tagMap = texture(384, 512, (ctx, w, h) => {
    const stain=ctx.createLinearGradient(0,h,w,0);
    stain.addColorStop(0,'#d9b67b');stain.addColorStop(.58,'#fff2d4');stain.addColorStop(1,'#f2d8a8');
    ctx.fillStyle=stain;ctx.fillRect(0,0,w,h);
    ctx.fillStyle=ctx.createPattern(fibre,'repeat');ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#b48b42';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(17,84);ctx.lineTo(72,17);ctx.lineTo(w-72,17);
    ctx.lineTo(w-17,84);ctx.lineTo(w-17,h-17);ctx.lineTo(17,h-17);ctx.closePath();ctx.stroke();
    ctx.strokeStyle='#26523a';
    for(const sign of [-1,1]){
      sprig(ctx,192+sign*34,168,2.01,sign*1.10);
      sprig(ctx,192+sign*18,148,1.90,sign*.48);
    }
    ctx.fillStyle='#b62a38';
    for(const [x,y] of [[181,174],[203,173],[192,191]]){
      ctx.beginPath();ctx.arc(x,y,10.2,0,2*Math.PI);ctx.fill();
    }
    ctx.fillStyle='#592823';ctx.textAlign='center';
    if (recipient) {
      const letters=Array.from(recipient);
      const lines=letters.length>8 ? [letters.slice(0,Math.ceil(letters.length/2)).join(''),letters.slice(Math.ceil(letters.length/2)).join('')] : [recipient];
      ctx.font = '500 '+(lines.length===1?64:46)+'px "Songti SC", SimSun, Georgia, serif';
      lines.forEach((line,i)=>ctx.fillText(line,w/2,lines.length===1?301:272+52*i,w-64));
    } else {
      ctx.font = 'italic 81px Georgia, serif'; ctx.fillText('For you', w/2, 308);
    }
    ctx.strokeStyle = '#ae8247';ctx.lineWidth=3; ctx.beginPath();ctx.moveTo(126, 349);ctx.lineTo(258,349);ctx.stroke();
    ctx.fillStyle='#ae8247';littleStar(ctx,192,403,22);
  });

  const materialSets = { box:[], lid:[], silk:[], strap:[] };
  function standard(set, options) {
    const mat = new THREE.MeshStandardMaterial({...options,transparent:true,forceSinglePass:true});
    materialSets[set].push(mat);
    return mat;
  }
  function paper(set, aspect, lining=false, medallion=false) {
    const map = paperMap(aspect, lining, medallion);
    if(lining)return standard(set,{map,roughness:.91,metalness:.015});
    const surface=map.image;
    const coating=texture(surface.width,surface.height,ctx=>{
      ctx.drawImage(surface,0,0);const data=ctx.getImageData(0,0,surface.width,surface.height);
      const pixels=data.data;
      for(let i=0;i<pixels.length;i+=4){
        const foil=smooth(pixels[i]-pixels[i+1]*.81,-8,48);
        pixels[i]=255;pixels[i+1]=188-foil*116;pixels[i+2]=9+foil*80;
      }
      ctx.putImageData(data,0,0);
    });
    coating.colorSpace=THREE.NoColorSpace;
    return standard(set,{map,bumpMap:map,bumpScale:.0021,roughnessMap:coating,metalnessMap:coating,roughness:1,metalness:1});
  }
  function textile(set) {
    const mat = new THREE.MeshPhysicalMaterial({
      transparent:true,forceSinglePass:true,
      map:silkMap, side:THREE.DoubleSide, roughness:.368, metalness:.069, bumpMap:silkMap, bumpScale:.0006,
      sheen:.84, sheenColor:0xd05755, sheenRoughness:.42, anisotropy:.58, clearcoat:.09, clearcoatRoughness:.41
    });
    materialSets[set].push(mat);
    return mat;
  }
  const caseEdge = standard('box',{color:0x07392d,roughness:.57});
  const inner = paper('box',1.45,true);
  const front = paper('box',width/(top-lidHeight),false,true), side = paper('box',depth/(top-lidHeight));
  const lidEdge = standard('lid',{color:0x094337,roughness:.51});
  const lidGold = standard('lid',{color:0xffce7e,metalness:.57,roughness:.24});
  const lidFace = paper('lid',width/depth);
  const lidLining = paper('lid',width/depth,true);
  const silk = textile('silk'), strapSilk=textile('strap');

  // Create a beveled cuboid with geometry-derived normals and correctly scaled planar UVs.
  function bevelGeometry(w,h,d,r) {
    r = Math.min(w/2, h/2, d/2, r);
    const g = new THREE.BoxGeometry(1,1,1,9,9,9);
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    const axis=(coord,span)=>{
      const i=Math.round((coord+.5)*9);
      const a=[0,r*.22,r*.48,r*.75,r,span-r,span-r*.75,span-r*.48,span-r*.22,span];
      return a[i]-span/2;
    };
    const pos=V(0,0,0),nearest=V(0,0,0),normal=V(0,0,0),face=V(0,0,0);
    const low=V(-w/2+r,-h/2+r,-d/2+r),high=V(w/2-r,h/2-r,d/2-r);
    for(let i=0;i<p.count;i++){
      face.fromBufferAttribute(n,i);pos.set(axis(p.getX(i),w),axis(p.getY(i),h),axis(p.getZ(i),d));
      nearest.copy(pos).clamp(low,high);
      normal.subVectors(pos,nearest).normalize(); pos.copy(nearest).addScaledVector(normal,r);
      p.setXYZ(i,pos.x,pos.y,pos.z);n.setXYZ(i,normal.x,normal.y,normal.z);
      if(face.x)uv.setXY(i,.5-face.x*pos.z/d,.5+pos.y/h);
      else if(face.y)uv.setXY(i,.5+pos.x/w,.5-face.y*pos.z/d);
      else uv.setXY(i,.5+face.z*pos.x/w,.5+pos.y/h);
    }
    return g;
  }
  function mesh(parent,geometry,material,x=0,y=0,z=0){
    const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m;
  }
  function box(parent,w,h,d,r,material,x=0,y=0,z=0){
    return mesh(parent,bevelGeometry(w,h,d,r),material,x,y,z);
  }
  function pivot(parent,x=0,y=0,z=0){
    const p=new THREE.Group();p.position.set(x,y,z);parent.add(p);return p;
  }
  const bottom=box(group,width,.09,depth,.027,[caseEdge,caseEdge,inner,caseEdge,caseEdge,caseEdge],0,.045,0);
  bottom.receiveShadow=true;
  const panels=[];
  const wallHeight=top-.15-.062;
  for(const [span,azimuth,offset,face] of [[width,0,depth/2,front],[depth,Math.PI/2,width/2,side],[width,Math.PI,depth/2,front],[depth,-Math.PI/2,width/2,side]]){
    const anchor=pivot(group,Math.sin(azimuth)*(offset-.024),.066,Math.cos(azimuth)*(offset-.024));
    anchor.rotation.y=azimuth;
    const hinge=pivot(anchor);
    const wall=box(hinge,span-.016,wallHeight,.048,.009,[caseEdge,caseEdge,caseEdge,caseEdge,face,inner],0,wallHeight/2,0);
    wall.castShadow=wall.receiveShadow=true;panels.push(hinge);
  }
  const lid=pivot(group,0,top,0);
  const cover=box(lid,width+.076,lidHeight,depth+.076,.034,[lidEdge,lidEdge,lidFace,lidLining,lidEdge,lidEdge],0,-lidHeight/2,0);
  cover.castShadow=cover.receiveShadow=true;
  // Rounded foil beads share a continuous return across the lid's corners.
  function rim(parent,w,d,radius,lines,material) {
    const points=[],indices=[];
    for(const [y,thickness] of lines) {
      const start=points.length/3;
      for(let corner=0;corner<4;corner++) {
        const a=(corner+.5)*Math.PI/2;
        const cx=Math.sign(Math.cos(a))*(w/2-radius),cz=Math.sign(Math.sin(a))*(d/2-radius);
        for(let j=0;j<=6;j++) {
          const angle=(corner+j/6)*Math.PI/2;
          const n=points.length/3;
          for(const [offset,delta] of [[0,-.5],[.004,-.28],[.004,.28],[0,.5]]) {
            points.push(cx+Math.cos(angle)*(radius+offset),y+delta*thickness,cz+Math.sin(angle)*(radius+offset));
          }
          const next=corner===3&&j===6?start:n+4;
          for(let k=0;k<3;k++)indices.push(n+k,n+k+1,next+k,n+k+1,next+k+1,next+k);
        }
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    mesh(parent,geo,material);
  }
  rim(lid,width+.076,depth+.076,.034,[[-.211,.021],[-.176,.007],[-.052,.01]],lidGold);
  rim(group,width,depth,.027,[[.038,.014]],standard('box',{color:0xd6a456,metalness:.53,roughness:.26}));

  // Local ambient occlusion for the layered paper, satin and gift tag. Lift the
  // shadows with the pieces instead of rendering another pass of the scene.
  const contacts=[];
  function contact(parent,w,h,z,start,end,paint,strength=.48) {
    const map=texture(512,Math.round(512*h/w),ctx=>{
      const scale=512/w;
      ctx.scale(scale,scale);ctx.fillStyle='#010d12';ctx.shadowColor='#000409';
      ctx.shadowBlur=scale*.075;ctx.shadowOffsetX=scale*.035;ctx.shadowOffsetY=scale*.034;
      paint(ctx);
    });
    const mat=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
    const plane=mesh(parent,new THREE.PlaneGeometry(w,h),mat,0,0,z);
    contacts.push(p=>{
      mat.opacity=strength*(1-smooth(p,start,end));plane.visible=mat.opacity>.001;
    });
    return plane;
  }
  // Sit just above the stand's radial wash. Fade before the stand sinks and
  // render behind the other transparent layers while testing opaque depth.
  const footprint=contact(group,width+.68,depth+.68,0,.48,.616,ctx=>{
    ctx.shadowBlur=24;ctx.shadowOffsetX=14;ctx.shadowOffsetY=8;
    ctx.fillRect(.34,.34,width,depth);
    ctx.shadowBlur=7;ctx.shadowOffsetX=4;ctx.shadowOffsetY=3;
    ctx.fillRect(.34,.34,width,depth);
  },.83);
  footprint.rotation.x=-Math.PI/2;footprint.position.y=.008;footprint.renderOrder=-1;
  const onTop=contact(lid,width,depth,0,.04,.32,ctx=>{
    ctx.fillRect(width/2-.138,0,.276,depth);ctx.fillRect(0,depth/2-.12,width,.24);
    ctx.beginPath();ctx.ellipse(width/2,depth/2,.87,.22,0,0,Math.PI*2);ctx.fill();
  });
  onTop.rotation.x=-Math.PI/2;onTop.position.y=.003;
  for(const [i,span] of [width,depth].entries()) {
    const ribbon=contact(panels[i],span-.06,wallHeight-.03,.026,.14,.409,ctx=>{
      const band=i?.25:.297;ctx.fillRect((span-.06-band)/2,0,band,wallHeight);
    });
    const cover=contact(panels[i],span-.06,wallHeight-.03,.027,.493,.548,ctx=>{
      ctx.fillRect(0,-.10,span,.22);
      if(i===0){
        ctx.translate(width/2+.79,.24);ctx.rotate(-.13);
        ctx.fillRect(-.255,0,.51,.60);
      }
    });
    ribbon.position.y=cover.position.y=wallHeight/2;
  }

  const routedBands=[],loops=[];
  const bows=pivot(group,0,top+.029,0);
  // Roll the two faces of each loop toward one another around a pinched waist.
  for(const sign of [-1,1]){
    const rows=88,cols=18,pos=new Float32Array((rows+1)*(cols+1)*3),uv=[],indices=[];
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      uv.push(j/cols,i/rows*4.7);
      if(i<rows&&j<cols){
        const n=i*(cols+1)+j;
        if(sign>0)indices.push(n,n+cols+1,n+1,n+1,n+cols+1,n+cols+2);
        else indices.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);
    const band=mesh(bows,geo,silk);
    band.name=sign<0?'Left bow loop':'Right bow loop';band.userData.ribbon=true;
    band.castShadow=true;band.frustumCulled=false;
    let previous=-1;
    loops.push(progress=>{
      const k=smooth(progress,sign<0?.004:.041,sign<0?.287:.313);
      if(progress===previous)return;
      previous=progress;
      const sweep=(2*Math.PI-.13)*(1-k)+Math.PI*(sign<0?.91:.85)*k;
      const release=smooth(progress,sign<0?.182:.21,.424);
      let ix=0;
      for(let i=0;i<=rows;i++){
        const t=i/rows,theta=.042+sweep*t,q=(1-Math.cos(theta))*.5,leg=Math.sin(theta);
        // As the knot gives way the two tucks ease out at different speeds.
        const loose=smooth(k,.39,1);
        const wave=Math.sin(t*6.3-release*5+sign*.68);
        const x=.021+1.01*q+(.80*t+.46*(t-q))*k+release*.93;
        const y=.166+.232*q+(sign<0?.212:.25)*leg+.118*Math.max(0,-leg)**1.6+
          .108*k*q+release*(wave*.095-.38*t);
        const z=(sign<0?-.07:.049)*q-.183*leg+(sign<0?-.16:.28)*q*k+release*.19;
        const roll=-.31-.12*q+.105*leg+(sign<0?.035:-.055)+loose*wave*.68;
        const cy=Math.sin(roll),cz=Math.cos(roll);
        const width=.13+.385*Math.sin(q*Math.PI/2)**.67+loose*(.24-.385*q);
        for(let j=0;j<=cols;j++){
          const f=2*j/cols-1;
          const gathers=(.013+.023*(1-q))*Math.cos(f*Math.PI*2+q*.91);
          const crown=(1-f*f)*(.021+.024*q+gathers)+.015*Math.sin(f*6)*q;
          pos[ix++]=sign*(x+.023*q*f);
          pos[ix++]=y+cy*f*width*.5+cz*crown;
          pos[ix++]=z+cz*f*width*.5-cy*crown;
        }
      }
      geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
    });
  }

  // A gathered wrap has a waisted profile and small diagonal folds at the knot.
  const knotGeometry=new THREE.BufferGeometry();
  {
    const pos=[],tex=[],idx=[],rows=16,cols=40;
    for(let i=0;i<=rows;i++){
      const u=i/rows,s=u*2-1;
      for(let j=0;j<=cols;j++){
        const a=j/cols*Math.PI*2;
        const lip=.84+.16*s*s+.043*Math.cos(5*a+s*2)+.022*Math.sin(8*a-s);
        pos.push(s*.154+.018*Math.sin(a-.35)*(1-s*s),
          .141*lip*Math.cos(a)+.016*s*Math.sin(a),.179*lip*Math.sin(a));
        tex.push(u,j/cols);
        if(i<rows&&j<cols){const n=i*(cols+1)+j;idx.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)}
      }
    }
    for(const side of [0,rows]){
      const center=pos.length/3;pos.push(side? .132:-.132,0,0);tex.push(.50,.5);
      for(let j=0;j<cols;j++){
        const n=side*(cols+1)+j;
        if(side)idx.push(center,n,n+1);else idx.push(center,n+1,n);
      }
    }
    knotGeometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    knotGeometry.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));knotGeometry.setIndex(idx);knotGeometry.computeVertexNormals();
  }
  const knot=mesh(bows,knotGeometry,silk,0,.15,.025);
  knot.name='Gathered center knot';knot.userData.ribbon=true;
  knot.rotation.set(.095,-.075,-.082);

  const straps=pivot(group,0,top,0);
  const names=['Front','Right','Rear','Left'];
  function addSurfaceBand(side,isTail=false){
    const half=side%2?width/2:depth/2;
    const axis=pivot(straps);
    axis.rotation.y=side*Math.PI/2;
    // Unroll the top, the rounded lid return and the wall into one arc length.
    // Every cloth edge travels on that exterior during its release, including the
    // instant when its center has cleared the lid and its outer hem has not.
    const clearance=isTail?(side===0?.100:.074):side%2?.037:.025;
    const bend=isTail?.096:.050, outer=half+.039+clearance;
    const endY=isTail?(side===0?-.49:-.544):-top+.025;
    const clothLength=outer+bend*(Math.PI/2-2)+clearance-endY;
    const rows=100,cols=10,position=new Float32Array((rows+1)*(cols+1)*3),uv=[],indices=[];
    for(let i=0;i<=rows;i++){
      for(let j=0;j<=cols;j++){
        uv.push(j/cols,i/rows*clothLength*1.8);
        if(i<rows&&j<cols){const n=i*(cols+1)+j;indices.push(n,n+cols+1,n+1,n+1,n+cols+1,n+cols+2)}
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(position,3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);
    const band=mesh(axis,geo,isTail?silk:strapSilk);
    band.name=names[side]+(isTail?' swallowtail':' wrap');band.userData.ribbon=true;
    band.castShadow=true;band.frustumCulled=false;
    const start=isTail?.067+side*.018:[.197,.155,.224,.166][side];
    const end=isTail?.414+side*.009:[.498,.479,.504,.484][side];
    let previous=-1;
    routedBands.push(progress=>{
      const k=smooth(progress,start,end);
      if(k===previous)return;
      previous=k;
      // The return opens into a broad rolling curve. Keep both the position
      // and tangent continuous, and drop the ends only once clear of the stand.
      const flutter=Math.sin(Math.PI*k),radius=bend+.49*flutter;
      const crest=clearance+.42*flutter-.44*k*k;
      const edge=outer+(isTail?1.24:1.39)*k;
      const bendStart=edge-radius,bendEnd=bendStart+radius*Math.PI/2;
      const tailY=endY+.047*flutter-.79*smooth(k,.72,1);
      const startArc=k*edge,length=bendEnd+crest-radius-tailY-startArc;
      let j3=0;
      for(let i=0;i<=rows;i++){
        const t=i/rows,arch=Math.sin(Math.PI*t);
        const tailCurve=smooth(t,0,.76);
        const tailOffset=isTail?-(side===0?.73:.56)*tailCurve-(.114+.51*k)*(1-tailCurve)+.069*Math.sin(t*8)*smooth(t,.25,.83):0;
        const bandWidth=isTail?.106+.218*smooth(t,0,.42):(side%2?.27:.313);
        const roll=flutter*.58*Math.sin(t*5+side-k*3)+(isTail?.30*Math.sin(t*8)*smooth(t,.44,.96):0);
        for(let j=0;j<=cols;j++){
          const f=j/cols*2-1;
          const notch=isTail?.114*(1-Math.abs(f))*smooth(t,.84,1):0;
          const rest=t*clothLength-notch+(isTail?.072*f*arch:0);
          const arc=startArc+rest*(length/clothLength);
          let z,y,ny,nz;
          if(arc<=bendStart){z=arc;y=crest;ny=1;nz=0}
          else if(arc<bendEnd){
            const a=(arc-bendStart)/radius;
            ny=Math.cos(a);nz=Math.sin(a);z=bendStart+radius*nz;y=crest-radius*(1-ny);
          }else{
            ny=0;nz=1;y=crest-radius-(arc-bendEnd);
            z=edge-(1-k)*(isTail?.01:.035)*smooth(-y,.30,.49);
          }
          const folds=(1-f*f)*(isTail?.023+.014*Math.sin(arch*6+f*4):.005)
            +Math.sin(roll)*f*bandWidth*.5;
          const wave=flutter*arch*(.12+.18*Math.sin(t*7-k*5+side));
          const gather=isTail?.014*(1-k)*(1-smooth(t,0,.4))+.034*Math.sin(t*9+side)**2*smooth(t,.53,.94):0;
          const outward=folds+wave+gather;
          const sideways=(side%2?1:-1)*k*(.28+.19*arch)+flutter*.11*Math.sin(5*t+side-k*4);
          const x=tailOffset+f*bandWidth*.5*Math.cos(roll)+sideways;
          position[j3++]=x;
          position[j3++]=y+ny*outward;
          position[j3++]=z+nz*outward;
        }
      }
      geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
    });
  }
  for(let i=0;i<4;i++)addSurfaceBand(i);
  addSurfaceBand(0,true);addSurfaceBand(1,true);
  const stringMat=standard('lid',{color:0xc3a168,roughness:.52,metalness:.20});
  function cord(points){
    const path=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
    mesh(lid,new THREE.TubeGeometry(path,24,.006,6,false),stringMat);
  }
  const tagX=.776, tagY=-.367, tagZ=depth/2+.14, eyeZ=depth/2+.049;
  mesh(lid,new THREE.TorusGeometry(.022,.005,6,20),lidGold,.74,-.09,eyeZ);
  cord([[.727,-.086,eyeZ+.003],[.73,-.152,eyeZ+.035],[.759,-.253,tagZ-.012],[tagX-.008,tagY+.006,tagZ+.017]]);
  cord([[.752,-.083,eyeZ+.004],[.782,-.148,eyeZ+.041],[.79,-.24,tagZ-.006],[tagX+.007,tagY+.004,tagZ+.018]]);
  const tag=pivot(lid,tagX,tagY,tagZ);
  const tagW=.534,tagH=.70,tagTop=.073,tagBottom=tagTop-tagH;
  const shape=new THREE.Shape();
  shape.moveTo(-tagW*.33,tagTop);shape.lineTo(tagW*.33,tagTop);
  shape.lineTo(tagW*.5,tagTop-.093);shape.lineTo(tagW*.5,tagBottom+.014);
  shape.quadraticCurveTo(tagW*.5,tagBottom,tagW*.5-.014,tagBottom);
  shape.lineTo(-tagW*.5+.014,tagBottom);shape.quadraticCurveTo(-tagW*.5,tagBottom,-tagW*.5,tagBottom+.014);
  shape.lineTo(-tagW*.5,tagTop-.093);shape.closePath();
  const hole=new THREE.Path();hole.absarc(0,0,.024,0,Math.PI*2,true);shape.holes.push(hole);
  const tagGeo=new THREE.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:false,curveSegments:8});
  const tagPos=tagGeo.attributes.position,tagUV=tagGeo.attributes.uv;
  for(let i=0;i<tagPos.count;i++) tagUV.setXY(i,tagPos.getX(i)/tagW+.5,(tagPos.getY(i)-tagBottom)/tagH);
  mesh(tag,tagGeo,[standard('lid',{map:tagMap,side:THREE.DoubleSide,roughness:.89}),standard('lid',{color:0xc8ac7f,roughness:.85})]);
  mesh(tag,new THREE.TorusGeometry(.025,.005,5,18),lidGold,0,0,.017);
  // A small real twig tucked into the bow. Slender needles share a single buffer.
  const sprigGroup=pivot(lid,.032,.017,-.03);
  const needles=[],needleColors=[];
  const shoot=(origin,end,pairs)=>{
    const stem=new THREE.LineCurve3(origin,end);
    mesh(sprigGroup,new THREE.TubeGeometry(stem,1,.009,5,false),sprigBark);
    const direction=end.clone().sub(origin).normalize();
    const sideways=V(direction.z,0,-direction.x).normalize();
    for(let j=1;j<=pairs;j++){
      const u=j/(pairs+1),anchor=origin.clone().lerp(end,u);
      for(const sign of [-1,1]){
        const len=(.12+.05*rand())*(.35+.65*(1-u));
        const tip=anchor.clone().addScaledVector(sideways,sign*len).addScaledVector(direction,len*.76);
        tip.y+=.018+rand()*.045;
        const radius=.009*(1-u*.4);
        for(const p of [anchor.clone().addScaledVector(sideways,radius),tip,anchor.clone().addScaledVector(sideways,-radius)]){
          needles.push(p.x,p.y,p.z);
        }
        const shade=.35+rand()*.3;
        needleColors.push(.06,shade*.55,.15,.17,shade,.24,.07,shade*.59,.16);
      }
    }
  };
  const sprigBark=standard('lid',{color:0x78673b,roughness:.9});
  shoot(V(0,0,0),V(.36,.423,-.91),39);
  shoot(V(.15,.2,-.38),V(.46,.37,-.74),23);
  shoot(V(.18,.24,-.45),V(.09,.396,-.88),20);
  const needleGeo=new THREE.BufferGeometry();
  needleGeo.setAttribute('position',new THREE.Float32BufferAttribute(needles,3));
  needleGeo.setAttribute('color',new THREE.Float32BufferAttribute(needleColors,3));needleGeo.computeVertexNormals();
  mesh(sprigGroup,needleGeo,standard('lid',{vertexColors:true,side:THREE.DoubleSide,roughness:.85}));
  // Cupped holly leaves behind the fruit, with a raised midrib and pointed teeth.
  const leafPositions=[],leafTriangles=[];
  const stem=V(.24,.28,-.55),toward=V(.38,.32,.87);
  for(const tip of [V(.008,.403,-.7),V(.266,.484,-.83),V(.546,.363,-.647)]) {
    const across=tip.clone().sub(stem).cross(toward).normalize();
    for(let j=0;j<=10;j++) {
      const t=j/10,base=leafPositions.length/3;
      const mid=stem.clone().lerp(tip,t);
      const span=Math.sin(Math.PI*t)**.68*(j%2?.081:.049);
      for(const sign of [-1,0,1]){
        const point=mid.clone().addScaledVector(across,sign*span).addScaledVector(toward,sign?0:span*.42);
        leafPositions.push(point.x,point.y,point.z);
      }
      if(j===10)continue;
      for(let k=base;k<base+2;k++)leafTriangles.push(k,k+3,k+4,k,k+4,k+1);
    }
  }
  const leaves=new THREE.BufferGeometry();
  leaves.setAttribute('position',new THREE.Float32BufferAttribute(leafPositions,3));
  leaves.setIndex(leafTriangles);leaves.computeVertexNormals();
  mesh(sprigGroup,leaves,standard('lid',{color:0x11633c,roughness:.35,side:THREE.DoubleSide}));
  const berry=standard('lid',{color:0x9d2733,roughness:.27,metalness:.07});
  for(const [x,y,z,r] of [[.21,.286,-.48,.081],[.33,.286,-.55,.077],[.252,.401,-.56,.071]]) {
    mesh(sprigGroup,new THREE.SphereGeometry(r,14,10),berry,x,y,z);
  }

  function fade(set,opacity){
    const faded=opacity<.999;
    for(const mat of materialSets[set]){
      // Keep the linked program during the entire fade, including the first frame.
      mat.depthWrite=!faded;
      mat.opacity=opacity;
    }
  }
  // Light appears along the gap as the cover lifts, then spills onto the
  // cream paper. The soft bloom uses the existing camera-facing sprite path.
  const glowMap=texture(128,128,ctx=>{
    const falloff=ctx.createRadialGradient(64,64,0,64,64,64);
    falloff.addColorStop(0,'#fffde3');falloff.addColorStop(.31,'#ffc74fb7');
    falloff.addColorStop(1,'#ff771300');ctx.fillStyle=falloff;ctx.fillRect(0,0,128,128);
  });
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({
    map:glowMap,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending
  }));
  group.add(glow);
  inner.emissive.setHex(0xff9d37);lidLining.emissive.setHex(0xffbb57);

  function update({time=0,progress=0}={}){
    const p=Math.max(0,Math.min(1,progress));
    group.visible=p<.999;
    if(!group.visible)return;
    const loosen=smooth(p,.005,.305),lift=smooth(p,.485,.807),tilt=smooth(p,.555,.86);
    const anticipation=Math.sin(Math.PI*smooth(p,.405,.493));
    const arc=Math.sin(Math.PI*lift);
    straps.visible=p<.511;bows.visible=p<.424;lid.visible=p<.867;
    for(const shade of contacts)shade(p);
    if(bows.visible)for(const unfurl of loops)unfurl(p);
    if(straps.visible)for(const move of routedBands)move(p);
    bows.position.y=top+.029+.326*smooth(p,.09,.245)+.029*Math.sin(loosen*Math.PI);
    bows.rotation.set(0,.053*loosen,.007*Math.sin(time*.95)*(1-loosen));
    const knotSize=1-.996*smooth(p,.083,.272);
    knot.scale.set(knotSize*(1+.17*Math.sin(loosen*Math.PI)),knotSize,knotSize);
    knot.rotation.z=-.12-.58*loosen;

    const settle=smooth(p,.183,.415);
    sprigGroup.rotation.x=-.324*settle-.044*Math.sin(settle*Math.PI*3);
    sprigGroup.rotation.z=-.068*arc;
    lid.position.set(-.52*tilt+.087*arc,top-.018*anticipation+1.72*lift+.22*arc,-1.14*tilt);
    lid.rotation.set(-.73*tilt+.064*arc,.28*tilt+.054*arc,.205*tilt-.04*arc);
    const swing=smooth(p,.497,.846);
    tag.rotation.set(-.085-.32*Math.sin(swing*Math.PI*1.68)+.21*tilt,-.064+.09*lift,
      .148+.018*Math.sin(time*1.15)+.32*Math.sin(swing*Math.PI*2)-.14*tilt);

    const spill=smooth(p,.493,.60)*(1-smooth(p,.68,.884));
    glow.visible=spill>.001;
    glow.material.opacity=spill*.82;
    glow.position.set(0,1.54+.61*lift,0);
    glow.scale.set(3.16,1.18+1.56*lift,1);
    inner.emissiveIntensity=.41*spill;lidLining.emissiveIntensity=1.1*spill;
    for(let i=0;i<panels.length;i++){
      // Hinges accelerate into the landing, followed by a short rebound.
      const start=.617+[0,.022,.048,.031][i];
      const v=Math.max(0,Math.min(1,(p-start)/.214));
      const bounce=Math.sin(Math.PI*smooth(p,start+.214,start+.3));
      panels[i].rotation.x=(Math.PI*.499)*v*v*(1.6-.6*v)-.085*bounce;
    }
    fade('silk',1-smooth(p,.282,.411));fade('strap',1-smooth(p,.355,.502));
    fade('lid',1-smooth(p,.732,.867));fade('box',1-smooth(p,.85,.993));
  }
  update();
  return {group,update};
}
