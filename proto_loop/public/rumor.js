// 噂（自由文）→ 出来事 の照合。将来 Claude API に差し替えるときは window.YORU_MATCHER(text, propId) を定義する
// （戻り値は {event, kind} を含む物、またはその Promise）。今回は辞書照合だけ。APIキーは扱わない。
(function (global) {
  'use strict';

  const EVENTS = {
    yashoku: { prop: 'fish', title: '夜食をつくる' },
    ofuton: { prop: 'blanket', title: '夜ふかしの寝床' },
    keito: { prop: 'yarn', title: '毛糸の大運動会' },
    kimagure: { prop: null, title: '月を見ていた' },
  };
  const PROP_EVENT = { fish: 'yashoku', blanket: 'ofuton', yarn: 'keito' };

  // 正規化後（カタカナ→ひらがな、全角半角そろえ、小文字）の形で照合する。漢字とかなの両方を持つ
  const WORDS = {
    yashoku: ['夜食', 'やしょく', 'ごはん', 'ご飯', '飯', 'めし', '料理', 'りょうり', '調理', '焼', 'やいて', 'やいた', 'やき',
      '魚', 'さかな', 'さんま', '秋刀魚', 'しゃけ', '鮭', '食べ', 'たべ', '食う', 'くって', 'つまみ食い', 'つまみぐい',
      'とーすたー', 'きっちん', '台所', 'だいどころ', '腹', 'おなか', 'はらぺこ', 'おやつ', 'もぐもぐ', 'ぐるめ', 'こっく', 'しぇふ'],
    ofuton: ['寝', 'ねる', 'ねて', 'ねむ', '眠', '布団', 'ふとん', '毛布', 'もうふ', '夜ふかし', 'よふかし', '夜更かし',
      'ごろ', 'ふみふみ', 'もみもみ', 'ぬくぬく', 'ぽかぽか', 'すやすや', 'うとうと', 'おやすみ', '昼寝', 'ひるね',
      'まるくな', '丸くな', 'くるまっ', 'ぶらんけっと', 'べっど', 'ねどこ'],
    keito: ['遊', 'あそ', '運動', 'うんどう', '走', 'かけっこ', '毛糸', 'けいと', 'ぼーる', '玉', 'たまころ',
      '追いかけ', 'おいかけ', '追っかけ', 'おっかけ', '転が', 'ころが', 'ころころ', 'じゃれ', 'ぱんち', 'じゃんぷ', '跳',
      'だっしゅ', 'さっかー', '競争', 'きょうそう', 'れーす'],
  };

  function normalize(s) {
    s = String(s || '').normalize('NFKC').toLowerCase();
    // カタカナ → ひらがな（長音「ー」はそのまま）
    s = s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    return s.replace(/[\s、。，．,.!！?？「」『』…・〜~]/g, '');
  }

  const DICT = {};
  for (const id in WORDS) DICT[id] = [...new Set(WORDS[id].map(normalize))];

  function hitsFor(text) {
    const n = normalize(text);
    const hits = {};
    for (const id in DICT) hits[id] = n ? DICT[id].filter((w) => n.includes(w)) : [];
    return hits;
  }

  // 戻り値:
  //  event   … 実際に演じる出来事
  //  matched … 噂が一番近かった出来事（なければ null）
  //  kind    … 'same'（噂どおり）/ 'other'（ずれ）/ 'none'（一致なし・空）
  function localMatch(text, propId, opts) {
    opts = opts || {};
    const rnd = opts.random || Math.random;
    const own = PROP_EVENT[propId];
    const hits = hitsFor(text);
    let matched = null, best = 0;
    for (const id in hits) {
      const sc = hits[id].length;
      // 同点なら置いた小道具の出来事を優先
      if (sc > best || (sc === best && sc > 0 && id === own)) { best = sc; matched = id; }
    }
    let kind = !matched ? 'none' : matched === own ? 'same' : 'other';
    let event = own;
    let kimagure = false;
    if (kind === 'none' && (opts.forceKimagure || (!opts.noKimagure && rnd() < 0.1))) { event = 'kimagure'; kimagure = true; }
    if (opts.forceKimagure && kind !== 'none') { event = 'kimagure'; kimagure = true; }
    return { event, matched, kind, kimagure, hits };
  }

  function matchRumor(text, propId, opts) {
    if (typeof global.YORU_MATCHER === 'function') {
      try {
        const r = global.YORU_MATCHER(text, propId);
        if (r) return r;
      } catch (e) { console.warn('YORU_MATCHER failed, fallback to local', e); }
    }
    return localMatch(text, propId, opts);
  }

  global.YORU_RUMOR = { EVENTS, PROP_EVENT, WORDS: DICT, normalize, hitsFor, localMatch };
  global.matchRumor = matchRumor;
})(window);
