/* Puzzles for 灯台守の最後の手紙: three story steps, solved in order.
   Every step is answered from the story, never by trying everything on
   everything: matches light the lamp, the keeper gives the key, the key
   opens the drawer, and the drawer holds the last letter. */
'use strict';

/**
 * Use the selected inventory item on a hotspot.
 * Returns { line, speaker, sound } for the UI to show and play.
 */
function useItemOnHotspot(state, itemId, hotspot) {
  if (hotspot === 'lamp' && itemId === 'matches') {
    if (state.lampLit) return { line: 'ランプはもう灯っている。炎がゆらゆらと揺れている。', speaker: 'あなた', sound: 'none' };
    state.lampLit = true;
    return { line: 'マッチを擦ると、ランプにぽっと火が灯った。小屋の中がほんのり明るくなる。', speaker: 'あなた', sound: 'chime' };
  }
  if (hotspot === 'drawer' && itemId === 'key') {
    if (state.drawerOpen) return { line: '引き出しはもう開いている。', speaker: 'あなた', sound: 'none' };
    if (!state.lampLit) return { line: '暗くて鍵穴が見つからない。まずランプに火を入れよう。', speaker: 'あなた', sound: 'none' };
    state.drawerOpen = true;
    state.hasFinalLetter = true;
    stateGiveItem(state, 'finalLetter');
    return { line: '鍵を回すと、引き出しが静かに開いた。中には一通の手紙。——「娘ユイへ」と書かれている。', speaker: 'あなた', sound: 'chime' };
  }
  if (hotspot === 'keeper' && itemId === 'letter') {
    if (state.letterGiven) return { line: '手紙はもうマロに渡した。', speaker: 'あなた', sound: 'none' };
    state.letterGiven = true;
    stateTakeItem(state, 'letter');
    return { line: '「娘のユイからの手紙だよ」—— マロは封筒を受け取ると、しばらく黙って見つめた。「……ありがとう。灯りが戻ったら、ゆっくり読むよ」', speaker: '灯台守マロ', sound: 'chime' };
  }
  if (hotspot === 'keeper' && itemId === 'finalLetter') {
    return { line: '「その手紙は……わしが書いた最後の手紙だ。読んで、娘に届けてやってくれないか」', speaker: '灯台守マロ', sound: 'none' };
  }
  return { line: wrongUseLine(itemId, hotspot), speaker: 'あなた', sound: 'none' };
}

/** A gentle refusal that hints at the story instead of saying "no". */
function wrongUseLine(itemId, hotspot) {
  if (itemId === 'matches') return 'マッチを擦る場所はここじゃない。火が要るのは、机の上のランプだ。';
  if (itemId === 'key') return 'この鍵が合うのは、机の引き出しの鍵穴だけだ。';
  if (itemId === 'letter') return 'この手紙の宛名は灯台守マロだ。渡す相手は、あの老人だけだ。';
  if (itemId === 'finalLetter') return 'この手紙は読むものだ。持ち物の欄で、もう一度よく見てみよう。';
  return 'それはここでは使えなさそうだ。';
}

/**
 * Talk to Maro. He remembers the lamp and the letter, and hands over the
 * brass key once the lamp is lit — the story's second puzzle step.
 */
function talkToKeeper(state) {
  if (!state.lampLit) {
    state.talkedBeforeLamp = true;
    return { line: keeperRepeatLine(state), speaker: '灯台守マロ', sound: 'none' };
  }
  if (!state.hasKey) {
    state.hasKey = true;
    state.talkedAfterLamp = true;
    stateGiveItem(state, 'key');
    var thanks = state.letterGiven
      ? '「手紙を届けてくれた上に、灯りまで……礼はこれで返させてくれ。真鍮の鍵だ。引き出しを開けておくれ」'
      : '「おお、明るくなった！　礼に鍵を渡そう。真鍮の鍵だ。机の引き出しを開けておくれ」';
    return { line: thanks, speaker: '灯台守マロ', sound: 'chime' };
  }
  return { line: keeperRepeatLine(state), speaker: '灯台守マロ', sound: 'none' };
}

/**
 * Look at a hotspot with no item selected: narration, or a talk for Maro.
 */
function lookAtHotspot(state, hotspot) {
  if (hotspot === 'keeper') return talkToKeeper(state);
  return { line: narrationForHotspot(state, hotspot), speaker: 'あなた', sound: 'none' };
}

/** Read the final letter: the ending. Returns true when the game ends. */
function readFinalLetter(state) {
  if (!state.hasFinalLetter) return false;
  state.finalLetterRead = true;
  state.ended = true;
  return true;
}
