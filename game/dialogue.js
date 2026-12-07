/* Dialogue for 灯台守の最後の手紙.
   Maro the keeper remembers what the player did: his lines change with
   the lamp, the delivered letter, and the key he handed over. */
'use strict';

/** Maro's greeting when the player first clicks him. */
function keeperOpeningLine(state) {
  if (state.ended) return '「ありがとう、旅人さん。……灯りが、戻ったよ」';
  if (state.drawerOpen) return '「引き出しが開いたか。……あの手紙、読んでくれたかい」';
  if (state.hasKey) return '「鍵は渡したよ。引き出しは机の右側だ。ゆっくり開けておくれ」';
  if (state.letterGiven && state.lampLit) {
    return '「手紙を届けてくれた上に、灯りまでつけてくれるなんてね。……ありがとうよ、旅人さん」';
  }
  if (state.lampLit) return '「おお、明るくなった！　これでやっと鍵が探せる。……待ってな、すぐ渡すよ」';
  if (state.letterGiven) return '「娘からの手紙か……ありがとう。だが今はまず、灯りだ。ランプに火を入れてくれないか」';
  return '「おや、旅人さんか。嵐の夜にようこそ。……灯りが消えちまってね、引き出しも開けられやしないんだ」';
}

/** What Maro says when talked to again: he counts the visits. */
function keeperRepeatLine(state) {
  state.talkCount += 1;
  if (state.talkCount === 1) return keeperOpeningLine(state);
  if (!state.lampLit) {
    return '「すまないね。ランプに火が入れば、話もはずむんだが。マッチを持っているだろう？」';
  }
  if (state.letterGiven && !state.hasKey) {
    return '「手紙の礼は、鍵で返させてくれ。……ほら、真鍮の鍵だよ」';
  }
  if (!state.hasKey) return '「鍵ならここにある。……ほら、真鍮の鍵だよ。引き出しを開けておくれ」';
  if (!state.drawerOpen) return '「引き出しは机の右側だよ。鍵を差して、ゆっくり回すんだ」';
  return '「あの手紙は、娘への最後の手紙だ。……読んで、届けてやってくれないか」';
}

/** Narration lines for looking at things without using an item. */
var NARRATION = {
  windowDark: '丸窓の外は嵐の海。灯台の光だけが、暗い波の上をゆっくり回っている。',
  windowLit: '丸窓の外、灯台の光が力強く回っている。嵐の海に、ひとすじの道ができている。',
  lampDark: '机の上のランプ。芯はあるが、火が消えている。マッチがあれば灯せる。',
  lampLit: 'ランプの炎がゆらゆらと揺れている。小屋の中が、ほんのり温かい。',
  drawerLocked: '机の引き出し。鍵がかかっている。鍵穴は真鍮色に光っている。',
  drawerDark: '机の引き出し。……暗くて、鍵穴がよく見えない。まず灯りが要る。',
  drawerOpen: '引き出しが開いている。中には一通の手紙だけが、丁寧にしまわれていた。',
  keeperIdle: '灯台守のマロ。白いひげの老人が、消えたランプを見つめている。',
};

/** Pick the narration for a hotspot when the player just looks at it. */
function narrationForHotspot(state, hotspot) {
  if (hotspot === 'window') return state.lampLit ? NARRATION.windowLit : NARRATION.windowDark;
  if (hotspot === 'lamp') return state.lampLit ? NARRATION.lampLit : NARRATION.lampDark;
  if (hotspot === 'drawer') {
    if (state.drawerOpen) return NARRATION.drawerOpen;
    if (!state.lampLit) return NARRATION.drawerDark;
    return NARRATION.drawerLocked;
  }
  return NARRATION.keeperIdle;
}

/** The ending text, shown when the final letter is read. */
var ENDING_TEXT = '「ユイへ。灯台の灯りは、嵐の夜ほど強く回る。お父さんはね、灯りを守ることが、君を守ることだと思ってきた。……この手紙が届く頃には、きっと灯りも戻っている。元気でな」';
var ENDING_SUB = '—— マロは最後の手紙を読み終えると、そっと目を閉じた。丸窓の外、灯台の光が嵐の海を照らし続けている。旅人の持ち物には、もう何も残っていない。けれど小屋の中は、確かに明るかった。';
