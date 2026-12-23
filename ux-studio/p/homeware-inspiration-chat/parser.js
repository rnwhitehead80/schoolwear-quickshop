/* Local demo only. Parse a UK shopping brief as a patch, never mutate the conversation. */
(function (root) {
  'use strict';
  const room = [
    ['living', /\b(?:living ?rooms?|sitting ?rooms?|front ?rooms?|lounge|living|snug|family room)\b/g],
    ['bedroom', /\b(?:bed ?rooms?|master suite|guest room|spare room)\b/g],
    ['dining', /\b(?:dining ?rooms?|dining areas?|dining spaces?|diner|dining(?! (?:chairs?|tables?)))\b/g],
    ['unsupported', /\b(?:kitchen|bath ?room|hallway|study|office|garden|patio|balcony|conservatory|nursery|playroom|outdoor space|utility room)\b/g]
  ];
  const style = [
    ['natural', /\b(?:neutrals?|natural|organic|scandi(?:navian)?|japandi|rustic|cosy|cozy|calm(?:er)?|soft(?:er)?|warm(?:er|th)?|earthy|beige|cream|oak|woody|wooden|country|linen|muted|less colou?rful)\b/g],
    ['modern', /\b(?:modern|contemporary|minimal(?:ism|ist)?|monochrome|industrial|sleek|black and white|clean lines?|mid century)\b/g],
    ['colourful', /\b(?:colou?r(?:s|ful)?|vibrant|bright(?:er)?|bold(?:er)?|statement|eclectic|maximal(?:ist)?|playful|patterned|pink|yellow|red|blue|orange|green|teal|rust|terracotta)\b/g],
    ['any', /\b(?:any style|no (?:style )?preference|all styles?|surprise me|open to anything|mix (?:it|things) up|whatever style)\b/g]
  ];
  const rules = [
    ['lamp', '(?:(?:floor|table|bedside|reading|desk|standing) )?(?:lamps?|lights?|lighting)'],
    ['cushion', '(?:throw |scatter )?(?:cushions?|pillows?)(?: covers?)?'],
    ['bedside table', '(?:bed ?side (?:tables?|cabinets?|units?)|night ?stands?)'],
    ['dining table', 'dining tables?'],
    ['dining chair', 'dining chairs?'],
    ['table', '(?:(?:coffee|end|side|nesting|occasional) )?tables?'],
    ['chair', '(?:arm ?chairs?|accent chairs?|easy chairs?|chairs?|recliners?)'],
    ['storage', '(?:storage(?: benches| bench| boxes| box)?|blanket box(?:es)?|ottomans?|footstools?)'],
    ['rug', '(?:area )?rugs?'],
    ['mirror', 'mirrors?'],
    ['throw', '(?:throws?|blankets?)'],
    ['vase', 'vases?'],
    ['bedding', '(?:bedding|bed linen|duvet covers?|duvet sets?|pillowcases?)'],
    ['sofa', '(?:sofas?(?! covers?)(?: beds?)?|couch(?:es)?|settees?|loveseats?)'],
    ['unsupported', '(?:curtains?|blinds?|wallpaper|wall art|paintings?|beds?|wardrobes?|dressers?|book ?cases?|desks?|stools?|shel(?:f|ves)|plants?|candles?|mattresses|mattress|towels?|carpets?|sofa covers?|dinnerware|sideboards?|tv (?:stands?|units?)|chandeliers?|duvets?|sheets?)']
  ];
  const itemPattern = new RegExp('\\b(?:' + rules.map(([,r]) => '(' + r + ')').join('|') + ')\\b', 'g');
  const numbers = '(\\d+(?:\\.\\d+)?)';
  const units = '(millimet(?:re|er)s?|mm|centimet(?:re|er)s?|cms?|met(?:re|er)s?|m|feet|foot|ft|inches|inch|in|[\'"])';
  const measure = numbers + '\\s*' + units + '?';
  const pair = new RegExp('\\b' + measure + '\\s*(?:x|×|by|\\*)\\s*' + measure + '(?![a-z0-9]|\\.\\d)', 'g');
  const single = new RegExp('\\b' + numbers + '\\s*' + units + '(?![a-z0-9])', 'g');
  const label = /\b(width|wide|depth|deep|length|long)\s*(?:of|is|[:=])?\s*(\d+(?:\.\d+)?)\b(?!\s*[a-z])/g;
  function cm(n, unit) {
    const scale = !unit ? (Number(n) <= 10 ? 100 : 1) : /^mm|^milli/.test(unit) ? .1 :
      /^m/.test(unit) ? 100 : /^f|^'/.test(unit) ? 30.48 : /^in|^"/.test(unit) ? 2.54 : 1;
    return Math.round(Number(n) * scale * 10) / 10;
  }
  function sizes(s,p) {
    const set = (field,v) => { if (v>0 && Number.isFinite(v)) p[field]=v; };
    const clear = m => ' '.repeat(m.length);
    s=s.replace(pair,(m,a,u,b,v) => {
      const infer=(n,own,other) => own || (
        (/^c/.test(other) && +n<=10 && +n%1) || (/^m(?:et|$)/.test(other) && +n>10) ? undefined : other);
      set('width',cm(a,infer(a,u,v))); set('depth',cm(b,infer(b,v,u)));
      return clear(m);
    });
    s=s.replace(single,(m,n,u,i) => {
      if (s[i-1] === '£' || (u==='in' && !/\b(?:tall|wide|deep|long|across|width|length|depth)\b/.test(s))) return m;
      const before=s.slice(0,i), after=s.slice(i+m.length);
      const dim=before.match(/\b(depth|length|width)\s*(?:of|is|[:=])?\s*$/) ||
        after.match(/^\s*(deep|depth|long|length|wide|width|across)\b/);
      set(dim && /^(?:deep|depth|length|long)$/.test(dim[1]) ? 'depth':'width',cm(n,u));
      return clear(m);
    });
    return s.replace(label,(m,k,n) => {set(/^w/.test(k)?'width':'depth',cm(n));return clear(m);});
  }
  function money(s,p) {
    const caps=/\b(?:no (?:set |fixed )?(?:budget|limit|cap)|any budget|budget(?: is)? (?:open|flexible|unlimited)|no budget limit|unlimited budget|remove (?:the |my )?(?:budget|limit|cap)|price doesn't matter)\b/;
    if(caps.test(s)) {p.budget=null;p.strict=false;}
    const sums=/(?:£\s*|\bgbp\s*)?\b(\d+(?:\.\d{1,2})?)\s*(k\b)?(?:\s*(?:pounds?|quid|gbp)\b)?/g;
    for(const m of s.matchAll(sums)) {
      const prev=s.slice(0,m.index).trimEnd(), next=s.slice(m.index+m[0].length).trimStart();
      const bound=/(?:\b(?:less than|below|under|fewer than)|(?<![<])<)\s*(?:about|around|roughly)?\s*$/;
      const context=/(?:\b(?:budget(?: of| is| to| at)?|around|about|spend(?:ing)?|max(?:imum)?|limit(?: of| is)?|cap(?: at)?|up to|no more than|at most|over|for|to|between|within|costing)|<=|≤)\s*[:=]?\s*$/;
      const suffix=/^(?:or (?:less|under)|max(?:imum)?|total|budget|all in)\b/;
      if(!/(?:£|gbp|pounds?|quid)/.test(m[0]) && !m[2] && !bound.test(prev) && !context.test(prev)
        && !suffix.test(next) && (prev || (next && !/^please[.!]?$/.test(next))))continue;
      if(!/£|gbp|pounds?|quid/.test(m[0]) && /^(?:lamps?|chairs?|rugs?|cushions?|people|photos?|seats?|seater)\b/.test(next))continue;
      const n=Number(m[1])*(m[2]?1000:1);
      if(n>0 && Number.isFinite(n)) {p.budget=Math.round(n*100)/100;p.strict=bound.test(prev);}
    }
  }
  function last(s,patterns) {
    let value, end=-1;
    for(const [key,re] of patterns)for(const m of s.matchAll(re)) {
      if(m.index+m[0].length<=end || /\b(?:not|no|avoid|except|rather than|instead of) (?:the |a |my )?$/.test(s.slice(0,m.index)))continue;
      end=m.index+m[0].length;value=key;
    }
    return value;
  }
  function categories(s,current,p) {
    const reset=/\b(?:(?:show|include|bring back|see)(?: me)? (?:everything|all(?: items| products| categories| the items|\s*$))|all categories|no exclusions|clear (?:the |my )?(?:exclusions|filters))\b/.test(s);
    if(reset){p.want=[];p.exclude=[];}
    // Negative commands persist across lists, until a new shopping verb changes their scope.
    const excluded=new Set(reset?[]:current.exclude || []), old=new Set(reset?[]:current.want || []);
    const fresh=new Set(), skip=new Set();
    let mode='want',offset=0;
    const context=/\b(leave out|don't (?:add|want|need|like|include|show|suggest|buy)|do not (?:add|want|need|like|include|show|suggest|buy)|dont (?:add|want|need|like|include|show|suggest|buy)|already (?:have|own|got|bought)|already|own|have (?:a|an|the|my)|got (?:a|an|the|my)|without|except|skip|avoid|no(?! more than| higher than| budget| limit| preference)|not(?! sure)|remove|exclude|minus|existing|instead of|rather than|(?:to )?go with my|goes with my|(?:to )?match my|around my|alongside my|next to my|near my|beside my|keeping my|keep my|lose|ditch|take out|keep(?:ing)?|hold onto|stick with|swap|change|replace|switch|different|another|drop|add|bring back|show|include|buy|want|need|like|prefer|just|only|focus on|looking for|find|get me|give me|recommend|plus|with|but|instead)\b/g;
    for(const m of s.matchAll(itemPattern)) {
      let type=rules[m.slice(1).findIndex(Boolean)][0];
      if((p.room || (/\bdining (?:tables?|chairs?)\b/.test(s)?'dining':current.room))==='dining' && /^(?:chairs?|tables?)$/.test(m[0]))type='dining '+type;
      const prefix=s.slice(offset,m.index), suffix=s.slice(m.index+m[0].length);
      if(/[.!?;]/.test(prefix) || mode==='swap' || mode==='keep')mode='want';
      for(const c of prefix.matchAll(context)) {
        const cmd=c[0];
        if(/^have /.test(cmd) && /\b(?:can|could|may|might) (?:i|we) (?:please )?$/.test(prefix.slice(0,c.index)))mode='want';
        else if(/^(?:keep(?:ing)?|stick with|hold onto)$/.test(cmd))mode='keep';
        else if(/^(?:swap|change|replace|switch|different|another)$/.test(cmd))mode='swap';
        else if(/^(?:add|bring back|show|include|buy|want|need|like|prefer|just|only|focus on|looking for|find|get me|give me|recommend|plus|with|but|instead)$/.test(cmd))mode='want';
        else mode='exclude';
      }
      if(/^\s*(?:is |are )?(?:already (?:owned|sorted|bought)|isn't needed|aren't needed|is not needed|is sorted|can go)\b/.test(suffix))mode='exclude';
      offset=m.index+m[0].length;
      if(type==='unsupported') {if(mode!=='exclude')p.intent='unsupported'; continue;}
      if(mode==='swap' || mode==='keep') {p.intent=mode;p.target=type;continue;}
      if(mode==='exclude'){skip.add(type);fresh.delete(type);}
      else {fresh.add(type);skip.delete(type);}
    }
    for(const k of skip){excluded.add(k);old.delete(k);}
    let removed=false;
    for(const k of fresh)if(excluded.delete(k))removed=true;
    if(skip.size || removed)p.exclude=[...excluded];
    if(fresh.size) {
      const merge=/\b(?:add|include|also|as well|too|plus|bring back|alongside)\b/.test(s) && !/\b(?:only|just|focus on)\b/.test(s);
      p.want=merge ? [...new Set([...old,...fresh])] : [...fresh];
    } else if(skip.size && Array.isArray(current.want) && old.size<current.want.length) p.want=[...old];
  }
  const intents=[
    ['reset', /\b(?:reset|start (?:again|over|afresh)|restart|new chat|clear (?:it all|everything|the chat)|from scratch)\b/],
    ['human', /\b(?:human|a person|real person|assistant please|advis[eo]r|customer (?:services?|care|support)|someone (?:real|else|to help)|talk to someone|speak to someone|agent|live chat|call me)\b/],
    ['back', /^(?:please )?(?:take me |go )?back(?: to (?:the |my )?(?:results|list|look|ideas|chat))?(?: please)?[.!]?$/],
    ['delivery', /\b(?:delivery|deliver(?:ed)?|shipping|arrive|collection|click (?:and|&) collect|postage)\b/],
    ['photo', /\b(?:photos?|pictures?|pics?|images?|screenshot|pinterest|upload|camera|visual search|mood ?board|saved pin|inspiration shot|match this look)\b/],
    ['space', /\b(?:measure(?:ment)?s?|dimensions?|size of (?:the |my )?room|room size|(?:my|the|this|available) space|how (?:big|wide|deep)|check (?:the )?fit|will (?:it|this|that|these|they|everything) fit|room plan)\b/],
    ['cheaper', /\b(?:cheap(?:er)?|less expensive|more affordable|for less(?! than)|spend less|save money|lower (?:the )?(?:cost|price)|too (?:much|expensive|pricey)|more budget friendly)\b/],
    ['swap', /\b(?:swap|switch it|replace (?:this|it)|other options|another option|different options|show me alternatives)\b/],
    ['help', /\b(?:stuck|not sure|no idea|guide me|help me (?:choose|decide)|what (?:can|should|do) i (?:say|do|type|ask)|what can you do|where (?:do|should) i start|show (?:me )?(?:an? )?example|how (?:does|do) (?:it|this|you) work)\b|^(?:please )?(?:can you |i need )?help(?: me)?(?: please)?[?!.]*$/]
  ];
  function parseBrief(input,current={}) {
    current=current||{};
    const p={};
    const s=String(input??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[“”]/g,'"')
      .replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/[–—-]/g,' ').replace(/\s+/g,' ').trim();
    if(!s)return p;
    const r=last(s,room),t=last(s,style);
    if(r && r!=='unsupported')p.room=r;
    if(t)p.style=t;
    money(sizes(s,p),p);
    categories(s,current,p);
    if(r==='unsupported')p.intent='unsupported';
    const intent=intents.find(([,re])=>re.test(s))?.[0];
    if(intent && (!p.intent || ['reset','human','back','delivery'].includes(intent))) {
      if(intent!=='space' || (p.width===undefined && p.depth===undefined))p.intent=intent;
      if(p.intent!=='swap' && p.intent!=='keep')delete p.target;
    }
    if(p.intent==='unsupported')delete p.target;
    return p;
  }
  root.parseBrief=parseBrief;
  if(typeof module!=='undefined' && module.exports)module.exports=parseBrief;
})(globalThis);
