import {useId, useRef, useState, type ReactNode} from 'react';
import {Atom, FlaskConical, Leaf, RotateCcw, Sigma} from 'lucide-react';
import {polynomialLabel, projectileModel, quadraticModel, waterReaction} from '../lib/learningModels';

const subjects = [
  {id:'chemistry',label:'Chemistry',icon:FlaskConical},
  {id:'physics',label:'Physics',icon:Atom},
  {id:'biology',label:'Biology',icon:Leaf},
  {id:'maths',label:'Maths',icon:Sigma},
] as const;
type Subject = typeof subjects[number]['id'];
const smallButton = 'rounded-lg border border-brand-border bg-white px-3 py-2 text-xs font-semibold text-brand-indigo transition-colors hover:bg-brand-indigo-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo';

function Slider({label, value, min, max, step = 1, unit = '', onChange}: {label:string;value:number;min:number;max:number;step?:number;unit?:string;onChange:(value:number)=>void}) {
  const id = useId();
  return <div>
    <div className="flex items-center justify-between gap-3"><label htmlFor={id} className="text-sm font-semibold text-brand-ink">{label}</label><output htmlFor={id} className="font-mono text-sm font-semibold text-brand-indigo tabular-nums">{value}{unit}</output></div>
    <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={event=>onChange(Number(event.target.value))} aria-valuetext={`${value}${unit}`} className="mt-2 h-8 w-full cursor-pointer accent-brand-indigo" />
    <div className="flex justify-between text-[11px] text-slate-500"><span>{min}{unit}</span><span>{max}{unit}</span></div>
  </div>;
}
function Experiment({title,description,visual,children,formula,note,onReset}: {title:string;description:string;visual:ReactNode;children:ReactNode;formula:ReactNode;note:string;onReset:()=>void}) {
  return <div>
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div className="max-w-2xl"><h3 className="text-xl font-bold text-brand-ink sm:text-2xl">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p></div><button type="button" onClick={onReset} className={`${smallButton} inline-flex items-center gap-2`}><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Reset</button></div>
    <div className="grid gap-6 lg:grid-cols-12"><div className="min-w-0 lg:col-span-8"><div className="overflow-hidden rounded-2xl border border-brand-border bg-brand-canvas p-3 sm:p-5">{visual}</div><div className="mt-4 rounded-xl bg-brand-indigo-soft px-4 py-3 font-mono text-sm font-semibold leading-relaxed text-brand-indigo sm:text-base">{formula}</div><p className="mt-3 text-xs leading-relaxed text-slate-500">{note}</p></div><div className="min-w-0 space-y-6 rounded-2xl border border-brand-border p-5 lg:col-span-4">{children}</div></div>
  </div>;
}
function Metric({label,value}: {label:string;value:string}) {return <div className="flex items-baseline justify-between gap-3 border-b border-brand-border py-2.5 text-sm last:border-b-0"><span className="text-slate-600">{label}</span><span className="text-right font-mono font-semibold tabular-nums text-brand-indigo">{value}</span></div>;}
function Molecule({kind,x,y}: {kind:'hydrogen'|'oxygen'|'water';x:number;y:number}) {
  const oxygen = kind === 'oxygen';
  return <g transform={`translate(${x} ${y})`}>
    {kind === 'water' ? <><path d="M-13 10 0 0 13 10" stroke="#94a3b8" strokeWidth="4" /><circle r="10" fill="#D1211A" /><circle cx="-15" cy="12" r="7" fill="#462B87" /><circle cx="15" cy="12" r="7" fill="#462B87" /></> : <><path d="M-8 0H8" stroke="#94a3b8" strokeWidth={oxygen ? 5 : 3} /><circle cx="-9" r="8" fill={oxygen ? '#D1211A' : '#462B87'} /><circle cx="9" r="8" fill={oxygen ? '#D1211A' : '#462B87'} /></>}
  </g>;
}
export function ChemistryLab() {
  const [hydrogen,setHydrogen]=useState(6);const [oxygen,setOxygen]=useState(2);
  const result=waterReaction(hydrogen,oxygen);
  return <Experiment title="Build water. Balance the reaction." description="Change the number of hydrogen and oxygen molecules. See how many water molecules can form, and which reactant is left over." onReset={()=>{setHydrogen(6);setOxygen(2);}} formula="2H₂ + O₂ → 2H₂O" note="A particle-count model of the balanced equation. Each reaction needs two H₂ molecules and one O₂ molecule. Diagram positions and sizes are illustrative." visual={<>
    <svg viewBox="0 0 600 280" className="w-full" role="img" aria-label={`${hydrogen} hydrogen and ${oxygen} oxygen molecules can form ${result.water} water molecules, leaving ${result.hydrogenLeft} hydrogen and ${result.oxygenLeft} oxygen molecules.`}>
      <rect x="8" y="8" width="166" height="245" rx="18" fill="white" stroke="#E5E3EE" /><rect x="182" y="8" width="166" height="245" rx="18" fill="white" stroke="#E5E3EE" /><rect x="412" y="8" width="180" height="245" rx="18" fill="white" stroke="#E5E3EE" />
      <g fontFamily="system-ui, sans-serif" textAnchor="middle" fill="#16102B" className="text-[20px] sm:text-[14px]"><text x="91" y="35" fontWeight="700">H₂ · {hydrogen}</text><text x="265" y="35" fontWeight="700">O₂ · {oxygen}</text><text x="502" y="35" fontWeight="700">H₂O · {result.water}</text><text x="380" y="138" fontSize="32" fill="#462B87">→</text></g>
      {Array.from({length:hydrogen},(_,i)=><Molecule key={i} kind="hydrogen" x={53+i%2*76} y={65+Math.floor(i/2)*38} />)}
      {Array.from({length:oxygen},(_,i)=><Molecule key={i} kind="oxygen" x={227+i%2*76} y={65+Math.floor(i/2)*62} />)}
      {Array.from({length:result.water},(_,i)=><Molecule key={i} kind="water" x={459+i%2*85} y={62+Math.floor(i/2)*40} />)}
    </svg>
    <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-slate-600"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-brand-indigo" />Hydrogen atom</span><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-brand-red" />Oxygen atom</span></div>
  </>}>
    <Slider label="Hydrogen molecules (H₂)" value={hydrogen} min={0} max={10} onChange={setHydrogen} />
    <Slider label="Oxygen molecules (O₂)" value={oxygen} min={0} max={5} onChange={setOxygen} />
    <div><Metric label="Water formed" value={`${result.water} H₂O`} /><Metric label="Hydrogen left" value={`${result.hydrogenLeft} H₂`} /><Metric label="Oxygen left" value={`${result.oxygenLeft} O₂`} /></div>
    <p className="rounded-lg bg-brand-canvas p-3 text-xs leading-relaxed text-slate-600">Try 4 H₂ and 2 O₂. All the reactant molecules are used up. What changes when you add one more H₂?</p>
  </Experiment>;
}

export function PhysicsLab() {
  const [speed,setSpeed]=useState(20);const [angle,setAngle]=useState(45);const [progress,setProgress]=useState(50);
  const model=projectileModel(speed,angle,progress/100);
  const px=(x:number)=>50+x/100*500;const py=(y:number)=>270-y/50*230;
  const path=model.trajectory.map((point,i)=>`${i ? 'L' : 'M'}${px(point.x).toFixed(2)},${py(point.y).toFixed(2)}`).join(' ');
  return <Experiment title="Find the perfect launch angle." description="Adjust speed and angle, then scrub through the flight. Watch the path, landing distance, and maximum height change together." onReset={()=>{setSpeed(20);setAngle(45);setProgress(50);}} formula={<>R = v² sin(2θ) / g <span className="mx-2 opacity-40">|</span> H = v² sin²(θ) / (2g)</>} note="Ideal motion on level ground with g = 9.81 m/s² and no air resistance. Distance and height are in metres. The dot follows the selected flight progress." visual={<svg viewBox="0 0 600 320" className="w-full" role="img" aria-label={`Projectile at ${speed} metres per second and ${angle} degrees. Range ${model.range.toFixed(1)} metres and maximum height ${model.height.toFixed(1)} metres.`}>
    <g stroke="#E5E3EE" strokeWidth="1">{[0,20,40,60,80,100].map(x=><path key={x} d={`M${px(x)} 40V270`} />)}{[0,10,20,30,40,50].map(y=><path key={y} d={`M50 ${py(y)}H550`} />)}</g>
    <path d="M50 35V270H560" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
    <g fill="#64748b" fontFamily="system-ui, sans-serif" className="text-[20px] sm:text-[11px]">{[0,20,40,60,80,100].map(x=><text key={x} x={px(x)} y="290" textAnchor="middle">{x}</text>)}{[10,20,30,40,50].map(y=><text key={y} x="39" y={py(y)+4} textAnchor="end">{y}</text>)}<text x="300" y="311" textAnchor="middle">Distance (m)</text><text x="52" y="20">Height (m)</text></g>
    <path d={path} fill="none" stroke="#462B87" strokeWidth="3" strokeDasharray="6 5" />
    <circle cx={px(model.range)} cy="270" r="5" fill="#462B87" /><circle cx={px(model.position.x)} cy={py(model.position.y)} r="9" fill="#D1211A" stroke="white" strokeWidth="3" />
  </svg>}>
    <Slider label="Launch speed" value={speed} min={5} max={30} unit=" m/s" onChange={setSpeed} />
    <Slider label="Launch angle" value={angle} min={15} max={75} unit="°" onChange={setAngle} />
    <Slider label="Flight progress" value={progress} min={0} max={100} unit="%" onChange={setProgress} />
    <div><Metric label="Range" value={`${model.range.toFixed(1)} m`} /><Metric label="Maximum height" value={`${model.height.toFixed(1)} m`} /><Metric label="Flight time" value={`${model.flightTime.toFixed(2)} s`} /></div>
    <p className="text-xs leading-relaxed text-slate-600">At a fixed speed, compare 30°, 45°, and 60°. Which angle gives the greatest range in this ideal model?</p>
  </Experiment>;
}

const organelles = {
  nucleus:{name:'Nucleus',description:'Contains most of the cell’s DNA and helps regulate cell activities.'},
  membrane:{name:'Cell membrane',description:'A selectively permeable boundary that regulates movement of substances into and out of the cell.'},
  cytoplasm:{name:'Cytoplasm',description:'Includes the material between the membrane and nucleus. Many chemical reactions happen in its fluid component, the cytosol.'},
  mitochondria:{name:'Mitochondria',description:'Carry out key stages of cellular respiration, helping produce ATP that powers cell activities. Both plant and animal cells have mitochondria.'},
  vacuole:{name:'Vacuole',description:'Stores water and other materials. The large central vacuole in a typical plant cell also helps maintain turgor pressure.'},
  wall:{name:'Cell wall',description:'A rigid layer outside the plant cell membrane that provides support and protection. Animal cells do not have a cell wall.'},
  chloroplast:{name:'Chloroplasts',description:'Use light energy for photosynthesis in photosynthetic plant cells. Animal cells do not contain chloroplasts.'},
};
type Organelle = keyof typeof organelles;
export function BiologyLab() {
  const [plant,setPlant]=useState(true);const [selected,setSelected]=useState<Organelle>('nucleus');
  const available:Organelle[]=plant ? ['nucleus','membrane','cytoplasm','mitochondria','vacuole','wall','chloroplast'] : ['nucleus','membrane','cytoplasm','mitochondria','vacuole'];
  const changeCell=(next:boolean)=>{setPlant(next);setSelected('nucleus');};
  const mark=(id:Organelle)=>selected===id ? '#D1211A' : '#462B87';
  return <Experiment title="Look inside a living cell." description="Switch between a typical plant and animal cell. Select a structure in the diagram or use the labelled buttons to discover its role." onReset={()=>{setPlant(true);setSelected('nucleus');}} formula={<>{plant ? 'Plant cell' : 'Animal cell'} → {organelles[selected].name}</>} note="A simplified diagram, not to scale. The plant model represents a photosynthetic cell. Both models show selected structures rather than every organelle." visual={<svg viewBox="0 0 600 320" className="w-full" role="img" aria-label={`${plant ? 'Plant' : 'Animal'} cell diagram. Selected structure: ${organelles[selected].name}.`}>
    <title>{plant ? 'Plant' : 'Animal'} cell structures</title>
    {plant && <rect x="66" y="30" width="468" height="260" rx="45" fill="#d1fae5" stroke={mark('wall')} strokeWidth={selected==='wall' ? 5 : 3} onClick={()=>setSelected('wall')} className="cursor-pointer" />}
    {plant ? <rect x="80" y="43" width="440" height="234" rx="34" fill="#ecfdf5" stroke={mark('membrane')} strokeWidth={selected==='membrane' ? 5 : 2} onClick={()=>setSelected('membrane')} className="cursor-pointer" /> : <ellipse cx="300" cy="160" rx="225" ry="126" fill="#f3effb" stroke={mark('membrane')} strokeWidth={selected==='membrane' ? 5 : 3} onClick={()=>setSelected('membrane')} className="cursor-pointer" />}
    <path d="M116 103Q160 54 214 74" fill="none" stroke={selected==='cytoplasm' ? '#D1211A' : '#cbd5e1'} strokeWidth="8" strokeLinecap="round" onClick={()=>setSelected('cytoplasm')} className="cursor-pointer" />
    <g onClick={()=>setSelected('vacuole')} className="cursor-pointer"><ellipse cx={plant ? 355 : 388} cy={plant ? 155 : 116} rx={plant ? 98 : 28} ry={plant ? 77 : 22} fill="#dbeafe" stroke={mark('vacuole')} strokeWidth={selected==='vacuole' ? 4 : 2} /><text x={plant ? 355 : 388} y={plant ? 159 : 120} textAnchor="middle" fill="#1e40af" fontSize="11">{plant ? 'Central vacuole' : 'Vacuole'}</text></g>
    <g onClick={()=>setSelected('nucleus')} className="cursor-pointer"><circle cx="193" cy="157" r="44" fill="#ddd6fe" stroke={mark('nucleus')} strokeWidth={selected==='nucleus' ? 4 : 2} /><circle cx="193" cy="157" r="13" fill="#7c3aed" /><path d="M170 143Q190 127 214 143M169 172Q191 189 216 169" fill="none" stroke="#a78bfa" strokeWidth="3" /></g>
    {[{x:253,y:242},{x:449,y:223}].map((p,i)=><g key={i} transform={`translate(${p.x} ${p.y}) rotate(-18)`} onClick={()=>setSelected('mitochondria')} className="cursor-pointer"><ellipse rx="27" ry="13" fill="#fed7aa" stroke={mark('mitochondria')} strokeWidth={selected==='mitochondria' ? 3 : 2} /><path d="M-17 1-9-5-1 5 7-5 15 2" fill="none" stroke="#c2410c" strokeWidth="2" /></g>)}
    {plant && [{x:126,y:223},{x:454,y:74},{x:339,y:67}].map((p,i)=><g key={i} transform={`translate(${p.x} ${p.y}) rotate(12)`} onClick={()=>setSelected('chloroplast')} className="cursor-pointer"><ellipse rx="27" ry="13" fill="#86efac" stroke={mark('chloroplast')} strokeWidth={selected==='chloroplast' ? 3 : 2} /><path d="M-14-5V5M-7-5V5M0-5V5M7-5V5M14-5V5" stroke="#15803d" strokeWidth="3" /></g>)}
    <text x="300" y="313" textAnchor="middle" fill="#64748b" fontSize="12">Select a structure to explore</text>
  </svg>}>
    <div className="flex gap-2" aria-label="Cell type"><button type="button" aria-pressed={plant} onClick={()=>changeCell(true)} className={`${smallButton} ${plant ? 'bg-brand-indigo-soft ring-1 ring-brand-indigo' : ''}`}>Plant cell</button><button type="button" aria-pressed={!plant} onClick={()=>changeCell(false)} className={`${smallButton} ${!plant ? 'bg-brand-indigo-soft ring-1 ring-brand-indigo' : ''}`}>Animal cell</button></div>
    <div className="flex flex-wrap gap-2" aria-label="Cell structures">{available.map(id=><button key={id} type="button" aria-pressed={selected===id} onClick={()=>setSelected(id)} className={`${smallButton} ${selected===id ? 'bg-brand-indigo-soft ring-1 ring-brand-indigo' : ''}`}>{organelles[id].name}</button>)}</div>
    <div className="rounded-xl bg-brand-canvas p-4" aria-live="polite"><h4 className="font-semibold text-brand-indigo">{organelles[selected].name}</h4><p className="mt-2 text-sm leading-relaxed text-slate-600">{organelles[selected].description}</p></div>
  </Experiment>;
}

export function MathsLab() {
  const [a,setA]=useState(1);const [b,setB]=useState(0);const [c,setC]=useState(-2);
  const model=quadraticModel(a,b,c);
  const clipId=useId().replace(/:/g,'');
  const px=(x:number)=>300+x*50;const py=(y:number)=>160-y*12;
  const path=Array.from({length:201},(_,i)=>{const x=-5+i/20;return `${i ? 'L' : 'M'}${px(x).toFixed(2)},${py(model.valueAt(x)).toFixed(2)}`;}).join(' ');
  const roots=model.kind==='all' ? 'Every real x' : model.roots.length ? model.roots.map(root=>Number(root.toFixed(3))).join(', ') : 'No real roots';
  return <Experiment title="Shape a graph with a, b, and c." description="Move the coefficients to change the curve. Find its roots, move its turning point, or set a to zero to discover a straight line." onReset={()=>{setA(1);setB(0);setC(-2);}} formula={<>y = {polynomialLabel(a,b,c)}</>} note="Graph window: −5 ≤ x ≤ 5 and −10 ≤ y ≤ 10. Values outside this window are clipped; any real roots are still listed. For a ≠ 0, x = (−b ± √(b² − 4ac)) / (2a)." visual={<svg viewBox="0 0 600 320" className="w-full" role="img" aria-label={`Graph of y equals ${polynomialLabel(a,b,c)}. Roots: ${roots}.`}>
    <defs><clipPath id={clipId}><rect x="50" y="40" width="500" height="240" /></clipPath></defs>
    <g stroke="#E5E3EE">{Array.from({length:11},(_,i)=>i-5).map(x=><path key={x} d={`M${px(x)} 40V280`} />)}{[-10,-5,0,5,10].map(y=><path key={y} d={`M50 ${py(y)}H550`} />)}</g>
    <path d="M50 160H560M300 30V285" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
    <g className="text-[20px] sm:text-[11px]" fill="#64748b" fontFamily="system-ui, sans-serif">{[-4,-2,0,2,4].map(x=><text key={x} x={px(x)} y="177" textAnchor="middle">{x}</text>)}{[-10,-5,5,10].map(y=><text key={y} x="290" y={py(y)+4} textAnchor="end">{y}</text>)}<text x="570" y="164">x</text><text x="295" y="22">y</text></g>
    <g clipPath={`url(#${clipId})`}><path d={path} fill="none" stroke="#462B87" strokeWidth="3" />{model.roots.filter(root=>root>=-5&&root<=5).map((root,i)=><circle key={i} cx={px(root)} cy={py(0)} r="6" fill="#D1211A" stroke="white" strokeWidth="2" />)}{model.vertex && <circle cx={px(model.vertex.x)} cy={py(model.vertex.y)} r="5" fill="#15803d" stroke="white" strokeWidth="2" />}</g>
  </svg>}>
    <Slider label="Coefficient a" value={a} min={-2} max={2} step={0.5} onChange={setA} />
    <Slider label="Coefficient b" value={b} min={-6} max={6} step={0.5} onChange={setB} />
    <Slider label="Constant c" value={c} min={-5} max={5} step={0.5} onChange={setC} />
    <div><Metric label="Real roots" value={roots} />{model.discriminant !== null && <Metric label="Discriminant" value={String(model.discriminant)} />}{model.vertex && <Metric label="Turning point" value={`(${Number(model.vertex.x.toFixed(2))}, ${Number(model.vertex.y.toFixed(2))})`} />}</div>
    <p className="text-xs leading-relaxed text-slate-600">{a===0 ? b===0 ? c===0 ? 'The graph is the x-axis: every real x is a root.' : 'This is a horizontal line above or below the x-axis, so it has no roots.' : 'With a = 0, the quadratic becomes a straight line.' : a>0 ? 'Positive a opens the parabola upwards. The green point is its minimum.' : 'Negative a opens the parabola downwards. The green point is its maximum.'}</p>
  </Experiment>;
}

export default function LearningLab() {
  const [subject,setSubject]=useState<Subject>('chemistry');
  const tabRefs=useRef<Partial<Record<Subject,HTMLButtonElement>>>({});
  const groupId=useId().replace(/:/g,'');
  return <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-20">
    <div className="mb-8 max-w-2xl"><p className="text-xs font-semibold uppercase tracking-widest text-brand-red">The Learning Lab</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-brand-ink sm:text-4xl">A little curiosity. A clearer concept.</h2><p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">Change a value, explore a diagram, and see the idea come alive. Four small classroom explorations, ready to try.</p></div>
    <div role="tablist" aria-label="Learning Lab subjects" className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
      {subjects.map(({id,label,icon:Icon},index)=><button key={id} ref={element=>{if(element)tabRefs.current[id]=element;}} id={`${groupId}-${id}-tab`} type="button" role="tab" aria-selected={subject===id} aria-controls={`${groupId}-${id}-panel`} tabIndex={subject===id ? 0 : -1} onClick={()=>setSubject(id)} onKeyDown={event=>{
        const next=event.key==='ArrowRight' ? (index+1)%subjects.length : event.key==='ArrowLeft' ? (index-1+subjects.length)%subjects.length : event.key==='Home' ? 0 : event.key==='End' ? subjects.length-1 : null;
        if(next!==null){event.preventDefault();setSubject(subjects[next].id);tabRefs.current[subjects[next].id]?.focus();}
      }} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo focus-visible:ring-offset-2 ${subject===id ? 'bg-brand-indigo text-white shadow-sm' : 'border border-brand-border bg-white text-slate-600 hover:bg-brand-indigo-soft hover:text-brand-indigo'}`}><Icon className="h-4 w-4" aria-hidden="true" />{label}</button>)}
    </div>
    <div role="tabpanel" id={`${groupId}-${subject}-panel`} aria-labelledby={`${groupId}-${subject}-tab`} tabIndex={0} className="rounded-2xl border border-brand-border bg-white p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo sm:p-7">
      {subject==='chemistry' ? <ChemistryLab /> : subject==='physics' ? <PhysicsLab /> : subject==='biology' ? <BiologyLab /> : <MathsLab />}
    </div>
  </div>;
}
