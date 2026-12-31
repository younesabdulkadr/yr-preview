
(function(){
  "use strict";
  var errBox = document.getElementById('err');
  function showErr(msg){
    if(!errBox){ console.warn(msg); return; }
    errBox.style.display = 'block';
    errBox.textContent = 'حدث خطأ أثناء تشغيل المشهد ثلاثي الأبعاد: ' + msg;
  }
  window.addEventListener('error', function(e){ showErr(e.message || 'خطأ غير معروف'); });

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init(){
  /* ================= renderer / scene ================= */
  var container = document.getElementById('stage');
  var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference:'high-performance' });
  var dprCap = window.innerWidth < 760 ? 3.0 : 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = window.innerWidth >= 760;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  var smallScreen = window.innerWidth < 760;
  renderer.toneMappingExposure = smallScreen ? 1.62 : 1.32;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070605);
  scene.fog = new THREE.Fog(0x070605, 34, 70);

  var camera = new THREE.PerspectiveCamera(40, window.innerWidth/window.innerHeight, 0.1, 80);

  /* ================= lights ================= */
  var key = new THREE.DirectionalLight(0xfff1da, 3.1);
  key.position.set(6, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -7; key.shadow.camera.right = 7;
  key.shadow.camera.top = 7; key.shadow.camera.bottom = -7;
  key.shadow.camera.far = 30;
  key.shadow.bias = -0.0004;
  scene.add(key);

  var rim = new THREE.PointLight(0xe8c97a, smallScreen ? 205 : 165, 0, 2);
  rim.position.set(-7, 3.5, -5);
  scene.add(rim);

  var rim2 = new THREE.PointLight(0xbfd0e8, smallScreen ? 72 : 55, 0, 2);
  rim2.position.set(6, 2.4, -6);
  scene.add(rim2);

  var fill = new THREE.DirectionalLight(0xbfd0e8, smallScreen ? 1.05 : 0.55);
  fill.position.set(-8, 2, 6);
  scene.add(fill);
  scene.add(new THREE.AmbientLight(0x2a2118, smallScreen ? 0.62 : 0.42));

  /* ================= materials ================= */
  function std(o){ var m = new THREE.MeshStandardMaterial(o); m.envMapIntensity = 0.95; return m; }
  var MAT = {
    gold:      std({ color:0xc9a24b, metalness:1, roughness:0.30 }),
    goldPol:   std({ color:0xd9b45f, metalness:1, roughness:0.14 }),
    steel:     std({ color:0xd7d9dd, metalness:1, roughness:0.20 }),
    steelBrush:std({ color:0xc4c7cc, metalness:1, roughness:0.42 }),
    rhodium:   std({ color:0xb9bdc6, metalness:1, roughness:0.34 }),
    brass:     std({ color:0xb08a3e, metalness:1, roughness:0.38 }),
    darkSteel: std({ color:0x5a5e66, metalness:1, roughness:0.45 }),
    lume:      std({ color:0xf3ead2, metalness:0, roughness:0.6, emissive:0xcfc39a, emissiveIntensity:0.22 }),
    ruby:      std({ color:0xa8122e, metalness:0.2, roughness:0.18, emissive:0x5c0416, emissiveIntensity:0.7 })
  };

  /* ================= canvas textures ================= */
  function makeCanvas(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }

  function dialTexture(){
    var S=2048, c=makeCanvas(S,S), x=c.getContext('2d'), cx=S/2, cy=S/2;
    var g=x.createRadialGradient(cx,cy,40,cx,cy,S/2);
    g.addColorStop(0,'#1a1712'); g.addColorStop(0.55,'#100e0b'); g.addColorStop(1,'#060505');
    x.fillStyle=g; x.fillRect(0,0,S,S);
    // sunburst rays
    for(var i=0;i<360;i++){
      var a=(i/360)*Math.PI*2;
      x.strokeStyle = i%2 ? 'rgba(232,201,122,0.055)' : 'rgba(0,0,0,0.16)';
      x.lineWidth=3;
      x.beginPath();
      x.moveTo(cx+Math.cos(a)*30, cy+Math.sin(a)*30);
      x.lineTo(cx+Math.cos(a)*S/2, cy+Math.sin(a)*S/2);
      x.stroke();
    }
    // minute track
    for(var m=0;m<60;m++){
      var ang=(m/60)*Math.PI*2, big=m%5===0;
      var r1=S*0.462, r0=big?S*0.425:S*0.445;
      x.strokeStyle=big?'rgba(232,201,122,0.95)':'rgba(242,234,216,0.55)';
      x.lineWidth=big?5:2.5;
      x.beginPath();
      x.moveTo(cx+Math.sin(ang)*r0, cy-Math.cos(ang)*r0);
      x.lineTo(cx+Math.sin(ang)*r1, cy-Math.cos(ang)*r1);
      x.stroke();
    }
    x.strokeStyle='rgba(201,162,75,0.5)'; x.lineWidth=2;
    x.beginPath(); x.arc(cx,cy,S*0.472,0,Math.PI*2); x.stroke();
    // text
    x.fillStyle='#e8c97a'; x.textAlign='center';
    x.font='600 88px Marcellus, Georgia, serif';
    x.fillText('YOUR REFERENCE', cx, cy-S*0.185);
    x.font='400 54px Marcellus, Georgia, serif';
    x.fillStyle='rgba(242,234,216,0.8)';
    x.fillText('A U T O M A T I C', cx, cy+S*0.225);
    x.font='400 42px Marcellus, Georgia, serif';
    x.fillStyle='rgba(201,162,75,0.85)';
    x.fillText('CHRONOMETER', cx, cy+S*0.272);
    var t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=16; t.generateMipmaps=true;
    return t;
  }

  function stripesTexture(){
    var S=512, c=makeCanvas(S,S), x=c.getContext('2d');
    x.fillStyle='#8f939c'; x.fillRect(0,0,S,S);
    for(var i=0;i<9;i++){
      var gx=i*(S/8);
      var g=x.createLinearGradient(gx,0,gx+S/8,0);
      g.addColorStop(0,'rgba(255,255,255,0.20)');
      g.addColorStop(0.5,'rgba(0,0,0,0.10)');
      g.addColorStop(1,'rgba(255,255,255,0.20)');
      x.fillStyle=g; x.fillRect(gx,0,S/8,S);
    }
    var t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    return t;
  }

  function dateTexture(){
    var c=makeCanvas(320,256), x=c.getContext('2d');
    x.fillStyle='#f4efe2'; x.fillRect(0,0,320,256);
    x.fillStyle='#141210'; x.textAlign='center'; x.textBaseline='middle';
    x.font='600 148px Georgia, serif';
    x.fillText(String(new Date().getDate()), 160, 136);
    var t=new THREE.CanvasTexture(c);
    t.colorSpace=THREE.SRGBColorSpace;
    return t;
  }

  function spriteTexture(){
    var c=makeCanvas(64,64), x=c.getContext('2d');
    var g=x.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(255,236,190,1)');
    g.addColorStop(0.4,'rgba(232,201,122,0.55)');
    g.addColorStop(1,'rgba(232,201,122,0)');
    x.fillStyle=g; x.fillRect(0,0,64,64);
    return new THREE.CanvasTexture(c);
  }

  function glowTexture(){
    var c=makeCanvas(256,256), x=c.getContext('2d');
    var g=x.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0,'rgba(201,162,75,0.55)');
    g.addColorStop(0.55,'rgba(201,162,75,0.16)');
    g.addColorStop(1,'rgba(201,162,75,0)');
    x.fillStyle=g; x.fillRect(0,0,256,256);
    return new THREE.CanvasTexture(c);
  }

  /* studio environment for metal reflections: dark room, warm softboxes */
  (function(){
    var c = makeCanvas(1024,512), x = c.getContext('2d');
    var g = x.createLinearGradient(0,0,0,512);
    g.addColorStop(0,'#3a332a'); g.addColorStop(0.45,'#14110d');
    g.addColorStop(0.62,'#0a0908'); g.addColorStop(1,'#050404');
    x.fillStyle = g; x.fillRect(0,0,1024,512);
    function softbox(px,py,w,h,color,alpha){
      var rg = x.createRadialGradient(px,py,0,px,py,Math.max(w,h));
      rg.addColorStop(0,color); rg.addColorStop(1,'rgba(0,0,0,0)');
      x.save(); x.globalAlpha = alpha; x.translate(px,py); x.scale(w/Math.max(w,h),h/Math.max(w,h));
      x.translate(-px,-py); x.fillStyle = rg;
      x.fillRect(px-Math.max(w,h),py-Math.max(w,h),Math.max(w,h)*2,Math.max(w,h)*2);
      x.restore();
    }
    softbox(512,90,420,150,'#fff3da',0.95);
    softbox(150,180,200,300,'#e8c97a',0.55);
    softbox(880,200,180,260,'#cfd9ea',0.4);
    softbox(512,330,700,60,'#c9a24b',0.35);
    var envTex = new THREE.CanvasTexture(c);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    envTex.colorSpace = THREE.SRGBColorSpace;
    scene.environment = envTex;
  })();

  /* ================= ground ================= */
  var ground = new THREE.Mesh(
    new THREE.CircleGeometry(20, 64),
    std({ color:0x0b0908, metalness:0.1, roughness:0.85 })
  );
  ground.rotation.x = -Math.PI/2;
  ground.position.y = -4.35;
  ground.receiveShadow = true;
  scene.add(ground);

  var glow = new THREE.Mesh(
    new THREE.CircleGeometry(4.6, 48),
    new THREE.MeshBasicMaterial({ map:glowTexture(), transparent:true, opacity:0.8,
      blending:THREE.AdditiveBlending, depthWrite:false })
  );
  glow.rotation.x = -Math.PI/2;
  glow.position.y = -4.33;
  scene.add(glow);

  var ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.35, 0.018, 12, 140),
    std({ color:0xc9a24b, metalness:1, roughness:0.25, emissive:0x6b4d12, emissiveIntensity:0.55 })
  );
  ring.rotation.x = Math.PI/2;
  ring.position.y = -4.32;
  if(window.innerWidth < 760){
    /* on phones the caption sits under the watch: keep the gold ring a pool
       under the watch instead of an arc running through the text */
    ring.visible = false;          /* the gold ellipse crossed the caption on phones */
    glow.scale.setScalar(0.62);
    glow.material.opacity = 0.55;
  }
  scene.add(ring);

  /* ================= gold dust ================= */
  var dustGeo = new THREE.BufferGeometry();
  var N = 380, pos = new Float32Array(N*3);
  for(var i=0;i<N;i++){
    pos[i*3]   = (Math.random()-0.5)*17;
    pos[i*3+1] = (Math.random()-0.5)*10 + 0.4;
    pos[i*3+2] = (Math.random()-0.5)*9 - 1;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    map:spriteTexture(), size:0.085, transparent:true, opacity:0.55,
    blending:THREE.AdditiveBlending, depthWrite:false, color:0xe8c97a
  }));
  scene.add(dust);

  /* ================= watch ================= */
  var watch = new THREE.Group();
  watch.position.y = 0.25;
  scene.add(watch);

  function shadowed(mesh){ mesh.castShadow = true; mesh.receiveShadow = true; return mesh; }
  function latheZ(points, mat, seg){
    var pts = points.map(function(p){ return new THREE.Vector2(p[0], p[1]); });
    var m = new THREE.Mesh(new THREE.LatheGeometry(pts, seg || 96), mat);
    m.rotation.x = Math.PI/2; // lathe axis Y -> Z (watch face normal)
    return shadowed(m);
  }
  function roundedBox(w,h,d,r){
    var bev = Math.min(r, d/2 - 0.001);
    var x = -w/2 + bev, y = -h/2 + bev, W = w - bev*2, H = h - bev*2, cr = Math.min(r, W/2, H/2);
    var s = new THREE.Shape();
    s.moveTo(x+cr,y);
    s.lineTo(x+W-cr,y); s.quadraticCurveTo(x+W,y,x+W,y+cr);
    s.lineTo(x+W,y+H-cr); s.quadraticCurveTo(x+W,y+H,x+W-cr,y+H);
    s.lineTo(x+cr,y+H); s.quadraticCurveTo(x,y+H,x,y+H-cr);
    s.lineTo(x,y+cr); s.quadraticCurveTo(x,y,x+cr,y);
    var geo = new THREE.ExtrudeGeometry(s,{ depth:Math.max(d-bev*2,0.001), bevelEnabled:true,
      bevelThickness:bev, bevelSize:bev*0.92, bevelSegments:2, curveSegments:6 });
    geo.translate(0,0,-d/2);
    return geo;
  }

  /* ---- case ---- */
  var caseMesh = latheZ([
    [0.0,-0.24],[0.85,-0.24],[1.28,-0.22],[1.50,-0.15],[1.60,-0.04],
    [1.62,0.06],[1.58,0.16],[1.48,0.23],[1.40,0.25]
  ], MAT.steel);
  watch.add(caseMesh);

  // caseback medallion
  var backDisc = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.92,0.92,0.05,64), MAT.gold));
  backDisc.rotation.x = Math.PI/2;
  backDisc.position.z = -0.245;
  watch.add(backDisc);

  /* ---- movement (revealed when exploded) ---- */
  var movement = new THREE.Group();
  movement.position.z = -0.17;
  watch.add(movement);

  var plate = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.34,1.34,0.14,72), MAT.darkSteel));
  plate.rotation.x = Math.PI/2;
  movement.add(plate);
  var plateTop = new THREE.Mesh(new THREE.CircleGeometry(1.34,72),
    std({ map:stripesTexture(), metalness:0.9, roughness:0.42 }));
  plateTop.position.z = 0.072;
  movement.add(plateTop);

  function gearMesh(r, teeth, depth, mat){
    var shape = new THREE.Shape();
    var inner = r*0.86, steps = teeth*4;
    for(var s=0;s<=steps;s++){
      var a = (s/steps)*Math.PI*2;
      var phase = s % 4;
      var rad = (phase===1 || phase===2) ? r : inner;
      var px = Math.cos(a)*rad, py = Math.sin(a)*rad;
      if(s===0) shape.moveTo(px,py); else shape.lineTo(px,py);
    }
    var hole = new THREE.Path();
    hole.absarc(0,0,r*0.16,0,Math.PI*2,true);
    shape.holes.push(hole);
    for(var h=0;h<4;h++){
      var ha = h*Math.PI/2 + 0.4, hp = new THREE.Path();
      hp.absarc(Math.cos(ha)*r*0.55, Math.sin(ha)*r*0.55, r*0.17, 0, Math.PI*2, true);
      shape.holes.push(hp);
    }
    var geo = new THREE.ExtrudeGeometry(shape, { depth:depth, bevelEnabled:true,
      bevelThickness:0.012, bevelSize:0.012, bevelSegments:1, curveSegments:6 });
    geo.translate(0,0,-depth/2);
    return shadowed(new THREE.Mesh(geo, mat));
  }

  var gears = [];
  function addGear(r, teeth, x, y, z, mat, speed){
    var g = gearMesh(r, teeth, 0.07, mat);
    g.position.set(x,y,z);
    g.userData.speed = speed;
    movement.add(g); gears.push(g);
    var jewel = new THREE.Mesh(new THREE.SphereGeometry(0.055,20,16), MAT.ruby);
    jewel.position.set(x,y,z+0.055);
    movement.add(jewel);
    var axle = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,0.16,16), MAT.steel);
    axle.rotation.x = Math.PI/2; axle.position.set(x,y,z);
    movement.add(axle);
    return g;
  }
  addGear(0.54, 36, -0.46,  0.38, 0.14, MAT.brass,  0.35);
  addGear(0.40, 30,  0.44,  0.52, 0.17, MAT.gold,  -0.55);
  addGear(0.28, 24,  0.18, -0.10, 0.20, MAT.brass,  0.95);
  addGear(0.20, 20, -0.30, -0.28, 0.22, MAT.steel, -1.7);

  // bridges
  function bridge(x,y,rot,scale){
    var s = new THREE.Shape();
    s.moveTo(-0.62,0);
    s.bezierCurveTo(-0.62,0.34,-0.2,0.46,0.18,0.40);
    s.bezierCurveTo(0.58,0.34,0.70,0.10,0.62,-0.14);
    s.bezierCurveTo(0.54,-0.38,0.05,-0.46,-0.30,-0.36);
    s.bezierCurveTo(-0.55,-0.29,-0.62,-0.16,-0.62,0);
    var geo = new THREE.ExtrudeGeometry(s,{depth:0.06,bevelEnabled:true,
      bevelThickness:0.015,bevelSize:0.015,bevelSegments:2,curveSegments:24});
    var m = shadowed(new THREE.Mesh(geo, MAT.rhodium));
    m.position.set(x,y,0.24); m.rotation.z = rot; m.scale.setScalar(scale);
    movement.add(m);
    // screws
    [[-0.45,0.12],[0.42,-0.1]].forEach(function(p){
      var screw = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.035,20), MAT.steel);
      screw.rotation.x = Math.PI/2;
      var lx=p[0]*scale, ly=p[1]*scale;
      screw.position.set(
        x + lx*Math.cos(rot) - ly*Math.sin(rot),
        y + lx*Math.sin(rot) + ly*Math.cos(rot), 0.285);
      movement.add(screw);
      var slot = new THREE.Mesh(new THREE.BoxGeometry(0.085,0.016,0.012), MAT.darkSteel);
      slot.position.copy(screw.position); slot.position.z += 0.02;
      slot.rotation.z = rot + 0.7;
      movement.add(slot);
    });
    var jewel = new THREE.Mesh(new THREE.SphereGeometry(0.06,20,16), MAT.ruby);
    jewel.position.set(x,y,0.265);
    movement.add(jewel);
  }
  bridge(0.05, 0.62, -0.25, 1.0);
  bridge(-0.52, -0.05, 1.15, 0.82);

  // balance wheel + hairspring
  var balance = new THREE.Group();
  balance.position.set(0.52,-0.58,0.20);
  var bwRim = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.34,0.045,14,64), MAT.gold));
  balance.add(bwRim);
  for(var b=0;b<3;b++){
    var spoke = new THREE.Mesh(new THREE.BoxGeometry(0.64,0.045,0.04), MAT.gold);
    spoke.rotation.z = b*Math.PI/3;
    balance.add(spoke);
  }
  for(var wgt=0;wgt<8;wgt++){
    var wa = wgt/8*Math.PI*2;
    var screwW = new THREE.Mesh(new THREE.CylinderGeometry(0.038,0.038,0.07,12), MAT.brass);
    screwW.rotation.z = wa + Math.PI/2;
    screwW.position.set(Math.cos(wa)*0.37, Math.sin(wa)*0.37, 0);
    balance.add(screwW);
  }
  var springPts = [];
  for(var sp=0;sp<=140;sp++){
    var t=sp/140, sa=t*Math.PI*9, sr=0.03+t*0.17;
    springPts.push(new THREE.Vector3(Math.cos(sa)*sr, Math.sin(sa)*sr, 0.07));
  }
  var spring = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(springPts),
    new THREE.LineBasicMaterial({ color:0x7a86c9 })
  );
  balance.add(spring);
  var bJewel = new THREE.Mesh(new THREE.SphereGeometry(0.055,20,16), MAT.ruby);
  bJewel.position.z = 0.05;
  balance.add(bJewel);
  movement.add(balance);

  /* ---- dial group (lifts when exploded) ---- */
  var dialGroup = new THREE.Group();
  dialGroup.position.z = 0.17;
  watch.add(dialGroup);

  var dial = new THREE.Mesh(new THREE.CircleGeometry(1.40, 96),
    std({ map:dialTexture(), metalness:0.55, roughness:0.38 }));
  dial.receiveShadow = true;
  dialGroup.add(dial);
  var dialBase = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(1.40,1.40,0.05,96), MAT.darkSteel));
  dialBase.rotation.x = Math.PI/2;
  dialBase.position.z = -0.028;
  dialGroup.add(dialBase);

  // applied indices
  for(var idx=0;idx<12;idx++){
    if(idx===3) continue; // date window
    var ang = idx/12*Math.PI*2;
    var isCard = idx%3===0;
    var holder = new THREE.Group();
    holder.position.set(Math.sin(ang)*1.10, Math.cos(ang)*1.10, 0.035);
    holder.rotation.z = -ang;
    if(idx===0){
      [-0.075,0.075].forEach(function(off){
        var baton = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.085,0.30,0.055), MAT.goldPol));
        baton.position.x = off;
        holder.add(baton);
        var lm = new THREE.Mesh(new THREE.BoxGeometry(0.045,0.24,0.02), MAT.lume);
        lm.position.set(off,0,0.035);
        holder.add(lm);
      });
    } else {
      var baton2 = shadowed(new THREE.Mesh(
        new THREE.BoxGeometry(isCard?0.11:0.075, isCard?0.32:0.26, 0.055), MAT.goldPol));
      holder.add(baton2);
      var lm2 = new THREE.Mesh(
        new THREE.BoxGeometry(isCard?0.06:0.04, isCard?0.26:0.20, 0.02), MAT.lume);
      lm2.position.z = 0.035;
      holder.add(lm2);
    }
    dialGroup.add(holder);
  }

  // date window at 3
  var dateFrame = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.36,0.30,0.045), MAT.goldPol));
  dateFrame.position.set(1.08,0,0.03);
  dialGroup.add(dateFrame);
  var dateFace = new THREE.Mesh(new THREE.PlaneGeometry(0.30,0.24),
    std({ map:dateTexture(), metalness:0, roughness:0.7 }));
  dateFace.position.set(1.08,0,0.056);
  dialGroup.add(dateFace);

  // cyclops magnifier hint over date (small dome, part of crystal group visually)
  /* ---- hands group ---- */
  var handsGroup = new THREE.Group();
  handsGroup.position.z = 0.30;
  watch.add(handsGroup);

  function handMesh(len, wid, tail, mat){
    var s = new THREE.Shape();
    s.moveTo(-wid,-tail); s.lineTo(0,len); s.lineTo(wid,-tail); s.lineTo(0,-tail-0.05);
    s.closePath();
    var geo = new THREE.ExtrudeGeometry(s,{depth:0.035,bevelEnabled:true,
      bevelThickness:0.01,bevelSize:0.01,bevelSegments:1});
    return shadowed(new THREE.Mesh(geo, mat));
  }
  var hourHand = new THREE.Group();
  hourHand.add(handMesh(0.80,0.095,0.16,MAT.goldPol));
  var hourLume = handMesh(0.62,0.045,0.02,MAT.lume); hourLume.position.z=0.03;
  hourHand.add(hourLume);
  hourHand.rotation.z = -((10 + 10/60)/12)*Math.PI*2; // 10:10
  handsGroup.add(hourHand);

  var minuteHand = new THREE.Group();
  minuteHand.add(handMesh(1.18,0.075,0.18,MAT.goldPol));
  var minLume = handMesh(0.98,0.038,0.02,MAT.lume); minLume.position.z=0.03;
  minuteHand.add(minLume);
  minuteHand.rotation.z = -(10/60)*Math.PI*2;
  minuteHand.position.z = 0.045;
  handsGroup.add(minuteHand);

  var secondHand = new THREE.Group();
  var secBar = new THREE.Mesh(new THREE.BoxGeometry(0.022,1.42,0.018), MAT.gold);
  secBar.position.y = 0.34;
  secondHand.add(secBar);
  var secTip = new THREE.Mesh(new THREE.ConeGeometry(0.045,0.16,16), MAT.goldPol);
  secTip.position.y = 1.10;
  secondHand.add(secTip);
  var counter = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.085,0.035,28), MAT.goldPol));
  counter.rotation.x = Math.PI/2; counter.position.y = -0.34;
  secondHand.add(counter);
  secondHand.position.z = 0.095;
  handsGroup.add(secondHand);

  var cap = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.09,0.09,28), MAT.goldPol));
  cap.rotation.x = Math.PI/2; cap.position.z = 0.10;
  handsGroup.add(cap);

  /* ---- bezel + crystal group ---- */
  var bezelGroup = new THREE.Group();
  watch.add(bezelGroup);

  var bezel = latheZ([
    [1.38,0.20],[1.52,0.24],[1.62,0.30],[1.64,0.40],[1.58,0.48],[1.46,0.50],[1.40,0.44]
  ], MAT.gold);
  bezelGroup.add(bezel);

  // fluted edge
  var fluteGeo = new THREE.BoxGeometry(0.055,0.16,0.10);
  var flutes = new THREE.InstancedMesh(fluteGeo, MAT.goldPol, 60);
  var dummy = new THREE.Object3D();
  for(var f=0;f<60;f++){
    var fa = f/60*Math.PI*2;
    dummy.position.set(Math.cos(fa)*1.625, Math.sin(fa)*1.625, 0.40);
    dummy.rotation.set(0,0,fa);
    dummy.updateMatrix();
    flutes.setMatrixAt(f, dummy.matrix);
  }
  flutes.castShadow = true;
  bezelGroup.add(flutes);

  // domed crystal
  var crystalPts = [];
  for(var cp=0;cp<=20;cp++){
    var ct=cp/20;
    crystalPts.push([ct*1.44, 0.44 + Math.cos(ct*Math.PI/2)*0.17]);
  }
  var crystal = latheZ(crystalPts, new THREE.MeshPhysicalMaterial({
    color:0xffffff, metalness:0, roughness:0.04, transparent:true, opacity:0.13,
    clearcoat:1, clearcoatRoughness:0.06, envMapIntensity:1.4,
    depthWrite:false, side:THREE.DoubleSide
  }), 96);
  crystal.castShadow = false; crystal.receiveShadow = false;
  crystal.renderOrder = 10;
  bezelGroup.add(crystal);

  /* ---- crown + guards ---- */
  var crownGroup = new THREE.Group();
  crownGroup.position.set(1.60,0,0.02);
  watch.add(crownGroup);
  [-0.24,0.24].forEach(function(off){
    var guard = shadowed(new THREE.Mesh(roundedBox(0.34,0.17,0.30,0.06), MAT.steel));
    guard.position.set(0.02,off,0);
    guard.rotation.z = off>0 ? -0.35 : 0.35;
    crownGroup.add(guard);
  });
  var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.22,16), MAT.steel);
  stem.rotation.z = Math.PI/2; stem.position.x = 0.14;
  crownGroup.add(stem);
  var crown = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.175,0.175,0.24,36), MAT.gold));
  crown.rotation.z = Math.PI/2; crown.position.x = 0.34;
  crownGroup.add(crown);
  for(var cf=0;cf<18;cf++){
    var ca = cf/18*Math.PI*2;
    var rib = new THREE.Mesh(new THREE.BoxGeometry(0.24,0.035,0.035), MAT.goldPol);
    rib.position.set(0.34, Math.cos(ca)*0.178, Math.sin(ca)*0.178);
    rib.rotation.x = -ca;
    crownGroup.add(rib);
  }
  var crownCap = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.13,0.03,32), MAT.goldPol);
  crownCap.rotation.z = Math.PI/2; crownCap.position.x = 0.47;
  crownGroup.add(crownCap);

  /* ---- lugs + bracelet ---- */
  [-1,1].forEach(function(sign){
    [-0.60,0.60].forEach(function(off){
      var lug = shadowed(new THREE.Mesh(roundedBox(0.36,0.78,0.36,0.09), MAT.steel));
      lug.position.set(off, sign*1.52, -0.04);
      lug.rotation.x = sign*0.42;
      watch.add(lug);
    });
  });

  var bracelet = new THREE.Group();
  watch.add(bracelet);
  [-1,1].forEach(function(sign){
    var R = 2.75, rows = 8;
    for(var r=0;r<rows;r++){
      var a = 0.10 + r*0.165;
      var y = sign*(1.62 + R*Math.sin(a)*0.94);
      var z = -R*(1-Math.cos(a)) - 0.02;
      var taper = 1 - r*0.045;
      var row = new THREE.Group();
      row.position.set(0,y,z);
      row.rotation.x = -sign*a*0.94;
      var linkH = 0.38;
      // side links (brushed steel)
      [-1,1].forEach(function(side){
        var link = shadowed(new THREE.Mesh(
          roundedBox(0.44*taper, linkH, 0.16, 0.05), MAT.steelBrush));
        link.position.x = side*0.50*taper;
        row.add(link);
      });
      // center link (polished gold)
      var center = shadowed(new THREE.Mesh(
        roundedBox(0.48*taper, linkH*0.96, 0.20, 0.06), MAT.goldPol));
      center.position.z = 0.025;
      row.add(center);
      bracelet.add(row);
    }
  });

  /* ================= choreography ================= */
  var STAGES = [
    { cam:[4.3,2.5,10.8], look:[0,0.15,0],    rot:[-0.08,-0.36,0.05], explode:0 },
    { cam:[1.15,0.95,5.6],look:[0,0.28,0.1],  rot:[0.05,-0.16,0.0],   explode:0 },
    { cam:[7.8,0.9,3.6],  look:[0.5,0.15,0],  rot:[0.02,0.42,0.0],    explode:0 },
    { cam:[7.0,3.0,7.6],  look:[0,0.3,0.2],   rot:[-0.30,-0.42,0.0],  explode:1 },
    { cam:[-7.6,2.0,9.4], look:[0,-0.3,0],    rot:[0.08,-0.78,0.05],  explode:0 },
    { cam:[0,1.2,14.6],   look:[0,-0.25,0],   rot:[0.04,-0.24,0.0],   explode:0 }
  ];
  var CENTERS = [0, 0.2, 0.4, 0.6, 0.8, 1.0];

  function smoother(t){ return t*t*t*(t*(t*6-15)+10); }
  function lerp(a,b,t){ return a+(b-a)*t; }
  function lerp3(a,b,t,out){
    out[0]=lerp(a[0],b[0],t); out[1]=lerp(a[1],b[1],t); out[2]=lerp(a[2],b[2],t);
    return out;
  }
  function sample(p){
    var i = 0;
    while(i < CENTERS.length-2 && p > CENTERS[i+1]) i++;
    var span = CENTERS[i+1]-CENTERS[i];
    var t = smoother(Math.min(1, Math.max(0, (p-CENTERS[i])/span)));
    var A = STAGES[i], B = STAGES[i+1];
    return {
      cam: lerp3(A.cam,B.cam,t,[0,0,0]),
      look: lerp3(A.look,B.look,t,[0,0,0]),
      rot: lerp3(A.rot,B.rot,t,[0,0,0]),
      explode: lerp(A.explode,B.explode,t)
    };
  }

  /* ================= scroll driver (YR site hero) ================= */
  function scrollProgress(){
    var hero = document.getElementById('hero');
    var max = hero ? (hero.offsetHeight - window.innerHeight)
                   : (document.documentElement.scrollHeight - window.innerHeight);
    if(max <= 0) return 0;
    return Math.min(1, Math.max(0, window.scrollY / max));
  }

  /* mouse parallax (desktop nicety) */
  var parX = 0, parY = 0, parTX = 0, parTY = 0;
  if(!reduced){
    window.addEventListener('pointermove', function(e){
      parTX = (e.clientX/window.innerWidth - 0.5) * 0.55;
      parTY = (e.clientY/window.innerHeight - 0.5) * -0.35;
    }, { passive:true });
  }

  function distScale(){
    var aspect = window.innerWidth/window.innerHeight;
    if(aspect >= 1.15) return 1;
    /* phones: pull the camera well back (was *1.14 capped 1.8) so the
       whole watch fits the top ~55% of the screen and the caption
       panel below it never sits on the bracelet — Younes, 2026-12-31 */
    return Math.min(2.0, Math.pow(1.15/Math.max(aspect,0.35), 0.38) * 1.30);
  }
  /* on phones the caption is a solid panel at the bottom, so lift the
     watch into the upper half, clear of the panel (was a fixed 1.05).
     Recomputed per frame so rotation/resize stays correct. */
  function watchLift(){
    var aspect = window.innerWidth/window.innerHeight;
    if(aspect >= 1.15) return 0;
    return Math.min(2.35, 1.15/Math.max(aspect,0.35) * 0.98);
  }

  window.addEventListener('resize', function(){
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ================= main loop ================= */
  var current = 0, frameNo = 0;
  var startMs = performance.now(), lastMs = startMs;
  var lookVec = new THREE.Vector3();

  var heroVisible = true;
  var heroEl = document.getElementById('hero');
  if(heroEl && 'IntersectionObserver' in window){
    new IntersectionObserver(function(entries){
      heroVisible = entries[0].isIntersecting;
    }, { threshold: 0.01 }).observe(heroEl);
  }
  function frame(){
    requestAnimationFrame(frame);
    if(!heroVisible) return;
    try{
      var nowMs = performance.now();
      var dt = Math.min((nowMs-lastMs)/1000, 0.05);
      lastMs = nowMs;
      var t = (nowMs-startMs)/1000;
      var target = scrollProgress();

      // cinematic damping toward scroll target (reverses exactly)
      var k = reduced ? 1 : 1 - Math.exp(-dt*5.2);
      current += (target - current) * k;
      if(Math.abs(target-current) < 0.00005) current = target;

      var s = sample(current);
      var ds = distScale();

      parX += (parTX-parX) * (1-Math.exp(-dt*3));
      parY += (parTY-parY) * (1-Math.exp(-dt*3));

      camera.position.set(
        s.cam[0]*ds + parX,
        s.cam[1]*ds + parY,
        s.cam[2]*ds
      );
      lookVec.set(s.look[0], s.look[1], s.look[2]);
      camera.lookAt(lookVec);

      var idle = reduced ? 0 : 1;
      watch.rotation.set(
        s.rot[0] + Math.sin(t*0.5)*0.012*idle,
        s.rot[1] + Math.sin(t*0.34)*0.02*idle,
        s.rot[2]
      );
      watch.position.y = 0.25 + watchLift() + Math.sin(t*0.8)*0.055*idle;

      // exploded view offsets
      var e = s.explode;
      bezelGroup.position.z = e*1.95;
      handsGroup.position.z = 0.30 + e*1.28;
      dialGroup.position.z  = 0.17 + e*0.72;
      crownGroup.position.x = 1.60 + e*0.55;
      movement.position.z   = -0.17 - e*0.10;

      // live mechanics
      var now = new Date();
      var secs = now.getSeconds() + now.getMilliseconds()/1000;
      secondHand.rotation.z = -(secs/60)*Math.PI*2;
      gears.forEach(function(g){ g.rotation.z += g.userData.speed*dt*(0.35+e); });
      balance.rotation.z = Math.sin(t*9.5)*0.85;
      dust.rotation.y = t*0.012*idle;
      dust.position.y = Math.sin(t*0.25)*0.15*idle;
      ring.material.emissiveIntensity = (smallScreen ? 0.26 : 0.45) + Math.sin(t*1.4)*0.18*idle;

      if((frameNo++ % 4) === 0) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
    }catch(err){
      showErr(err && err.message ? err.message : String(err));
    }
  }
  frame();
  }
  if(document.readyState === 'complete'){ setTimeout(init, 30); }
  else { window.addEventListener('load', function(){ setTimeout(init, 30); }); }
})();
