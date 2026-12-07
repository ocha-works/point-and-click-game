/* Wiring for 灯台守の最後の手紙: hotspots, inventory, dialogue, the ending,
   and the animation loop. No network requests: everything is local files. */
'use strict';

var gameState = createGameState();
var sceneCanvas = document.getElementById('scene');
var sceneCtx = sceneCanvas.getContext('2d');
var dialogueLineEl = document.getElementById('dialogue-line');
var speakerEl = document.getElementById('speaker');
var slotsEl = document.getElementById('inventory-slots');
var cursorHintEl = document.getElementById('cursor-hint');
var endingEl = document.getElementById('ending');
var endingTextEl = document.getElementById('ending-text');
var endingSubEl = document.getElementById('ending-sub');
var statusEl = document.getElementById('status');

/** Show a line in the dialogue box and announce it for screen readers. */
function showDialogueLine(line, speaker) {
  dialogueLineEl.textContent = line;
  speakerEl.textContent = speaker;
  statusEl.textContent = speaker + '：' + line;
}

/** Play a sound effect and refresh the inventory strip. */
function afterPuzzleStep(result) {
  showDialogueLine(result.line, result.speaker);
  playSoundEffect(result.sound);
  renderInventory(gameState, slotsEl, onInventorySelect, onInventoryExamine);
}

/** Clicking an inventory slot selects it; the final letter is read instead. */
function onInventorySelect(itemId) {
  if (itemId === 'finalLetter') {
    readFinalLetterAndEnd();
    return;
  }
  toggleSelectedItem(gameState, itemId);
  var def = ITEM_DEFS[itemId];
  if (gameState.selectedItemId === itemId) {
    showDialogueLine(def.blurb + ' 場所を選んで使う。', 'あなた');
  } else {
    showDialogueLine(def.name + 'をしまった。', 'あなた');
  }
  renderInventory(gameState, slotsEl, onInventorySelect, onInventoryExamine);
}

/** Double-clicking an item examines it closely. */
function onInventoryExamine(itemId, definition) {
  if (itemId === 'finalLetter') {
    readFinalLetterAndEnd();
    return;
  }
  showDialogueLine(definition.blurb, 'あなた');
  playClickSound();
}

/** Read the final letter and show the ending card. */
function readFinalLetterAndEnd() {
  if (!readFinalLetter(gameState)) return;
  endingTextEl.textContent = ENDING_TEXT;
  endingSubEl.textContent = ENDING_SUB;
  endingEl.hidden = false;
  playChimeSound();
  showDialogueLine('最後の手紙を読み終えた。—— エンディング', 'あなた');
  renderInventory(gameState, slotsEl, onInventorySelect, onInventoryExamine);
}

/** Clicking a hotspot: use the selected item, or look / talk. */
function onHotspotClick(hotspot) {
  if (gameState.ended) return;
  playClickSound();
  var selected = gameState.selectedItemId;
  var result;
  if (selected !== null) {
    result = useItemOnHotspot(gameState, selected, hotspot);
    gameState.selectedItemId = null;
  } else {
    result = lookAtHotspot(gameState, hotspot);
  }
  afterPuzzleStep(result);
}

/** The cursor hint names the action the hotspot will answer with. */
function showCursorHint(hotspot, event) {
  var stage = document.getElementById('stage');
  var rect = stage.getBoundingClientRect();
  cursorHintEl.style.display = 'block';
  cursorHintEl.style.left = (event.clientX - rect.left + 14) + 'px';
  cursorHintEl.style.top = (event.clientY - rect.top + 14) + 'px';
  var verb = cursorVerbFor(gameState, hotspot);
  cursorHintEl.textContent = gameState.selectedItemId !== null
    ? ITEM_DEFS[gameState.selectedItemId].name + 'を' + verb
    : verb;
}

function hideCursorHint() {
  cursorHintEl.style.display = 'none';
}

/** Screenshot presets: ?shot=start|lamp|key|end sets a solved state on load. */
function applyShotPreset() {
  var shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'lamp' || shot === 'key' || shot === 'end') {
    gameState.lampLit = true;
    showDialogueLine('マッチを擦ると、ランプにぽっと火が灯った。小屋の中がほんのり明るくなる。', 'あなた');
  }
  if (shot === 'key' || shot === 'end') {
    gameState.hasKey = true;
    stateGiveItem(gameState, 'key');
    showDialogueLine('「礼に鍵を渡そう。真鍮の鍵だ。机の引き出しを開けておくれ」', '灯台守マロ');
  }
  if (shot === 'end') {
    gameState.drawerOpen = true;
    gameState.hasFinalLetter = true;
    stateGiveItem(gameState, 'finalLetter');
    readFinalLetterAndEnd();
  }
}

/** Wire every hotspot button and start the animation loop. */
function startGame() {
  var hotspots = document.querySelectorAll('.hotspot');
  hotspots.forEach(function (button) {
    var hotspot = button.dataset.hotspot;
    button.addEventListener('click', function () { onHotspotClick(hotspot); });
    button.addEventListener('mousemove', function (event) { showCursorHint(hotspot, event); });
    button.addEventListener('mouseleave', hideCursorHint);
  });
  document.getElementById('ending-restart').addEventListener('click', function () {
    window.location.href = window.location.pathname;
  });
  renderInventory(gameState, slotsEl, onInventorySelect, onInventoryExamine);
  applyShotPreset();
  renderInventory(gameState, slotsEl, onInventorySelect, onInventoryExamine);

  var startedAt = performance.now();
  var animate = function (now) {
    paintScene(sceneCtx, gameState, (now - startedAt) / 1000);
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}

startGame();
