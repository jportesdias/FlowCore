(() => {
const PI=Math.PI,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k;
const LOGO={"arms":[[[0.7484,0.458],[0.7591,0.4292],[0.7731,0.4006],[0.7861,0.3716],[0.7979,0.342],[0.8088,0.3121],[0.8181,0.2817],[0.8263,0.2509],[0.833,0.2198],[0.8379,0.1883],[0.8414,0.1567],[0.8424,0.1249],[0.8414,0.0931],[0.8385,0.0614],[0.8327,0.0301],[0.8255,-0.0009],[0.8156,-0.0312],[0.8043,-0.0609],[0.7902,-0.0894],[0.7741,-0.1169],[0.7555,-0.1427],[0.7349,-0.167],[0.7123,-0.1896],[0.6884,-0.2106],[0.6628,-0.2295],[0.6364,-0.2472],[0.6088,-0.2632],[0.5805,-0.2776],[0.5516,-0.2911],[0.5221,-0.303],[0.4921,-0.3138],[0.4617,-0.3232],[0.431,-0.3314],[0.3998,-0.338],[0.3684,-0.343],[0.3368,-0.3466],[0.305,-0.3487],[0.2732,-0.3495],[0.2415,-0.3476],[0.2098,-0.3449],[0.1783,-0.3403],[0.1471,-0.3338],[0.1165,-0.3251],[0.0864,-0.3146],[0.0573,-0.3018],[0.0294,-0.2864],[0.003,-0.2688],[-0.0218,-0.2488],[-0.0446,-0.2265],[-0.0659,-0.2028],[-0.0844,-0.177],[-0.101,-0.1498],[-0.115,-0.1212],[-0.1262,-0.0914],[-0.1352,-0.0609],[-0.1409,-0.0296],[-0.1429,0.0021],[-0.1404,0.0338],[-0.1323,0.0645],[-0.1294,0.0907],[-0.1583,0.0781],[-0.1817,0.0566],[-0.1997,0.0304],[-0.2127,0.0014],[-0.2205,-0.0294],[-0.2241,-0.061],[-0.2244,-0.0929],[-0.221,-0.1245],[-0.2142,-0.1556],[-0.2048,-0.186],[-0.1923,-0.2153],[-0.1774,-0.2434],[-0.1596,-0.2698],[-0.1399,-0.2948],[-0.1182,-0.3181],[-0.0945,-0.3395],[-0.0696,-0.3593],[-0.0434,-0.3774],[-0.0161,-0.3938],[0.0122,-0.4083],[0.0414,-0.4211],[0.0713,-0.4321],[0.1016,-0.4416],[0.1325,-0.4494],[0.1637,-0.4556],[0.1952,-0.4602],[0.2269,-0.4635],[0.2587,-0.4648],[0.2904,-0.4656],[0.3222,-0.4644],[0.3539,-0.462],[0.3856,-0.4584],[0.4171,-0.454],[0.4483,-0.4479],[0.4793,-0.4406],[0.5099,-0.4317],[0.5401,-0.4218],[0.5698,-0.4102],[0.599,-0.3977],[0.6276,-0.3837],[0.6557,-0.3687],[0.683,-0.3523],[0.7098,-0.3351],[0.7357,-0.3166],[0.7607,-0.2968],[0.785,-0.2763],[0.8083,-0.2545],[0.8305,-0.2317],[0.8504,-0.2106],[0.8583,-0.1798],[0.8637,-0.1485],[0.8689,-0.1171],[0.8728,-0.0855],[0.8752,-0.0538],[0.8774,-0.022],[0.8774,0.0098],[0.8774,0.0417],[0.8752,0.0735],[0.8721,0.1051],[0.8686,0.1368],[0.863,0.1681],[0.8572,0.1994],[0.8497,0.2303],[0.8412,0.261],[0.8319,0.2914],[0.8208,0.3212],[0.8097,0.3511],[0.7965,0.38],[0.7827,0.4088],[0.768,0.4369]],[[-0.3038,0.4714],[-0.3335,0.4698],[-0.3631,0.4672],[-0.3926,0.463],[-0.422,0.4585],[-0.4512,0.4526],[-0.4801,0.4456],[-0.5085,0.4368],[-0.5367,0.4272],[-0.5643,0.4161],[-0.5916,0.4043],[-0.6184,0.3914],[-0.6446,0.3772],[-0.6705,0.3624],[-0.6956,0.3465],[-0.7204,0.3299],[-0.7445,0.3125],[-0.7678,0.2939],[-0.7902,0.2743],[-0.8118,0.2538],[-0.8325,0.2324],[-0.8523,0.2107],[-0.8591,0.1817],[-0.8641,0.1524],[-0.8689,0.123],[-0.8721,0.0935],[-0.8743,0.0638],[-0.8763,0.0341],[-0.8763,0.0043],[-0.8763,-0.0254],[-0.8748,-0.0552],[-0.8721,-0.0848],[-0.8693,-0.1144],[-0.8643,-0.1438],[-0.8589,-0.173],[-0.8531,-0.2022],[-0.8453,-0.2309],[-0.8375,-0.2596],[-0.8281,-0.2878],[-0.8177,-0.3157],[-0.8059,-0.3216],[-0.8147,-0.2932],[-0.8233,-0.2648],[-0.8307,-0.2359],[-0.8368,-0.2068],[-0.8419,-0.1775],[-0.8449,-0.1479],[-0.8467,-0.1182],[-0.8457,-0.0885],[-0.8435,-0.0588],[-0.8386,-0.0295],[-0.8317,-0.0005],[-0.8222,0.0277],[-0.8103,0.055],[-0.7966,0.0813],[-0.7808,0.1066],[-0.7633,0.1307],[-0.744,0.1533],[-0.7235,0.1749],[-0.7012,0.1947],[-0.6781,0.2134],[-0.654,0.231],[-0.6294,0.2478],[-0.6042,0.2636],[-0.5783,0.2784],[-0.5521,0.2924],[-0.5251,0.305],[-0.4977,0.3166],[-0.4697,0.3268],[-0.4413,0.3354],[-0.4122,0.342],[-0.383,0.3475],[-0.3534,0.351],[-0.3238,0.3533],[-0.2941,0.3554],[-0.2644,0.355],[-0.2347,0.3529],[-0.2051,0.3493],[-0.1758,0.3444],[-0.1468,0.3375],[-0.1183,0.3289],[-0.0904,0.3187],[-0.0633,0.3064],[-0.0372,0.292],[-0.0124,0.2756],[0.0112,0.2574],[0.0332,0.2374],[0.0534,0.2155],[0.0721,0.1923],[0.0884,0.1674],[0.1029,0.1414],[0.1157,0.1146],[0.1259,0.0866],[0.1332,0.0578],[0.1381,0.0284],[0.1407,-0.0012],[0.1391,-0.0309],[0.133,-0.06],[0.1221,-0.0876],[0.1443,-0.0899],[0.1682,-0.0723],[0.1868,-0.0491],[0.2015,-0.0232],[0.2121,0.0046],[0.2186,0.0336],[0.2214,0.0632],[0.2215,0.0929],[0.2187,0.1225],[0.2126,0.1516],[0.204,0.18],[0.1932,0.2078],[0.18,0.2344],[0.1645,0.2599],[0.1469,0.2839],[0.1279,0.3068],[0.1069,0.3279],[0.0847,0.3478],[0.0613,0.3662],[0.0369,0.3831],[0.0113,0.3984],[-0.0151,0.4121],[-0.0422,0.4246],[-0.0699,0.4353],[-0.0982,0.4448],[-0.1267,0.4531],[-0.1558,0.4594],[-0.1851,0.4647],[-0.2146,0.4685],[-0.2443,0.4708],[-0.274,0.4718]]],"o":[[0.001,1.009],[-0.0513,1.0063],[-0.1034,1.0009],[-0.1552,0.9932],[-0.2065,0.9826],[-0.2573,0.9702],[-0.3074,0.9549],[-0.3568,0.9375],[-0.4053,0.9176],[-0.4526,0.8952],[-0.4989,0.8708],[-0.544,0.844],[-0.5874,0.8148],[-0.6293,0.7833],[-0.6695,0.7498],[-0.7078,0.714],[-0.7441,0.6763],[-0.7783,0.6367],[-0.81,0.595],[-0.8395,0.5517],[-0.8663,0.5067],[-0.8904,0.4602],[-0.9121,0.4125],[-0.9312,0.3637],[-0.9477,0.314],[-0.9614,0.2635],[-0.9726,0.2123],[-0.9811,0.1606],[-0.9871,0.1086],[-0.9902,0.0563],[-0.9907,0.004],[-0.9887,-0.0484],[-0.9844,-0.1006],[-0.9776,-0.1525],[-0.9685,-0.2041],[-0.9567,-0.2551],[-0.9428,-0.3056],[-0.9264,-0.3553],[-0.9074,-0.4042],[-0.8862,-0.452],[-0.8625,-0.4988],[-0.8365,-0.5442],[-0.808,-0.5882],[-0.7772,-0.6305],[-0.7442,-0.6712],[-0.709,-0.71],[-0.6716,-0.7466],[-0.632,-0.7809],[-0.5905,-0.8129],[-0.5471,-0.8422],[-0.5022,-0.8691],[-0.4559,-0.8935],[-0.4082,-0.9152],[-0.3595,-0.9344],[-0.3097,-0.9507],[-0.2592,-0.9645],[-0.2079,-0.9754],[-0.1562,-0.9836],[-0.1042,-0.9893],[-0.0519,-0.9924],[0.0005,-0.9924],[0.0528,-0.9903],[0.105,-0.9857],[0.1569,-0.9786],[0.2084,-0.9691],[0.2594,-0.9572],[0.3097,-0.9428],[0.3593,-0.9258],[0.4079,-0.9065],[0.4556,-0.8847],[0.5019,-0.8603],[0.5469,-0.8335],[0.5905,-0.8044],[0.6324,-0.7731],[0.6728,-0.7397],[0.7115,-0.7044],[0.7478,-0.6667],[0.7822,-0.6271],[0.8143,-0.5858],[0.8438,-0.5425],[0.8707,-0.4976],[0.895,-0.4512],[0.9166,-0.4035],[0.9354,-0.3546],[0.9512,-0.3047],[0.9643,-0.254],[0.9746,-0.2026],[0.9824,-0.1508],[0.9877,-0.0987],[0.9904,-0.0464],[0.9901,0.0059],[0.9876,0.0583],[0.9828,0.1104],[0.9757,0.1623],[0.9662,0.2138],[0.9546,0.2649],[0.9405,0.3153],[0.9238,0.365],[0.9053,0.4139],[0.8839,0.4618],[0.8605,0.5086],[0.8344,0.554],[0.8061,0.5981],[0.7756,0.6406],[0.7427,0.6814],[0.7077,0.7204],[0.6705,0.7572],[0.6312,0.7919],[0.5901,0.8243],[0.5471,0.8543],[0.5025,0.8817],[0.4565,0.9066],[0.409,0.9287],[0.3605,0.9485],[0.3109,0.9653],[0.2605,0.9795],[0.2094,0.9911],[0.1577,0.9996],[0.1057,1.0054],[0.0534,1.0086]],"i":[[0.0296,0.8921],[-0.0166,0.892],[-0.0627,0.89],[-0.1086,0.8854],[-0.1542,0.8779],[-0.1995,0.8688],[-0.244,0.8566],[-0.288,0.8425],[-0.3311,0.826],[-0.3731,0.8068],[-0.4143,0.7861],[-0.454,0.7625],[-0.4928,0.7375],[-0.5303,0.7105],[-0.5659,0.6811],[-0.6003,0.6503],[-0.6328,0.6175],[-0.6638,0.5832],[-0.6928,0.5473],[-0.7195,0.5097],[-0.7451,0.4712],[-0.7679,0.4311],[-0.789,0.39],[-0.808,0.3479],[-0.8244,0.3047],[-0.8392,0.261],[-0.8509,0.2163],[-0.8609,0.1713],[-0.8685,0.1257],[-0.8732,0.0798],[-0.8762,0.0337],[-0.8763,-0.0125],[-0.8745,-0.0586],[-0.8702,-0.1046],[-0.8631,-0.1502],[-0.8545,-0.1956],[-0.8427,-0.2402],[-0.8294,-0.2844],[-0.8134,-0.3277],[-0.7948,-0.37],[-0.7748,-0.4116],[-0.7519,-0.4517],[-0.7276,-0.4909],[-0.7009,-0.5286],[-0.6721,-0.5647],[-0.6421,-0.5999],[-0.6099,-0.6329],[-0.5759,-0.6642],[-0.5406,-0.6939],[-0.5035,-0.7214],[-0.4653,-0.7473],[-0.4253,-0.7704],[-0.3845,-0.792],[-0.3425,-0.8113],[-0.2995,-0.828],[-0.2559,-0.8431],[-0.2112,-0.8551],[-0.1662,-0.8652],[-0.1207,-0.8729],[-0.0748,-0.8776],[-0.0287,-0.8807],[0.0175,-0.8808],[0.0636,-0.8785],[0.1096,-0.8739],[0.1551,-0.8664],[0.2004,-0.8573],[0.2449,-0.845],[0.2888,-0.8309],[0.332,-0.8145],[0.3739,-0.7951],[0.4153,-0.7746],[0.4551,-0.7512],[0.4937,-0.7259],[0.5311,-0.6988],[0.5667,-0.6695],[0.6014,-0.6389],[0.6339,-0.6062],[0.6648,-0.5718],[0.6937,-0.5358],[0.7207,-0.4984],[0.7461,-0.4598],[0.7689,-0.4196],[0.7899,-0.3785],[0.8088,-0.3364],[0.8251,-0.2932],[0.84,-0.2495],[0.8519,-0.2049],[0.8618,-0.1598],[0.8694,-0.1142],[0.8741,-0.0683],[0.8772,-0.0222],[0.8774,0.024],[0.8755,0.0701],[0.8712,0.116],[0.8641,0.1617],[0.8555,0.207],[0.8437,0.2517],[0.8303,0.2958],[0.8142,0.3391],[0.7957,0.3814],[0.7757,0.423],[0.7528,0.4632],[0.7286,0.5025],[0.7021,0.5403],[0.6733,0.5763],[0.643,0.6112],[0.6106,0.6441],[0.5767,0.6755],[0.5414,0.7052],[0.5043,0.7328],[0.4661,0.7587],[0.4262,0.7819],[0.3854,0.8035],[0.3434,0.8228],[0.3004,0.8396],[0.2568,0.8547],[0.2122,0.8666],[0.1671,0.8768],[0.1216,0.8845],[0.0757,0.8892]],"d":0.1013};
function rnd(s){s=Math.sin(s*127.1)*43758.5453;return s-Math.floor(s)}
function pencil(c,x0,y0,x1,y1,s=1,over=5){
 const L=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/L,uy=(y1-y0)/L;
 for(let i=0;i<2;i++){const a=over*(.5+rnd(s+i)),b=over*(.5+rnd(s+i+7)),j=(rnd(s+i*3)-.5)*1.5,k=(rnd(s+i*5+2)-.5)*1.5;
  c.beginPath();c.moveTo(x0-ux*a-uy*j,y0-uy*a+ux*j);
  c.quadraticCurveTo((x0+x1)/2-uy*k,(y0+y1)/2+ux*k,x1+ux*b+uy*j,y1+uy*b-ux*j);c.stroke()}
}

function criar(ren,small){
const uRes={value:new THREE.Vector2(1,1)},scene=new THREE.Scene();
{
 /* estúdio para o reflexo do metal */
 const env=new THREE.Scene();env.background=new THREE.Color(.62,.68,.76);
 const lamp=(x,y,z,w,h,v)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(v,v,v),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
 lamp(0,8,2,14,3,5);lamp(-7,3,6,3,8,3);lamp(8,1,4,2,9,2.4);lamp(0,-7,0,14,8,.12);lamp(3,2,-9,9,2,.2);
 const pm=new THREE.PMREMGenerator(ren);scene.environment=pm.fromScene(env,.03).texture;
 const k=new THREE.DirectionalLight(0xffffff,1.5);k.position.set(-4,9,8);scene.add(k);
}
const newU=()=>({draw:{value:-9},real:{value:-9},flat:{value:0}});
const HV='#include <common>\nvarying float vWx;',
 PV='#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWx=(modelMatrix*wq).x;';
function patch(m,U,line,flat){
 m.onBeforeCompile=s=>{s.uniforms.uDraw=U.draw;s.uniforms.uReal=U.real;s.uniforms.uFlat=U.flat;s.uniforms.uF={value:new THREE.Color(flat||'#1e4c8b')};
  s.vertexShader=s.vertexShader.replace('#include <common>',HV).replace('#include <project_vertex>',PV);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWx;uniform float uDraw,uReal,uFlat;uniform vec3 uF;')
   .replace('#include <clipping_planes_fragment>','if(vWx>uDraw)discard;')
   .replace('#include <opaque_fragment>',line?'#include <opaque_fragment>':
    `float kk=1.-smoothstep(uReal-.9,uReal,vWx);outgoingLight=mix(vec3(.92,.95,.985),outgoingLight,kk);
     outgoingLight=mix(outgoingLight,vec3(.10,.32,.78),.55*exp(-pow((vWx-uReal)*5.,2.)));
     outgoingLight=mix(outgoingLight,uF,uFlat);\n#include <opaque_fragment>`)};
 return m}
const matOf=(U,c,me,ro,fl)=>patch(new THREE.MeshStandardMaterial({color:c,metalness:me,roughness:ro,side:2,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),U,false,fl);
function kit(){
 const U=newU(),g=new THREE.Group(),N={n:'',iso:false,manual:null,h:[]};
 const ink=patch(new THREE.LineBasicMaterial({color:0x1e4c8b}),U,true);
 const rim=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uRes,uDraw:U.draw,uFlat:U.flat},
  vertexShader:`uniform vec2 uRes;varying float vWx;void main(){vec4 q=vec4(position,1.);vec3 n=normal;
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
  #endif
  vWx=(modelMatrix*q).x;vec4 c=projectionMatrix*modelViewMatrix*q;vec2 d=(projectionMatrix*vec4(normalMatrix*n,0.)).xy*uRes;
  c.xy+=normalize(d+vec2(1e-5))/uRes*2.6*c.w;gl_Position=c;}`,
  fragmentShader:'uniform float uDraw,uFlat;varying float vWx;void main(){if(vWx>uDraw||uFlat>.5)discard;gl_FragColor=vec4(.118,.298,.545,1.);}'});
 const M={steel:matOf(U,0xc3ccd6,.92,.3),dark:matOf(U,0x7d8ca3,.6,.42),paint:matOf(U,0xe9eef5,.15,.38),
  blue:matOf(U,0x1e4c8b,.45,.34),org:matOf(U,0xc8601f,.35,.36,'#d06418')};
 const add=(geo,m,pos,to=g,thr=28,outline=true)=>{const a=new THREE.Mesh(geo,M[m]);if(pos)a.position.set(...pos);
  if(thr)a.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,thr),ink));if(outline)a.add(new THREE.Mesh(geo,rim));a.userData.n=N.n;to.add(a);return a};
 const bolts=(list,r,h,to=g)=>{const ge=new THREE.CylinderGeometry(r,r,h,6);ge.rotateZ(PI/2);
  for(const mm of[M.dark,rim]){const im=new THREE.InstancedMesh(ge,mm,list.length),x=new THREE.Matrix4();list.forEach((p,i)=>{x.identity();if(p[3])x.makeRotationY(PI/2);x.setPosition(p[0],p[1],p[2]);im.setMatrixAt(i,x)});im.frustumCulled=false;im.userData.n=mm===rim?'':'Bolts';im.userData.aux=mm===rim;to.add(im)}};
 return{U,g,M,ink,add,bolts,N}}
/* anel ou setor anelar ao longo de X */
function tube(r0,r1,x0,x1,a0=0,a1=2*PI,holes){
 const s=new THREE.Shape();
 if(a1-a0>6.28){s.absarc(0,0,r1,0,2*PI);if(r0>0){const h=new THREE.Path();h.absarc(0,0,r0,0,2*PI,true);s.holes.push(h)}
  if(holes)for(let i=0;i<holes.n;i++){const a=(i+.5)*2*PI/holes.n,h=new THREE.Path();h.absarc(Math.cos(a)*holes.r,Math.sin(a)*holes.r,holes.d,0,2*PI,true);s.holes.push(h)}}
 else{s.absarc(0,0,r1,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);s.closePath()}
 const g=new THREE.ExtrudeGeometry(s,{depth:x1-x0,bevelEnabled:false,curveSegments:36});g.rotateY(PI/2);g.translate(x0,0,0);return g}
const rod=(r,x0,x1,n=28)=>{const g=new THREE.CylinderGeometry(r,r,x1-x0,n);g.rotateZ(PI/2);g.translate((x0+x1)/2,0,0);return g};
const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
const circ=(n,r,x,off=.5)=>Array.from({length:n},(_,i)=>{const a=(i+off)*2*PI/n;return[x,Math.sin(a)*r,Math.cos(a)*r]});
/* hachura da face cortada */
function hatch(K,to,phi,r0,r1,x0,x1){
 const v=[],t=r1-r0,e=(x,r)=>v.push(x,Math.sin(phi)*r,-Math.cos(phi)*r);
 for(let x=x0;x<x1;x+=.085){const f=cl((x1-x)/t);e(x,r0);e(x+t*f,r0+t*f)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const l=new THREE.LineSegments(g,K.ink);l.userData.aux=true;to.add(l);return l}
function stream(K,n){const g=new THREE.BufferGeometry(),a=new THREE.BufferAttribute(new Float32Array(n*6),3);g.setAttribute('position',a);
 const m=patch(new THREE.LineBasicMaterial({color:0x2f7fe0,transparent:true,opacity:.85}),K.U,true),l=new THREE.LineSegments(g,m);l.frustumCulled=false;K.g.add(l);
 return{l,a,m,s:Array.from({length:n},(_,i)=>({u:rnd(i+1),a:rnd(i+50)*2*PI,r:.16+.8*Math.sqrt(rnd(i+90))}))}}

function prover(){
 const K=kit(),{g,add,bolts}=K,A0=88*PI/180,A1=192*PI/180;
 K.N.n='Cylinder';
 /* cilindro */
 add(tube(1.04,1.2,-1.9,-.7),'paint');add(tube(1.04,1.2,3.3,4.5),'paint');
 add(tube(1.04,1.2,-.7,3.3,A1,A0+2*PI),'paint');hatch(K,g,A0,1.04,1.2,-.7,3.3);hatch(K,g,A1,1.04,1.2,-.7,3.3);
 const lid=new THREE.Group();g.add(lid);add(tube(1.04,1.2,-.7,3.3,A0,A1),'paint',null,lid);hatch(K,lid,A0,1.04,1.2,-.7,3.3);
 K.N.n='End flanges';
 for(const[x,s]of[[-2.12,-1],[4.5,1]]){add(tube(.1,1.55,x,x+.22),'steel');bolts(circ(16,1.38,x+(s>0?.28:-.06)),.075,.13)}
 K.N.n='Support rings';
 for(const x of[-1.72,4.18])add(tube(1.2,1.55,x-.12,x+.1),'steel');
 /* bocais */
 for(const x of[-1.15,3.72]){const n=new THREE.Group();n.position.set(x,0,0);g.add(n);K.N.n=x<0?'Inlet nozzle':'Outlet nozzle';
  const a=tube(.42,.52,1.0,1.95);a.rotateY(-PI/2);add(a,'paint',null,n);const f=tube(.42,.86,1.95,2.12,0,2*PI,{n:8,r:.69,d:.065});f.rotateY(-PI/2);add(f,'steel',null,n);
  K.N.n='Vent valve';add(rod(.05,-.05,.05),'steel',[0,1.32,0],n,0,false);add(new THREE.CylinderGeometry(.09,.09,.42,16),'steel',[0,1.4,0],n);add(new THREE.CylinderGeometry(.19,.19,.09,16),'dark',[0,1.62,0],n);add(box(.44,.06,.07),'blue',[.14,1.74,0],n)}
 K.N.n='Piston';
 /* pistão, válvula e haste */
 const pis=new THREE.Group();g.add(pis);
 add(tube(.8,1.02,-.16,.16),'steel',null,pis);add(tube(.98,1.035,-.09,-.03),'dark',null,pis,0,false);add(tube(.98,1.035,.03,.09),'dark',null,pis,0,false);
 for(let i=0;i<3;i++){const b=box(.09,.72,.09);b.translate(.05,.45,0);b.rotateX(i*2*PI/3+.5);add(b,'steel',null,pis)}
 add(rod(.17,-.1,.3),'steel',null,pis);
 K.N.n='Poppet valve';
 const pop=new THREE.Group();pis.add(pop);const cone=new THREE.CylinderGeometry(.8,.62,.13,40);cone.rotateZ(-PI/2);add(cone,'blue',null,pop);
 K.N.n='Piston shaft';
 add(rod(.075,-5.02,.08),'steel',null,pop);
 K.N.n='Drive housing';
 /* acionamento */
 const bx=-4.35;
 add(box(3.7,.1,2.1),'dark',[bx,-1.4,0]);add(box(3.7,2.7,.07),'paint',[bx,0,-1.02]);add(box(.08,2.7,2.1),'paint',[bx-1.85,0,0]);
 const cov=new THREE.Group();g.add(cov);add(box(3.76,.08,2.16),'paint',[bx,1.42,0],cov);add(box(3.76,2.76,.06),'paint',[bx,0,1.05],cov);
 for(let i=0;i<6;i++)add(box(1.3,.05,.03),'dark',[bx,-.6+i*.16,1.09],cov,0);
 K.N.n='Drive sprockets';
 const gear=()=>{const s=new THREE.Shape(),n=22;for(let i=0;i<n*4;i++){const a=i*2*PI/n/4,r=(i%4<2)?.56:.49;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();
  for(let i=0;i<5;i++){const h=new THREE.Path(),a=i*2*PI/5;h.absarc(Math.cos(a)*.29,Math.sin(a)*.29,.1,0,2*PI,true);s.holes.push(h)}
  const q=new THREE.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false,curveSegments:10});q.translate(0,0,-.045);return q};
 const gs=[-5.55,-3.05].map(x=>{const q=add(gear(),'dark',[x,-.1,.62]);const h=new THREE.CylinderGeometry(.1,.1,.5,18);h.rotateX(PI/2);add(h,'steel',[0,0,-.1],q);return q});
 K.N.n='Drive chain';
 for(const y of[.55,-.55])add(box(2.5,.05,.07),'steel',[-4.3,-.1+y,.62],g,1,false);
 K.N.n='Puller';
 const car=add(box(.34,.4,.5),'blue',[0,.35,.42]);
 K.N.n='Gearmotor';
 const mo=new THREE.CylinderGeometry(.27,.27,.95,26);mo.rotateZ(PI/2);add(mo,'blue',[-4.05,-1.02,.55]);add(box(.42,.5,.5),'blue',[-4.75,-1.02,.55]);
 K.N.n='Detector rod';
 /* barra e detectores ópticos */
 add(rod(.05,-5.95,-2.3),'steel',[0,.86,-.1]);
 K.N.n='Optical detectors';
 const det=[-4.8,-2.8].map(x=>{const d=add(box(.22,.4,.3),'dark',[x,.72,-.1]);const l=new THREE.Mesh(new THREE.SphereGeometry(.09,14,10),K.M.blue.clone());l.material=patch(new THREE.MeshStandardMaterial({color:0x9fc4f5,emissive:0x2b86ff,emissiveIntensity:0}),K.U,false);l.position.set(0,.1,.18);d.add(l);return l});
 K.N.n='Detector flag';
 const flag=add(box(.06,.62,.12),'steel',[0,.38,-.1]);
 K.N.n='Skid';
 /* base */
 for(const z of[-1.05,1.05]){add(box(12.5,.06,.36),'steel',[-.05,-1.52,z]);add(box(12.5,.3,.07),'steel',[-.05,-1.7,z]);add(box(12.5,.06,.36),'steel',[-.05,-1.88,z])}
 for(const x of[-6.1,-2.35,1.3,4.7,6])add(box(.2,.3,2.1),'steel',[x,-1.7,0]);
 for(const x of[-1.72,4.18])add(box(.16,.5,1.5),'steel',[x,-1.3,0]);
 K.N.n='Local interface';
 /* coluna e caixas */
 add(box(.16,3.2,.2),'steel',[5.75,0,-.35]);add(box(.5,.72,.95),'paint',[5.75,1.75,-.2]);add(box(.04,.4,.55),'blue',[6.02,1.78,-.2]);
 const scr=add(box(.62,.44,.05),'blue',[5.72,1.78,.3]);
 K.N.n='Junction boxes';
 for(const x of[5.3,6.05])add(box(.62,.72,.5),'steel',[x,-.85,.72]),(()=>{const c=new THREE.CylinderGeometry(.24,.24,.08,26);c.rotateX(PI/2);add(c,'dark',[x,-.85,1.0])})();
 const fl=stream(K,small?70:130);
 const tag=[['Drive system',[-5.55,.4,.62],1],['Optical detectors',[-2.8,.95,-.1],1],['Poppet valve',()=>[pis.position.x+pop.position.x,.55,.3],1],['Cylinder',[3.1,1.2,-.1],1],['Local interface',[5.75,2.1,-.2],1],
  ['Gearmotor',[-4.05,-1.2,.8],-1],['Inlet',[-1.15,-.5,2.12],-1],['Piston',()=>[pis.position.x,-.6,.75],-1],['Outlet',[3.72,-.5,2.12],-1],['Junction boxes',[5.7,-1.2,.97],-1]];
 const dim=[[[.25,1.2,.0],[2.25,1.2,.0],[0,.62,0],'base volume']];
 const X0=-.1,XB=2.55,X1=2.89;let x=X1,v=0,gap=.42,tr=0;
 return{...K,tag,dim,yaw:.36,name:'Compact prover',get fase(){return v},get pos(){return cl((x+.1)/2.95)},open(k,dt,on){
   lid.position.set(0,k*.6+k*k*7.4,k*.8);lid.visible=k<.99;cov.position.set(-k*k*7,0,k*.5);cov.visible=k<.99;
   if(K.N.manual!==null){x=mix(X0,X1,K.N.manual);v=K.N.fase??(x>XB?4:3);gap=K.N.gap??Math.max(.08,.08+x-XB)}
   else if(on){
    if(v===0){tr+=dt;if(tr>1.3){v=1;tr=0}}
    else if(v===1){x-=1.5*dt;if(x<=X0){x=X0;v=2;tr=0}}
    else if(v===2){tr+=dt;gap=mix(.42,.08,cl(tr/.4));if(tr>=.4)v=3}
    else{x+=.78*dt;if(x>=X1){x=X1;v=0;tr=0}else v=x>XB?4:3;gap=Math.max(.08,.08+x-XB)}
   }
   pis.position.x=x;pop.position.x=-gap;
   const e=x-gap+.08-5.1;flag.position.x=e+.05;
   const cx=v<=1?e:v===2?-5.5:mix(-5.5,-2.6,cl((x-X0)/(XB-X0))),cy=v===3||v===2?-.58:.35;
   car.position.x=v<=1?cx:car.position.x+(cx-car.position.x)*cl(dt*12);car.position.y+=(cy-car.position.y)*cl(dt*10);
   gs.forEach(q=>q.rotation.z+=dt*(on?(v===1?2.7:v===3?1.4:0):0));
   det.forEach((l,i)=>{l.material.emissiveIntensity=v>=3&&Math.abs(flag.position.x-[-4.8,-2.8][i])<(K.N.tol||.16)?3:.1});
   tag[tag.findIndex(t=>t[0].startsWith('Piston'))][0]=v===0?'Piston (park position)':'Piston';
   fl.m.opacity=.9*k;fl.l.visible=k>.02&&!K.N.iso;
   fl.s.forEach((p,i)=>{if(on)p.u=(p.u+dt*.78/8.6)%1;const at=u=>{const s=u*8.6,r=p.r;
     if(s<1.6){const q=s/1.6;return[-1.15+Math.cos(p.a)*r*.4*(1-q)+q*q*.45,Math.sin(p.a)*r*mix(.4,.94,q),mix(2.5,Math.cos(p.a)*r*.94,q)]}
     if(s>7){const q=(s-7)/1.6;return[3.27+.45*Math.sqrt(q)+Math.cos(p.a)*r*.4*q,Math.sin(p.a)*r*mix(.94,.4,q),mix(Math.cos(p.a)*r*.94,2.6,q)]}
     return[-.7+(s-1.6)/5.4*3.97,Math.sin(p.a)*r*.94,Math.cos(p.a)*r*.94]};
     const a=at(p.u),b=at(Math.min(p.u+.022,.9999));fl.a.array.set([...a,...b],i*6)});fl.a.needsUpdate=true}}
}

function turbine(){
 const K=kit(),{g,add,bolts}=K,A0=100*PI/180,A1=205*PI/180,D=PI/180;
 K.N.n='Body';
 const body=new THREE.Group();g.add(body);
 add(tube(1.3,1.48,-1.9,1.9,A1,A0+2*PI),'steel',null,body);hatch(K,body,A0,1.3,1.48,-1.9,1.9);hatch(K,body,A1,1.3,1.48,-1.9,1.9);
 const lid=new THREE.Group();body.add(lid);add(tube(1.3,1.48,-1.9,1.9,A0,A1),'steel',null,lid);
 K.N.n='Flange';
 for(const x of[-2.3,1.9]){add(tube(1.3,2.12,x,x+.4,0,2*PI,{n:12,r:1.83,d:.125}),'steel',null,body);add(tube(1.3,1.62,x<0?x-.06:x+.4,x<0?x:x+.46),'steel',null,body)}
 K.N.n='Pickup coil';
 add(new THREE.CylinderGeometry(.2,.26,.55,24),'steel',[0,1.7,-.25],body);add(new THREE.CylinderGeometry(.42,.42,.62,30),'paint',[0,2.25,-.25],body);add(new THREE.CylinderGeometry(.46,.46,.1,30),'blue',[0,2.6,-.25],body);
 {const c=new THREE.CylinderGeometry(.13,.13,.5,8);c.rotateZ(PI/2);add(c,'dark',[-.6,2.25,-.25],body)}
 const cross=nm=>{K.N.n=nm;const q=new THREE.Group();g.add(q);add(tube(1.16,1.27,-.55,.55),'steel',null,q);
  for(let i=0;i<2;i++){const b=box(1.0,2.34,.045);b.rotateX(i*PI/2+PI/4);add(b,'steel',null,q)}
  K.N.n='Bearing';add(rod(.17,-.62,.62),'steel',null,q);return q};
 const up=cross('Upstream crosspiece'),dn=cross('Downstream crosspiece');
 {const c=new THREE.ConeGeometry(.17,.34,24);c.rotateZ(PI/2);add(c,'steel',[-.79,0,0],up);const d=new THREE.ConeGeometry(.17,.34,24);d.rotateZ(-PI/2);add(d,'steel',[.79,0,0],dn)}
 K.N.n='Helical rotor';
 /* rotor: seção transversal é o símbolo da marca */
 const rot=new THREE.Group();g.add(rot);const R=1.14,N=46,arms=[];
 for(const q of LOGO.arms){const n=q.length,geo=new THREE.BufferGeometry(),tri=THREE.ShapeUtils.triangulateShape(q.map(p=>new THREE.Vector2(...p)),[]);
  const pos=new Float32Array((n*(N+1)+2*n)*3),id=[];for(let i=0;i<N;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;id.push(a,b,a+n,b,b+n,a+n)}
  const c0=n*(N+1);tri.forEach(t=>{id.push(c0+t[0],c0+t[2],c0+t[1],c0+n+t[0],c0+n+t[1],c0+n+t[2])});
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setIndex(id);const m=add(geo,'blue',null,rot,0);
  const le=new THREE.BufferGeometry();le.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*12),3));const ll=new THREE.LineSegments(le,K.ink);rot.add(ll);m.frustumCulled=ll.frustumCulled=false;m.children.forEach(c=>c.frustumCulled=false);arms.push({q,geo,le,ll})}
 let last='';
 const shape=(L,tw)=>{const k=L.toFixed(3)+tw.toFixed(3);if(k===last)return;last=k;
  for(const{q,geo,le}of arms){const n=q.length,p=geo.attributes.position.array,put=(i,j,s)=>{const a=(s-.5)*tw,c=Math.cos(a),d=Math.sin(a),X=q[j][0]*R,Y=q[j][1]*R;p[i*3]=(s-.5)*L;p[i*3+1]=X*d+Y*c;p[i*3+2]=-(X*c-Y*d)};
   for(let i=0;i<=N;i++)for(let j=0;j<n;j++)put(i*n+j,j,i/N);for(let j=0;j<n;j++){put(n*(N+1)+j,j,0);put(n*(N+2)+j,j,1)}
   geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
   const e=le.attributes.position.array,b=n*(N+1);for(let s=0;s<2;s++)for(let j=0;j<n;j++){const a=b+s*n+j,c=b+s*n+(j+1)%n,w=(s*n+j)*6;for(let h=0;h<3;h++){e[w+h]=p[a*3+h];e[w+3+h]=p[c*3+h]}}le.attributes.position.needsUpdate=true}};
 K.N.n='Helical rotor';
 const hs=new THREE.Shape(LOGO.o.map(p=>new THREE.Vector2(p[0]*R,p[1]*R)));hs.holes.push(new THREE.Path(LOGO.i.map(p=>new THREE.Vector2(p[0]*R,p[1]*R))));
 const hg=new THREE.ExtrudeGeometry(hs,{depth:.3,bevelEnabled:false});hg.rotateY(PI/2);hg.translate(-.15,0,0);const hoop=add(hg,'blue',null,rot);
 K.N.n='Rotor shaft';
 const shaft=add(rod(LOGO.d*R,-1.25,1.25),'org',null,rot);
 const fl=stream(K,small?40:80);
 const tag=[['Upstream crosspiece',()=>[up.position.x,1.2,0],1],['Helical rotor',()=>[rot.position.x+.3,.95,0],1],['Downstream crosspiece',()=>[dn.position.x,1.2,0],1],['Pickup coil',()=>[body.position.x,2.62,-.25],1],
  ['Rotor shaft',()=>[rot.position.x-1.2,-.12,0],-1],['Bearing',()=>[dn.position.x-.62,-.17,0],-1],['Body',()=>[body.position.x-.6,-1.4,.4],-1],['Flange',()=>[body.position.x+2.1,-2.05,.5],-1]];
 const dim=[[()=>[rot.position.x,-1.14,0],()=>[rot.position.x,1.14,0],null,'Ø rotor','v']];
 let spin=0;
 return{...K,fl:fl.l,tag,dim,yaw:.5,name:'Turbine meter',up,dn,body,lid,rot,hoop,shaft,shape,arms,get spin(){return spin},set spin(v){spin=v},open(k,dt,on,a,corte){
   const p=(s,e)=>k*(1-ss(s,e,a)),r=p(0,.42),d=p(.18,.6),u=p(.36,.8),l=corte??p(.72,.98),b=p(0,.7);
   body.position.x=3.55*b;dn.position.x=1.42+(-.55-1.42)*d;rot.position.x=-2.75*r;up.position.x=-1.42+(-5.1+1.42)*u;
   lid.position.set(0,l*.6+l*l*7.4,l*.9);lid.visible=l<.99;
   spin+=dt*(on?(1.1+a*2.4):.6);rot.rotation.x=spin;
   fl.m.opacity=.6*k;fl.l.visible=k>.02&&!K.N.iso;
   fl.s.forEach((q,i)=>{if(on)q.u=(q.u+dt*.17)%1;const at=w=>{const x=-6.6+w*12.8,t=ss(-3.8,-1.7,x)*2.2;return[x,Math.sin(q.a+t)*q.r*1.05,Math.cos(q.a+t)*q.r*1.05]};fl.a.array.set([...at(q.u),...at(q.u+.022)],i*6)});fl.a.needsUpdate=true}}
}


return{scene,uRes,P:prover(),T:turbine()}}

/* cotas e chamadas sobre o canvas 2D `o` */
function anotar(o,E,c,la,tau=99,livre=false){
 const{cam,W,H,area,ppu,small}=c,TI=4.4,v3=new THREE.Vector3();
 const pt=(E,p)=>{if(typeof p==='function')p=p();v3.set(...p);E.g.localToWorld(v3);v3.project(cam);return[(v3.x+1)/2*W,(1-v3.y)/2*H]};
 function arrow(x,y,a){o.beginPath();o.moveTo(x,y);o.lineTo(x-Math.cos(a-.24)*10,y-Math.sin(a-.24)*10);o.lineTo(x-Math.cos(a+.24)*10,y-Math.sin(a+.24)*10);o.closePath();o.fill()}
function dimLine(a,b,al,txt,sd){
 o.globalAlpha=al;const g=Math.atan2(b[1]-a[1],b[0]-a[0]);pencil(o,a[0],a[1],b[0],b[1],sd,1);arrow(b[0],b[1],g);arrow(a[0],a[1],g+PI);
 if(txt){o.save();o.translate((a[0]+b[0])/2,(a[1]+b[1])/2);let r=g;if(r>PI/2)r-=PI;if(r<=-PI/2+.01)r+=PI;if(Math.abs(Math.abs(r)-PI/2)<.2)r=-PI/2;o.rotate(r);o.textAlign='center';o.textBaseline='alphabetic';halo(txt,0,-6);o.restore()}}
function halo(t,x,y){o.lineWidth=4;o.strokeStyle='rgba(244,247,251,.92)';o.strokeText(t,x,y);o.fillText(t,x,y);o.strokeStyle='#1e4c8b';o.lineWidth=1}

 o.strokeStyle=o.fillStyle='#1e4c8b';o.lineWidth=1;o.font=`italic 400 ${small?12.5:14}px "IBM Plex Mono",Consolas,monospace`;
 if(la<=.01)return;
 /* cotas */
 for(const[i,d]of E.dim.entries()){
  if(d[4]==='v'){const p=pt(E,d[0]),q=pt(E,d[1]),dx=small?2:8;const x=Math.min(p[0],q[0])-ppu*.95-dx;o.globalAlpha=la*.6;pencil(o,p[0],p[1],x-6,p[1],41,2);pencil(o,q[0],q[1],x-6,q[1],42,2);dimLine([x,p[1]],[x,q[1]],la,'',43);o.textAlign='center';o.textBaseline='alphabetic';halo(d[3],x,Math.min(p[1],q[1])-9)}
  else if(d[3]&&!small){const p=pt(E,d[0]),q=pt(E,d[1]),p2=pt(E,d[0].map((v,j)=>v+d[2][j])),q2=pt(E,d[1].map((v,j)=>v+d[2][j]));
   o.globalAlpha=la*.6;pencil(o,p[0],p[1],p2[0],p2[1],44,5);pencil(o,q[0],q[1],q2[0],q2[1],45,5);dimLine(p2,q2,la,d[3],46)}}
 /* chamadas */
 for(const sd of[1,-1]){
  let L=E.tag.filter(t=>t[2]===sd).map(t=>({r:t,t:t[0],p:pt(E,t[1])}));if(small)L=L.filter((_,i)=>i%2===(sd>0?1:0)).slice(0,2);
  if(livre)L.sort((m,n)=>m.p[0]-n.p[0]);
  L.forEach(l=>{l.w=o.measureText(l.t).width;l.x=l.p[0]});
  const x0=area.x+8,x1=area.x+area.w-8,gap=20;
  for(let n=0;n<14;n++){for(let i=1;i<L.length;i++){const m=L[i-1],q=L[i],ov=(m.w+q.w)/2+gap-(q.x-m.x);if(ov>0){m.x-=ov/2;q.x+=ov/2}}
   L.forEach(l=>l.x=cl(l.x,x0+l.w/2,Math.max(x0+l.w/2,x1-l.w/2)))}
  const tot=L.reduce((q,l)=>q+l.w+gap,0),two=tot>x1-x0;
  if(two)L.forEach(l=>l.x=cl(l.p[0],x0+l.w/2,x1-l.w/2));
  const mid=pt(E,[0,0,0])[1],span=Math.min(area.h*.5-22,ppu*(E.name==='Turbine meter'?2.75:2.35)+(small?16:62));
  L.forEach((l,i)=>{if(livre)l.x=l.r.sx=l.r.sx===undefined?l.x:l.r.sx+(l.x-l.r.sx)*.2;const y=mid-sd*(span-(two&&i%2?26:0)),e=ss(3.5+i*.12,4.1+i*.12,tau+(tau>=TI?1:0));
   o.globalAlpha=la*e*.85;pencil(o,l.p[0],l.p[1],l.x,y+sd*5,i*3+sd*9+60,0);pencil(o,l.x-l.w/2,y+sd*5,l.x+l.w/2,y+sd*5,i+70,2);
   o.beginPath();o.arc(l.p[0],l.p[1],3.2,0,2*PI);o.fill();o.globalAlpha=la*e;o.textAlign='center';o.textBaseline=sd>0?'alphabetic':'top';halo(l.t,l.x,sd>0?y-2:y+1)})}
 o.globalAlpha=1}

window.FC3D={LOGO,criar,anotar,pencil,rnd,cl,ss,mix};
})();
