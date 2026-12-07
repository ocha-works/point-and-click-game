/* Game state for 灯台守の最後の手紙: one cottage, one evening, one letter.
   The state is plain data; puzzles.js decides what changes it. */
'use strict';

/** The items the player can carry. `icon` is a drawn glyph, never an image file. */
var ITEM_DEFS = {
  letter: { id: 'letter', name: '封筒の手紙', icon: '\u2709', blurb: '差出人は「娘のユイ」。灯台守マロ宛ての手紙だ。' },
  matches: { id: 'matches', name: 'マッチ', icon: '\uD83D\uDD25', blurb: '擦れば火がつく、古いマッチ。あと数本だけ残っている。' },
  key: { id: 'key', name: '真鍮の鍵', icon: '\uD83D\uDD11', blurb: '磨かれた真鍮の鍵。机の引き出しの鍵穴に合いそうだ。' },
  finalLetter: { id: 'finalLetter', name: '最後の手紙', icon: '\uD83D\uDCDD', blurb: 'マロがずっと書けずにいた、娘への最後の手紙。' },
};

/** A fresh game: the messenger arrives with a letter and matches, nothing solved yet. */
function createGameState() {
  return {
    lampLit: false,
    letterGiven: false,
    talkedBeforeLamp: false,
    talkedAfterLamp: false,
    hasKey: false,
    drawerOpen: false,
    hasFinalLetter: false,
    finalLetterRead: false,
    ended: false,
    talkCount: 0,
    selectedItemId: null,
    inventory: ['letter', 'matches'],
  };
}

/** True when the player currently carries this item. */
function stateHasItem(state, itemId) {
  return state.inventory.indexOf(itemId) !== -1;
}

/** Add an item once; returns true when it was newly added. */
function stateGiveItem(state, itemId) {
  if (stateHasItem(state, itemId)) return false;
  state.inventory.push(itemId);
  return true;
}

/** Remove an item; returns true when it was carried. */
function stateTakeItem(state, itemId) {
  var at = state.inventory.indexOf(itemId);
  if (at === -1) return false;
  state.inventory.splice(at, 1);
  if (state.selectedItemId === itemId) state.selectedItemId = null;
  return true;
}

/** The three puzzle steps, in story order: lamp, key, drawer. */
function puzzleProgress(state) {
  var done = 0;
  if (state.lampLit) done += 1;
  if (state.hasKey) done += 1;
  if (state.drawerOpen) done += 1;
  return done;
}
