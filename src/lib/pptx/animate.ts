export const styles = { School: 'wipe', Business: 'fade', Minimal: 'appear', Fun: 'fly' } as const;
export type Animation = { style: keyof typeof styles; auto: boolean; replace: boolean };

const presets = { appear: [1, 0], fade: [10, 0], wipe: [22, 8], fly: [2, 4] } as const;
const timingBlock = /<p:timing\b[^>]*?(?:\/>|>[\s\S]*?<\/p:timing>)/g;
const wrapped = /<mc:AlternateContent\b[^>]*>(?:(?!<\/mc:AlternateContent>)[\s\S])*?<\/mc:AlternateContent>/g;
export const hasAnimation = (slide: string) => /<p:timing\b[\s\S]*?presetClass=/.test(slide);

function targets(slide: string) {
  const found = new Map<string, number[] | null>(); // shape id -> paragraphs, null = whole shape
  for (const shape of slide.match(/<p:sp>[\s\S]*?<\/p:sp>/g) ?? []) {
    const id = shape.match(/<p:cNvPr\b[^>]*?\sid="(\d+)"/)?.[1];
    const type = shape.match(/<p:ph\b[^>]*?\stype="(\w+)"/)?.[1] ?? '';
    if (!id || ['dt', 'ftr', 'sldNum'].includes(type)) continue;
    const lines = (shape.match(/<a:p(?:\s[^>]*)?(?:\/>|>[\s\S]*?<\/a:p>)/g) ?? [])
      .flatMap((p, i) => (/<a:t\b[^>]*>[^<]/.test(p) ? [i] : []));
    if (lines.length) found.set(id, /title/i.test(type) ? null : lines);
  }
  return found;
}

export function setAnimation(slide: string, { style, auto, replace }: Animation, dur: number): string {
  // never remove video or audio playback, or existing animations without consent
  if (/<p:(video|audio)\b/.test(slide) || (hasAnimation(slide) && !replace)) return slide;
  const shapes = targets(slide);
  if (!shapes.size) return slide;
  const effect = styles[style];
  const [preset, subtype] = presets[effect];
  let id = 2;
  const start = (delay: number | string) => `<p:stCondLst><p:cond delay="${delay}"/></p:stCondLst>`;
  const par = (delay: number | string, inner: string) => `<p:par><p:cTn id="${++id}" fill="hold">${start(delay)}<p:childTnLst>${inner}</p:childTnLst></p:cTn></p:par>`;

  function entrance(spid: string, line: number | null) {
    const range = line === null ? '' : `<p:txEl><p:pRg st="${line}" end="${line}"/></p:txEl>`;
    const target = `<p:tgtEl><p:spTgt spid="${spid}">${range}</p:spTgt></p:tgtEl>`;
    const head = `<p:par><p:cTn id="${++id}" presetID="${preset}" presetClass="entr" presetSubtype="${subtype}" grpId="0" fill="hold" nodeType="${auto ? 'afterEffect' : 'clickEffect'}">${start(0)}<p:childTnLst>`;
    let body = `<p:set><p:cBhvr><p:cTn id="${++id}" dur="1" fill="hold">${start(0)}</p:cTn>${target}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>`;
    if (effect === 'fade' || effect === 'wipe') {
      body += `<p:animEffect transition="in" filter="${effect === 'fade' ? 'fade' : 'wipe(left)'}"><p:cBhvr><p:cTn id="${++id}" dur="${dur}"/>${target}</p:cBhvr></p:animEffect>`;
    }
    if (effect === 'fly') {
      body += `<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="${++id}" dur="${dur}" fill="hold"/>${target}<p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim>`;
    }
    return `${head}${body}</p:childTnLst></p:cTn></p:par>`;
  }

  const steps = [...shapes].flatMap(([spid, lines]) => (lines ?? [null]).map((line) => [spid, line] as const));
  let groups = '';
  if (auto) {
    const inner = steps.map(([s, l], i) => par(i * dur, entrance(s, l))).join('');
    groups = par('indefinite', inner).replace('</p:stCondLst>', '<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst>');
  } else {
    groups = steps.map(([s, l]) => par('indefinite', par(0, entrance(s, l)))).join('');
  }
  const build = [...shapes].map(([spid, lines]) => `<p:bldP spid="${spid}" grpId="0"${lines ? ' build="p"' : ''}/>`).join('');
  const nav = (tag: string, evt: string) => `<p:${tag}><p:cond evt="${evt}" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:${tag}>`;
  const timing = `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${groups}</p:childTnLst></p:cTn>${nav('prevCondLst', 'onPrev')}${nav('nextCondLst', 'onNext')}</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>${build}</p:bldLst></p:timing>`;

  const clean = slide.replace(wrapped, (b) => (b.includes('<p:timing') && !b.includes('<p:transition') ? '' : b)).replace(timingBlock, '');
  const ext = clean.match(/<p:extLst\b[^>]*>(?:(?!<p:extLst\b)[\s\S])*<\/p:extLst>\s*<\/p:sld>/);
  const at = ext ? ext.index! : clean.lastIndexOf('</p:sld>');
  return clean.slice(0, at) + timing + clean.slice(at);
}
