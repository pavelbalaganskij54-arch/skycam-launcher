// Скрываем заставку через 3 секунды в первую очередь
setTimeout(function() {
  var boot = document.getElementById('boot-screen');
  if (boot) boot.style.display = 'none';
}, 3000);

var grid = [];
var curRow = 0;
var curCol = 0;
var isModalOpen = false;

var routes = {
  skycam_tv: 'tv.html',
  media: 'media.html',
  settings: 'settings.html',
  youtube: 'https://piped.video'
};

function rebuildGrid() {
  var rows = document.querySelectorAll('.row');
  grid = [];
  for (var r = 0; r < rows.length; r++) {
    grid.push(rows[r].querySelectorAll('.item'));
  }
}

function updateFocus() {
  var all = document.querySelectorAll('.item');
  for (var i = 0; i < all.length; i++) {
    all[i].className = 'item';
  }
  if (grid[curRow] && grid[curRow][curCol]) {
    grid[curRow][curCol].className = 'item active';
  }
}

function loadCustomTiles() {
  var saved = localStorage.getItem('custom_tiles');
  if (!saved) return;
  var tiles = JSON.parse(saved);
  var row2 = document.getElementById('row-2');
  var btnAdd = document.getElementById('btn-add');
  if (!row2 || !btnAdd) return;

  for (var i = 0; i < tiles.length; i++) {
    var div = document.createElement('div');
    div.className = 'item';
    div.setAttribute('data-action', 'custom');
    div.setAttribute('data-url', tiles[i].url);

    var cardHtml = '';
    if (tiles[i].img) {
      cardHtml = '<div class="card card-white"><img src="' + tiles[i].img + '" alt="' + tiles[i].title + '" class="card-img"></div>';
    } else {
      cardHtml = '<div class="card card-custom">' + tiles[i].title.substring(0, 3).toUpperCase() + '</div>';
    }

    div.innerHTML = cardHtml + '<div class="label">' + tiles[i].title + '</div>';
    row2.insertBefore(div, btnAdd);
  }
}

function openModal() {
  var modal = document.getElementById('add-modal');
  if (!modal) return;
  isModalOpen = true;
  modal.style.display = 'flex';
  document.getElementById('new-title').value = '';
  document.getElementById('new-url').value = 'http://';
  document.getElementById('new-img').value = 'img/';
  document.getElementById('new-title').focus();
}

function closeModal() {
  var modal = document.getElementById('add-modal');
  if (!modal) return;
  isModalOpen = false;
  modal.style.display = 'none';
}

var saveBtn = document.getElementById('save-tile');
if (saveBtn) {
  saveBtn.onclick = function() {
    var title = document.getElementById('new-title').value.trim();
    var url = document.getElementById('new-url').value.trim();
    var img = document.getElementById('new-img').value.trim();
    if (!title || !url) return;
    if (img === 'img/') img = '';

    var saved = localStorage.getItem('custom_tiles');
    var tiles = saved ? JSON.parse(saved) : [];
    tiles.push({ title: title, url: url, img: img });
    localStorage.setItem('custom_tiles', JSON.stringify(tiles));

    closeModal();
    location.reload();
  };
}

var cancelBtn = document.getElementById('cancel-tile');
if (cancelBtn) {
  cancelBtn.onclick = closeModal;
}

document.onkeydown = function(e) {
  e = e || window.event;
  var key = e.keyCode;

  if (isModalOpen) {
    if (key === 27) closeModal();
    return;
  }

  if (key === 37) {
    curCol--;
    if (curCol < 0) curCol = grid[curRow].length - 1;
    updateFocus();
  } else if (key === 39) {
    curCol++;
    if (curCol >= grid[curRow].length) curCol = 0;
    updateFocus();
  } else if (key === 38) {
    if (curRow > 0) {
      curRow--;
      if (curCol >= grid[curRow].length) curCol = grid[curRow].length - 1;
      updateFocus();
    }
  } else if (key === 40) {
    if (curRow < grid.length - 1) {
      curRow++;
      if (curCol >= grid[curRow].length) curCol = grid[curRow].length - 1;
      updateFocus();
    }
  } else if (key === 13) {
    var currentItem = grid[curRow][curCol];
    var action = currentItem.getAttribute('data-action');

    if (action === 'add') {
      openModal();
    } else if (action === 'custom') {
      window.location.href = currentItem.getAttribute('data-url');
    } else if (routes[action]) {
      window.location.href = routes[action];
    }
  }
};

function updateClock() {
  var now = new Date();
  var h = ('0' + now.getHours()).slice(-2);
  var m = ('0' + now.getMinutes()).slice(-2);
  var clockEl = document.getElementById('clock');
  if (clockEl) clockEl.innerHTML = h + ':' + m;
}

loadCustomTiles();
rebuildGrid();
updateFocus();
setInterval(updateClock, 1000);
updateClock();
