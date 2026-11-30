// Lightweight perspective renderer; one persistent procedural character.
export function makeGallery(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let w=1,h=1,eye=0,pan=0,faces=[];
  function resize(){
    const d=Math.min(window.devicePixelRatio||1,2);
    w=canvas.clientWidth||1; h=canvas.clientHeight||1;
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    ctx.setTransform(d,0,0,d,0,0);
  }
  const f=()=>Math.min(w*.78,h*.86);
  const project=([x,y,z])=>[w*.5+(x-eye)*f()/Math.max(.15,z)+pan,h*.39+y*f()/Math.max(.15,z)];
  function shape(points,color,stroke){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke();}
  }
  const quad=(v,c,s)=>shape(v.map(project),c,s);
  function line(a,b,color,width=1){ctx.beginPath();ctx.moveTo(...project(a));ctx.lineTo(...project(b));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
  function shade(hex,k){const n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+')';}
  function face(v,c){faces.push({v,c,z:v.reduce((s,p)=>s+p[2],0)/v.length});}
  function solid(x,y,z,a,b,d,color,ry=0,rx=0){
    const v=[];for(const k of [-1,1])for(const j of [-1,1])for(const i of [-1,1]){
      const A=i*a/2,B=j*b/2,D=k*d/2,Y=B*Math.cos(rx)-D*Math.sin(rx),Z=B*Math.sin(rx)+D*Math.cos(rx);
      v.push([x+A*Math.cos(ry)+Z*Math.sin(ry),y+Y,z-A*Math.sin(ry)+Z*Math.cos(ry)]);
    }
    [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].forEach((q,i)=>face(q.map(j=>v[j]),shade(color,[.85,.98,.72,1.12,.92,.76][i])));
  }
  function oval(x,y,z,a,b,d,color,ry=0){
    const v=(t,u)=>{const X=a*Math.sin(t)*Math.cos(u),Z=d*Math.sin(t)*Math.sin(u);return [x+X*Math.cos(ry)+Z*Math.sin(ry),y+b*Math.cos(t),z-X*Math.sin(ry)+Z*Math.cos(ry)];};
    for(let j=0;j<10;j++)for(let k=0;k<18;k++){const t=j*Math.PI/10,u=k*Math.PI/9,dt=Math.PI/10,du=Math.PI/9;face([v(t,u),v(t+dt,u),v(t+dt,u+du),v(t,u+du)],shade(color,.88+.19*Math.cos(u)-.15*Math.cos(t)));}
  }
  function flush(){faces.sort((a,b)=>b.z-a.z).forEach(o=>quad(o.v,o.c));faces=[];}
  function corridor(pos,count){
    const far=85,n=.25;
    ctx.fillStyle='#4b4552';ctx.fillRect(0,0,w,h);
    quad([[-4,-3.4,n],[-4,-3.4,far],[-4,2.1,far],[-4,2.1,n]],'#79717c');
    quad([[4,-3.4,n],[4,-3.4,far],[4,2.1,far],[4,2.1,n]],'#655e6b');
    quad([[-4,-3.4,n],[4,-3.4,n],[4,-3.4,far],[-4,-3.4,far]],'#3b3741');
    quad([[-4,2.1,n],[4,2.1,n],[4,2.1,far],[-4,2.1,far]],'#8a8289');
    for(let x=-4;x<=4;x+=2)line([x,2.1,n],[x,2.1,far],'#48434d35');
    for(let k=28;k>=0;k--){
      const z=3+k*3-pos%3;if(z<.35)continue;
      line([-4,2.1,z],[4,2.1,z],'#49434e40');
      quad([[-1.4,-3.38,z],[1.4,-3.38,z],[1.4,-3.38,z+.32],[-1.4,-3.38,z+.32]],'#e2dbd5');
      for(const s of [-1,1]){const x=s*3.98;quad([[x,-3.4,z],[x,-3.4,z+.14],[x,2.1,z+.14],[x,2.1,z]],'#48424e');}
    }
    for(let i=count-2;i>=1;i--){
      const z=i*9+5-pos;if(z<1.2||z>far)continue;
      const s=i%2?-1:1,x=s*3.88;
      quad([[x,-1.7,z],[x,-1.7,z+3],[x,1.15,z+3],[x,1.15,z]],'#b9acbf');
      const X=x-s*.04;
      quad([[X,-1.59,z+.12],[X,-1.59,z+2.88],[X,1.04,z+2.88],[X,1.04,z+.12]],'#29262e');
      for(let j=0;j<3;j++){const Z=z+.3+j*.87;
        quad([[X-s*.01,-.85,Z],[X-s*.01,-.85,Z+.68],[X-s*.01,.7,Z+.68],[X-s*.01,.7,Z]],['#b1a4ba','#82748e','#ded6cf'][(i+j)%3]);
        for(let k=0;k<4;k++){const y=-.56+k*.24;quad([[X-s*.02,y,Z+.09],[X-s*.02,y,Z+.57],[X-s*.02,y+.06,Z+.57],[X-s*.02,y+.06,Z+.09]],'#514a59');}
      }
    }
  }
  // Outfit and proportions are constant; only joint angles and head yaw change.
  function character(look,phase,motion,end){
    const z=4.8, bob=Math.sin(phase*2)*.026*motion, swing=Math.sin(phase)*.43*motion;
    const yaw=end*Math.PI, turn=look*1.05+yaw;
    const [sx,sy]=project([0,2.09,z]);ctx.fillStyle='#332e394a';ctx.beginPath();ctx.ellipse(sx,sy,f()*.072,f()*.018,0,0,Math.PI*2);ctx.fill();
    for(const s of [-1,1]){
      const sw=s*swing,x=s*.13;
      solid(x,1.2+bob,z+Math.sin(sw)*.24,.22,.62,.24,'#38373e',yaw,sw);
      solid(x,1.76+bob,z-Math.sin(sw)*.25,.18,.53,.19,'#38373e',yaw,-sw*.65);
      solid(x,2.03,z-Math.sin(sw)*.38,.23,.13,.36,'#242328',yaw);
    }
    oval(0,.78+bob,z,.29,.25,.17,'#88848a',yaw);
    solid(0,.43+bob,z,.54,.72,.32,'#88848a',yaw);
    oval(0,.12+bob,z,.32,.17,.18,'#88848a',yaw);
    for(const s of [-1,1]){
      const sw=-s*swing;
      solid(s*.34,.39+bob,z+Math.sin(sw)*.17,.16,.43,.18,'#88848a',yaw,sw);
      solid(s*.35,.77+bob,z+Math.sin(sw)*.26,.14,.35,.15,'#88848a',yaw,sw);
      oval(s*.35,.99+bob,z+Math.sin(sw)*.31,.075,.105,.075,'#b58c74');
    }
    oval(0,.02+bob,z,.1,.13,.1,'#b58c74');
    oval(0,-.21+bob,z,.18,.23,.17,'#bd967e',turn);
    // Hair remains the same shape and colour throughout.
    oval(-Math.sin(turn)*.035,-.30+bob,z-Math.cos(turn)*.035,.183,.15,.17,'#2d292d',turn);
    oval(Math.sin(turn)*.17,-.21+bob,z+Math.cos(turn)*.17,.041,.046,.041,'#c19a80',turn);
    flush();
    if(end>.83||Math.abs(look)>.65){
      const yawFace=turn,front=Math.cos(yawFace);
      if(front<.55){
        const noseX=Math.sin(yawFace)*.15,noseZ=z+front*.16;
        const [x,y]=project([noseX,-.145+bob,noseZ]);
        ctx.strokeStyle='#674b42';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,Math.max(2,f()*.044/z),.15,Math.PI-.15);ctx.stroke();
        if(end>.9)for(const s of [-1,1]){const [ex,ey]=project([s*.067,-.245+bob,z-.16]);ctx.fillStyle='#302b2a';ctx.beginPath();ctx.arc(ex,ey,Math.max(1,f()*.012/z),0,Math.PI*2);ctx.fill();}
      }
    }
  }
  function draw(progress,count,motion){
    const n=progress*(count-1),i=Math.round(n),u=n-i;
    const look=i>0&&i<count-1?(i%2?-1:1)*Math.max(0,1-Math.abs(u)*2):0;
    const end=Math.max(0,Math.min(1,(n-(count-1)+.65)/.65));
    eye=look*.15;pan=look*w*.025;
    corridor(n*9,count);character(look,progress*950,motion,end);
  }
  resize();return {resize,draw};
}
