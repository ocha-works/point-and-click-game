/* Inventory strip for 灯台守の最後の手紙: always on screen, two objects
   at the start, and a click selects one to use on the scene. */
'use strict';

/** Build the slot buttons for the current inventory (at least 2 slots shown). */
function renderInventory(state, slotsEl, onSelect, onExamine) {
  slotsEl.textContent = '';
  var shown = Math.max(state.inventory.length, 2);
  for (var i = 0; i < shown; i += 1) {
    var itemId = state.inventory[i];
    var button = document.createElement('button');
    button.type = 'button';
    if (itemId === undefined) {
      button.className = 'inventory-slot empty';
      button.disabled = true;
      button.innerHTML = '<span class="item-icon">\u00B7</span><span class="item-name">—</span>';
      slotsEl.appendChild(button);
      continue;
    }
    var def = ITEM_DEFS[itemId];
    button.className = 'inventory-slot' + (state.selectedItemId === itemId ? ' selected' : '');
    button.dataset.item = itemId;
    button.setAttribute('aria-label', def.name + '：クリックで選ぶ、ダブルクリックで見る');
    button.innerHTML = '<span class="item-icon">' + def.icon + '</span>' +
      '<span class="item-name">' + def.name + '</span>';
    (function (id, definition) {
      button.addEventListener('click', function () { onSelect(id); });
      button.addEventListener('dblclick', function () { onExamine(id, definition); });
    })(itemId, def);
    slotsEl.appendChild(button);
  }
}

/** Toggle-select an item; returns the newly selected id or null. */
function toggleSelectedItem(state, itemId) {
  if (state.selectedItemId === itemId) {
    state.selectedItemId = null;
    return null;
  }
  state.selectedItemId = itemId;
  return itemId;
}

/** The action verb the cursor hint shows for a hotspot. */
function cursorVerbFor(state, hotspot) {
  if (state.selectedItemId === null) {
    if (hotspot === 'keeper') return '話す';
    if (hotspot === 'drawer') return state.drawerOpen ? '見る' : '開ける';
    return '調べる';
  }
  if (hotspot === 'keeper' && state.selectedItemId === 'letter') return '渡す';
  if (hotspot === 'lamp' && state.selectedItemId === 'matches') return '火をつける';
  if (hotspot === 'drawer' && state.selectedItemId === 'key') return '鍵を開ける';
  return '使う';
}
