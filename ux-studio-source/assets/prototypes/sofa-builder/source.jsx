
const { useMemo, useState } = React;

const Icon = ({type, size=22}) => {
 const name={sofa:'modularsofa',check:'check',camera:'camera',bag:'bag',sparkles:'chat',lens:'search'}[type];
 if(name)return <svg width={size} height={size} fill="currentColor" aria-hidden="true"><use href={'../../assets/fabric-legacy-icons.svg#'+name+'-m-default'}/></svg>;
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{type==='mic'?<><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></>:<path d={type==='send'?'M3 3l18 9L3 21l3-9zM6 12h15':'M12 16V3M6 9l6-6 6 6M4 16v5h16v-5'}/>}</svg>
};
const sofaRecommendations = [
  { id: 1, name: "Gosford Large Sofa", price: 899, style: "Modern", size: "Large", colour: "Natural", fabric: "Textured weave", delivery: "2-3 weeks", reason: "Best for a modern family living room where comfort, neutral styling and everyday durability matter." },
  { id: 2, name: "Wilson Corner Chaise Sofa", price: 1299, style: "Relaxed", size: "Corner", colour: "Grey", fabric: "Soft chenille", delivery: "4-5 weeks", reason: "A strong match if you want lounging space, movie-night comfort and a sofa that anchors the room." },
  { id: 3, name: "Hamilton Velvet Sofa", price: 999, style: "Luxury", size: "Medium", colour: "Green", fabric: "Velvet", delivery: "2-3 weeks", reason: "A more premium statement sofa for formal spaces or design-led living rooms." }
];

const roomStyling = {
  secondSofas: [
    { id: 11, name: "Gosford 2 Seater Sofa", price: 699, style: "Modern", size: "2 Seater", colour: "Natural", fabric: "Textured weave", delivery: "2-3 weeks", reason: "A smaller matching sofa that keeps the same colour and fabric language as your first sofa." },
    { id: 12, name: "Gosford Armchair", price: 399, style: "Modern", size: "Chair", colour: "Natural", fabric: "Textured weave", delivery: "1-2 weeks", reason: "A compact matching seat for completing the same look without overcrowding the room." },
    { id: 13, name: "Gosford Love Seat", price: 599, style: "Modern", size: "Love Seat", colour: "Natural", fabric: "Textured weave", delivery: "3-4 weeks", reason: "A coordinated second seating option with the same style and colour direction." }
  ],
  coffeeTables: [
    { name: "Oak Coffee Table", price: 180 },
    { name: "Round Storage Coffee Table", price: 220 },
    { name: "Glass Top Coffee Table", price: 160 }
  ],
  diningTables: [
    { name: "Oak 6 Seat Dining Table", price: 499 },
    { name: "Round Dining Table", price: 350 },
    { name: "Extending Dining Table", price: 650 }
  ],
  diningChairs: [
    { name: "Set of 2 Upholstered Chairs", price: 180 },
    { name: "Oak Dining Chair Pair", price: 150 },
    { name: "Velvet Dining Chair", price: 95 }
  ],
  renderItems: [
    { name: "Large Neutral Rug", price: 160 },
    { name: "Oak Coffee Table", price: 180 },
    { name: "Boucle Cushion Pair", price: 36 },
    { name: "Floor Lamp", price: 85 }
  ]
};

const sofaTypes = ["Corner", "Chaise", "Chair", "2 Seater", "3 Seater", "4 Seater", "Foot Stool", "Show all"];
const styles = [
  { label: "Modern", desc: "Made for everyday living", swatch: "#243a5e" },
  { label: "Traditional", desc: "Timeless design details", swatch: "#c9b596" },
  { label: "Show all", desc: "Show every style" }
];
const fabrics = [
  { label: "Leather", desc: "Durable, timeless, easy-care", swatch: "#7c4a2d" },
  { label: "Cotton", desc: "Soft, breathable comfort", swatch: "#f4f4f4" },
  { label: "Linen", desc: "Relaxed, natural texture", swatch: "#d9a06d" },
  { label: "Velvet", desc: "Plush, rich, luxurious", swatch: "#4d6337" },
  { label: "Chenille", desc: "Cosy comfort, textured feel", swatch: "#8b8f83" },
  { label: "Boucle", desc: "Timeless design details", swatch: "#d8b976" },
  { label: "Easy-Clean", desc: "Practical family finish", swatch: "#0e7490" },
  { label: "Show all", desc: "Show every fabric" }
];
const patterns = [
  { label: "Plain", swatch: "#eee7cf" },
  { label: "Stripe", swatch: "#d8c99f" },
  { label: "Floral", swatch: "#59412c" },
  { label: "Show all" }
];
const colours = [
  { label: "Blue", dot: "#2684e3" }, { label: "Green", dot: "#5b9b61" },
  { label: "Grey", dot: "#9ca3af" }, { label: "Natural", dot: "#d7c59f" },
  { label: "Purple", dot: "#7e57c2" }, { label: "Yellow", dot: "#f1c94c" },
  { label: "Brown", dot: "#9b806d" }, { label: "Pink", dot: "#e7a1b8" },
  { label: "Orange", dot: "#e8793e" }, { label: "Teal", dot: "#319795" },
  { label: "Show all" }
];

function Chip({label, active, onClick, dot}) {
  return (
    <button onClick={onClick} className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
      active ? "border-black bg-white text-black ring-2 ring-black" : "border-violet-600 bg-white text-slate-800"
    }`}>
      {dot && <span className="h-4 w-4 rounded-full border" style={{backgroundColor: dot}} />}
      {label}
      {active && <Icon type="check" size={14}/>}
    </button>
  );
}

function Section({number, title, children}) {
  return (
    <section className="mb-7 rounded-3xl bg-white p-5 shadow-sm">
      <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">Question {number}</div>
      <h2 className="mb-4 text-xl font-extrabold text-slate-950">{title}</h2>
      {children}
    </section>
  );
}

function VisualTile({item, active, onClick}) {
  const label = typeof item === "string" ? item : item.label;
  const swatch = typeof item === "string" ? null : item.swatch;
  const desc = typeof item === "string" ? "" : item.desc;
  return (
    <button onClick={onClick} className={`relative overflow-hidden rounded-xl border-2 bg-white text-center transition ${
      active ? "border-black ring-2 ring-black" : "border-violet-500"
    }`}>
      {active && <div className="absolute right-2 top-2 z-10 rounded-full bg-black p-1 text-white"><Icon type="check" size={12}/></div>}
      <div className="flex h-24 items-center justify-center" style={{backgroundColor: swatch || "#fff"}}>
        {swatch ? null : <Icon type="sofa" size={48}/>}
      </div>
      <div className="border-t bg-white p-3">
        <div className="text-sm font-extrabold text-slate-950">{label}</div>
        {desc && <div className="mt-1 text-xs leading-snug text-slate-500">{desc}</div>}
      </div>
    </button>
  );
}

function ProductCard({product, answers, onAdd, cta="Add sofa", selected=false}) {
  const [added, setAdded] = useState(false);
  const matchTags = [answers.size?.[0], answers.style?.[0], answers.colour?.[0], answers.fabric?.[0]].filter(Boolean);
  const isAdded = added || selected;
  return (
    <div className="min-w-[300px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="relative h-56 bg-gradient-to-br from-slate-100 to-slate-200">
        <div className="absolute inset-0 flex items-center justify-center text-slate-400"><Icon type="sofa" size={76}/></div>
        <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-900 shadow-sm">Best sofa match</div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-950">{product.name}</h3>
            <p className="mt-1 text-xs text-slate-500">{product.size} • {product.fabric}</p>
            <p className="mt-1 text-xs font-bold text-green-700">Delivery: {product.delivery || "2-3 weeks"}</p>
          </div>
          <div className="text-base font-extrabold">£{product.price}</div>
        </div>
        <div className="mt-3 rounded-2xl bg-slate-50 p-3">
          <div className="mb-2 flex items-center gap-1 text-xs font-bold text-slate-950"><Icon type="sparkles" size={13}/> Why this matches</div>
          <div className="flex flex-wrap gap-2">{matchTags.map(tag => <span key={tag} className="rounded-full bg-white px-2 py-1 text-[11px] font-medium text-slate-800">{tag}</span>)}</div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">{product.reason}</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">View details</button>
          <button className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">View in room</button>
        </div>
        <button onClick={() => {setAdded(true); onAdd(product)}} className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold uppercase tracking-wide text-white ${isAdded ? "bg-green-600" : "bg-slate-950"}`}>
          {isAdded ? <><Icon type="check" size={16}/> Added</> : <><Icon type="bag" size={16}/> {cta}</>}
        </button>
      </div>
    </div>
  );
}

function AddOnCard({item}) {
  const [added, setAdded] = useState(false);
  return (
    <div className="min-w-[150px] rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-3 flex h-24 items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400"><Icon type="sparkles" size={24}/></div>
      <div className="min-h-[38px] text-sm font-semibold leading-tight">{item.name}</div>
      <div className="mt-1 text-xs font-bold text-slate-600">£{item.price}</div>
      <button onClick={() => setAdded(true)} className={`mt-3 flex w-full items-center justify-center gap-1 rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-wide ${added ? "bg-green-600 text-white" : "bg-black text-white"}`}>
        {added ? <><Icon type="check" size={12}/> Added</> : <><Icon type="bag" size={12}/> Add</>}
      </button>
    </div>
  );
}

function Ribbon({title, items}) {
  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold text-slate-950">{title}</h3>
        <button className="text-xs font-bold text-slate-600">View all</button>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2">{items.map(item => <AddOnCard key={item.name} item={item}/>)}</div>
    </div>
  );
}

function MatchingSecondSofa({firstSofa, answers, onAddSecond, secondSofa}) {
  if (!firstSofa) return null;
  return (
    <div className="mt-6">
      <div className="mb-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-1 flex items-center gap-2 font-bold text-slate-950"><Icon type="sparkles" size={18}/> Add a matching second sofa?</div>
        <p className="text-sm leading-relaxed text-slate-700">We’ve kept the same style and colour direction as your first sofa so the room feels coordinated.</p>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {roomStyling.secondSofas.map(item => (
          <ProductCard key={item.id} product={item} answers={answers} onAdd={onAddSecond} cta="Add second sofa" selected={secondSofa?.id === item.id}/>
        ))}
      </div>
    </div>
  );
}

function FinalUpsells({secondSofa}) {
  if (!secondSofa) return null;
  return (
    <>
      <div className="mt-5 rounded-3xl border border-green-200 bg-green-50 p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-green-600 p-1 text-white"><Icon type="check" size={16}/></div>
          <div><div className="font-semibold">Second sofa added</div><p className="mt-1 text-sm text-slate-700">{secondSofa.name}. Now complete the wider living and dining space.</p></div>
        </div>
      </div>
      <Ribbon title="Coffee Tables" items={roomStyling.coffeeTables}/>
      <Ribbon title="Dining Tables" items={roomStyling.diningTables}/>
      <Ribbon title="Dining Chairs" items={roomStyling.diningChairs}/>
    </>
  );
}

function JourneyCard({icon, title, description, onClick}) {
  return (
    <button onClick={onClick} className="w-full rounded-2xl border border-violet-500 bg-white p-4 text-left shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">{icon}</div>
        <div className="flex-1">
          <div className="font-bold text-slate-950">{title}</div>
          <div className="mt-1 text-sm leading-relaxed text-slate-600">{description}</div>
        </div>
      </div>
    </button>
  );
}

function StartScreen({setJourney}) {
  return (
    <div>
      <div className="mb-5 rounded-3xl bg-gradient-to-r from-slate-950 to-stone-700 p-5 text-white shadow-lg">
        <div className="mb-2 flex items-center gap-2 text-lg font-bold"><Icon type="sparkles" size={22}/> How would you like to find your sofa?</div>
        <p className="text-sm leading-relaxed text-white/90">Choose a guided expert route or use visual AI to find similar styles.</p>
      </div>
      <div className="space-y-4">
        <JourneyCard icon={<Icon type="sparkles" size={24}/>} title="Find your sofa in minutes" description="Answer 7 questions and we will find your perfect sofa." onClick={() => setJourney("questions")}/>
        <JourneyCard icon={<Icon type="camera" size={24}/>} title="Find Similar" description="Upload an image, use camera mode or describe the look you want." onClick={() => setJourney("similar")}/>
      </div>
    </div>
  );
}

function QuestionJourney({onBack}) {
  const [answers, setAnswers] = useState({type:["3 Seater"], style:["Modern"], fabric:["Velvet"], pattern:["Plain"], colour:["Orange"], comfort:["Soft"], budget:"£600 - £1500"});
  const [results, setResults] = useState(false);
  const [bag, setBag] = useState(null);
  const [secondSofa, setSecondSofa] = useState(null);
  const setSingle = (key, value) => setAnswers(prev => ({...prev, [key]: [value]}));
  const productAnswers = { size: answers.type, style: answers.style, colour: answers.colour, fabric: answers.fabric };

  if (results) return (
    <div>
      <div className="mb-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center gap-2 font-bold text-slate-950"><Icon type="sparkles" size={18}/> Your sofa shortlist</div>
        <p className="text-sm leading-relaxed text-slate-700">Curated for a {answers.style[0].toLowerCase()} {answers.type[0].toLowerCase()} sofa in {answers.colour[0].toLowerCase()} with {answers.fabric[0].toLowerCase()} fabric.</p>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-4">{sofaRecommendations.map(item => <ProductCard key={item.id} product={item} answers={productAnswers} onAdd={setBag}/>)}</div>
      {bag && <div className="mt-5 rounded-3xl border border-green-200 bg-green-50 p-4"><div className="flex items-start gap-3"><div className="rounded-full bg-green-600 p-1 text-white"><Icon type="check" size={16}/></div><div><div className="font-semibold">Added to bag</div><p className="mt-1 text-sm text-slate-700">{bag.name}. Many customers add a second sofa in the same style and colour.</p></div></div></div>}
      {bag && <MatchingSecondSofa firstSofa={bag} answers={productAnswers} onAddSecond={setSecondSofa} secondSofa={secondSofa}/>}
      <FinalUpsells secondSofa={secondSofa}/>
      <button onClick={() => {setResults(false); setBag(null); setSecondSofa(null)}} className="mt-5 w-full rounded-2xl border bg-white px-4 py-3 text-sm font-bold">Refine answers</button>
      <button onClick={onBack} className="mt-3 w-full rounded-2xl border bg-white px-4 py-3 text-sm font-bold">Back</button>
    </div>
  );

  return (
    <div>
      <div className="mb-5 rounded-3xl bg-gradient-to-r from-slate-950 to-slate-700 p-5 text-white shadow-lg">
        <div className="mb-2 flex items-center gap-2 text-lg font-bold"><Icon type="sofa" size={22}/> Find your perfect sofa</div>
        <p className="text-sm leading-relaxed text-white/90">Choose the sofa type, style, fabric, colour and comfort to get a tailored shortlist.</p>
      </div>
      <Section number="1 of 7" title="What type of sofa are you looking for?"><div className="grid grid-cols-2 gap-3">{sofaTypes.map(item => <VisualTile key={item} item={item} active={answers.type.includes(item)} onClick={() => setSingle("type", item)}/>)}</div></Section>
      <Section number="2 of 7" title="What style are you looking for?"><div className="grid grid-cols-2 gap-3">{styles.map(item => <VisualTile key={item.label} item={item} active={answers.style.includes(item.label)} onClick={() => setSingle("style", item.label)}/>)}</div></Section>
      <Section number="3 of 7" title="What type of fabric are you looking for?"><div className="grid grid-cols-2 gap-3">{fabrics.map(item => <VisualTile key={item.label} item={item} active={answers.fabric.includes(item.label)} onClick={() => setSingle("fabric", item.label)}/>)}</div></Section>
      <Section number="4 of 7" title="Do you prefer plain or patterned sofas?"><div className="grid grid-cols-4 gap-2">{patterns.map(item => <VisualTile key={item.label} item={item} active={answers.pattern.includes(item.label)} onClick={() => setSingle("pattern", item.label)}/>)}</div></Section>
      <Section number="5 of 7" title="Are you looking for a specific colour?"><div className="flex flex-wrap gap-3">{colours.map(item => <Chip key={item.label} label={item.label} dot={item.dot} active={answers.colour.includes(item.label)} onClick={() => setSingle("colour", item.label)}/>)}</div></Section>
      <Section number="6 of 7" title="What is your comfort preference?"><div className="flex flex-wrap gap-3">{["Soft","Firm","Show all"].map(item => <Chip key={item} label={item} active={answers.comfort.includes(item)} onClick={() => setSingle("comfort", item)}/>)}</div></Section>
      <Section number="7 of 7" title="What’s your budget?"><div className="rounded-xl bg-slate-100 p-5"><div className="mb-5 flex items-center justify-between"><span className="text-sm font-semibold">Preferred budget</span><div className="rounded-md bg-white px-4 py-3 text-sm font-extrabold">{answers.budget}</div></div><input type="range" min="0" max="3" className="w-full accent-black"/></div></Section>
      <button onClick={() => setResults(true)} className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-4 text-sm font-extrabold uppercase tracking-wide text-white">Find my perfect sofa</button>
      <button onClick={onBack} className="mt-3 w-full rounded-2xl border bg-white px-4 py-3 text-sm font-bold">Back</button>
    </div>
  );
}

function FindSimilarJourney({onBack}) {
  const [stage, setStage] = useState("start");
  const [bag, setBag] = useState(null);
  const [allAdded, setAllAdded] = useState(false);

  const answers = {size:["Corner"], style:["Modern"], colour:["Grey"], fabric:["Chenille"]};

  const restyledSofas = [
    { id: 41, name: "Chunky Chenille Mid Grey Stamford Sofa", price: 2499, style: "Modern", size: "Corner", colour: "Grey", fabric: "Chenille", delivery: "6-8 weeks", reason: "A lighter, fresher sofa that keeps the same generous corner layout but modernises the room." },
    { id: 42, name: "Luxe Chenille Mid Grey Stamford Highback Sofa", price: 550, style: "Modern", size: "Chair", colour: "Grey", fabric: "Chenille", delivery: "2-3 weeks", reason: "A coordinated chair to complete the lighter grey room set." },
    { id: 43, name: "Luxe Chenille Mid Grey Stamford Footstool", price: 975, style: "Modern", size: "Footstool", colour: "Grey", fabric: "Chenille", delivery: "2-3 weeks", reason: "Adds comfort and makes the room feel fully styled." }
  ];

  const roomItems = [
    { name: "Dark Bronx Storage Coffee Table", price: 425 },
    { name: "Dark Green 50 x 50cm Matte Velvet Cushion", price: 10 },
    { name: "Ochre Yellow 50cm Matte Cushion", price: 10 }
  ];

  const LiveCameraMock = ({message, loading=false}) => (
    <div className="relative -mx-4 -mt-5 h-[720px] overflow-hidden bg-[#514337]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#776a58] via-[#3e352d] to-[#241f1b]" />
      <div className="absolute left-8 right-8 top-16 h-56 rounded-t-[2rem] bg-[#d6d0bf]/20" />
      <div className="absolute left-10 top-40 h-72 w-52 rounded-[2rem] bg-[#5f4636] shadow-2xl" />
      <div className="absolute bottom-32 left-5 h-32 w-44 rounded-[2rem] bg-[#d8c3a5] shadow-xl" />
      <div className="absolute bottom-28 right-12 h-24 w-40 rounded-[2rem] bg-[#3b2b25] shadow-xl" />
      <div className="absolute bottom-24 left-1/2 h-24 w-32 -translate-x-1/2 rounded-xl bg-[#8b7a66] shadow-lg" />
      <div className="absolute left-7 top-2 rounded-full border border-white/60 bg-white/20 px-4 py-2 text-xs text-white">▣  •••</div>
      <div className="absolute bottom-28 left-8 right-8 rounded-2xl bg-black/70 p-3 text-sm leading-relaxed text-white">
        <span className="mr-2">✨</span>{loading ? "Creating image" : message}
      </div>
      <div className="absolute bottom-10 left-0 right-0 flex items-center justify-center gap-4">
        <button className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-500 text-white"><Icon type="camera" size={20}/></button>
        <button className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white">↻</button>
        <div className="h-10 w-28 rounded-full bg-black shadow-inner"><div className="mt-1 ml-5 h-8 w-16 rounded-full bg-blue-500"/></div>
        <button className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white"><Icon type="mic" size={18}/></button>
        <button className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white">×</button>
      </div>
    </div>
  );

  const RestyledRoomImage = () => (
    <div className="relative h-80 overflow-hidden rounded-2xl bg-[#eee9df] shadow-sm">
      <div className="absolute inset-0 bg-gradient-to-br from-[#f4f1ea] via-[#e8e1d6] to-[#cdbba4]" />
      <div className="absolute left-5 right-5 top-4 h-36 rounded-xl bg-white/55 shadow-inner" />
      <div className="absolute bottom-12 left-6 right-6 h-28 rounded-[2rem] bg-[#c8c4bb] shadow-xl" />
      <div className="absolute bottom-24 left-12 h-14 w-20 rounded-2xl bg-[#d8d4cc] shadow" />
      <div className="absolute bottom-24 right-12 h-14 w-20 rounded-2xl bg-[#d8d4cc] shadow" />
      <div className="absolute bottom-4 left-12 right-12 h-20 rounded-[50%] bg-[#c5b18b]/70" />
      <div className="absolute bottom-16 left-1/2 h-16 w-32 -translate-x-1/2 rounded-xl bg-[#a88758] shadow-lg" />
      <div className="absolute bottom-28 right-9 h-16 w-8 rounded-full bg-[#6b7a55]" />
      <div className="absolute left-4 top-4 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">AI restyled room</div>
    </div>
  );

  if (stage === "live1") return <LiveCameraMock message={"Hey, can you restyle my room, I want a fresh new modern look"} />;
  if (stage === "live2") return <LiveCameraMock message={"Sure can, let me create an image for you"} />;
  if (stage === "live3") return <LiveCameraMock loading />;
  if (stage === "live4") return <LiveCameraMock message={"Just wanted to let you know your new living room design is ready to view, featuring sleek, light grey sofas and a bright, minimalist coffee table."} />;

  if (stage === "result") {
    return (
      <div>
        <div className="mb-5 rounded-3xl bg-white p-4 shadow-sm">
          <p className="text-sm leading-relaxed text-slate-700">Just wanted to let you know your new living room design is ready to view, featuring sleek, light grey sofas and a bright, minimalist coffee table.</p>
        </div>

        <RestyledRoomImage />

        <div className="mt-5 rounded-3xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-2 font-bold text-slate-950"><Icon type="sparkles" size={18}/> We’ve added the sofa below with the rest of the set!</div>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {restyledSofas.map(item => <ProductCard key={item.id} product={item} answers={answers} onAdd={setBag} />)}
          </div>
        </div>

        {bag && (
          <div className="mt-5 rounded-3xl border border-green-200 bg-green-50 p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-green-600 p-1 text-white"><Icon type="check" size={16}/></div>
              <div>
                <div className="font-semibold">Sofa added</div>
                <p className="mt-1 text-sm text-slate-700">We’ve added the sofa below with the rest of the set.</p>
              </div>
            </div>
          </div>
        )}

        {bag && (
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold text-slate-950">Here are the other items we have populated your new living room with!</h3>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {roomItems.map(item => <AddOnCard key={item.name} item={item} />)}
            </div>
            <button onClick={() => setAllAdded(true)} className={`mt-4 w-full rounded-xl px-4 py-3 text-sm font-bold uppercase tracking-wide text-white ${allAdded ? "bg-green-600" : "bg-black"}`}>
              {allAdded ? "All added ✓" : "Add all bag"}
            </button>
          </div>
        )}

        <button onClick={() => setStage("start")} className="mt-5 w-full rounded-2xl border bg-white px-4 py-3 text-sm font-bold">Start Again</button>
        <button onClick={onBack} className="mt-3 w-full rounded-2xl border bg-white px-4 py-3 text-sm font-bold">Back</button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 rounded-3xl bg-gradient-to-r from-amber-700 to-orange-500 p-5 text-white shadow-lg">
        <div className="mb-2 flex items-center gap-2 text-lg font-bold"><Icon type="camera" size={22}/> Style it in your room</div>
        <p className="text-sm leading-relaxed text-white/90">Use live mode to show your room, talk through the style, then generate a restyled room concept.</p>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="mb-4 text-center">
          <div className="font-extrabold text-slate-950">Upload a room photo or take a photo</div>
          <p className="mt-1 text-sm text-slate-500">Upload a photo of your sofa or take a photo and we will find you something similar.</p>
        </div>
        <div className="space-y-3">
          <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-950 bg-white px-4 py-3 text-sm font-bold"><Icon type="upload" size={16}/> Upload photo</button>
          <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-400 bg-white px-4 py-3 text-sm font-bold"><Icon type="camera" size={16}/> Take a photo</button>
          <button onClick={() => setStage("live1")} className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-950 bg-white px-4 py-3 text-sm font-bold text-violet-700"><Icon type="sparkles" size={16}/> Try our new live mode</button>
        </div>
      </div>

      <div className="mt-5 rounded-3xl bg-white p-4 shadow-sm">
        <p className="text-sm leading-relaxed text-slate-700">To continue, we’ll need access to your camera so you can capture an image of your space. Your photo will only be used within the app.</p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button onClick={() => setStage("live2")} className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white">Continue live flow</button>
        <button onClick={() => setStage("result")} className="rounded-xl border bg-white px-4 py-3 text-sm font-bold">Skip to result</button>
      </div>

      <button onClick={onBack} className="mt-5 w-full rounded-2xl border bg-white px-4 py-3 text-sm font-bold">Back</button>
    </div>
  );
}

function App() {
  const [journey, setJourney] = useState("start");
  return (
    <div className="min-h-screen bg-[#f4f1ec] p-4 font-sans text-slate-900">
      <div className="mx-auto max-w-[430px] overflow-hidden rounded-[2.2rem] border border-slate-300 bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b bg-white px-5 py-4">
          <div className="flex items-center gap-2 font-bold text-slate-950"><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#modularsofa-m-default"></use></svg> Sofa Builder</div>
          <button onClick={() => setJourney("start")} className="rounded-full bg-slate-100 p-2 text-slate-700" aria-label="Restart sofa builder"><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#cross-m-default"></use></svg></button>
        </header>
        <main className="h-[790px] overflow-y-auto bg-[#f8f6f2] px-4 py-5">
          {journey === "start" && <StartScreen setJourney={setJourney}/>}
          {journey === "questions" && <QuestionJourney onBack={() => setJourney("start")}/>}
          {journey === "similar" && <FindSimilarJourney onBack={() => setJourney("start")}/>}
        </main>
        <footer className="border-t bg-white p-4">
          <div className="flex items-center gap-3 rounded-2xl border bg-white px-4 py-3 shadow-sm">
            <div className="text-sm text-slate-400">Ask about size, fabric, delivery or room styling</div>
            <div className="ml-auto flex items-center gap-2">
              <button className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100"><Icon type="camera" size={18}/></button>
              <button className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100"><Icon type="mic" size={18}/></button>
              <button className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950 text-white"><Icon type="send" size={18}/></button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
