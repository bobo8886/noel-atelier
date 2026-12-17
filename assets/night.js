// A single, resolution-aware painted backdrop keeps the night landscape cheap to render.
export function paintLake(canvas,width,height,horizon=.70,density=Math.min(1.5,window.devicePixelRatio||1)){
  canvas.width=Math.max(1,Math.round(width*density));
  canvas.height=Math.max(1,Math.round(height*density));
  const ctx=canvas.getContext('2d');ctx.scale(density,density);
  const water=Math.min(.83,Math.max(.58,horizon))*height;
  let seed=92543;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // The 2D fallback shares the panoramic ridge and its reflection.
  const image=document.querySelector('#mountains');
  const w=Math.max(width,water*2.45);
  ctx.fillStyle='#0c2247';ctx.fillRect(0,0,width,height);
  if(image.naturalWidth){
    ctx.globalAlpha=.78;
    ctx.drawImage(image,(width-w)/2,0,w,water/.875);
    ctx.save();ctx.translate(0,water);ctx.scale(1,-.52);ctx.globalAlpha=.50;
    ctx.drawImage(image,(width-w)/2,-water,w,water/.875);
    ctx.restore();ctx.globalAlpha=1;
  }
  const lake=ctx.createLinearGradient(0,water,0,height);
  lake.addColorStop(0,'#102b4940');lake.addColorStop(.4,'#0d2843bf');lake.addColorStop(1,'#04112a');
  ctx.fillStyle=lake;ctx.fillRect(0,water,width,height-water);
  const waterH=height-water,count=Math.round(Math.min(3100,Math.max(850,width*1.6)));
  for(let i=0;i<count;i++){
    const u=random(),d=random()**1.35,y=water+d*waterH;
    const distance=(u-.49)/(.095+.19*d),lane=Math.exp(-distance*distance);
    ctx.globalAlpha=(.036+.10*lane)*(.45+.8*random())*(1-.41*d);
    ctx.fillStyle=i%4?'#f5c2bb':'#a6b2c4';
    const length=(.6+(1.5+25*d*d)*random()**1.4)*(width/1100)**.38;
    ctx.fillRect(u*width-length/2,y,length,.39+.73*d);
  }
  ctx.globalAlpha=1;
  const vignette=ctx.createRadialGradient(width*.5,height*.62,height*.14,width*.50,height*.52,Math.max(width*.68,height*.78));
  vignette.addColorStop(0,'#08071100');vignette.addColorStop(.70,'#09091226');vignette.addColorStop(1,'#06081289');
  ctx.fillStyle=vignette;ctx.fillRect(0,0,width,height);
}
