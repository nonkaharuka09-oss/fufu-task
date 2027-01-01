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
const NAME = { mama: 'ママ', papa: 'パパ', both: 'ふたり', '': '未定', auto: '自動' };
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
  '攻撃は最大の防御。パートナーの攻撃は自己防衛である。相手の言葉に傷つかない強さよりも、相手が傷ついていることに気づける繊細さを身につけること。',
  '妻は、夫のお母さんではありません。夫も、そこにいて当たり前の空気ではありません。ふたりは、人生を一緒に歩くと決めた、たったひとりの大切な人。相手が笑っていると、自分も幸せになれる。だから今日も、いちばん近くにいる人を、いちばん大切にしよう。'
];

/* ---------- おすすめの担当表（「1週間」で入れられます） ---------- */
const W5 = [1, 2, 3, 4, 5], ALL = [0, 1, 2, 3, 4, 5, 6], WE = [0, 6], NB = [0, 1, 2, 3, 4];
/* 上の子・下の子は、設定で入れた名前で表示されます */
const BAG = ['おしめ 5枚', 'よだれかけ 2枚', '口拭き 2枚', '肌着 1枚', '上下の洋服 1枚ずつ'];
const BAGY = [...BAG, 'ミルク180 を2本', '紙の記入・ミルクのサイン'];
const OUT_O = ['体を拭く', '保湿', '着替え', '布団代わりの上着 1枚', '脱いだ服を洗濯機へ'];
const OUT_Y = ['体を拭く', '保湿', '着替え', '布団代わりの上着 2枚（冬は確実に）', '脱いだ服を洗濯機へ'];
/* お風呂と休憩の流れ。F＝先に1人で入る人、S＝あとに子どもたちと入る人（毎日、どっちが先かを選ぶ。平日はパパが先） */
const OUT_ALL = ['体を拭く', '保湿', '着替え', '布団代わりの上着（上の子1枚・下の子2枚 ※冬は確実に）', '脱いだ服を洗濯機へ'];
const BATHFLOW = [
  ['F', '② 先に1人でお風呂（汚れを落として、そのまま休憩30分）', 'この時間が休憩'],
  ['S', '② 休憩中の人のかわりに、子どもたちを見る', ''],
  ['S', '③ 子どもたちとお風呂に入って洗う（イン）', ''],
  ['F', '④ 子どもたちをあげる（アウト）', '', OUT_ALL],
  ['F', '⑤ 休憩中の人のかわりに、子どもたちを見る', ''],
  ['S', '⑥ 1人でお風呂でゆっくり休憩（30分）', '最後に上がるので、お風呂掃除も']
];
const WASH = ['回す', '干す', 'たたむ', 'しまう'];
/* ひとりの日（片方が飲み会・用事で遅い日）のお風呂。H＝家にいる人、R＝あとから帰ってくる人 */
const SOLO = [
  { id: 'solo1', bath: 'H', time: '夜', order: 61, title: '🛁 ひとりで子どもたちとお風呂（入れて、あげるまで）', steps: '今日はひとりの日。お風呂掃除はしなくてOK', items: OUT_ALL },
  { id: 'solo2', bath: 'R', time: '夜', order: 62, title: '🧽 帰ったらお風呂掃除', steps: '💬 帰ったら声かけ：「ただいま。ひとりでありがとう！お風呂掃除と寝かしつけやるから、ゆっくり休憩してきてね」' },
  { id: 'solo3', bath: 'R', time: '夜', order: 63, title: '☕ 帰ったら、相手に休憩30分をプレゼント（子どもたちを見る・寝かしつけ）', steps: '' },
  { id: 'solo4', bath: 'H', time: '夜', order: 64, title: '⑥ 1人でゆっくりお風呂・休憩（30分）', steps: '帰ってきた人が子どもたちを見ている間に。💬 声かけ：「おかえり。お風呂掃除と寝かしつけお願いできる？今から30分、休憩もらうね😊」' }
];
const tplById = id => S.tpl.find(t => t.id === id) || SOLO.find(t => t.id === id);
const BAGALL = [...BAG.map(i => '上の子 ' + i), ...BAGY.map(i => '下の子 ' + i)];
const NURSERY = [...BAGALL, '連絡帳を書く'];
const PRESET = [
  ['いつでも', 'papa', ALL, 'ゴミ出し', 'ゴミが溜まったら玄関に置く→その日のうちに出す'],
  ['いつでも', 'papa', W5, '自分のお弁当・朝ごはん', ''],
  ['朝', 'mama', ALL, 'カーテンを開ける', ''],
  ['朝', 'mama', ALL, '朝ごはんの準備', ''],
  ['朝', 'mama', ALL, '朝ごはんを食べさせる（上の子）', ''],
  ['朝', 'mama', ALL, '朝ごはんを食べさせる（下の子）', ''],
  ['朝', 'mama', ALL, '着替え（上の子）', ''],
  ['朝', 'mama', ALL, '着替え（下の子）', ''],
  ['昼', 'mama', WE, '昼ごはんの準備（休みの日）', ''],
  ['昼', 'mama', WE, '昼ごはんを食べさせる（上の子）', ''],
  ['昼', 'mama', WE, '離乳食・昼ごはんを食べさせる（下の子）', ''],
  ['朝', 'mama', W5, '保育園の送り', ''],
  ['夕方', 'mama', W5, '保育園のお迎え', '週2回はパパにお願い中。曜日が決まったら直してね'],
  ['夜', 'mama', ALL, 'カーテンを閉める', ''],
  ['夜', 'mama', ALL, '夜ごはんの準備', ''],
  ['夜', 'mama', ALL, '夜ごはんを食べさせる（上の子）', ''],
  ['夜', 'mama', ALL, '夜ごはんを食べさせる（下の子）', ''],
  ['夜', 'papa', ALL, '夜ごはんの片付け・食器洗い', ''],
  ['いつでも', 'papa', ALL, '洗濯（自分の作業着）', '', WASH],
  ['いつでも', 'papa', ALL, '洗濯（子どもたちの服）', '', WASH],
  ['夜', 'mama', ALL, '① お風呂を沸かす（先に帰ってきた人）', ''],
  ['いつでも', 'papa', NB, '保育園の持ち物・連絡帳の準備', '朝の出発までに', NURSERY],
  ['夜', 'both', ALL, '寝かしつけ', ''],
  ['夜中', 'mama', NB, '夜中のミルク・オムツ', '次の日が現場仕事の夜はママ'],
  ['夜中', 'papa', [5, 6], '夜中のミルク・オムツ', '次の日が休みの夜はパパ'],
  ['いつでも', 'papa', WE, '下の子のお世話（休日）', '休みの日は、下の子はパパ・上の子はママ、の分け方でもOK'],
  ['いつでも', 'mama', WE, '上の子のお世話（休日）', '休みの日は、下の子はパパ・上の子はママ、の分け方でもOK'],
  ['いつでも', 'both', ALL, '床掃除（コロコロまたは掃除機）', '毎日'],
  ['いつでも', 'both', ALL, '玄関掃除', '毎日'],
  ['いつでも', 'both', ALL, '鏡を拭く', '毎日'],
  ['朝', 'mama', ALL, 'トイレ掃除（朝）', '1日2回。朝はママ'],
  ['夜', 'papa', ALL, 'トイレ掃除（夜・かんたんでOK）', '1日2回。夜はパパ。便器と床をさっと拭くくらいでOK'],
  ['いつでも', 'both', [], '部屋の床拭き掃除', '週1回', null, 0, 'clean'],
  ['いつでも', 'both', [], 'ベッドカバーを外して洗う', '週1回', null, 0, 'clean'],
  ['いつでも', 'both', [], '水回りの掃除（キッチン・洗面所・お風呂）', '週1回', null, 0, 'clean'],
  ['いつでも', 'both', [], '窓拭き（全部の窓）', '月1回', null, 0, 'clean'],
  ['いつでも', 'both', [], 'キッチン上の換気扇（油のベタベタ）', '月1回', null, 0, 'clean'],
  ['昼', 'mama', [6], 'ママの1人時間（半日）', 'この間はパパが子どもたちを見る'],
  ['昼', 'papa', [0], 'パパの1人時間（半日）', 'この間はママが子どもたちを見る'],
  ['いつでも', 'both', [], '買い出し', '週1回', null, 0, 'clean'],
  ['いつでも', 'both', [], '作り置き', '週1回', null, 0, 'clean']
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
const S = { tpl: [], checks: {}, extra: [], brk: null, reports: [], reviews: {}, words: [], kids: {}, claims: {}, plans: {}, cplan: {}, bplan: {}, picks: {}, bath: {}, off: {}, cdone: {}, peace: {}, listHide: false };
const openRows = new Set(), autoFixed = new Set();
let weekOff = 0, monthOff = 0, wMode = 'week', dayOff = 0, filt = ls.get('fufu-me') ? 'mine' : 'all', editId = null, arm = null, audio = null, chimedFor = null;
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
  S.claims = {}; list('claims').forEach(c => { S.claims[c.id] = c; });
  S.plans = {}; list('plan').forEach(c => { S.plans[c.id] = c; });
  S.listHide = !!(getDoc('settings', 'list') || {}).hidePapa;
  S.peace = {}; list('peace').forEach(c => { S.peace[c.id] = c; });
  S.cdone = {}; list('cdone').forEach(c => { S.cdone[c.id] = c; });
  S.off = {}; list('off').forEach(c => { S.off[c.id] = c; });
  S.bath = {}; list('bath').forEach(c => { S.bath[c.id] = c; });
  S.picks = {}; list('picks').forEach(c => { S.picks[c.id] = c; });
  S.bplan = {}; list('bplan').forEach(c => { S.bplan[c.id] = c; });
  S.cplan = {}; list('cplan').forEach(c => { S.cplan[c.id] = c; });
  migrate();
}
/* 最初の担当（ママ・パパ）を外して「未定」にする（1回だけ） */
/* 同じタスクが2つ以上ある時は1つにする（2台のスマホで同時に足された時など）。どのスマホでも同じものを残すよう、idの小さいほうを残す */
const RENAME = [[/^トイレ掃除（夜/, 'トイレ掃除（夜・かんたんでOK）'], [/掃除機|コロコロ/, '床掃除（コロコロまたは掃除機）'], [/^(床の)?拭き掃除$|^床の拭き掃除|^部屋の床拭き/, '部屋の床拭き掃除'], [/布団カバー|ベッドカバー/, 'ベッドカバーを外して洗う'], [/^鏡/, '鏡を拭く'], [/^水回り/, '水回りの掃除（キッチン・洗面所・お風呂）'], [/換気扇/, 'キッチン上の換気扇（油のベタベタ）'], [/窓拭き/, '窓拭き（全部の窓）'], [/^洗濯（自分の作業着）/, '洗濯（自分の作業着）']];
/* 12/31だけの特別な日：ママは9時半から温泉。朝はママ、それ以外はパパ。お風呂は「パパだけ」の日（1回だけ入れる） */
function plan1231() {
  const ds = '2026-12-31';
  if (!S.tpl.length || today() > ds || getDoc('settings', 'oneoff1231')) return;
  const now = Date.now(), w = (col, id, data) => { ST.docs[K(col, id)] = { d: data, u: now, p: 1 }; ST.out.push({ col, id, data }); };
  w('settings', 'oneoff1231', { at: now });
  S.tpl.filter(x => x.cat !== 'clean' && !x.bath && Array.isArray(x.days) && x.days.includes(wdOf(ds))).forEach(x => {
    if (S.claims[ds + '_' + x.id]) return;
    const data = /1人時間/.test(x.title || '') ? { hide: true } : x.time === '朝' ? { mama: true, papa: false, ok: true } : { mama: false, papa: true, ok: true };
    w('claims', ds + '_' + x.id, data); S.claims[ds + '_' + x.id] = data;
  });
  if (!(S.bath[ds] || {}).solo) { const data = { first: '', solo: 'papa', at: now }; w('bath', ds, data); S.bath[ds] = data; }
  const eid = 'onsen1231';
  if (!S.extra.some(x => x.id === eid)) { const data = { date: ds, title: '♨️ ママは9時半から温泉（夕方に帰る予定。それまではパパにおまかせ）', who: 'mama', time: '朝', steps: '', done: false, by: 'mama' }; w('extra', eid, data); S.extra.push({ ...data, id: eid }); }
  persist(); setTimeout(flush, 0);
}
/* 12/31の追加：ママは夕方に帰るので、夜ごはんの片付けと寝かしつけはママ */
function plan1231b() {
  const ds = '2026-12-31';
  if (!S.tpl.length || today() > ds || getDoc('settings', 'oneoff1231b')) return;
  const now = Date.now(), w = (col, id, data) => { ST.docs[K(col, id)] = { d: data, u: now, p: 1 }; ST.out.push({ col, id, data }); };
  w('settings', 'oneoff1231b', { at: now });
  S.tpl.filter(x => /夜ごはんの片付け|寝かしつけ/.test(x.title || '')).forEach(x => { const data = { mama: true, papa: false, ok: true }; w('claims', ds + '_' + x.id, data); S.claims[ds + '_' + x.id] = data; });
  const ex = S.extra.find(x => x.id === 'onsen1231');
  if (ex) { const { id, ...rest } = ex; const data = { ...rest, title: '♨️ ママは9時半から温泉（夕方に帰る予定。それまではパパにおまかせ）' }; w('extra', id, data); ex.title = data.title; }
  persist(); setTimeout(flush, 0);
}
function dedupe() {
  if (!S.tpl.length) return;
  const now = Date.now(); let changed = false;
  S.tpl.forEach(x => {
    const r = RENAME.find(([re]) => re.test(x.title || ''));
    if (/^(床掃除|玄関掃除|鏡を拭く)/.test(r ? r[1] : x.title || '') && (x.cat === 'clean' || (x.days || []).length !== 7)) { const { id, ...rest } = x; const ch = { title: r ? r[1] : x.title, cat: '', days: ALL, time: 'いつでも', steps: '毎日' }; Object.assign(x, ch); ST.docs[K('tpl', id)] = { d: { ...rest, ...ch }, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, data: { ...rest, ...ch } }); changed = true; return; }
    if (r && r[1] === 'トイレ掃除（夜・かんたんでOK）' && x.title !== r[1]) x.steps = '1日2回。夜はパパ。便器と床をさっと拭くくらいでOK';
    if (r && x.title !== r[1]) { const { id, ...rest } = x; x.title = r[1]; ST.docs[K('tpl', id)] = { d: { ...rest, title: r[1] }, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, data: { ...rest, title: r[1] } }); changed = true; }
  });
  const seen = {}, gone = [];
  [...S.tpl].sort((a, b) => String(a.id).localeCompare(String(b.id))).forEach(x => {
    const k = (x.title || '').trim(); if (!k) return;
    if (seen[k]) {
      gone.push(x.id); const keep = seen[k];
      if (Array.isArray(keep.days) && Array.isArray(x.days) && x.days.some(d => !keep.days.includes(d))) { const days = [...new Set([...keep.days, ...x.days])].sort(); keep.days = days; const { id, ...rest } = keep; ST.docs[K('tpl', id)] = { d: { ...rest }, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, data: { ...rest } }); changed = true; }
    } else seen[k] = x;
  });
  S.tpl.filter(x => x.title === '寝かしつけ' && Array.isArray(x.days) && x.days.length < 7 && !S.tpl.some(y => y !== x && y.title === '寝かしつけ')).forEach(x => { x.days = ALL.slice(); const { id, ...rest } = x; ST.docs[K('tpl', id)] = { d: { ...rest }, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, data: { ...rest } }); changed = true; });
  gone.forEach(id => { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); });
  if (gone.length) S.tpl = S.tpl.filter(x => !gone.includes(x.id));
  if (changed || gone.length) { persist(); setTimeout(flush, 0); }
}
function migrate() {
  if (connected() && !(ST.last > 0)) return;
  dedupe();
  plan1231();
  plan1231b();
  const m = getDoc('settings', 'migr'), v = (m && m.v) || 0;
  if (v >= 17) return;
  const now = Date.now(), w = (col, id, data) => { ST.docs[K(col, id)] = { d: data, u: now, p: 1 }; ST.out.push({ col, id, data }); };
  w('settings', 'migr', { v: 17, at: now });
  if (!S.tpl.length) { persist(); setTimeout(flush, 0); return; }
  const CLEAN = /拭き掃除|布団を洗う|窓拭き/;
  S.tpl.forEach(x => {
    const { id, ...rest } = x; let data = null;
    if (v < 2 && x.who) data = { ...rest, sug: x.sug || x.who, who: '' };
    if (CLEAN.test(x.title || '') && x.cat !== 'clean') { data = { ...(data || rest), cat: 'clean', days: [], steps: String(x.steps || '').replace(/^要相談：/, '').replace(/（毎月1日に出ます）|。担当はふたりで決めて直してね|と担当はふたりで決めてね/g, '') }; delete data.dom; }
    if (v < 4 && /^ゴミ出し/.test(x.title || '')) data = { ...(data || rest), time: 'いつでも', steps: '日中にできればOK（曜日はゴミの日に合わせて直してね）' };
    if (v < 4 && /^保育園の準備/.test(x.title || '')) data = { ...(data || rest), steps: '夜にできれば。朝の出発までならOK' };
    if (v < 5) {
      const t0 = x.title || '';
      if (/お風呂掃除|寝る前の片付け|ベッドを整える/.test(t0)) { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); x._gone = 1; return; }
      if (/^ゴミ出し/.test(t0)) data = { ...(data || rest), days: ALL, time: 'いつでも', steps: 'ゴミが溜まったら玄関に置く→その日のうちに出す' };
      if (/掃除機/.test(t0)) { data = { ...(data || rest), title: '掃除機またはコロコロ', cat: '', days: ALL, time: 'いつでも', steps: '' }; delete data.dom; }
      if (/拭き掃除/.test(t0)) data = { ...(data || rest), cat: 'clean', days: [], steps: '週1回は必ず' };
      if (/布団を洗う|布団カバー/.test(t0)) data = { ...(data || rest), title: '布団カバーを洗う', cat: 'clean', days: [], steps: '週1回は必ず' };
      if (/保育園の(準備|持ち物)/.test(t0) && !(Array.isArray(x.items) && x.items.length)) {
        const its = /雷|ライ|下の子/.test(t0) ? BAGY : /龍|リュウ|上の子/.test(t0) ? BAG : [...BAG.map(i => '上の子 ' + i), ...BAGY.map(i => '下の子 ' + i)];
        data = { ...(data || rest), items: its };
      }
      if (/30分休憩/.test(t0)) data = { ...(data || rest), steps: '' };
    }
    if (data) { w('tpl', id, data); Object.assign(x, data); if (!('dom' in data)) delete x.dom; }
  });
  S.tpl = S.tpl.filter(x => !x._gone);
  if (v < 6) migrate6(w, now);
  if (v < 7) migrate7(w, now);
  if (v < 8) migrate8(w, now);
  if (v < 10) migrate10(w, now);
  if (v < 11) migrate11(w, now);
  if (v < 12) migrate12(w, now);
  if (v < 13) migrate13(w, now);
  if (v < 16) {
    const gone = S.tpl.filter(x => /来週の担当/.test(x.title || '')).map(x => x.id);
    gone.forEach(id => { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); });
    S.tpl = S.tpl.filter(x => !gone.includes(x.id));
    S.tpl.filter(x => /シーツ/.test(x.title || '')).forEach(x => { const { id, ...rest } = x; const ch = { cat: 'clean', days: [], steps: '週1回', who: '' }; w('tpl', id, { ...rest, ...ch }); Object.assign(x, ch); });
  }
  if (v < 17) {
    const gone = S.tpl.filter(x => /シーツ交換/.test(x.title || '')).map(x => x.id);
    gone.forEach(id => { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); });
    S.tpl = S.tpl.filter(x => !gone.includes(x.id));
    S.tpl.filter(x => /^(買い出し|作り置き)/.test(x.title || '')).forEach(x => { const { id, ...rest } = x; const ch = { cat: 'clean', days: [], steps: '週1回', who: '' }; w('tpl', id, { ...rest, ...ch }); Object.assign(x, ch); });
  }
  if (v < 15) {
    S.tpl.filter(x => /窓拭き/.test(x.title || '')).forEach(x => { const { id, ...rest } = x; const ch = { cat: 'clean', days: [], steps: '月1回' }; w('tpl', id, { ...rest, ...ch }); Object.assign(x, ch); });
    [['窓拭き（全部の窓）'], ['キッチン上の換気扇（油のベタベタ）']].forEach(([title]) => { if (S.tpl.some(x => x.title === title || (/窓拭き/.test(title) && /窓拭き/.test(x.title || '')))) return; const id = newId() + Math.random().toString(36).slice(2, 5), d = { time: 'いつでも', who: '', days: [], steps: '月1回', cat: 'clean', order: 90, title }; w('tpl', id, d); S.tpl.push({ ...d, id }); });
  }
  if (v < 14) {
    const wk = S.tpl.filter(x => /洗濯.*作業着/.test(x.title || ''));
    wk.slice(1).forEach(x => { ST.docs[K('tpl', x.id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id: x.id, del: 1 }); });
    S.tpl = S.tpl.filter(x => !wk.slice(1).includes(x));
    S.tpl.filter(x => x.title === '玄関掃除').forEach(x => { const { id, ...rest } = x; const ch = { cat: '', days: ALL, time: 'いつでも', steps: '毎日' }; w('tpl', id, { ...rest, ...ch }); Object.assign(x, ch); });
  }
  if (v < 9) S.tpl.forEach(x => { const t = x.title || '', ch = /夜ごはんの準備|カーテンを閉める/.test(t) ? { time: '夜' } : /30分休憩/.test(t) ? { time: '夕方', order: 51 } : /お迎え/.test(t) ? { time: '夕方', order: 50 } : null; if (ch) { const { id, ...rest } = x; w('tpl', id, { ...rest, ...ch }); Object.assign(x, ch); } });
  persist(); setTimeout(flush, 0);
}
function migrate13(w, now) {
  const set = (x, ch) => { const { id, ...rest } = x; const data = { ...rest, ...ch }; w('tpl', id, data); Object.assign(x, ch); };
  const add = (title, data) => { if (S.tpl.some(x => x.title === title)) return; const id = newId() + Math.random().toString(36).slice(2, 5), d = { time: 'いつでも', who: '', days: [], steps: '', order: 80, title, ...data }; w('tpl', id, d); S.tpl.push({ ...d, id }); };
  S.tpl.forEach(x => {
    const t = x.title || '';
    if (/掃除機|コロコロ/.test(t)) set(x, { title: '床掃除（コロコロまたは掃除機）', cat: '', days: ALL, time: 'いつでも', steps: '毎日' });
    if (/布団を洗う|布団カバー/.test(t)) set(x, { title: 'ベッドカバーを外して洗う', cat: 'clean', days: [], steps: '週1回' });
    if (/拭き掃除/.test(t)) set(x, { cat: 'clean', days: [], steps: '週1回' });
  });
  add('床掃除（コロコロまたは掃除機）', { days: ALL, steps: '毎日' });
  add('トイレ掃除（朝）', { time: '朝', who: 'mama', days: ALL, steps: '1日2回。朝はママ' });
  add('トイレ掃除（夜・かんたんでOK）', { time: '夜', who: 'papa', days: ALL, steps: '1日2回。夜はパパ。便器と床をさっと拭くくらいでOK' });
  add('部屋の床拭き掃除', { cat: 'clean', steps: '週1回' });
  add('ベッドカバーを外して洗う', { cat: 'clean', steps: '週1回' });
  add('玄関掃除', { cat: 'clean', steps: '週1回' });
  add('鏡を拭く', { cat: 'clean', steps: '週1回' });
  add('水回りの掃除（キッチン・洗面所・お風呂）', { cat: 'clean', steps: '週1回' });
}
function migrate12(w, now) {
  const gone = id => { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); S.tpl = S.tpl.filter(x => x.id !== id); };
  const set = (x, ch) => { const { id, ...rest } = x; const data = { ...rest, ...ch }; w('tpl', id, data); Object.assign(x, ch); };
  S.tpl.slice().forEach(x => {
    const t = x.title || '';
    if (/^① お風呂を沸かす/.test(t)) set(x, { title: '① お風呂を沸かす（先に帰ってきた人）', bath: '', who: '' });
    else if (/^④ 子どもたちをあげる（(上|下)の子）/.test(t)) gone(x.id);
    else if (/^⑥/.test(t)) set(x, { steps: '最後に上がるので、お風呂掃除も' });
    else if (/^洗濯/.test(t)) set(x, { items: WASH, steps: '' });
  });
  if (!S.tpl.some(x => x.title === '④ 子どもたちをあげる（アウト）')) { const id = newId() + 'b4', data = { time: '夜', who: '', bath: 'F', days: ALL, title: '④ 子どもたちをあげる（アウト）', steps: '', items: OUT_ALL, order: 63 }; w('tpl', id, data); S.tpl.push({ ...data, id }); }
  if (!S.tpl.some(x => /お風呂を沸かす/.test(x.title || ''))) { const id = newId() + 'b1', data = { time: '夜', who: '', days: ALL, title: '① お風呂を沸かす（先に帰ってきた人）', steps: '', order: 59 }; w('tpl', id, data); S.tpl.push({ ...data, id }); }
}
function migrate11(w, now) {
  const ids = S.tpl.filter(x => /30分休憩|お風呂(イン|アウト)/.test(x.title || '') || x.fixed).map(x => x.id);
  ids.forEach(id => { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); });
  S.tpl = S.tpl.filter(x => !ids.includes(x.id));
  BATHFLOW.forEach(([role, title, steps, items], i) => {
    if (S.tpl.some(x => x.title === title)) return;
    const id = newId() + 'b' + i, data = { time: '夜', who: '', bath: role, days: ALL, title, steps, order: 60 + i };
    if (items) data.items = items;
    w('tpl', id, data); S.tpl.push({ ...data, id });
  });
}
function migrate10(w, now) {
  const ids = S.tpl.filter(x => /寝る前の片付け|ベッドを整える/.test(x.title || '')).map(x => x.id);
  ids.forEach(id => { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); });
  S.tpl = S.tpl.filter(x => !ids.includes(x.id));
  S.tpl.forEach(x => { if (/お風呂(イン|アウト)|30分休憩/.test(x.title || '') && !x.fixed) { const { id, ...rest } = x; w('tpl', id, { ...rest, days: WE }); x.days = WE; } });
  BATHFLOW.forEach(([who, title, steps, items], i) => {
    if (S.tpl.some(x => x.title === title)) return;
    const id = newId() + 'b' + i, data = { time: '夜', who, days: W5, title, steps, order: 60 + i, fixed: 1 };
    if (items) data.items = items;
    w('tpl', id, data); S.tpl.push({ ...data, id });
  });
}
function migrate8(w, now) {
  const gone = id => { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); S.tpl = S.tpl.filter(x => x.id !== id); };
  const add = (time, title, order, extra) => { if (S.tpl.some(x => x.title === title)) return; const id = newId() + Math.random().toString(36).slice(2, 5), data = { time, who: '', days: ALL, title, steps: '', order, ...(extra || {}) }; w('tpl', id, data); S.tpl.push({ ...data, id }); };
  const nur = S.tpl.filter(x => /保育園の(準備|連絡帳|持ち物)/.test(x.title || ''));
  if (nur.length) {
    const keep = nur.find(x => Array.isArray(x.items) && x.items.length) || nur[0];
    nur.filter(x => x !== keep).forEach(x => gone(x.id));
    const { id, ...rest } = keep, data = { ...rest, title: '保育園の持ち物・連絡帳の準備', time: 'いつでも', steps: '朝の出発までに', items: NURSERY };
    w('tpl', id, data); Object.assign(keep, data);
  } else add('いつでも', '保育園の持ち物・連絡帳の準備', 30, { days: NB, steps: '朝の出発までに', items: NURSERY });
  if (!S.tpl.some(x => /洗濯.*作業着/.test(x.title || ''))) add('いつでも', '洗濯（自分の作業着）', 40, { steps: '回す→干す→たたむ→しまう' });
  if (!S.tpl.some(x => /洗濯.*子ども|^洗濯$/.test(x.title || ''))) add('いつでも', '洗濯（子どもたちの服）', 41, { steps: '回す→干す→たたむ→しまう' });
  S.tpl.filter(x => /30分休憩/.test(x.title || '') && /何時にするかは/.test(x.steps || '')).forEach(x => { const { id, ...rest } = x; w('tpl', id, { ...rest, steps: '' }); x.steps = ''; });
  add('朝', 'カーテンを開ける', 0);
  add('夜', 'カーテンを閉める', 10);
}
function migrate7(w, now) {
  const ids = S.tpl.filter(x => /お風呂/.test(x.title || '') && !/掃除|イン|アウト/.test(x.title || '')).map(x => x.id);
  ids.forEach(id => { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); });
  S.tpl = S.tpl.filter(x => !ids.includes(x.id));
  [['お風呂イン（上の子）', '服を脱がせる→お風呂に入れる→洗う', null, 20], ['お風呂アウト（上の子）', '', OUT_O, 21], ['お風呂イン（下の子）', '服を脱がせる→お風呂に入れる→洗う', null, 22], ['お風呂アウト（下の子）', '', OUT_Y, 23]].forEach(([title, steps, items, order]) => {
    if (S.tpl.some(x => x.title === title)) return;
    const id = newId() + Math.random().toString(36).slice(2, 5), data = { time: '夜', who: '', days: ALL, title, steps, order };
    if (items) data.items = items;
    w('tpl', id, data); S.tpl.push({ ...data, id });
  });
}
function migrate6(w, now) {
  const gone = id => { ST.docs[K('tpl', id)] = { x: 1, u: now, p: 1 }; ST.out.push({ col: 'tpl', id, del: 1 }); };
  const set = (x, ch) => { const { id, ...rest } = x; const data = { ...rest, ...ch }; w('tpl', id, data); Object.assign(x, ch); };
  const has = t => S.tpl.some(x => !x._gone && x.title === t);
  const add = (time, days, title, order, extra) => { if (has(title)) return; const id = newId() + Math.random().toString(36).slice(2, 5), data = { time, who: '', days, title, steps: '', order, ...(extra || {}) }; w('tpl', id, data); S.tpl.push({ ...data, id }); };
  S.tpl.forEach(x => {
    const t = x.title || '';
    if (/^(朝|夜)ごはん(?!の片付け)/.test(t) && !/^(朝ごはんの準備|夜ごはんの準備|朝ごはんを食べさせる|夜ごはんを食べさせる)/.test(t)) { gone(x.id); x._gone = 1; return; }
    if (/^朝ごはんの準備（/.test(t)) { gone(x.id); x._gone = 1; return; }
    if (/離乳食（夜）/.test(t)) { gone(x.id); x._gone = 1; return; }
    if (/離乳食（昼）|昼ごはん/.test(t)) set(x, { days: WE });
    if (/着替え・保育園の準備/.test(t)) set(x, { title: '保育園の準備', items: BAGALL, steps: '夜にできれば。朝の出発までならOK' });
  });
  S.tpl = S.tpl.filter(x => !x._gone);
  if (has('保育園の準備')) S.tpl.filter(x => x.title === '保育園の持ち物・連絡帳の準備').forEach(x => set(x, { title: '保育園の連絡帳', items: [] }));
  add('朝', ALL, '朝ごはんの準備', 1);
  add('朝', ALL, '朝ごはんを食べさせる（上の子）', 2);
  add('朝', ALL, '朝ごはんを食べさせる（下の子）', 3);
  if (!S.tpl.some(x => /着替え（上の子）|着替え（龍/.test(x.title || ''))) add('朝', ALL, '着替え（上の子）', 4);
  if (!S.tpl.some(x => /着替え（下の子）|着替え（雷/.test(x.title || ''))) add('朝', ALL, '着替え（下の子）', 5);
  if (!S.tpl.some(x => /離乳食（昼）|昼ごはん/.test(x.title || ''))) { add('昼', WE, '昼ごはんの準備（休みの日）', 6); add('昼', WE, '昼ごはんを食べさせる（上の子）', 7); add('昼', WE, '離乳食・昼ごはんを食べさせる（下の子）', 8); }
  add('夕方', ALL, '夜ごはんの準備', 11);
  add('夜', ALL, '夜ごはんを食べさせる（上の子）', 12);
  add('夜', ALL, '夜ごはんを食べさせる（下の子）', 13);
  const kd = getDoc('settings', 'kids') || {};
  if (!kd.older && !kd.younger) { const data = { older: '龍くん', younger: '雷くん' }; ST.docs[K('settings', 'kids')] = { d: data, u: now, p: 1 }; ST.out.push({ col: 'settings', id: 'kids', data }); S.kids = data; }
}
const monOf = ds => { const d = parse(ds); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
/* お休みの日（保育園も仕事も休み）は、土日と同じタスクにする */
const OFF_DEFAULT = ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];
const isOff = ds => { const o = S.off[ds]; if (o && typeof o.on === 'boolean') return o.on; const wd = parse(ds).getDay(); return wd === 0 || wd === 6 || OFF_DEFAULT.includes(ds); };
const wdOf = ds => { const wd = parse(ds).getDay(), we = wd === 0 || wd === 6, off = isOff(ds); return off && !we ? 0 : !off && we ? 1 : wd; };
const bathFirst = ds => { const b = S.bath[ds]; if (b && b.first) return b.first; return isOff(ds) ? '' : 'papa'; };
/* 同じ時間帯の中の並び順（関係あるものを続けて並べる） */
const RANK = [/カーテンを開ける/, /トイレ掃除/, /朝ごはんの準備/, /朝ごはんを食べさせる/, /^着替え/, /保育園の送り/, /昼ごはんの準備/, /昼ごはん|離乳食/, /保育園のお迎え/, /カーテンを閉める/, /夜ごはんの準備/, /夜ごはんを食べさせる/, /お風呂を沸かす/, /^[②③④⑤⑥🛁🧽☕]/, /夜ごはんの片付け/, /寝かしつけ/, /夜中/, /ゴミ/, /お弁当/, /洗濯/, /保育園の持ち物/, /床掃除|掃除機/];
const rank = t => { const i = RANK.findIndex(r => r.test(t || '')); return i < 0 ? 99 : i; };
const byRank = (a, b) => TIMES.indexOf(a.time) - TIMES.indexOf(b.time) || rank(a.title) - rank(b.title) || (a.order ?? 0) - (b.order ?? 0) || String(a.title).localeCompare(String(b.title), 'ja');
const tomorrowOf = (n = 1) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
/* ふたりとも選んだものは、話し合って「ふたりで」にしない限りパパにおまかせ */
const claimWho = c => !c ? null : c.mama && c.papa ? (c.ok ? 'both' : 'papa') : c.mama ? 'mama' : c.papa ? 'papa' : null;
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
  const wd = wdOf(ds);
  const dn = parse(ds).getDate(), mon = monOf(ds);
  const solo = (S.bath[ds] || {}).solo || '';
  const t = [...S.tpl.filter(x => !(solo && x.bath) && !(S.claims[ds + '_' + x.id] || {}).hide), ...(solo ? SOLO : [])].filter(x => x.id && x.id.startsWith('solo') ? true : x.cat === 'clean' ? ((S.cplan[mon + '_' + x.id] || {}).dates || []).includes(ds) : (x.dom ? Number(x.dom) === dn : Array.isArray(x.days) && x.days.includes(wd))).map(x => {
    const c = S.checks[ds + '_' + x.id];
    const items = Array.isArray(x.items) ? x.items : [];
    const cpw = x.cat === 'clean' ? (S.cplan[mon + '_' + x.id] || {}).who || '' : x.bath === 'H' ? solo : x.bath === 'R' ? (solo === 'mama' ? 'papa' : 'mama') : '';
    const dbl = /掃除|鏡|拭/.test(x.title || '') && !x.bath, rw = S.claims[ds + '_' + x.id] || {};
    const bf = x.bath ? bathFirst(ds) : '', cw = cpw ? cpw : dbl && rw.mama && rw.papa ? 'both' : x.bath ? (bf ? (x.bath === 'F' ? bf : bf === 'mama' ? 'papa' : 'mama') : null) : claimWho(S.claims[ds + '_' + x.id]);
    return { key: 't:' + x.id, kind: 't', id: x.id, title: x.title, who: cw || x.who || '', ok: !!rw.ok || (!cw && x.who === 'both') || (dbl && rw.mama && rw.papa), raw: x.bath || cpw ? null : S.claims[ds + '_' + x.id] || null, bath: x.bath || '', lock: !!cpw, sug: x.sug || '', time: x.time || '朝', steps: x.steps || '', items, ist: (c && c.items) || {}, order: x.order ?? 0, done: !!c && c.done !== false, by: c && c.by };
  });
  const e = S.extra.filter(x => x.date === ds).map(x => ({ key: 'e:' + x.id, kind: 'e', id: x.id, title: x.title, who: x.who || '', sug: '', time: x.time || '夜', steps: x.steps || '', items: [], ist: {}, order: 999, done: !!x.done, by: x.by }));
  return [...t, ...e].sort(byRank);
}
const whoTag = w => { w = w in NAME ? w : ''; return `<span class="who ${w || 'none'}">${NAME[w]}</span>`; };
const daysOf = x => x.cat === 'clean' ? '毎週ふたりで決める' : x.dom ? `毎月${x.dom}日` : daysText(x.days);
const daysText = d => (d || []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(i => WD[i] || '').join('');
function claimBtns(t, ds) {
  const has = p => t.raw ? !!t.raw[p] : (t.who === p || t.who === 'both');
  return `<div class="claim" role="group" aria-label="だれがやる？">${['mama', 'papa'].map(p => (!me || p === me)
    ? `<button type="button" class="cl ${p}" data-c="${esc(t.key)}|${p}|${ds}" aria-pressed="${has(p)}">${has(p) ? '✓ ' : ''}${NAME[p]}${me ? 'ができる' : ''}</button>`
    : `<span class="cl ro ${p}${has(p) ? ' on' : ''}" title="${NAME[p]}が選んだもの">${has(p) ? '✓ ' + NAME[p] : NAME[p] + ' −'}</span>`).join('')}</div>`;
}
const RULES = ['決めた時間は守る（遅れる時は、多めに見積もって連絡）', 'お風呂は、最後に上がった人が掃除する', 'ベッドは、最後に起きた人が整える', 'ゴミが溜まったら玄関に置く。そのゴミは、その日のうちに出す', '料理をしたら、使い終わった人がコンロ周りを壁まできれいにしてから次の人に渡す', '排水口の詰まりに気づいたら、気づいた人が新しいネットをつけるところまでやる（取ったゴミをその場に置かない）', '「めんどくさい」は言わない。代わりに「疲れてる」「あとでやるね」「手伝って」と、本当の気持ちを言う'];
function brkBox(ds, label) {
  const b = S.bplan[ds] || {};
  return `<div class="card brkplan"><b>⏰ ${label}の30分休憩、何時にする？</b><div class="row">${['mama', 'papa'].map(p => `<div><label for="bt-${p}">${NAME[p]}</label><input type="time" id="bt-${p}" data-bt="${p}|${ds}" value="${esc(b[p] || '')}"></div>`).join('')}</div></div>`;
}
function renderToday() {
  const planning = dayOff === 1, ds = planning ? tomorrowOf() : today(), all = tasksFor(ds), plan = S.plans[ds];
  document.querySelectorAll('#dayTab button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.d) === dayOff)));
  document.querySelectorAll('#filt button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === filt)));
  $('filtWrap').hidden = planning;
  $('rules').innerHTML = planning ? '' : `<div class="rules"><p class="rules-h">📌 ふたりの決めごと</p><p class="small">毎日、これだけは守ろうね</p><ol>${RULES.map(r => `<li>${esc(r)}</li>`).join('')}</ol></div>`;
  $('tHead').textContent = planning ? `明日の分担を決める　${md(parse(ds))}` : `今日のタスク　${md(parse(ds))}`;
  const undec = all.filter(t => !t.who).length;
  const mode = planning ? 'plan' : filt === 'all' || !me ? 'assign' : 'check';
  $('tNote').innerHTML = planning ? ''
    : mode === 'assign' ? `全タスクです。ここで、だれがやるかを決めます。右の「ママ」「パパ」を押すと、その人の「わたし」に入ります。${undec ? `<br><b>まだ決まっていないもの：${undec}個</b>` : !all.length ? '' : '<br>✓ 全部決まりました。「わたし」を開いて、終わったら左の✓を押してください。'}`
    : filt === 'mine' ? '自分の担当だけが出ています。終わったら左の✓を押してください。リストにあることだけやれば、今日は合格。' : `${NAME[other()]}の担当です。`;
  const cnt = w => { const l = all.filter(t => t.who === w); return [l.filter(t => t.done).length, l.length]; };
  $('prog').innerHTML = planning ? '' : ['mama', 'papa', 'both', ''].filter(w => w || undec).map(w => { const [a, b] = cnt(w); return `<div><span>${NAME[w]}</span><b>${a}/${b}</b><div class="bar"><i style="width:${b ? Math.round(a / b * 100) : 0}%"></i></div></div>`; }).join('');
  $('prog').style.gridTemplateColumns = `repeat(${undec ? 4 : 3},minmax(0,1fr))`;
  $('planHint').innerHTML = '';
  let l = all;
  if (mode === 'check') l = all.filter(t => filt === 'mine' ? (t.who === me || t.who === 'both') : (t.who === other() || t.who === 'both'));
  if (!S.tpl.length && !all.length) {
    $('todayList').innerHTML = `<div class="card"><b>まだ担当表がありません。</b><p class="small">「担当表」のタブで、担当表を入れるか、自分たちで作ってください。</p><a class="btn" href="#week">担当表をつくる</a></div>`;
    $('planBox').innerHTML = $('planTop').innerHTML = ''; return;
  }
  const row = t => {
    const showClaim = mode !== 'check' && !t.bath && !t.lock;
    const chk = mode === 'check' ? `<button class="chk" type="button" data-k="${esc(t.key)}" aria-pressed="${t.done}" aria-label="${esc(nm(t.title))}を${t.done ? '未完了に戻す' : '完了にする'}">✓</button>` : '';
    const tag = mode === 'plan' ? '' : whoTag(t.who);
    const itemsHtml = t.items.length ? `<div class="items">${t.items.map((it, i) => `<button type="button" class="it" data-i="${esc(t.id)}|${i}" aria-pressed="${!!t.ist[i] || t.done}">${esc(nm(it))}</button>`).join('')}</div>${me === 'papa' ? '<button type="button" class="linkbtn" data-hidelist="1">慣れたので、リストをしまう</button>' : '<div class="st">左の✓を押すと、全部まとめてチェックできます</div>'}` : '';
    const papaList = mode === 'check' && t.items.length && (me !== 'papa' || !S.listHide);
    const bt = /^30分休憩/.test(t.title || '') ? (() => {
      const b = S.bplan[ds] || {}, ps = /（ママ）/.test(t.title) ? ['mama'] : /（パパ）/.test(t.title) ? ['papa'] : ['mama', 'papa'];
      const lines = ps.map(p => b[p] ? `<div class="st bt-on">⏰ ${NAME[p]}は <b>${esc(b[p])}</b> からの予定です</div>` : `<div class="st">⏰ ${NAME[p]}の時間は、まだ決まっていません</div>`).join('');
      const inp = me && ps.includes(me) ? `<label class="bt-in">わたしの休憩は何時から？ <input type="time" data-bt="${me}|${ds}" value="${esc(b[me] || '')}"></label>` : '';
      return lines + inp;
    })() : '';
    const dup = mode !== 'check' && t.raw && t.raw.mama && t.raw.papa && !t.raw.ok && t.who !== 'both' ? '<div class="st dup">ふたりとも選んだので、パパにおまかせ</div>' : '';
    return `<li class="task compact${t.done && mode === 'check' ? ' done' : ''}${papaList ? ' wrap' : ''}">${chk}<div class="grow"><div class="tt"${t.steps ? ` data-exp="${esc(t.key)}" role="button" tabindex="0"` : ''}>${tag}${esc(nm(t.title))}${t.steps ? `<span class="more">${openRows.has(t.key) ? '▲' : '▼'}</span>` : ''}</div>${dup}${bt}${papaList ? itemsHtml : (mode === 'check' && t.items.length ? `<div class="st">チェック項目${t.items.length}個（左の✓でまとめてチェック）</div>` : '')}${t.steps && openRows.has(t.key) ? `<div class="st">${esc(nm(t.steps))}</div>` : ''}</div>${showClaim ? claimBtns(t, ds) : ''}</li>`;
  };
  const bands = arr => TIMES.map(tm => {
    const g = arr.filter(t => t.time === tm);
    if (!g.length) return '';
    return `<p class="band">${tLabel(tm)}</p><ul class="tasks tight">${g.map(row).join('')}</ul>`;
  }).join('');
  if (mode === 'check' && l.length) {
    const todo = l.filter(t => !t.done), fin = l.filter(t => t.done);
    $('todayList').innerHTML = `<p class="todo-h">📝 まだのタスク（${todo.length}）</p>${todo.length ? bands(todo) : '<p class="alldone">🎉 全部できました！おつかれさま</p>'}${fin.length ? `<details class="donebox"><summary>✅ できたタスク（${fin.length}）　タップで見る</summary>${bands(fin)}<p class="small">まちがえた時は、もう一度✓を押すと「まだ」に戻ります。</p></details>` : ''}`;
  } else $('todayList').innerHTML = bands(l) || `<p class="note">${mode === 'check' ? 'まだ担当が入っていません。「全タスク」で名前を押すと、ここに入ります。' : 'やることはありません。'}</p>`;
  if (!planning && all.length && !all.some(t => t.kind === 't' && t.who && !t.bath && !t.lock)) {
    const src = lastLike(ds);
    $('todayList').innerHTML = `<div class="card talk nodec"><p class="talk-h">📋 今日（${md(parse(ds))}）の分担が、まだ決まっていません</p><p class="small">だから「わたし」に何も出ていません。どちらかのスマホで決めると、ふたりのスマホに出ます。</p>${src ? `<button type="button" class="btn big" data-copyday="${src}|${ds}">📋 ${md(parse(src))}と同じにする</button><p class="small">${isOff(ds) ? 'この前のお休みの日' : 'この前の平日'}と同じ分担にします。あとから名前を押して直せます。</p>` : ''}${mode === 'check' ? '<button type="button" class="btn ghost" data-goall="1" style="margin-top:8px">📋 全タスクを開いて、自分で決める</button>' : ''}</div>` + (mode === 'check' ? '' : $('todayList').innerHTML);
  }
  $('stopMsg').hidden = mode !== 'check';
  $('weeklyBox').innerHTML = planning ? '' : weeklyBox();
  $('talkTop').innerHTML = talkTop();
  $('peaceBox').innerHTML = planning ? '' : peaceBox();
  { const off = isOff(ds), wd = parse(ds).getDay(), we = wd === 0 || wd === 6, lab = planning ? '明日' : '今日';
    $('offBox').innerHTML = `<div class="offbox${off ? ' on' : ''}"><span>${off ? `🏖 ${lab}はお休みの日（土日と同じタスク）` : `🏢 ${lab}は平日（保育園・仕事あり）`}</span><button type="button" class="btn ghost sm" data-off="${ds}|${off ? 0 : 1}">${off ? '平日にする' : 'お休みの日にする'}</button></div>`; }
  $('planBox').innerHTML = '';
  if (planning) {
    const by = w => all.filter(t => t.who === w).length;
    $('planTop').innerHTML = `<div class="card plan">${plan && plan.fixed
      ? `<p class="ok">✓ 明日はこれでいく！と決まりました（${plan.by === 'auto' ? '話し合うものがないので自動で決定' : esc(NAME[plan.by] || '') + 'が決定'}）</p><p class="small">あとから名前を押して直しても大丈夫です。</p><button type="button" class="btn ghost" id="planUndo">決定を取り消す</button>`
      : `<button type="button" class="btn big" id="planSame">📋 今日と同じにする</button><button type="button" class="btn big" id="planFix" style="margin-top:8px">明日はこれでいく！</button>`}<p class="small" style="margin-top:8px">ママ ${by('mama')}個・パパ ${by('papa')}個・ふたり ${by('both')}個${undec ? `・<span class="ng">未定 ${undec}個</span>` : ''}</p></div>${plan && plan.fixed ? '' : '<p class="note"><b>今日と違う時は、ここから選んでください。</b>自分ができるものに、自分の名前（ママ・パパ）を押します。ふたりとも押したら「ふたり」です。</p>'}`;
  } else $('planTop').innerHTML = mode === 'assign' && all.length ? compareBox(ds, all) : '';
  if (planning) $('planTop').innerHTML += compareBox(ds, all);
  if (all.some(t => t.bath) && (mode !== 'check' || !bathFirst(ds))) $('planTop').innerHTML += bathBox(ds);
}
function weeklyBox() {
  const td = today(), mon = monOf(td), m = parse(mon), days = [...Array(7)].map((_, i) => { const d = new Date(m); d.setDate(m.getDate() + i); return d; });
  const cl = S.tpl.filter(x => x.cat === 'clean').sort(byRank);
  if (!cl.length) return '';
  const isM = x => /月1/.test(x.steps || ''), ym = td.slice(0, 7);
  const inP = (x, k) => isM(x) ? k.startsWith(ym) : days.some(d => k.startsWith(ymd(d)));
  const cnt = (x, p) => Object.keys(S.cdone).filter(k => k.endsWith('_' + x.id) && inP(x, k) && S.cdone[k][p]).length;
  const doneIn = x => cnt(x, 'mama') + cnt(x, 'papa') > 0 || doneIn0(x);
  const doneIn0 = x => isM(x) ? Object.keys(S.checks).some(k => k.startsWith(ym) && k.endsWith('_' + x.id) && S.checks[k].done !== false) : days.some(d => { const c = S.checks[ymd(d) + '_' + x.id]; return c && c.done !== false; });
  const wk = cl.filter(x => !isM(x)), mo = cl.filter(isM);
  const row = x => { const sel = (S.cplan[mon + '_' + x.id] || {}).dates || [], dn = doneIn(x); return `<div class="wk${dn ? ' ok' : ''}"><div class="tt">${dn ? '✅ ' : ''}${esc(nm(x.title))}<span class="small">　${isM(x) ? '今月' : '今週'}：ママ${cnt(x, 'mama')}回・パパ${cnt(x, 'papa')}回</span></div><div class="claim did">${['mama', 'papa'].map(p => { const on = !!(S.cdone[td + '_' + x.id] || {})[p]; return `<button type="button" class="cl ${p}" data-did="${esc(x.id)}|${p}" aria-pressed="${on}">${on ? '✅ ' : ''}今日${NAME[p]}がやった</button>`; }).join('')}</div><div class="claim cw">${['mama', 'papa', 'both'].map(p => { const on = (S.cplan[mon + '_' + x.id] || {}).who === p; return `<button type="button" class="cl ${p}" data-cw="${esc(x.id)}|${mon}|${p}" aria-pressed="${on}">${on ? '✓ ' : ''}${p === 'both' ? 'ふたりで' : NAME[p]}</button>`; }).join('')}</div><div class="dpick sm">${days.map(d => { const ds = ymd(d); return `<button type="button" data-cd="${esc(x.id)}|${mon}|${ds}" aria-pressed="${sel.includes(ds)}"${ds < td ? ' class="past"' : ''}>${WD[d.getDay()]}</button>`; }).join('')}</div></div>`; };
  const nw = wk.filter(doneIn).length, nm2 = mo.filter(doneIn).length;
  return `<div class="card weekly"><b>🧹 今週やること（週1回）　${nw}/${wk.length} できた</b><p class="small">だれがやるかと、いつやるか（曜日）を押して決めてね。やったら「今日○○がやった」を押してね。<b>ふたりとも同じ日にやってもOK</b>（多いほどきれいになるので、何回でも数えます）。押した日の「今日のタスク」に出てきます。</p>${wk.map(row).join('')}${mo.length ? `<p class="mo-h"><b>🪟 今月の掃除（月1回）　${nm2}/${mo.length} できた</b></p><p class="small">今月まだなら、今週のどこかで曜日を押してね。</p>${mo.map(row).join('')}` : ''}</div>`;
}
function bathBox(ds) {
  const sb = S.bath[ds] || {}, solo = sb.solo || '', f = solo ? '' : bathFirst(ds), weekday = !isOff(ds);
  return `<div class="card bathbox"><b>🛁 ${ds === today() ? '今日' : '明日'}のお風呂、先に1人で入るのは？</b><p class="small">先に入った人は休憩のあと子どもたちをあげる（アウト）、あとの人は子どもたちと入って洗う（イン）→そのまま休憩、になります。${weekday ? '平日はパパが先（作業着の汚れを落とすため）。' : '土日はお風呂を沸かすのを忘れやすいので、スマホの時計で夕方にアラームをかけておくと安心です。'}</p><p class="small">※平日でも、ママがどうしても早く1人で入りたい時は「ママが先」を押してください。</p><div class="claim">${['mama', 'papa'].map(p => `<button type="button" class="cl ${p}" data-bath="${p}|${ds}" aria-pressed="${f === p}">${f === p ? '✓ ' : ''}${NAME[p]}が先</button>`).join('')}</div>${f || solo ? '' : '<p class="ng small">まだ決まっていません</p>'}<p class="solo-h"><b>🍻 片方が飲み会・用事で遅い日は「ひとりの日」</b></p><p class="small">家にいる人が子どもたちとお風呂（掃除はしなくてOK）。帰ってきた人がお風呂掃除をして、家にいた人に30分休憩をあげます。</p><div class="claim">${['mama', 'papa'].map(p => `<button type="button" class="cl ${p}" data-bath="solo_${p}|${ds}" aria-pressed="${solo === p}">${solo === p ? '✓ ' : ''}今日は${NAME[p]}だけ</button>`).join('')}</div>${solo ? `<p class="small">今日はひとりの日です。${NAME[solo]}がお風呂、${NAME[solo === 'mama' ? 'papa' : 'mama']}は帰ったらお風呂掃除と休憩のプレゼント。もとに戻す時は、もう一度押してね。</p>` : ''}</div>`;
}
/* なかよしスタンプ：ケンカしなかった日にスタンプ */
function peaceBox() {
  const td = today(), d0 = parse(td), y = d0.getFullYear(), mo = d0.getMonth(), n = new Date(y, mo + 1, 0).getDate(), first = new Date(y, mo, 1).getDay();
  const has = ds => !!(S.peace[ds] || {}).stamp, M = (getDoc('settings', 'peacemark') || {}).m || '♡', mk = () => M;
  let streak = 0; const d = new Date(d0); if (!has(td)) d.setDate(d.getDate() - 1); while (has(ymd(d)) && streak < 1000) { streak++; d.setDate(d.getDate() - 1); }
  const cnt = [...Array(n)].filter((_, i) => has(ymd(new Date(y, mo, i + 1)))).length;
  const cells = [...Array(first)].map(() => `<span class="fu"></span>`).join('') + [...Array(n)].map((_, i) => { const ds = ymd(new Date(y, mo, i + 1)); return ds > td ? `<span class="fu">${i + 1}</span>` : `<button type="button" class="${ds === td ? 'td' : ''}${has(ds) ? ' on' : ''}" data-peace="${ds}" aria-pressed="${has(ds)}" aria-label="${mo + 1}月${i + 1}日">${has(ds) ? `<em>${esc(mk(ds))}</em><small>${i + 1}</small>` : i + 1}</button>`; }).join('');
  const on = has(td);
  return `<div class="card peace"><b>${esc(M)} なかよしカレンダー（${mo + 1}月）　${cnt}こ</b><p class="small">ケンカしなかった日に、しるしをつけよう。${streak >= 2 ? `今 <b>${streak}日</b> 続いてるよ！` : ''}</p><div class="pmark" role="group" aria-label="しるしをえらぶ"><span class="small">しるし：</span>${['♡', '○', '🌸', '⭐'].map(x => `<button type="button" data-pmark="${x}" aria-pressed="${x === M}">${x}</button>`).join('')}</div><p class="small">日にちを押すと、しるしがつきます（押し忘れた日も、あとから押せます）。もう一度押すと消えます。</p><div class="pcal">${[...WD].map(w => `<i>${w}</i>`).join('')}${cells}</div><button type="button" class="btn ${on ? 'ghost' : 'big'} pbtn" data-peace="${td}">${on ? '✓ 今日はスタンプ済み（取り消す）' : `${esc(M)} 今日はケンカしなかった！`}</button></div>`;
}
function talkTop() {
  return [today(), tomorrowOf()].map(ds => {
    const pk = S.picks[ds] || {}; if (!(pk.mama && pk.papa)) return '';
    const all = tasksFor(ds), both = all.filter(t => t.who === 'both' && !t.ok && t.kind === 't'), none = all.filter(t => !t.who && !t.bath), l = [...both, ...none];
    if (!l.length) { if (!(S.plans[ds] || {}).fixed && !autoFixed.has(ds)) { autoFixed.add(ds); setTimeout(() => put('plan', ds, { fixed: true, by: 'auto', at: Date.now() }), 0); } return ''; }
    const day = ds === today() ? '今日' : '明日';
    return `<div class="card talk"><p class="talk-h">🗣 話し合おう！ ${day}（${md(parse(ds))}）の分 ${l.length}個</p><p class="small">ふたりで相談して、だれがやるか押してね。全部決まると、自動で「${day}はこれでいく！」になります。</p><ul class="cmpl">${l.map(t => `<li><div class="tt">${esc(nm(t.title))}</div><div class="claim">${[['mama', 'ママ'], ['papa', 'パパ'], ['both', 'ふたりで']].map(([w, lb]) => `<button type="button" class="cl ${w === 'both' ? '' : w}" data-res="${esc(t.key)}|${w}|${ds}">${lb}</button>`).join('')}</div></li>`).join('')}</ul></div>`;
  }).join('');
}
function compareBox(ds, all) {
  const pk = S.picks[ds] || {}, st = p => pk[p] ? '<span class="ok">選び終わった ✓</span>' : '<span class="ng">まだ選んでいます</span>';
  let h = `<div class="card cmp"><b>🔍 ふたりで照らし合わせ</b><p class="small">それぞれ自分ができるものに、自分の名前を押します。終わったら「選び終わった」を押してください。ふたりとも押すと、結果が出ます。<br>ふたりとも選んだものは、<b>パパにおまかせ</b>になります。</p><p class="small">ママ：${st('mama')}　パパ：${st('papa')}</p>`;
  const day = ds === today() ? '今日' : ds === tomorrowOf() ? '明日' : md(parse(ds));
  const url = location.origin + location.pathname;
  const lineA = (label, text) => `<a class="btn line" href="https://line.me/R/share?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${label}</a>`;
  if (me) h += pk[me]
    ? `${!(pk.mama && pk.papa) ? lineA('📩 選び終わったことをLINEで知らせる', `【青柳家のタスク帳】\n${NAME[me]}は、${day}（${md(parse(ds))}）の分担を選び終わりました。\n${NAME[other()]}も選んだら「選び終わった」を押してね👍\n${url}`) : ''}<button type="button" class="btn ghost" data-pick="0|${ds}" style="margin-top:8px">選び直す</button>`
    : `<button type="button" class="btn big" data-pick="1|${ds}">✓ 選び終わった（${NAME[me]}）</button>`;
  if (pk.mama && pk.papa) {
    const both = all.filter(t => t.who === 'both' && !t.ok && t.kind === 't'), none = all.filter(t => !t.who && !t.bath);
    const res = t => `<li><div class="tt">${esc(nm(t.title))}</div><div class="claim">${[['mama', 'ママ'], ['papa', 'パパ'], ['both', 'ふたりで']].map(([w, l]) => `<button type="button" class="cl ${w === 'both' ? '' : w}" data-res="${esc(t.key)}|${w}|${ds}">${l}</button>`).join('')}</div></li>`;
    const ls2 = w => all.filter(t => t.who === w).map(t => '・' + nm(t.title)).join('\n') || '・なし';
    const resText = `【${day}の分担】${md(parse(ds))}\n\n■ママ\n${ls2('mama')}\n\n■パパ\n${ls2('papa')}${all.some(t => t.who === 'both') ? `\n\n■ふたりで\n${ls2('both')}` : ''}${none.length ? `\n\n■話し合いたいもの\n${none.map(t => '・' + nm(t.title)).join('\n')}` : '\n\n全部決まりました🎉'}\n\n${url}`;
    if (!none.length && !(S.plans[ds] || {}).fixed && !autoFixed.has(ds)) { autoFixed.add(ds); setTimeout(() => put('plan', ds, { fixed: true, by: 'auto', at: Date.now() }), 0); }
    h += lineA('📩 照らし合わせの結果をLINEで送る', resText);
    h += !both.length && !none.length ? `<p class="rsum all">🎉 照らし合わせ完了！全部決まりました</p><p class="small">話し合うものがないので、「${day}はこれでいく！」に自動で決まりました。</p>`
      : `<p class="rsum">🗣 話し合おう（${both.length + none.length}個）</p>${both.length ? `<p class="k">ふたりとも選んだもの → どっちがやる？</p><ul class="cmpl">${both.map(res).join('')}</ul>` : ''}${none.length ? `<p class="k">だれも選んでいないもの → どうする？</p><ul class="cmpl">${none.map(res).join('')}</ul>` : ''}<p class="small">話し合って、どちらかを押すと決まります。</p>`;
  }
  return h + '</div>';
}
function resolve(key, w, ds) {
  const k = key.slice(0, 1), id = key.slice(2);
  const data = { mama: w === 'mama' || w === 'both', papa: w === 'papa' || w === 'both', ok: true, date: ds, at: Date.now() };
  if (k === 't') put('claims', ds + '_' + id, data);
  else { const x = S.extra.find(e => e.id === id); if (x) { const { id: _, ...rest } = x; put('extra', id, { ...rest, who: w }); } }
}
function copyToday() { copyDay(today(), tomorrowOf()); }
/* 分担が何も決まっていない日に、前の同じ種類の日（平日なら平日・休みなら休み）を探す */
function lastLike(ds) {
  const off = isOff(ds), d = parse(ds);
  for (let i = 1; i <= 21; i++) {
    d.setDate(d.getDate() - 1); const s = ymd(d);
    if (s === '2026-12-31' || isOff(s) !== off) continue;
    if (tasksFor(s).filter(t => t.kind === 't' && t.who && !t.bath && !t.lock).length >= 3) return s;
  }
  return '';
}
function copyDay(td, ds) {
  const tw = {}, now = Date.now();
  tasksFor(td).forEach(t => { if (t.kind === 't') tw[t.id] = t.who; });
  tasksFor(ds).forEach(t => {
    if (t.kind !== 't' || !(t.id in tw)) return;
    const w = tw[t.id], data = { mama: w === 'mama' || w === 'both', papa: w === 'papa' || w === 'both', ok: true, date: ds, at: now }, id = ds + '_' + t.id;
    ST.docs[K('claims', id)] = { d: data, u: now, p: 1 }; ST.out.push({ col: 'claims', id, data });
  });
  const bf = S.bath[td]; if (bf && bf.first) { const data = { first: bf.first, at: now }; ST.docs[K('bath', ds)] = { d: data, u: now, p: 1 }; ST.out.push({ col: 'bath', id: ds, data }); }
  const b = S.bplan[td]; if (b) { const data = { mama: b.mama || '', papa: b.papa || '', at: now }; ST.docs[K('bplan', ds)] = { d: data, u: now, p: 1 }; ST.out.push({ col: 'bplan', id: ds, data }); }
  persist(); changed(); flush();
}
function claim(key, person, ds) {
  const k = key.slice(0, 1), id = key.slice(2);
  if (k === 't') {
    const cid = ds + '_' + id, x = S.tpl.find(t => t.id === id); if (!x) return;
    const c = S.claims[cid], base = c ? { mama: !!c.mama, papa: !!c.papa } : { mama: x.who === 'mama' || x.who === 'both', papa: x.who === 'papa' || x.who === 'both' };
    base[person] = !base[person];
    put('claims', cid, { ...base, ok: false, date: ds, at: Date.now() });
  } else {
    const x = S.extra.find(e => e.id === id); if (!x) return;
    const cur = { mama: x.who === 'mama' || x.who === 'both', papa: x.who === 'papa' || x.who === 'both' };
    cur[person] = !cur[person];
    const { id: _, ...rest } = x; put('extra', id, { ...rest, who: claimWho(cur) || '' });
  }
}
function toggle(key) {
  const ds = today(), k = key.slice(0, 1), id = key.slice(2);
  if (k === 't') {
    const cid = ds + '_' + id, c = S.checks[cid], x = tplById(id);
    if (c && c.done !== false) del('checks', cid);
    else { const items = {}; ((x && x.items) || []).forEach((_, i) => { items[i] = true; }); put('checks', cid, { date: ds, tpl: id, by: me || '', at: Date.now(), done: true, items }); }
  } else {
    const x = S.extra.find(e => e.id === id);
    if (x) { const { id: _, ...rest } = x; put('extra', id, { ...rest, done: !x.done, by: me || '' }); }
  }
}
function toggleItem(id, idx) {
  const ds = today(), cid = ds + '_' + id, x = tplById(id);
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
const decided = (ds, l) => !!(S.plans[ds] || {}).fixed || (l.length > 0 && l.every(t => t.who));
const whoCols = l => `<div class="cols">${['mama', 'papa', 'both'].map(w => { const g = l.filter(t => t.who === w); return g.length || w !== 'both' ? `<div><b>${NAME[w]}（${g.length}）</b><ul>${g.map(t => `<li class="${t.done ? 'd' : ''}">${t.done ? '✅ ' : ''}${esc(nm(t.title))}</li>`).join('') || '<li class="small">なし</li>'}</ul></div>` : ''; }).join('')}</div>`;
function renderWeek() {
  document.querySelectorAll('#wMode .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.m === wMode));
  $('wNav').hidden = wMode === 'table';
  $('cleanNote').hidden = wMode !== 'clean';
  const td = today();
  if (wMode === 'week') {
    const m = monday(weekOff), days = [...Array(7)].map((_, i) => { const d = new Date(m); d.setDate(m.getDate() + i); return d; });
    $('wLabel').textContent = `${m.getMonth() + 1}/${m.getDate()} 〜 ${days[6].getMonth() + 1}/${days[6].getDate()}`;
    $('weekList').innerHTML = days.map(d => {
      const ds = ymd(d), l = tasksFor(ds), by = w => l.filter(t => t.who === w).length;
      if (!decided(ds, l)) return `<div class="day pend${ds === td ? ' today' : ''}"><h4><span>${md(d)}</span><span class="small">まだ決まっていません</span></h4><p class="small">ふたりで分担が決まったら、ここに出ます。</p></div>`;
      return `<div class="day${ds === td ? ' today' : ''}"><h4><span>${md(d)}</span><span class="small">✓ 決定　ママ${by('mama')}・パパ${by('papa')}${by('both') ? `・ふたり${by('both')}` : ''}</span></h4>${whoCols(l)}</div>`;
    }).join('');
  } else if (wMode === 'clean') {
    const m = monday(weekOff), mon = ymd(m), days = [...Array(7)].map((_, i) => { const d = new Date(m); d.setDate(m.getDate() + i); return d; });
    $('wLabel').textContent = `${m.getMonth() + 1}/${m.getDate()} 〜 ${days[6].getMonth() + 1}/${days[6].getDate()} の掃除`;
    const cl = S.tpl.filter(x => x.cat === 'clean').sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    $('weekList').innerHTML = cl.length ? cl.map(x => { const sel = (S.cplan[mon + '_' + x.id] || {}).dates || []; return `<div class="card clean"><div class="tt">🧹 ${esc(nm(x.title))}</div>${x.steps ? `<div class="st">目安：${esc(nm(x.steps))}</div>` : ''}<div class="dpick">${days.map(d => { const ds = ymd(d); return `<button type="button" data-cd="${esc(x.id)}|${mon}|${ds}" aria-pressed="${sel.includes(ds)}">${WD[d.getDay()]}<small>${d.getDate()}</small></button>`; }).join('')}</div><div class="st">${sel.length ? `今週 ${sel.length}回：${sel.map(v => WD[parse(v).getDay()]).join('・')}` : 'まだ決まっていません'}</div></div>`; }).join('') : '<p class="small">掃除リストは空です。下の「担当表をつくる・直す」で「掃除リストに入れる」にチェックして足してください。</p>';
  } else if (wMode === 'month') {
    const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + monthOff);
    const y = base.getFullYear(), mo = base.getMonth(), n = new Date(y, mo + 1, 0).getDate();
    $('wLabel').textContent = `${y}年${mo + 1}月`;
    $('weekList').innerHTML = [...Array(n)].map((_, i) => {
      const d = new Date(y, mo, i + 1), ds = ymd(d), l = tasksFor(ds);
      const col = w => { const g = l.filter(t => t.who === w); return `<div><b>${NAME[w]}（${g.length}）</b><ul>${g.map(t => `<li class="${t.done ? 'd' : ''}">${esc(tLabel(t.time))}　${esc(nm(t.title))}</li>`).join('') || '<li class="small">なし</li>'}</ul></div>`; };
      const by = w => l.filter(t => t.who === w).length;
      if (!decided(ds, l)) return `<div class="day mday pend${ds === td ? ' today' : ''}"><h4><span>${md(d)}</span><span class="small">まだ決まっていません</span></h4></div>`;
      return `<details class="day mday${ds === td ? ' today' : ''}"${ds === td ? ' open' : ''}><summary><span>${md(d)}</span><span class="small">ママ${by('mama')}・パパ${by('papa')}・ふたり${by('both')}${by('') ? `・未定${by('')}` : ''}</span></summary><div class="cols">${col('mama')}${col('papa')}${col('both')}${l.some(t => !t.who) ? col('') : ''}</div></details>`;
    }).join('');
  } else {
    const sorted = [...S.tpl].sort((a, b) => (a.cat === 'clean') - (b.cat === 'clean') || byRank(a, b));
    $('weekList').innerHTML = sorted.length ? `<div class="scroll"><table class="stack"><thead><tr><th>やること</th><th>担当</th><th>いつ</th><th>曜日</th><th>ここまでやったら完了</th></tr></thead><tbody>${sorted.map(x => `<tr><td data-l="やること"><b>${esc(nm(x.title))}</b></td><td data-l="担当">${whoTag(x.who)}</td><td data-l="いつ">${esc(tLabel(x.time))}</td><td data-l="曜日">${esc(daysOf(x))}</td><td data-l="完了の基準">${esc(nm(x.steps))}${Array.isArray(x.items) && x.items.length ? `<br>${esc(x.items.map(nm).join('・'))}` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="small">担当表はまだ空です。</p>';
  }
  const ready = !connected() || ST.last > 0;
  $('presetBox').innerHTML = !ready ? '' : !S.tpl.length
    ? `<div class="card"><b>おすすめの担当表を入れますか？</b><p class="small">これまでの話し合いをもとにした、たたき台です。入れたあとで自由に直せます。</p><button class="btn" id="preset" type="button">おすすめを入れる</button></div>`
    : `<details><summary>新しいおすすめの担当表に入れ替える</summary><div class="card"><p class="small">今の担当表を全部消して、最新のおすすめに入れ替えます。今日までのチェックは残ります。</p><button class="btn ghost" id="presetRe" type="button">${arm === 'preset' ? '本当に入れ替える' : '入れ替える'}</button></div></details>`;
  const sorted = [...S.tpl].sort(byRank);
  $('tplList').innerHTML = sorted.length ? sorted.map(x => `<div class="tpl"><div class="grow"><div class="tt">${whoTag(x.who)}${esc(nm(x.title))}</div><div class="st">${esc(tLabel(x.time))}・${esc(daysOf(x))}${x.steps ? '・' + esc(nm(x.steps)) : ''}</div></div><button class="sm" type="button" data-edit="${esc(x.id)}">直す</button><button class="sm warn" type="button" data-del="${esc(x.id)}">${arm === x.id ? '本当に消す' : '消す'}</button></div>`).join('') : '<p class="small">担当表はまだ空です。</p>';
}
function addPreset() {
  BATHFLOW.forEach(([role, title, steps, items], i) => {
    const id = newId() + 'b' + i, data = { time: '夜', who: '', bath: role, days: ALL, title, steps, order: 60 + i };
    if (items) data.items = items;
    ST.docs[K('tpl', id)] = { d: data, u: Date.now(), p: 1 }; ST.out.push({ col: 'tpl', id, data });
  });
  PRESET.forEach(([time, who, days, title, steps, items, dom, cat], i) => {
    const id = newId() + i, data = { time, who: /^トイレ掃除/.test(title) ? who : '', sug: who, days, title, steps, order: i };
    if (items) data.items = items;
    if (dom) data.dom = dom;
    if (cat) data.cat = cat;
    ST.docs[K('tpl', id)] = { d: data, u: Date.now(), p: 1 }; ST.out.push({ col: 'tpl', id, data });
  });
}
function dayBoxes(sel) { $('tDays').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<label><input type="checkbox" value="${i}"${sel.includes(i) ? ' checked' : ''}>${WD[i]}</label>`).join(''); }
function resetTplForm() { editId = null; $('tTitle').value = ''; $('tSteps').value = ''; $('tItems').value = ''; $('tWho').value = ''; $('tTime').value = '夜'; $('tClean').checked = false; dayBoxes(ALL); $('tSave').textContent = '追加する'; $('tCancel').hidden = true; }

/* --- 休憩 --- */
function remain() { const b = S.brk; if (!b || !b.active) return null; return b.start + b.mins * 60000 - Date.now(); }
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
function renderBreak() {
  const b = S.brk, r = remain();
  if (r === null) {
    $('brkBox').innerHTML = `<div class="card"><label for="bMins">休憩する時間</label><select id="bMins"><option value="15">15分</option><option value="30" selected>30分</option></select><div class="btns"><button class="btn big bstart" id="bStart" type="button">▶ スタート</button></div><p class="small">押すと、相手のアプリにも「休憩中」と出ます（15秒くらいかかります）。そのあと出てくる「📩 LINEで知らせる」を押すと、相手がアプリを開いていなくても届きます。画面は開いたままにしておくと、終わった時に音が鳴ります。</p></div>`;
    return;
  }
  const mine = b.by === me, X = NAME[b.by] || '', Y = NAME[b.by === 'mama' ? 'papa' : 'mama'];
  if (r > 0) {
    const pct = r / (b.mins * 60000), C = 2 * Math.PI * 90;
    const msg = (mine ? pick(PRESS, b.start / 1000) : pick(OTHER, b.start / 1000)).replace('{X}', X);
    $('brkBox').innerHTML = `<div class="timer"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="none" stroke="var(--line)" stroke-width="14"/><circle id="bRing" cx="100" cy="100" r="90" fill="none" stroke="var(--acc)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 100 100)"/><text x="100" y="96" text-anchor="middle" font-size="16" fill="currentColor">${esc(X)}が休憩中</text><text id="bTime" x="100" y="132" text-anchor="middle" font-size="40" font-weight="700" fill="currentColor">${mmss(r)}</text></svg></div><div class="msg">${esc(msg)}</div>${mine ? (() => { const e = new Date(b.start + b.mins * 60000), at = `${e.getHours()}:${pad(e.getMinutes())}`; const tx = `【休憩します】\n${X}です。ケンカにならないように、${b.mins}分だけ別の部屋で休憩します。\n${at}に戻ります。戻ったら、落ち着いて話そうね。`; return `<div class="btns"><a class="btn big line" href="https://line.me/R/share?text=${encodeURIComponent(tx)}" target="_blank" rel="noopener">📩 LINEで${esc(Y)}に知らせる</a></div><p class="small">アプリを開いていない時でも届くように、LINEでも送ってね。「${at}に戻ります」と入っています。</p>`; })() : ''}<div class="btns"><button class="btn ghost" id="bEnd" type="button">早めに終わる</button></div>`;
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
  const tt = tasksFor(today()).filter(t => me && (t.who === me || t.who === 'both'));
  const done = tt.filter(t => t.done).map(t => nm(t.title)), notyet = tt.filter(t => !t.done).map(t => nm(t.title));
  const tm = tasksFor(tomorrowOf()).filter(t => me && (t.who === me || t.who === 'both')).map(t => nm(t.title) + (t.who === 'both' ? '（ふたりで）' : ''));
  const bp = S.bplan[tomorrowOf()] || {}, bt = me && bp[me] ? bp[me] : '';
  return { brk: bt, todayDone: done, todayNot: notyet, tasks: tm, plan: g('rPlan'), ask: g('rAsk'), thanks: ['rT1', 'rT2', 'rT3'].map(g).filter(Boolean), praise: ['rP1', 'rP2', 'rP3'].map(g).filter(Boolean), self: ['rS1', 'rS2', 'rS3'].map(g).filter(Boolean) };
}
function reportText(r, from, date) {
  const o = NAME[from === 'mama' ? 'papa' : 'mama'];
  const sec = (h, v) => v && v.length ? `■${h}\n${Array.isArray(v) ? v.map(x => '・' + x).join('\n') : v}\n` : '';
  return `【今日の報連相】${NAME[from] || ''}より ${md(date)}\n\n` + ((r.todayDone || []).length + (r.todayNot || []).length ? `■今日のタスク：${r.todayDone.length}/${r.todayDone.length + r.todayNot.length} できた${r.todayNot.length ? '' : '🎉'}\n` + r.todayDone.map(x => '✓ ' + x).join('\n') + (r.todayDone.length ? '\n' : '') + (r.todayNot.length ? 'できなかった：' + r.todayNot.join('、') + '\n' : '') : '') + sec('明日のわたしのタスク', r.tasks) + (r.brk ? `■明日の30分休憩\n${r.brk}から\n` : '') + (sec('明日のいつもと違う予定', r.plan) || '') + (sec('いつもと違うお願い', r.ask) || '■いつもと違うお願い\n特になし\n') + sec('ありがとう', r.thanks) + sec(o + 'のいいところ', r.praise) + sec('自分をほめる', r.self) + '\nいつもありがとう。';
}
function renderRTasks() {
  const ds = tomorrowOf(), l = tasksFor(ds);
  if (!me) { $('rToday').innerHTML = $('rTasks').innerHTML = '<p class="small">上の「わたし」を選ぶと、タスクが出ます。</p>'; return; }
  const tl = tasksFor(today()).filter(t => t.who === me || t.who === 'both'), dn = tl.filter(t => t.done).length;
  $('rToday').innerHTML = tl.length ? `<p class="rsum${dn === tl.length ? ' all' : ''}">${dn === tl.length ? '🎉 決めたタスクを全部こなせました！' : `${dn} / ${tl.length} できた`}</p><p class="small">できたものに✓をつけてください（「きょう」のチェックと同じです）。</p><ul class="tasks tight">${tl.map(t => `<li class="task compact${t.done ? ' done' : ''}"><button class="chk" type="button" data-k="${esc(t.key)}" aria-pressed="${t.done}" aria-label="${esc(nm(t.title))}を${t.done ? '未完了に戻す' : '完了にする'}">✓</button><div class="grow"><div class="tt">${esc(nm(t.title))}</div></div></li>`).join('')}</ul>` : '<p class="small">今日のわたしのタスクはありません。</p>';
  const mine = l.filter(t => t.who === me || t.who === 'both'), und = l.filter(t => !t.who);
  $('rTasks').innerHTML = `<p class="small">${md(parse(ds))}。自分がやるものに、自分の名前を押してください。チェックしたものがLINEの文章に入ります。</p><ul class="tasks tight">${[...mine, ...und].map(t => `<li class="task compact"><div class="grow"><div class="tt">${esc(nm(t.title))}</div><div class="st">${esc(tLabel(t.time))}</div></div>${claimBtns(t, ds)}</li>`).join('') || '<li class="small">明日のタスクはありません</li>'}</ul><p class="small">${(S.plans[ds] || {}).fixed ? '✓ 明日の分担は決定ずみです。' : '<a href="#today" data-goplan2="1">全部のタスクを見て、明日の予定を決める →</a>'}</p>`;
}
function updLine() { $('rLine').href = 'https://line.me/R/share?text=' + encodeURIComponent(reportText(reportData(), me, new Date())); }
const hasAny = r => (r.tasks || []).length || r.plan || r.ask || r.thanks.length || r.praise.length || r.self.length;
function renderReports() {
  $('rHist').innerHTML = S.reports.length ? S.reports.map(r => {
    const d = r.date ? parse(r.date) : new Date(r.at || 0), o = NAME[r.from === 'mama' ? 'papa' : 'mama'];
    const li = a => (Array.isArray(a) ? a : []).map(x => `<li>${esc(x)}</li>`).join('');
    return `<div class="card"><h4>${whoTag(r.from)}${esc(md(d))}</h4>${(r.tasks || []).length ? `<div class="k">明日のタスク</div><ul>${li(r.tasks)}</ul>` : ''}${r.plan ? `<div class="k">いつもと違う予定</div><div>${esc(r.plan)}</div>` : ''}${r.ask ? `<div class="k">いつもと違うお願い</div><div>${esc(r.ask)}</div>` : ''}${(r.thanks || []).length ? `<div class="k">ありがとう</div><ul>${li(r.thanks)}</ul>` : ''}${(r.praise || []).length ? `<div class="k">${esc(o)}のいいところ</div><ul>${li(r.praise)}</ul>` : ''}${(r.self || []).length ? `<div class="k">自分をほめる</div><ul>${li(r.self)}</ul>` : ''}</div>`;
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
  $('listShow').hidden = !S.listHide;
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
  if (v === 'report') { renderReports(); renderRTasks(); updLine(); }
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
$('filt').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; if (b.dataset.f !== 'all' && !me) { openWho(); return; } filt = b.dataset.f; renderToday(); });
$('dayTab').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; dayOff = Number(b.dataset.d); renderToday(); window.scrollTo(0, 0); });
$('planHint').addEventListener('click', e => { if (e.target.closest('[data-goplan]')) { dayOff = 1; renderToday(); window.scrollTo(0, 0); } });
const onBt = e => { const i = e.target.closest('[data-bt]'); if (!i) return; const [p, d] = i.dataset.bt.split('|'); const cur = S.bplan[d] || {}; put('bplan', d, { mama: cur.mama || '', papa: cur.papa || '', [p]: i.value, at: Date.now() }); };
$('planBox').addEventListener('change', onBt); $('todayList').addEventListener('change', onBt); $('planTop').addEventListener('change', onBt);
$('peaceBox').addEventListener('click', e => { const pm = e.target.closest('[data-pmark]'); if (pm) { put('settings', 'peacemark', { m: pm.dataset.pmark }); return; } const b = e.target.closest('[data-peace]'); if (!b) return; const d = b.dataset.peace, on = !!(S.peace[d] || {}).stamp; put('peace', d, { stamp: !on, mark: on ? '' : (getDoc('settings', 'peacemark') || {}).m || '♡', by: me || '', at: Date.now() }); });
$('talkTop').addEventListener('click', e => { const rb = e.target.closest('[data-res]'); if (rb) { const [k, w, d] = rb.dataset.res.split('|'); resolve(k, w, d); } });
$('offBox').addEventListener('click', e => { const ob = e.target.closest('[data-off]'); if (ob) { const [d, v] = ob.dataset.off.split('|'); put('off', d, { on: v === '1', at: Date.now() }); } });
$('planTop').addEventListener('click', e => {
  const bb = e.target.closest('[data-bath]'); if (bb) { const [p, d] = bb.dataset.bath.split('|'), cur = S.bath[d] || {}; if (p.startsWith('solo_')) { const who = p.slice(5); put('bath', d, { first: cur.first || '', solo: cur.solo === who ? '' : who, at: Date.now() }); } else put('bath', d, { first: p, solo: '', at: Date.now() }); return; }
  const pb = e.target.closest('[data-pick]'); if (pb) { const [v, d] = pb.dataset.pick.split('|'); const cur = S.picks[d] || {}; put('picks', d, { mama: !!cur.mama, papa: !!cur.papa, [me]: v === '1', at: Date.now() }); return; }
  const rb = e.target.closest('[data-res]'); if (rb) { const [k, w, d] = rb.dataset.res.split('|'); resolve(k, w, d); return; }
  const ds = tomorrowOf();
  if (e.target.closest('#planSame')) copyToday();
  if (e.target.closest('#planFix')) put('plan', ds, { fixed: true, by: me || '', at: Date.now() });
  if (e.target.closest('#planUndo')) del('plan', ds);
});
$('todayList').addEventListener('click', e => { const cd = e.target.closest('[data-copyday]'); if (cd) { const [a, b] = cd.dataset.copyday.split('|'); copyDay(a, b); return; } if (e.target.closest('[data-goall]')) { filt = 'all'; renderToday(); return; } const ex = e.target.closest('[data-exp]'); if (ex) { const k = ex.dataset.exp; if (openRows.has(k)) openRows.delete(k); else openRows.add(k); renderToday(); return; } if (e.target.closest('[data-hidelist]')) { put('settings', 'list', { hidePapa: true }); return; } const c = e.target.closest('[data-c]'); if (c) { const [k, p, d] = c.dataset.c.split('|'); claim(k, p, d); return; } const it = e.target.closest('[data-i]'); if (it) { const [id, i] = it.dataset.i.split('|'); toggleItem(id, Number(i)); return; } const b = e.target.closest('[data-k]'); if (b) toggle(b.dataset.k); });
const onCd = e => { const b = e.target.closest('[data-cd]'); if (!b) return; const [id, mon, ds] = b.dataset.cd.split('|'); const cid = mon + '_' + id, cur = ((S.cplan[cid] || {}).dates || []).slice(); const i = cur.indexOf(ds); if (i >= 0) cur.splice(i, 1); else cur.push(ds); cur.sort(); put('cplan', cid, { who: (S.cplan[cid] || {}).who || '', dates: cur, at: Date.now() }); };
const onCw = e => { const b = e.target.closest('[data-cw]'); if (!b) return; const [id, mon, p] = b.dataset.cw.split('|'), cid = mon + '_' + id, cur = S.cplan[cid] || {}; put('cplan', cid, { dates: cur.dates || [], who: cur.who === p ? '' : p, at: Date.now() }); };
$('weeklyBox').addEventListener('click', onCw);
$('weeklyBox').addEventListener('click', e => { const b = e.target.closest('[data-did]'); if (!b) return; const [id, p] = b.dataset.did.split('|'), cid = today() + '_' + id, cur = S.cdone[cid] || {}; put('cdone', cid, { mama: !!cur.mama, papa: !!cur.papa, [p]: !cur[p], at: Date.now() }); });
$('weekList').addEventListener('click', onCd); $('weeklyBox').addEventListener('click', onCd);
$('wMode').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; wMode = b.dataset.m; renderWeek(); });
$('listShow').addEventListener('click', () => put('settings', 'list', { hidePapa: false }));
$('kSave').addEventListener('click', () => { put('settings', 'kids', { older: $('kOlder').value.trim(), younger: $('kYounger').value.trim() }); $('kStatus').textContent = '保存しました。'; });
$('xAdd').addEventListener('click', () => { const t = $('xTitle').value.trim(); if (!t) return; put('extra', newId(), { date: dayOff === 1 ? tomorrowOf() : today(), title: t, who: $('xWho').value, time: $('xTime').value, steps: '', done: false, at: Date.now() }); $('xTitle').value = ''; });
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
    editId = x.id; $('tTitle').value = x.title || ''; $('tSteps').value = x.steps || ''; $('tItems').value = (x.items || []).join('\n'); $('tWho').value = x.who || ''; $('tClean').checked = x.cat === 'clean'; $('tTime').value = x.time || '朝'; dayBoxes(x.days || []);
    $('tSave').textContent = '直す'; $('tCancel').hidden = false; $('tTitle').focus(); $('tTitle').scrollIntoView({ block: 'center' });
  }
  if (de) { const id = de.dataset.del; if (arm !== id) { arm = id; renderWeek(); return; } arm = null; del('tpl', id); }
});
$('tCancel').addEventListener('click', resetTplForm);
$('tSave').addEventListener('click', () => {
  const title = $('tTitle').value.trim(); if (!title) return;
  const days = [...$('tDays').querySelectorAll('input:checked')].map(i => Number(i.value));
  const items = $('tItems').value.split('\n').map(v => v.trim()).filter(Boolean);
  const old0 = editId && S.tpl.find(t => t.id === editId);
  const body = { title, steps: $('tSteps').value.trim(), who: $('tWho').value, sug: (old0 && old0.sug) || '', cat: $('tClean').checked ? 'clean' : '', time: $('tTime').value, days, items };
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
$('rToday').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) toggle(b.dataset.k); });
$('rTasks').addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (c) { const [k, p, d] = c.dataset.c.split('|'); claim(k, p, d); return; } if (e.target.closest('[data-goplan2]')) { dayOff = 1; } });
$('planChips').addEventListener('click', e => { const b = e.target.closest('[data-plan]'); if (!b) return; const t = $('rPlan'); t.value = (t.value ? t.value.replace(/\s*$/, '') + '\n' : '') + b.dataset.plan; t.focus(); updLine(); });
$('askChips').addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (!b) return; const t = $('rAsk'); t.value = (t.value ? t.value.replace(/\s*$/, '') + '\n' : '') + b.dataset.ask; t.focus(); t.setSelectionRange(t.value.length, t.value.length); updLine(); });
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
