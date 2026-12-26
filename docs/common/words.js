// 「したこと」の文を、うしろに言葉をつなげられる「〜た」の形にそろえる

const ICHIDAN = /(起き|でき|出来|降り|借り|見|着|生き|過ぎ|すぎ|落ち|閉じ|信じ|伸び|浴び|足り|飽き|寝|出|似|煮|得|居|い|かけ|食べ)$/;
const GODAN_RU = /(帰|走|入|切|知|要|減|滑|散|照|握|参|蹴|しゃべ|すべ|かえ|はし|はい|まい)る$/;
const E_OR_I = /[いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ]る$/;

/** 皿を洗う → 皿を洗った／皿を洗いました → 皿を洗った／皿洗い → 皿洗いをやりとげた */
export function past(input) {
  const s = input.trim().replace(/[。．.!！?？\s]+$/u, "");
  if (!s) return "";
  if (/(た|だ)$/.test(s) && !/ました$/.test(s) && !/(まだ|ただ|からだ|うた|した|ふた|ぶた|はだ|えだ|あした)$/.test(s)) return s;
  if (/[^あ]した$/.test(s) && !/ました$/.test(s)) return s;
  if (/しました$/.test(s)) return s.replace(/しました$/, "した");
  if (/ませんでした$/.test(s)) return s;
  if (/ました$/.test(s)) {
    const t = s.replace(/ました$/, "");
    if (/行き$/.test(t)) return t.replace(/き$/, "った");
    if (ICHIDAN.test(t) && !/[^らおもつこかさ洗買言会使思歌吸習払]い$/.test(t.slice(-2) === "い" ? t : "x")) { if (!/[洗買言会使思歌吸習払手伝笑拾]い$/.test(t)) return `${t}た`; }
    const map = { い: "った", り: "った", ち: "った", き: "いた", ぎ: "いだ", し: "した", み: "んだ", び: "んだ", に: "んだ" };
    const last = t.slice(-1);
    return map[last] ? t.slice(0, -1) + map[last] : `${t}た`;
  }
  if (/ない$/.test(s)) return s.replace(/ない$/, "なかった");
  if (/する$/.test(s)) return s.replace(/する$/, "した");
  if (/来る$/.test(s)) return s.replace(/来る$/, "来た");
  if (/(行|い)く$/.test(s) && /行く$|にいく$|へいく$|ていく$/.test(s)) return s.replace(/く$/, "った");
  if (/る$/.test(s)) {
    if (GODAN_RU.test(s)) return s.replace(/る$/, "った");
    if (E_OR_I.test(s) || /(見|着|寝|出|似|煮|得|居)る$/.test(s)) return s.replace(/る$/, "た");
    return s.replace(/る$/, "った");
  }
  const tail = { く: "いた", ぐ: "いだ", す: "した", つ: "った", う: "った", ぬ: "んだ", ぶ: "んだ", む: "んだ" };
  const last = s.slice(-1);
  if (tail[last] && s.length > 1 && /[を|に|へ|と|で|が]|[一-龠]/u.test(s.slice(0, -1))) return s.slice(0, -1) + tail[last];
  return `${s}をやりとげた`;
}

/** 「〜を」の前の、相手になった物。なければ null */
export function object(input) {
  const m = input.match(/([^、。\sをがはにで]{1,12})を/u);
  return m ? m[1] : null;
}

export const fill = (text, v) => text.replace(/\{(\w)\}/g, (_, k) => v[k]);
