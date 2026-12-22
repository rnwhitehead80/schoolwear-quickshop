
const {useState,useEffect} = React;
const DEPTS=['Women','Men','Boys','Girls','Home','School','Baby','Beauty','Furniture','Brands','Luxury Brands','Gifts','Sports','Sale','Clearance'];
const TAX={
 Women:[['Shop by category','New In','Dresses','Tops & T-Shirts','Trousers','Skirts','Coats & Jackets','Jumpers & Cardigans','All Denim','Swimwear','Footwear','Lingerie'],['Discover','Trending Now','Occasionwear','Workwear','Holiday Shop','The Party Edit','Maternity','Petite','Tall'],['Brands','Next','Lipsy','Love & Roses','Reiss','River Island','FatFace','adidas','UGG']],
 Men:[['Shop by category','New In','Suits','Shirts','T-Shirts & Polos','Jeans','Trousers','Knitwear','Coats & Jackets','Footwear','Underwear','Nightwear','Accessories'],['Discover','Styled For You','Wedding Guest','Workwear','Holiday Shop','Activewear','Big & Tall'],['Brands','Next','Tommy Hilfiger','River Island','adidas Originals','Barbour','Reiss','Nike']],
 Home:[['Shop by room','Living Room','Bedroom','Kitchen','Dining','Bathroom','Kids Room','Garden'],['Shop by product','Bedding','Curtains & Blinds','Lighting','Rugs','Cushions','Decorative Accessories','Kitchenware'],['Shop by look','Warm Minimalism','Modern Country','Scandi','Colour Edit','Hotel Luxe','Small Spaces']],
 Beauty:[['Shop beauty','Fragrance','Skincare','Make Up','Electricals','Hair','Bath & Body','Men’s','SPF','Beauty Boxes'],['Discover','New In','Trending','Beauty Offers','Gifting','Travel Beauty'],['Brands','Rituals','ghd','Clarins','Estée Lauder','Bath & Body Works','Clinique']],
 Furniture:[['Shop furniture','Sofas & Chairs','Beds','Dining Tables','Dining Chairs','Storage','Desks','Outdoor'],['By room','Living Room','Bedroom','Dining Room','Home Office','Kids Room'],['Services','Sofa Builder','Room Planner','Delivery & Assembly','Fabric Samples']],
 default:[['Shop','New In','Trending','Best Sellers','Shop All'],['Explore','Inspiration','Edits','Offers'],['Services','Delivery','Returns','Help']]
};
const imgs={
 hero:'./photo-1490481651871-ab68de25d43d.jpg',
 work:'./photo-1529139574466-a303027c1d8b.jpg',
 home:'./photo-1600210492486-724fe5c67fb0.jpg',
 trainer:'./photo-1542291026-7eec264c27ff.jpg',
 look:'./photo-1483985988355-763728e1935b.jpg',
 minimal:'./photo-1616486338812-3dadae4b4ace.jpg',
 country:'./photo-1600566753086-00f18fb6b3ea.jpg',
 scandi:'./photo-1600585154340-be6161a56a0c.jpg',
 colour:'./photo-1615529162924-f8605388461d.jpg',
 fashion1:'./photo-1469334031218-e382a71b716b.jpg',
 fashion2:'./photo-1485230895905-ec40ba36b9bc.jpg',
 mens:'./photo-1516826957135-700dedea698c.jpg',
 beauty:'./photo-1596462502278-27bfdc403348.jpg',
 kids:'./photo-1503919545889-aef636e10ad4.jpg'
}
function App(){
 const [menu,setMenu]=useState(false),[dept,setDept]=useState('Women'),[assist,setAssist]=useState(false),[toast,setToast]=useState(''),[hide,setHide]=useState(false),[last,setLast]=useState(0),[query,setQuery]=useState('');
 useEffect(()=>{const f=()=>{const y=window.scrollY;setHide(y>last&&y>160);setLast(y)};window.addEventListener('scroll',f,{passive:true});return()=>window.removeEventListener('scroll',f)},[last]);
 const add=(t='Added to bag')=>{setToast(t);setTimeout(()=>setToast(''),2200)};
 const submit=(q=query)=>{setQuery(q);setAssist(true)};
 const tax=TAX[dept]||TAX.default;
 return <div className="shell">
  <div className="topbar">FREE DELIVERY TO STORE · NEXT UNLIMITED £24.50</div>
  <header className={'header '+(hide?'hidden':'')}>
   <div className="head-main"><button className="iconBtn menuBtn" onClick={()=>setMenu(true)} aria-label="Menu"><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#menu-m-default"></use></svg></button><div className="logo">NEXT</div>
    <button className="search" onClick={()=>setAssist(true)} aria-label="Open smart search"><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#search-m-default"></use></svg><input readOnly placeholder="Search products, brands or describe what you need…"/><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#camera-m-default"></use></svg></button>
    <div className="tools"><button className="iconBtn desktopOnly" disabled aria-label="Favourites (preview)"><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#favourite-m-default"></use></svg></button><button className="iconBtn desktopOnly" disabled aria-label="My account (preview)"><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#account-m-default"></use></svg></button><button className="iconBtn" onClick={()=>add('Bag opened — demo interaction')} aria-label="Shopping bag"><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#bag-m-default"></use></svg></button></div>
   </div>
   <nav className="nav">{DEPTS.map(d=><button key={d} className={(d==='Sale'||d==='Clearance')?'sale':''} onClick={()=>{setDept(d);setMenu(true)}}>{d}</button>)}</nav>
  </header>
  <button className="mobSearch" aria-label="Open search" onClick={()=>setAssist(true)}><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#search-m-default"></use></svg><input readOnly placeholder="Search or describe what you need…"/><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#camera-m-default"></use></svg></button>

  <section className="hero"><div className="heroImg"><div className="visionBadge">NEXT / VISION 2027</div></div><div className="heroCopy"><div className="eyebrow">01 · Shopping canvas</div><h1>New season.<br/>Less searching.</h1><p>A quieter, image-led Next where the interface gets out of the way and customers move naturally from inspiration to product.</p><div className="ctaRow"><button className="primary" onClick={()=>submit('Show me new season womenswear')}>Shop the edit</button><button className="secondary" onClick={()=>setMenu(true)}>Browse departments</button></div></div></section>

  <section className="intent"><div className="intentTop"><div><div className="eyebrow">02 · Intent-first shopping</div><h2>Start with the mission, not the menu.</h2></div><p>The existing taxonomy remains available, but customers can also shop in natural language, by occasion or by desired outcome.</p></div>
   <div className="promptbox"><div className="promptline"><span style={{fontSize:22}}>✦</span><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} placeholder="Try: I need an outfit for a September wedding…"/><button className="go" aria-label="Search" onClick={()=>submit()}>→</button></div><div className="chips">{['Wedding guest under £150','Refresh my work wardrobe','Warm up my living room','Find trainers like these','Holiday in 2 weeks'].map(c=><button className="chip" key={c} onClick={()=>submit(c)}>{c}</button>)}</div></div>
  </section>

  <section className="personal"><div className="sectionHead"><div><div className="eyebrow">03 · Personalised editorial</div><h2>Good afternoon. Here’s what’s relevant now.</h2><p>Signals from browsing, saved brands, weather, events and past purchases shape the feed.</p></div><button className="secondary">Tune my feed</button></div><div className="personalGrid">
   <Card img={imgs.work} eyebrow="Because you viewed tailoring" title="Work, reworked" />
   <Card img={imgs.home} eyebrow="Continue your room" title="Warm minimalism" mini/>
   <Card img={imgs.trainer} eyebrow="New from brands you follow" title="Fresh rotation" mini/>
  </div></section>

  <section className="editorial"><div className="editorialWrap"><div><div className="eyebrow">04 + 05 · Editorial feed / shoppable imagery</div><h2>See a look.<br/>Shop the look.</h2><p>Campaign content becomes transactional. Products, room sets and outfits can be explored without leaving the story. Customers can swap a size, colour or individual piece and add the whole look.</p><button className="secondary" style={{borderColor:'#fff',color:'#fff'}} onClick={()=>add('Full look added to bag')}>Add the look · £128</button></div><div className="look"><img src={imgs.look}/><button className="hotspot one" aria-label="Shop jacket"></button><button className="hotspot two" aria-label="Shop trousers"></button><div className="lookCard"><small>COMPLETE THE LOOK</small><h3>Soft tailoring, three pieces</h3><div className="lookItems"><div className="swatch"></div><div className="swatch" style={{background:'#d2c8b9'}}></div><div className="swatch" style={{background:'#b9bab4'}}></div></div><button className="primary" onClick={()=>add('3 items added to bag')}>Add all 3 · £128</button></div></div></div></section>

  <section className="looks"><div className="sectionHead"><div><div className="eyebrow">06 · Contextual navigation</div><h2>Shop Home by look, not just product type.</h2><p>Keep familiar categories, then layer room, style, project and mission-based routes over the top.</p></div><button className="secondary" onClick={()=>{setDept('Home');setMenu(true)}}>Open Home menu</button></div><div className="looksGrid">
   {[['Warm Minimalism',imgs.minimal],['Modern Country',imgs.country],['Scandi',imgs.scandi],['Colour Edit',imgs.colour]].map(([t,i])=><div className="lookTile" key={t}><img src={i}/><span>{t} →</span></div>)}
  </div></section>

  <section className="feed"><div className="sectionHead"><div><div className="eyebrow">07 + 08 + 09 · Quiet UI / adaptive / motion</div><h2>A feed that changes pace.</h2><p>Content, product, video and recommendations mix together instead of repeating one rigid grid.</p></div></div><div className="feedGrid">
   <Feed cls="a" img={imgs.fashion1} title="The trench, updated" text="Editorial story → product → outfit"/>
   <Feed cls="b" img={imgs.beauty} title="5-minute skin" text="Routine-led beauty shopping"/>
   <Feed cls="c" img={imgs.mens} title="Suit builder" text="Fit + occasion + preference"/>
   <Feed cls="d" img={imgs.kids} title="School, sorted" text="One mission. Everything needed."/>
   <Feed cls="e" img={imgs.home} title="Rework this room" text="Upload a room, change the look, shop the result"/>
  </div></section>

  <section className="manifesto"><div className="manifestoInner"><div className="eyebrow">10 · Invisible intelligence</div><h2>AI should make Next feel easier, not feel like a chatbot.</h2><p>Intelligence sits behind search, recommendations, sizing, alternatives, outfit building and room planning. Customers see better outcomes rather than an extra layer of UI.</p><div className="principles">{[['01','Shopping canvas'],['02','Intent-led'],['03','Personalised'],['04','Editorial commerce'],['05','Shoppable content'],['06','Contextual nav'],['07','Quiet UI'],['08','Adaptive mobile'],['09','Useful motion'],['10','Invisible AI']].map(([n,t])=><div className="principle" key={n}><b>{n}</b>{t}</div>)}</div></div></section>

  {menu&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setMenu(false)}><div className="mega"><div className="megaTop"><div className="logo">NEXT</div><button className="iconBtn" onClick={()=>setMenu(false)} aria-label="Close"><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#cross-m-default"></use></svg></button></div><div className="megaGrid"><div className="departments">{DEPTS.map(d=><button className={dept===d?'active':''} onClick={()=>setDept(d)} key={d}>{d}</button>)}</div><div className="taxonomy">{tax.map(([head,...links])=><div className="taxCol" key={head}><h4>{head}</h4>{links.map(x=><a href="#" onClick={e=>{e.preventDefault();setMenu(false);add(`${x} selected`)}} key={x}>{x}</a>)}</div>)}</div></div></div></div>}

  {assist&&<div className="drawerWrap" onMouseDown={e=>e.target===e.currentTarget&&setAssist(false)}><aside className="drawer"><div className="megaTop"><div className="eyebrow">SMART SHOPPING</div><button className="iconBtn" onClick={()=>setAssist(false)} aria-label="Close"><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#cross-m-default"></use></svg></button></div><h2>{query||'What can I help you find?'}</h2><p style={{color:'#666',lineHeight:1.55}}>I’ve turned your request into shopping criteria and kept the normal categories underneath so you can refine anything.</p><div className="recommend"><div className="eyebrow">UNDERSTOOD</div><p><b>Occasion:</b> Wedding guest<br/><b>Style:</b> Modern, easy tailoring<br/><b>Budget:</b> Under £150<br/><b>Preference:</b> Pieces you can wear again</p><div className="chips"><span className="tag">Change occasion</span><span className="tag">Change budget</span><span className="tag">More colour</span></div></div><h3>Three strong matches</h3>{[[imgs.fashion1,'Relaxed blazer set','£78'],[imgs.work,'Soft tailored co-ord','£96'],[imgs.hero,'Modern occasion dress','£65']].map(([i,n,p])=><div className="result" key={n}><img src={i}/><div><small>BEST MATCH</small><h4>{n}</h4><div>{p}</div><p style={{fontSize:12,color:'#666'}}>Matches your occasion, budget and saved neutral palette.</p><button className="chip" onClick={()=>add(`${n} added to bag`)}>Quick add</button></div></div>)}</aside></div>}
  {toast&&<div className="bagToast">✓ {toast}</div>}
  <div className="mobileDock"><button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}><b><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#home-m-default"></use></svg></b>Home</button><button onClick={()=>setMenu(true)}><b><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#menu-m-default"></use></svg></b>Shop</button><button onClick={()=>setAssist(true)}><b><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#search-m-default"></use></svg></b>Discover</button><button onClick={()=>add('Bag opened — demo interaction')}><b><svg className="fabric-ui" width="24" height="24" aria-hidden="true" focusable="false"><use href="../../assets/fabric-legacy-icons.svg#bag-m-default"></use></svg></b>Bag</button></div>
 </div>
}
function Card({img,eyebrow,title,mini}) {return <div className={'story '+(mini?'mini':'')}><img src={img}/><div className="storyOverlay"><div className="eyebrow">{eyebrow}</div><h3>{title}</h3><span>Explore →</span></div></div>}
function Feed({cls,img,title,text}) {return <div className={'feedCard '+cls}><img src={img}/><div className="caption"><h3>{title}</h3><p>{text}</p></div></div>}
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
