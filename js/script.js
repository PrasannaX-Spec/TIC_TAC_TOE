// js/script.js
const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restartBtn');
const playerXInput = document.getElementById('playerX');
const playerOInput = document.getElementById('playerO');

const clickSound = document.getElementById('clickSound');
const winSound = document.getElementById('winSound');
const tieSound = document.getElementById('tieSound');

let board = Array(9).fill('');
let currentPlayer = "X";
let gameStillGoing = true;
let moves = [];

const winningCombos = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// Helper: get player name
function getPlayerName(player){
  return player === "X" ? (playerXInput.value || 'Player X') : (playerOInput.value || 'Player O');
}

// Render board and update neon styles
function renderBoard(){
  boardEl.querySelectorAll('.cell').forEach((cell,i)=>{
    cell.textContent = board[i];
    cell.classList.remove('win','placeX','placeO');
    cell.style.transform='scale(1)';
    if(board[i]==='X') cell.classList.add('placeX');
    if(board[i]==='O') cell.classList.add('placeO');
  });

  if(gameStillGoing){
    statusEl.textContent = `Current: ${getPlayerName(currentPlayer)}`;
  }
}

// Handle click on cells
function handleCellClick(e){
  if(!gameStillGoing) return;
  const idx = parseInt(e.target.dataset.index);
  if(board[idx]!=='') return;

  board[idx] = currentPlayer;
  moves.push({player: currentPlayer,pos:idx});

  clickSound.currentTime = 0;
  clickSound.play();

  renderBoard();
  checkGameOver();
  if(gameStillGoing) flipPlayer();
}

// Switch players
function flipPlayer(){
  currentPlayer = currentPlayer==='X' ? 'O' : 'X';
  statusEl.textContent = `Current: ${getPlayerName(currentPlayer)}`;
}

// Check win or tie
function checkGameOver(){
  for(const combo of winningCombos){
    const [a,b,c] = combo;
    if(board[a] && board[a]===board[b] && board[a]===board[c]){
      gameStillGoing=false;
      highlightWinning(combo);
      const winnerName = getPlayerName(board[a]);
      statusEl.textContent = `${winnerName} won!`;
      winSound.play();
      saveResult(board[a]);
      launchConfetti();
      return;
    }
  }

  if(board.every(cell=>cell!=='') && gameStillGoing){
    gameStillGoing=false;
    statusEl.textContent = 'Tie.';
    tieSound.play();
    saveResult('Tie');
  }
}

// Highlight winning cells
function highlightWinning(combo){
  combo.forEach(i=>{
    const cell = boardEl.querySelector(`.cell[data-index="${i}"]`);
    cell.classList.add('win');
  });
}

// Confetti effect
function launchConfetti(){
  if(typeof confetti==='function'){
    confetti({particleCount:100, spread:70, origin:{y:0.6}});
  }
}

// Restart game
function restart(){
  board = Array(9).fill('');
  currentPlayer = 'X';
  gameStillGoing=true;
  moves=[];
  boardEl.classList.add('restart');
  setTimeout(()=> boardEl.classList.remove('restart'),500);
  renderBoard();
}

// Save result to backend
async function saveResult(winner){
  const payload = {
    player_x: playerXInput.value || 'Player X',
    player_o: playerOInput.value || 'Player O',
    winner: winner,
    moves: JSON.stringify(moves),
    notes: ''
  };

  try{
    const res = await fetch('api/api.php?action=create',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload)
    });
    const data = await res.json();
    console.log('Saved match:', data);
  } catch(err){ console.error('Could not save match',err); }
}

// Event listeners
boardEl.querySelectorAll('.cell').forEach(cell=>cell.addEventListener('click',handleCellClick));
restartBtn.addEventListener('click',restart);
renderBoard();
