/* 夫婦のタスク帳　― アプリの動き */
'use strict';

/* ▼ スプレッドシートの「ウェブアプリのURL」。デプロイしたら、ここに入れておくと、
     設定でURLを入れなくても、あいことばだけでつながります。 */
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbwc9upt5pT_4RwSqCNX8Bl39ualvRuvbZbeMjAOBzjBkViAx1kq8ovOtftnkn3wyv8-/exec';

(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [a, b, c] = String(s).split('-').map(Number); return new Date(a, b - 1, c); };
const WD = '日月火水木金土';
const NAME = { mama: 'ママ', papa: 'パパ', both: 'ふたり' };
const TIMES = ['朝', '昼', '夕方', '夜', '夜中', 'いつでも'];
const tLabel = t => t === 'いつでも' ? 'いつでも（1日のうちに）' : t;
const md = d => `${d.getMonth() + 1}月${d.getDate()}日（${WD[d.getDay()]}）`;

/* ---------- 毎日のことば（日付ごとに順番に出ます） ---------- */
const WORDS = [
  '欲しいものを増やすより、なくしたくないものを増やすことが夫婦円満の秘訣。新しく生まれる欲も大事だが、すでに満たされているものに目を向けること。感謝と思い出の積み重ねだよ。',
  '夫婦においては、相手の心を読む能力よりも、相手が心を明かしたくなる人間性を磨くことが大事。頼りにされる関係性を築いていくことが夫婦円満の秘訣。',
  '相手を成長させようとする暇があるなら、自分の成長に時間を使うこと。夫婦仲の改善の第一歩は、「他人に厳しく自分に甘い」状態になっていることに気づくこと。',
  'うまくいっていない夫婦ほど、お金の無駄遣いには敏感だが、不機嫌による時間の無駄遣いには無頓着。あなたが怒っているその時間を、誰かの笑顔を作る時間に変えてみよう。',
  '人は自分が尊敬する人の言葉には耳を傾ける。パートナーが話を聞いてくれないのなら、何度も同じことを形を変えて伝えるのではなく、リスペクトされる自分になることが唯一の解決策。',
  '結婚生活の成功とは、結婚した日の自分を羨ましく思うことではなく、結婚した日の自分に羨ましがられる今日を生きることだよ。',
  '夫婦においては、何を諦め妥協するかではなく、お互いの望みを叶えるためのアクションが重要。「人生の墓場」なんていうつまらない結婚観こそ、捨てるべき思考。',
  '夫婦において自分がどれだけ苦労しているかを競い始めると、相手が楽をすることが許せなくなる。本来、愛する人が楽になることは、自分にとっても喜ばしいはずだということを思い出そう。',
  '夫婦生活において、どれだけ愛されたかを気にするよりも、どれだけ愛することができたかを気にしよう。人生の最後に誇りたいのは、相手の生き方ではなく自分の生き方だよ。',
  '家の中に笑顔という名の太陽を置こう。太陽が花を咲かせるように、笑顔は家族の心に幸せを咲かせる。誰かが家庭を明るくしてくれるのを待たず、自分がその太陽になればいい。',
  '攻撃は最大の防御。パートナーの攻撃は自己防衛である。相手の言葉に傷つかない強さよりも、相手が傷ついていることに気づける繊細さを身につけること。'
];

/* ---------- おすすめの担当表（「1週間」で入れられます） ---------- */
const W5 = [1, 2, 3, 4, 5], ALL = [0, 1, 2, 3, 4, 5, 6], WE = [0, 6], NB = [0, 1, 2, 3, 4];
/* 上の子・下の子は、設定で入れた名前で表示されます */
const BAG = ['おしめ 5枚', 'よだれかけ 2枚', '口拭き 2枚', '肌着 1枚', '上下の洋服 1枚ずつ'];
const PRESET = [
  ['いつでも', 'papa', [1, 4], 'ゴミ出し', 'ゴミの日に合わせて曜日を直してね'],
  ['いつでも', 'papa', W5, '自分のお弁当・朝ごはん', ''],
  ['朝', 'mama', ALL, '朝ごはん（上の子）', '準備→食べさせるまで'],
  ['朝', 'mama', W5, '朝ごはん（下の子）', '準備→食べさせるまで'],
  ['朝', 'papa', WE, '朝ごはん（下の子）', '準備→食べさせるまで'],
  ['朝', 'mama', W5, '着替え（上の子）', ''],
  ['朝', 'mama', W5, '着替え（下の子）', ''],
  ['朝', 'mama', W5, '保育園の送り', ''],
  ['夕方', 'mama', W5, '保育園のお迎え', '週2回はパパにお願い中。曜日が決まったら直してね'],
  ['夕方', 'papa', W5, '30分休憩（パパ）', '帰ってきてすぐ。タイミングはふたりで決めて直してOK'],
  ['夕方', 'mama', W5, '夜ごはんの準備', ''],
  ['夕方', 'papa', WE, '夜ごはんの準備', ''],
  ['夜', 'mama', ALL, '夜ごはん（上の子）', '食べさせるまで'],
  ['夜', 'mama', W5, '夜ごはん（下の子）', '食べさせるまで'],
  ['夜', 'papa', WE, '夜ごはん（下の子）', '食べさせるまで'],
  ['夜', 'mama', ALL, '30分休憩（ママ）', '夜ごはんのあと。タイミングはふたりで決めて直してOK'],
  ['夜', 'papa', ALL, 'お風呂（上の子）', '入れる→拭く→保湿→着替え→布団代わりの上着を1枚着せる→脱いだ服を洗濯機へ'],
  ['夜', 'papa', ALL, 'お風呂（下の子）', '入れる→拭く→保湿→着替え→布団代わりの上着を2枚、確実に着せる→脱いだ服を洗濯機へ'],
  ['夜', 'papa', ALL, 'お風呂掃除', ''],
  ['夜', 'papa', ALL, '夜ごはんの片付け・食器洗い', ''],
  ['いつでも', 'papa', ALL, '洗濯（自分の作業着）', '回す→干す→たたむ→しまう'],
  ['いつでも', 'papa', ALL, '洗濯（子どもたちの服）', '回す→干す→たたむ→しまう'],
  ['夜', 'papa', NB, '保育園の準備（上の子）', '前の晩にカバンに入れておく', BAG],
  ['夜', 'papa', NB, '保育園の準備（下の子）', '前の晩にカバンに入れておく', [...BAG, 'ミルク180 を2本', '紙の記入・ミルクのサイン']],
  ['夜', 'mama', NB, '保育園の連絡帳', ''],
  ['夜', 'mama', [0, 1, 3, 5], '寝かしつけ', ''],
  ['夜', 'papa', [2, 4, 6], '寝かしつけ', ''],
  ['夜', 'mama', ALL, '寝る前の片付け・ベッドを整える', '整えたあとは、大人もくずさない'],
  ['夜中', 'mama', NB, '夜中のミルク・オムツ', '次の日が現場仕事の夜はママ'],
  ['夜中', 'papa', [5, 6], '夜中のミルク・オムツ', '次の日が休みの夜はパパ'],
  ['いつでも', 'papa', WE, '下の子のお世話（休日）', '休みの日は、下の子はパパ・上の子はママ、の分け方でもOK'],
  ['いつでも', 'mama', WE, '上の子のお世話（休日）', '休みの日は、下の子はパパ・上の子はママ、の分け方でもOK'],
  ['いつでも', 'both', ALL, '掃除機（床）', '要相談：毎日かけたい。担当はふたりで決めて直してね'],
  ['いつでも', 'both', [1, 3, 5, 0], '床の拭き掃除', '要相談：2日に1回くらいしたい'],
  ['いつでも', 'both', [6], 'ベッドの布団を洗う', '要相談：頻度と担当はふたりで決めてね'],
  ['いつでも', 'both', [], '窓拭き（全部の窓）', '要相談：月1回（毎月1日に出ます）', null, 1],
  ['昼', 'mama', [6], 'ママの1人時間（半日）', 'この間はパパが子どもたちを見る'],
  ['昼', 'papa', [0], 'パパの1人時間（半日）', 'この間はママが子どもたちを見る'],
  ['いつでも', 'both', [0], '買い出し', ''],
  ['いつでも', 'papa', [0], '作り置き', ''],
  ['いつでも', 'mama', [0], 'シーツ交換', ''],
  ['夜', 'both', [0], '来週の担当をふたりで決める', 'このアプリの「1週間」で決めて、それ以上は増やさない']
];

/* ---------- 休憩のことば ---------- */
const PRESS = ['ここで止まれたあなたは、えらい。30分は自分のためだけの時間です。横になって、ゆっくり息をして。', 'イライラするのは、それだけ頑張ってきたから。今は何もしなくて大丈夫。', '今は答えを出さなくていい。体を休めることが、いちばんの近道です。'];
const OTHER = ['{X}は今、休憩中です。30分は子どもたちを見て、ドアはノックしないでね。あなたも、よく頑張っています。', '今は話し合いはお休み。子どもたちと楽しく過ごしてね。戻ってきたら、やさしく迎えてあげよう。'];
const ENDP = ['おつかれさま。よく頑張っていますね。{Y}も余裕がなかったのかもしれない。イライラする気持ちも分かるけど、幸せな方に目を向けてみよう。よし、ドアを開けてスタート！', '30分、よく休めました。完璧じゃなくて大丈夫。リストにあることだけで十分。よし、元気にスタート！'];
const ENDO = ['休憩がおわります。戻ってきたら、まず「おかえり」「ありがとう」の一言から。ふたりとも、よく頑張っています。'];
const pick = (a, seed) => a[Math.abs(Math.floor(seed)) % a.length];

/* ---------- 振り返りの項目 ---------- */
const RV = [
  ['list', '担当表を毎日見られた'],
  ['whole', '担当は最後まで丸ごとできた'],
  ['fight', '喧嘩しても担当を止めなかった'],
  ['time', '決めた時間を守れた・遅れる時は連絡できた'],
  ['milk', '夜中のミルクを交代できた'],
  ['alone', 'お互いに1人時間をとれた'],
  ['report', '毎日の報連相を送れた'],
  ['break', '「一回時間置こう」を使えた・休憩中は邪魔しなかった'],
  ['words', 'NGワード（人として・普通は・可哀想 など）を使わなかった'],
  ['thanks', 'ありがとうを言い合えた'],
  ['drink', '飲み会のルール（共有・0時まで・次の日はパパが担当）を守れた'],
  ['things', '物に当たらなかった']
];
const OPTS = [[2, 'できた'], [1, 'まあまあ'], [0, 'できなかった']];

/* ================= 保存（このスマホ＋ふたりのスプレッドシート） ================= */
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
};
const jget = k => { try { return JSON.parse(ls.get(k)); } catch (e) { return null; } };
const ST = {
  docs: jget('fufu-docs') || {},
  out: jget('fufu-out') || [],
  since: Number(ls.get('fufu-since')) || 0,
  last: Number(ls.get('fufu-last')) || 0,
  ok: null, err: '', busy: false, syncing: false
};
const cfg = () => ({ url: (ls.get('fufu-url') || SHEET_URL || '').trim(), key: (ls.get('fufu-key') || '').trim() });
const validUrl = u => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u);
const connected = () => { const c = cfg(); return validUrl(c.url) && !!c.key; };
const K = (c, i) => c + '/' + i;
function persist() {
  ls.set('fufu-docs', JSON.stringify(ST.docs));
  ls.set('fufu-out', JSON.stringify(ST.out));
  ls.set('fufu-since', String(ST.since));
  ls.set('fufu-last', String(ST.last));
}
function list(col) {
  const p = col + '/', r = [];
  for (const k in ST.docs) if (k.startsWith(p)) { const v = ST.docs[k]; if (!v.x && v.d) r.push({ ...v.d, id: k.slice(p.length) }); }
  return r;
}
function getDoc(col, id) { const v = ST.docs[K(col, id)]; return v && !v.x ? v.d : null; }
function write(col, id, data, isDel) {
  ST.docs[K(col, id)] = isDel ? { x: 1, u: Date.now(), p: 1 } : { d: data, u: Date.now(), p: 1 };
  ST.out.push(isDel ? { col, id, del: 1 } : { col, id, data });
  persist(); changed(); flush();
}
const put = (c, i, d) => write(c, i, d, false);
const del = (c, i) => write(c, i, null, true);
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

async function call(body) {
  const c = cfg();
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(c.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ key: c.key, ...body }), signal: ctl.signal });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'error');
    return j;
  } finally { clearTimeout(t); }
}
async function flush() {
  if (!connected() || ST.busy || !ST.out.length) return;
  ST.busy = true;
  try {
    while (ST.out.length) {
      const batch = ST.out.slice(0, 50);
      const j = await call({ op: 'write', ops: batch });
      ST.out.splice(0, batch.length);
      batch.forEach(o => { const v = ST.docs[K(o.col, o.id)]; if (v) v.sv = Number(j.now) || 0; });
      persist();
    }
    const pend = new Set(ST.out.map(o => K(o.col, o.id)));
    for (const k in ST.docs) if (ST.docs[k].p && !pend.has(k)) delete ST.docs[k].p;
    ST.ok = true; ST.err = ''; persist();
  } catch (e) {
    ST.ok = false; ST.err = errText(e);
  } finally { ST.busy = false; }
  renderStatus();
  sync();
}
async function sync() {
  if (!connected() || ST.syncing) return;
  ST.syncing = true;
  try {
    const j = await call({ op: 'sync', since: Math.max(0, ST.since - 5000) });
    const pend = new Set(ST.out.map(o => K(o.col, o.id)));
    let n = 0;
    for (const r of (j.rows || [])) {
      const k = K(r.c, r.i);
      if (pend.has(k)) continue;
      const cur = ST.docs[k];
      if (cur && cur.sv && r.u < cur.sv) continue;
      if (cur && !cur.p && cur.u === r.u && !!cur.x === !!r.x) continue;
      let d = null;
      try { d = r.j ? JSON.parse(r.j) : null; } catch (e) { }
      ST.docs[k] = r.x ? { x: 1, u: r.u } : { d, u: r.u };
      n++;
    }
    ST.since = Number(j.now) || ST.since; ST.last = Date.now(); ST.ok = true; ST.err = '';
    persist();
    if (n) changed(); else renderStatus();
  } catch (e) {
    ST.ok = false; ST.err = errText(e); renderStatus();
  } finally { ST.syncing = false; }
}
const errText = e => (e && e.name === 'AbortError') ? '時間がかかりすぎました' : String((e && e.message) || e || 'error');

/* ================= 画面 ================= */
let me = ls.get('fufu-me');
const S = { tpl: [], checks: {}, extra: [], brk: null, reports: [], reviews: {}, words: [], kids: {} };
let weekOff = 0, monthOff = 0, wMode = 'week', filt = 'all', editId = null, arm = null, audio = null, chimedFor = null;
const today = () => ymd(new Date());
const other = () => me === 'mama' ? 'papa' : 'mama';
let vMonth = (() => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; })();
let vDraft = { answers: {}, dirty: false, loadedFor: null };

function refresh() {
  S.tpl = list('tpl');
  S.checks = {}; list('checks').forEach(c => { S.checks[c.id] = c; });
  S.extra = list('extra');
  S.brk = getDoc('state', 'brk');
  S.reports = list('reports').sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 30);
  S.reviews = {}; list('reviews').forEach(r => { S.reviews[r.id] = r; });
  S.words = list('words').sort((a, b) => (a.at || 0) - (b.at || 0));
  S.kids = getDoc('settings', 'kids') || {};
}
const nm = t => String(t || '').replace(/上の子/g, S.kids.older || '上の子').replace(/下の子/g, S.kids.younger || '下の子');
function changed() { refresh(); render(); }

/* --- 上の帯 --- */
function renderHead() {
  const d = new Date();
  $('hDate').textContent = md(d) + ' のことば';
  const all = [...WORDS, ...S.words.map(w => w.text).filter(Boolean)];
  $('hWord').textContent = all[(d.getDate() - 1) % all.length];
  $('meBtn').textContent = 'わたし：' + (me ? NAME[me] : '未設定');
  $('rPLabel').textContent = (me ? NAME[other()] : 'あいて') + 'のいいところ（3つ）';
  $('conn').classList.toggle('on', !connected());
}

/* --- きょう --- */
function tasksFor(ds) {
  const wd = parse(ds).getDay();
  const dn = parse(ds).getDate();
  const t = S.tpl.filter(x => (x.dom ? Number(x.dom) === dn : Array.isArray(x.days) && x.days.includes(wd))).map(x => {
    const c = S.checks[ds + '_' + x.id];
    const items = Array.isArray(x.items) ? x.items : [];
    return { key: 't:' + x.id, kind: 't', id: x.id, title: x.title, who: x.who, time: x.time || '朝', steps: x.steps || '', items, ist: (c && c.items) || {}, order: x.order ?? 0, done: !!c && c.done !== false, by: c && c.by };
  });
  const e = S.extra.filter(x => x.date === ds).map(x => ({ key: 'e:' + x.id, kind: 'e', id: x.id, title: x.title, who: x.who, time: x.time || '夜', steps: x.steps || '', items: [], ist: {}, order: 999, done: !!x.done, by: x.by }));
  return [...t, ...e].sort((a, b) => TIMES.indexOf(a.time) - TIMES.indexOf(b.time) || a.order - b.order);
}
const whoTag = w => `<span class="who ${esc(NAME[w] ? w : 'both')}">${esc(NAME[w] || 'ふたり')}</span>`;
const daysOf = x => x.dom ? `毎月${x.dom}日` : daysText(x.days);
const daysText = d => (d || []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(i => WD[i] || '').join('');
function renderToday() {
  const ds = today(), all = tasksFor(ds);
  const cnt = w => { const l = all.filter(t => t.who === w); return [l.filter(t => t.done).length, l.length]; };
  $('prog').innerHTML = ['mama', 'papa', 'both'].map(w => { const [a, b] = cnt(w); return `<div><span>${NAME[w]}</span><b>${a}/${b}</b><div class="bar"><i style="width:${b ? Math.round(a / b * 100) : 0}%"></i></div></div>`; }).join('');
  let l = all;
  if (filt === 'mine' && me) l = all.filter(t => t.who === me || t.who === 'both');
  if (filt === 'other' && me) l = all.filter(t => t.who === other() || t.who === 'both');
  if (!S.tpl.length && !all.length) {
    $('todayList').innerHTML = `<div class="card"><b>まだ担当表がありません。</b><p class="small">「1週間」のタブで、おすすめの担当表を入れるか、自分たちで作ってください。</p><a class="btn" href="#week">担当表をつくる</a></div>`;
    return;
  }
  $('todayList').innerHTML = TIMES.map(tm => {
    const g = l.filter(t => t.time === tm);
    if (!g.length) return '';
    return `<p class="band">${tLabel(tm)}</p><ul class="tasks">${g.map(t => `<li class="task${t.done ? ' done' : ''}"><button class="chk" type="button" data-k="${esc(t.key)}" aria-pressed="${t.done}" aria-label="${esc(nm(t.title))}を${t.done ? '未完了に戻す' : '完了にする'}">✓</button><div><div class="tt">${whoTag(t.who)}${esc(nm(t.title))}</div>${t.steps ? `<div class="st">${esc(nm(t.steps))}</div>` : ''}${t.items.length ? `<div class="items">${t.items.map((it, i) => `<button type="button" class="it" data-i="${esc(t.id)}|${i}" aria-pressed="${!!t.ist[i] || t.done}">${esc(nm(it))}</button>`).join('')}</div>` : ''}${t.done && t.by ? `<div class="st">${esc(NAME[t.by] || '')}がチェック</div>` : ''}</div></li>`).join('')}</ul>`;
  }).join('') || '<p class="note">この担当のやることは、今日はありません。</p>';
}
function toggle(key) {
  const ds = today(), k = key.slice(0, 1), id = key.slice(2);
  if (k === 't') {
    const cid = ds + '_' + id, c = S.checks[cid], x = S.tpl.find(t => t.id === id);
    if (c && c.done !== false) del('checks', cid);
    else { const items = {}; ((x && x.items) || []).forEach((_, i) => { items[i] = true; }); put('checks', cid, { date: ds, tpl: id, by: me || '', at: Date.now(), done: true, items }); }
  } else {
    const x = S.extra.find(e => e.id === id);
    if (x) { const { id: _, ...rest } = x; put('extra', id, { ...rest, done: !x.done, by: me || '' }); }
  }
}
function toggleItem(id, idx) {
  const ds = today(), cid = ds + '_' + id, x = S.tpl.find(t => t.id === id);
  if (!x || !Array.isArray(x.items)) return;
  const c = S.checks[cid], items = { ...((c && c.items) || {}) };
  if (c && c.done !== false && !c.items) x.items.forEach((_, i) => { items[i] = true; });
  items[idx] = !items[idx];
  const allDone = x.items.every((_, i) => items[i]);
  put('checks', cid, { date: ds, tpl: id, by: me || '', at: Date.now(), done: allDone, items });
}

/* --- 1週間・1か月・一覧表 --- */
function monday(off) { const d = new Date(); d.setHours(0, 0, 0, 0); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w + off * 7); return d; }
const dayLine = t => `<li class="${t.done ? 'd' : ''}">${whoTag(t.who)}${esc(tLabel(t.time))}　${esc(nm(t.title))}</li>`;
function renderWeek() {
  document.querySelectorAll('#wMode .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.m === wMode));
  $('wNav').hidden = wMode === 'table';
  const td = today();
  if (wMode === 'week') {
    const m = monday(weekOff), days = [...Array(7)].map((_, i) => { const d = new Date(m); d.setDate(m.getDate() + i); return d; });
    $('wLabel').textContent = `${m.getMonth() + 1}/${m.getDate()} 〜 ${days[6].getMonth() + 1}/${days[6].getDate()}`;
    $('weekList').innerHTML = days.map(d => {
      const ds = ymd(d), l = tasksFor(ds), by = w => l.filter(t => t.who === w).length;
      return `<div class="day${ds === td ? ' today' : ''}"><h4><span>${md(d)}</span><span class="small">ママ${by('mama')}・パパ${by('papa')}・ふたり${by('both')}</span></h4><ul>${l.map(dayLine).join('') || '<li class="small">なし</li>'}</ul></div>`;
    }).join('');
  } else if (wMode === 'month') {
    const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + monthOff);
    const y = base.getFullYear(), mo = base.getMonth(), n = new Date(y, mo + 1, 0).getDate();
    $('wLabel').textContent = `${y}年${mo + 1}月`;
    $('weekList').innerHTML = [...Array(n)].map((_, i) => {
      const d = new Date(y, mo, i + 1), ds = ymd(d), l = tasksFor(ds);
      const col = w => { const g = l.filter(t => t.who === w); return `<div><b>${NAME[w]}（${g.length}）</b><ul>${g.map(t => `<li class="${t.done ? 'd' : ''}">${esc(tLabel(t.time))}　${esc(nm(t.title))}</li>`).join('') || '<li class="small">なし</li>'}</ul></div>`; };
      const by = w => l.filter(t => t.who === w).length;
      return `<details class="day mday${ds === td ? ' today' : ''}"${ds === td ? ' open' : ''}><summary><span>${md(d)}</span><span class="small">ママ${by('mama')}・パパ${by('papa')}・ふたり${by('both')}</span></summary><div class="cols">${col('mama')}${col('papa')}${col('both')}</div></details>`;
    }).join('');
  } else {
    const sorted = [...S.tpl].sort((a, b) => TIMES.indexOf(a.time) - TIMES.indexOf(b.time) || (a.order ?? 0) - (b.order ?? 0));
    $('weekList').innerHTML = sorted.length ? `<div class="scroll"><table class="stack"><thead><tr><th>やること</th><th>担当</th><th>いつ</th><th>曜日</th><th>ここまでやったら完了</th></tr></thead><tbody>${sorted.map(x => `<tr><td data-l="やること"><b>${esc(nm(x.title))}</b></td><td data-l="担当">${whoTag(x.who)}</td><td data-l="いつ">${esc(tLabel(x.time))}</td><td data-l="曜日">${esc(daysOf(x))}</td><td data-l="完了の基準">${esc(nm(x.steps))}${Array.isArray(x.items) && x.items.length ? `<br>${esc(x.items.map(nm).join('・'))}` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small">担当表はまだ空です。</p>';
  }
  const ready = !connected() || ST.last > 0;
  $('presetBox').innerHTML = !ready ? '' : !S.tpl.length
    ? `<div class="card"><b>おすすめの担当表を入れますか？</b><p class="small">これまでの話し合いをもとにした、たたき台です。入れたあとで自由に直せます。</p><button class="btn" id="preset" type="button">おすすめを入れる</button></div>`
    : `<details><summary>新しいおすすめの担当表に入れ替える</summary><div class="card"><p class="small">今の担当表を全部消して、最新のおすすめに入れ替えます。今日までのチェックは残ります。</p><button class="btn ghost" id="presetRe" type="button">${arm === 'preset' ? '本当に入れ替える' : '入れ替える'}</button></div></details>`;
  const sorted = [...S.tpl].sort((a, b) => TIMES.indexOf(a.time) - TIMES.indexOf(b.time) || (a.order ?? 0) - (b.order ?? 0));
  $('tplList').innerHTML = sorted.length ? sorted.map(x => `<div class="tpl"><div class="grow"><div class="tt">${whoTag(x.who)}${esc(nm(x.title))}</div><div class="st">${esc(tLabel(x.time))}・${esc(daysOf(x))}${x.steps ? '・' + esc(nm(x.steps)) : ''}</div></div><button class="sm" type="button" data-edit="${esc(x.id)}">直す</button><button class="sm warn" type="button" data-del="${esc(x.id)}">${arm === x.id ? '本当に消す' : '消す'}</button></div>`).join('') : '<p class="small">担当表はまだ空です。</p>';
}
function addPreset() {
  PRESET.forEach(([time, who, days, title, steps, items, dom], i) => {
    const id = newId() + i, data = { time, who, days, title, steps, order: i };
    if (items) data.items = items;
    if (dom) data.dom = dom;
    ST.docs[K('tpl', id)] = { d: data, u: Date.now(), p: 1 }; ST.out.push({ col: 'tpl', id, data });
  });
}
function dayBoxes(sel) { $('tDays').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<label><input type="checkbox" value="${i}"${sel.includes(i) ? ' checked' : ''}>${WD[i]}</label>`).join(''); }
function resetTplForm() { editId = null; $('tTitle').value = ''; $('tSteps').value = ''; $('tItems').value = ''; $('tWho').value = 'papa'; $('tTime').value = '夜'; dayBoxes(ALL); $('tSave').textContent = '追加する'; $('tCancel').hidden = true; }

/* --- 休憩 --- */
function remain() { const b = S.brk; if (!b || !b.active) return null; return b.start + b.mins * 60000 - Date.now(); }
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
function renderBreak() {
  const b = S.brk, r = remain();
  if (r === null) {
    $('brkBox').innerHTML = `<div class="card"><label for="bMins">休憩する時間</label><select id="bMins"><option value="15">15分</option><option value="30" selected>30分</option><option value="45">45分</option><option value="60">60分</option></select><div class="btns"><button class="btn big" id="bStart" type="button">一回時間置こう</button></div><p class="small">押すと、相手のアプリにも「休憩中」と出ます（15秒くらいかかります）。画面は開いたままにしておくと、終わった時に音が鳴ります。</p></div>`;
    return;
  }
  const mine = b.by === me, X = NAME[b.by] || '', Y = NAME[b.by === 'mama' ? 'papa' : 'mama'];
  if (r > 0) {
    const pct = r / (b.mins * 60000), C = 2 * Math.PI * 90;
    const msg = (mine ? pick(PRESS, b.start / 1000) : pick(OTHER, b.start / 1000)).replace('{X}', X);
    $('brkBox').innerHTML = `<div class="timer"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="var(--line)" stroke-width="14"/><circle id="bRing" cx="100" cy="100" r="90" fill="none" stroke="var(--acc)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 100 100)"/><text x="100" y="96" text-anchor="middle" font-size="16" fill="currentColor">${esc(X)}が休憩中</text><text id="bTime" x="100" y="132" text-anchor="middle" font-size="40" font-weight="700" fill="currentColor">${mmss(r)}</text></svg></div><div class="msg">${esc(msg)}</div><div class="btns"><button class="btn ghost" id="bEnd" type="button">早めに終わる</button></div>`;
  } else {
    const msg = (mine ? pick(ENDP, b.start / 1000) : pick(ENDO, b.start / 1000)).replace('{Y}', Y);
    $('brkBox').innerHTML = `<div class="msg">${esc(msg)}</div><div class="btns"><button class="btn big" id="bEnd" type="button">${mine ? 'ドアを開けてスタート' : 'おかえり、で迎える'}</button></div>`;
  }
}
let lastPhase = null;
function tick() {
  const b = S.brk, r = remain(), bn = $('banner');
  const phase = r === null ? 'none' : r > 0 ? 'run' : 'end';
  if (phase !== lastPhase) { lastPhase = phase; if (cur() === 'break') renderBreak(); }
  if (r === null) { bn.classList.remove('on'); return; }
  const X = NAME[b.by] || '';
  bn.textContent = r > 0 ? (b.by === me ? `休憩中　残り ${mmss(r)}　ゆっくり休んでね` : `${X}が休憩中　残り ${mmss(r)}　子どもたちを見て、ドアはノックしないでね`) : (b.by === me ? '休憩おわり。よし、スタート！' : `${X}の休憩がおわりました`);
  bn.classList.add('on');
  const t = $('bTime');
  if (t && r > 0) { t.textContent = mmss(r); const ring = $('bRing'); if (ring) { const C = 2 * Math.PI * 90; ring.setAttribute('stroke-dashoffset', C * (1 - r / (b.mins * 60000))); } }
  if (r <= 0 && chimedFor !== b.start) { chimedFor = b.start; if (b.by === me && Date.now() - (b.start + b.mins * 60000) < 60000) chime(); }
}
function chime() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), s = t + i * 0.35;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.25, s + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, s + 1.2);
      o.connect(g); g.connect(audio.destination); o.start(s); o.stop(s + 1.3);
    });
  } catch (e) { }
  try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e) { }
}

/* --- 報連相 --- */
const RF = ['rPlan', 'rAsk', 'rT1', 'rT2', 'rT3', 'rP1', 'rP2', 'rP3', 'rS1', 'rS2', 'rS3'];
function reportData() {
  const g = id => $(id).value.trim();
  return { plan: g('rPlan'), ask: g('rAsk'), thanks: ['rT1', 'rT2', 'rT3'].map(g).filter(Boolean), praise: ['rP1', 'rP2', 'rP3'].map(g).filter(Boolean), self: ['rS1', 'rS2', 'rS3'].map(g).filter(Boolean) };
}
function reportText(r, from, date) {
  const o = NAME[from === 'mama' ? 'papa' : 'mama'];
  const sec = (h, v) => v && v.length ? `■${h}\n${Array.isArray(v) ? v.map(x => '・' + x).join('\n') : v}\n` : '';
  return `【今日の報連相】${NAME[from] || ''}より ${md(date)}\n\n` + (sec('明日の予定', r.plan) || '■明日の予定\n特になし\n') + (sec('お願いしたいこと', r.ask) || '■お願いしたいこと\n特になし\n') + sec('ありがとう', r.thanks) + sec(o + 'のいいところ', r.praise) + sec('自分をほめる', r.self) + '\nいつもありがとう。';
}
function updLine() { $('rLine').href = 'https://line.me/R/share?text=' + encodeURIComponent(reportText(reportData(), me, new Date())); }
const hasAny = r => r.plan || r.ask || r.thanks.length || r.praise.length || r.self.length;
function renderReports() {
  $('rHist').innerHTML = S.reports.length ? S.reports.map(r => {
    const d = r.date ? parse(r.date) : new Date(r.at || 0), o = NAME[r.from === 'mama' ? 'papa' : 'mama'];
    const li = a => (Array.isArray(a) ? a : []).map(x => `<li>${esc(x)}</li>`).join('');
    return `<div class="card"><h4>${whoTag(r.from)}${esc(md(d))}</h4>${r.plan ? `<div class="k">明日の予定</div><div>${esc(r.plan)}</div>` : ''}${r.ask ? `<div class="k">お願いしたいこと</div><div>${esc(r.ask)}</div>` : ''}${(r.thanks || []).length ? `<div class="k">ありがとう</div><ul>${li(r.thanks)}</ul>` : ''}${(r.praise || []).length ? `<div class="k">${esc(o)}のいいところ</div><ul>${li(r.praise)}</ul>` : ''}${(r.self || []).length ? `<div class="k">自分をほめる</div><ul>${li(r.self)}</ul>` : ''}</div>`;
  }).join('') : '<p class="note">まだありません。今夜、1回目を書いてみよう。</p>';
}

/* --- 振り返り --- */
function next15() { const d = new Date(); d.setHours(0, 0, 0, 0); let n = new Date(d.getFullYear(), d.getMonth(), 15); if (d > n) n = new Date(d.getFullYear(), d.getMonth() + 1, 15); return n; }
const score = a => { const v = RV.map(([k]) => a && a[k]).filter(x => x !== undefined && x !== null); return v.length ? Math.round(v.reduce((s, x) => s + Number(x), 0) / (v.length * 2) * 100) : null; };
function renderReview() {
  const n = next15(), t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const diff = Math.round((n - t0) / 864e5);
  $('vNext').textContent = `次の振り返り：${md(n)}　ふたりで食事${diff === 0 ? '（今日！）' : `（あと${diff}日）`}`;
  const [y, m] = vMonth.split('-').map(Number); $('vLabel').textContent = `${y}年${m}月`;
  const saved = S.reviews[vMonth];
  if (vDraft.loadedFor !== vMonth || (!vDraft.dirty && saved)) {
    vDraft = { answers: { ...((saved && saved.answers) || {}) }, dirty: false, loadedFor: vMonth };
    $('vGood').value = (saved && saved.good) || ''; $('vChange').value = (saved && saved.change) || '';
  }
  $('vItems').innerHTML = RV.map(([k, q]) => `<div class="rv"><div class="q">${esc(q)}</div><div class="opt">${OPTS.map(([v, l]) => `<button type="button" data-rv="${k}" data-val="${v}" aria-pressed="${vDraft.answers[k] === v}">${l}</button>`).join('')}</div></div>`).join('');
  const ms = Object.keys(S.reviews).sort().reverse();
  $('vPast').innerHTML = ms.length ? ms.map(k => { const s = score(S.reviews[k].answers); const [yy, mm] = k.split('-'); return `<div><span>${esc(yy)}年${Number(mm)}月</span><div class="bar"><i style="width:${s ?? 0}%"></i></div><b>${s === null ? '-' : s + '%'}</b></div>`; }).join('') : '<p class="small">まだありません。</p>';
  const last2 = ms.slice(0, 2).map(k => score(S.reviews[k].answers));
  $('vAlert').innerHTML = last2.length === 2 && last2.every(s => s !== null && s < 50) ? '<div class="alert">2か月続けて、うまく回らなかったみたい。約束どおり、第三者（カウンセラーなど）に相談しよう。</div>' : '';
}

/* --- ことば --- */
function renderWords() { $('wList').innerHTML = S.words.length ? '<p class="small" style="margin-top:14px">足したことば</p>' + S.words.map(w => `<div class="tpl"><div class="grow small">${esc(w.text)}</div><button class="sm warn" type="button" data-wdel="${esc(w.id)}">${arm === 'w' + w.id ? '本当に消す' : '消す'}</button></div>`).join('') : ''; }

/* --- 設定 --- */
function renderSettings() {
  document.querySelectorAll('[data-setme]').forEach(b => b.setAttribute('aria-pressed', b.dataset.setme === me));
  const c = cfg();
  if (document.activeElement !== $('sUrl') && !$('sUrl').value) $('sUrl').value = c.url;
  if (document.activeElement !== $('sKey') && !$('sKey').value) $('sKey').value = c.key;
  if (document.activeElement !== $('kOlder')) $('kOlder').value = S.kids.older || '';
  if (document.activeElement !== $('kYounger')) $('kYounger').value = S.kids.younger || '';
  renderStatus();
}
function renderStatus() {
  const s = $('sStatus'); if (!s) return;
  const tm = ST.last ? new Date(ST.last) : null;
  const when = tm ? `${pad(tm.getHours())}:${pad(tm.getMinutes())}` : '';
  if (!connected()) s.innerHTML = '<span class="ng">まだつながっていません。</span>';
  else if (ST.ok === false) s.innerHTML = `<span class="ng">つながりませんでした（${esc(ST.err)}）。</span>${ST.out.length ? `送れていない変更が${ST.out.length}件あります。電波のいい所で開くと送られます。` : ''}`;
  else s.innerHTML = `<span class="ok">つながっています。</span>${when ? `最後に最新にした時間：${when}` : ''}${ST.out.length ? `（送信待ち${ST.out.length}件）` : ''}`;
  $('conn').classList.toggle('on', !connected());
}

/* --- 画面の切りかえ --- */
const VIEWS = ['today', 'break', 'report', 'week', 'review', 'settings'];
const cur = () => { const h = location.hash.slice(1); return VIEWS.includes(h) ? h : 'today'; };
function show() {
  const v = cur();
  document.querySelectorAll('section[data-v]').forEach(s => s.classList.toggle('on', s.dataset.v === v));
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.n === v));
  lastPhase = null;
  render();
  window.scrollTo(0, 0);
}
function render() {
  renderHead();
  const v = cur();
  if (v === 'today') { renderToday(); renderWords(); }
  if (v === 'week') renderWeek();
  if (v === 'break') renderBreak();
  if (v === 'report') { renderReports(); updLine(); }
  if (v === 'review') renderReview();
  if (v === 'settings') renderSettings();
  tick();
}
function openWho() { $('who').classList.add('on'); }
function setMe(v) { me = v; ls.set('fufu-me', me); $('who').classList.remove('on'); render(); }

/* --- 操作 --- */
addEventListener('hashchange', show);
$('meBtn').addEventListener('click', openWho);
$('who').addEventListener('click', e => { const b = e.target.closest('[data-me]'); if (b) setMe(b.dataset.me); });
$('v-settings').addEventListener('click', e => { const b = e.target.closest('[data-setme]'); if (b) setMe(b.dataset.setme); });
$('filt').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filt = b.dataset.f; document.querySelectorAll('#filt .chip').forEach(c => c.setAttribute('aria-pressed', c === b)); renderToday(); });
$('todayList').addEventListener('click', e => { const it = e.target.closest('[data-i]'); if (it) { const [id, i] = it.dataset.i.split('|'); toggleItem(id, Number(i)); return; } const b = e.target.closest('[data-k]'); if (b) toggle(b.dataset.k); });
$('wMode').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; wMode = b.dataset.m; renderWeek(); });
$('kSave').addEventListener('click', () => { put('settings', 'kids', { older: $('kOlder').value.trim(), younger: $('kYounger').value.trim() }); $('kStatus').textContent = '保存しました。'; });
$('xAdd').addEventListener('click', () => { const t = $('xTitle').value.trim(); if (!t) return; put('extra', newId(), { date: today(), title: t, who: $('xWho').value, time: $('xTime').value, steps: '', done: false, at: Date.now() }); $('xTitle').value = ''; });
$('wAdd').addEventListener('click', () => { const t = $('wText').value.trim(); if (!t) return; put('words', newId(), { text: t, at: Date.now() }); $('wText').value = ''; });
$('wList').addEventListener('click', e => { const b = e.target.closest('[data-wdel]'); if (!b) return; const id = b.dataset.wdel; if (arm !== 'w' + id) { arm = 'w' + id; renderWords(); return; } arm = null; del('words', id); });
$('wPrev').addEventListener('click', () => { if (wMode === 'month') monthOff--; else weekOff--; renderWeek(); });
$('wNext').addEventListener('click', () => { if (wMode === 'month') monthOff++; else weekOff++; renderWeek(); });
$('presetBox').addEventListener('click', e => {
  if (e.target.closest('#preset')) { addPreset(); persist(); changed(); flush(); return; }
  if (e.target.closest('#presetRe')) {
    if (arm !== 'preset') { arm = 'preset'; renderWeek(); return; }
    arm = null;
    S.tpl.forEach(x => { ST.docs[K('tpl', x.id)] = { x: 1, u: Date.now(), p: 1 }; ST.out.push({ col: 'tpl', id: x.id, del: 1 }); });
    addPreset(); persist(); changed(); flush();
  }
});
$('tplList').addEventListener('click', e => {
  const ed = e.target.closest('[data-edit]'), de = e.target.closest('[data-del]');
  if (ed) {
    const x = S.tpl.find(t => t.id === ed.dataset.edit); if (!x) return;
    editId = x.id; $('tTitle').value = x.title || ''; $('tSteps').value = x.steps || ''; $('tItems').value = (x.items || []).join('\n'); $('tWho').value = x.who || 'mama'; $('tTime').value = x.time || '朝'; dayBoxes(x.days || []);
    $('tSave').textContent = '直す'; $('tCancel').hidden = false; $('tTitle').focus(); $('tTitle').scrollIntoView({ block: 'center' });
  }
  if (de) { const id = de.dataset.del; if (arm !== id) { arm = id; renderWeek(); return; } arm = null; del('tpl', id); }
});
$('tCancel').addEventListener('click', resetTplForm);
$('tSave').addEventListener('click', () => {
  const title = $('tTitle').value.trim(); if (!title) return;
  const days = [...$('tDays').querySelectorAll('input:checked')].map(i => Number(i.value));
  const items = $('tItems').value.split('\n').map(v => v.trim()).filter(Boolean);
  const body = { title, steps: $('tSteps').value.trim(), who: $('tWho').value, time: $('tTime').value, days, items };
  if (editId) { const old = S.tpl.find(t => t.id === editId); if (old && old.dom && !days.length) body.dom = old.dom; put('tpl', editId, { ...body, order: old && old.order != null ? old.order : S.tpl.length }); }
  else put('tpl', newId(), { ...body, order: S.tpl.length + 100 });
  resetTplForm();
});
$('brkBox').addEventListener('click', e => {
  if (e.target.closest('#bStart')) {
    if (!me) { openWho(); return; }
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.resume) audio.resume(); } catch (x) { }
    put('state', 'brk', { active: true, by: me, start: Date.now(), mins: Number($('bMins').value) || 30 });
  }
  if (e.target.closest('#bEnd')) { const b = S.brk || {}; put('state', 'brk', { active: false, by: b.by || me || '', start: b.start || 0, mins: b.mins || 30 }); }
});
RF.forEach(id => $(id).addEventListener('input', updLine));
$('rLine').addEventListener('click', e => {
  const r = reportData();
  if (!hasAny(r)) { e.preventDefault(); $('rStatus').textContent = 'どれか1つは書いてから送ってね。'; return; }
  if (!me) { e.preventDefault(); openWho(); return; }
  updLine();
  put('reports', newId(), { ...r, date: today(), from: me, at: Date.now() });
  $('rStatus').textContent = '保存しました。LINEで相手とのトークを選んで送ってください。';
  setTimeout(() => { RF.forEach(id => { $(id).value = ''; }); updLine(); }, 800);
});
$('rCopy').addEventListener('click', async () => {
  const text = reportText(reportData(), me, new Date());
  try { await navigator.clipboard.writeText(text); $('rStatus').textContent = 'コピーしました。LINEに貼りつけて送ってください。'; }
  catch (e) { $('rStatus').textContent = 'コピーできませんでした。'; }
});
$('vPrev').addEventListener('click', () => { const [y, m] = vMonth.split('-').map(Number); const d = new Date(y, m - 2, 1); vMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; renderReview(); });
$('vNextM').addEventListener('click', () => { const [y, m] = vMonth.split('-').map(Number); const d = new Date(y, m, 1); vMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; renderReview(); });
$('vItems').addEventListener('click', e => { const b = e.target.closest('[data-rv]'); if (!b) return; vDraft.answers[b.dataset.rv] = Number(b.dataset.val); vDraft.dirty = true; b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
['vGood', 'vChange'].forEach(id => $(id).addEventListener('input', () => { vDraft.dirty = true; }));
$('vSave').addEventListener('click', () => {
  put('reviews', vMonth, { ym: vMonth, answers: { ...vDraft.answers }, good: $('vGood').value.trim(), change: $('vChange').value.trim(), by: me || '', at: Date.now() });
  vDraft.dirty = false; $('vStatus').textContent = '保存しました。';
});
$('sConnect').addEventListener('click', async () => {
  const url = $('sUrl').value.trim(), key = $('sKey').value.trim();
  if (!validUrl(url)) { $('sStatus').innerHTML = '<span class="ng">URLの形がちがうみたいです。「https://script.google.com/macros/s/……/exec」の形で入れてください。</span>'; return; }
  if (!key) { $('sStatus').innerHTML = '<span class="ng">あいことばを入れてください。</span>'; return; }
  ls.set('fufu-url', url); ls.set('fufu-key', key);
  $('sStatus').textContent = 'つないでいます…';
  await flush(); await sync(); renderStatus(); render();
});
$('sSync').addEventListener('click', async () => { $('sStatus').textContent = '最新にしています…'; await flush(); await sync(); renderStatus(); });

/* --- はじまり --- */
refresh(); resetTplForm(); show();
if (!me) openWho();
setInterval(tick, 1000);
const poll = () => { if (document.visibilityState === 'visible') { flush(); sync(); } };
setInterval(poll, 15000);
document.addEventListener('visibilitychange', poll);
addEventListener('online', poll);
poll();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
