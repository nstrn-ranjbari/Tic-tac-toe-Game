import React, { useState, useEffect } from "react";
import "../css/main.css";

type Player = "X" | "O" | null;
type Difficulty = "easy" | "medium" | "hard";

const WINNING_COMBINATIONS: [number, number][][] = [
  [[0, 0], [0, 1], [0, 2]],
  [[1, 0], [1, 1], [1, 2]],
  [[2, 0], [2, 1], [2, 2]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 1], [1, 1], [2, 1]],
  [[0, 2], [1, 2], [2, 2]],
  [[0, 0], [1, 1], [2, 2]],
  [[0, 2], [1, 1], [2, 0]],
];

const TicTacToe: React.FC = () => {
  const [board, setBoard] = useState<Player[][]>([
    [null, null, null],
    [null, null, null],
    [null, null, null],
  ]);

  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [winner, setWinner] = useState<Player | "draw" | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");

  // بررسی برنده یا مساوی
  const checkWinner = (b: Player[][]): Player | "draw" | null => {
    for (let combo of WINNING_COMBINATIONS) {
      let [[x1, y1], [x2, y2], [x3, y3]] = combo;
      if (b[x1][y1] && b[x1][y1] === b[x2][y2] && b[x1][y1] === b[x3][y3]) {
        return b[x1][y1];
      }
    }
    if (b.flat().every(cell => cell)) return "draw";
    return null;
  };

  // الگوریتم Minimax برای AI
  const minimax = (b: Player[][], isMaximizing: boolean): number => {
    const result = checkWinner(b);
    if (result === "O") return 10;
    if (result === "X") return -10;
    if (result === "draw") return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          if (!b[i][j]) {
            b[i][j] = "O";
            let score = minimax(b, false);
            b[i][j] = null;
            bestScore = Math.max(score, bestScore);
          }
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          if (!b[i][j]) {
            b[i][j] = "X";
            let score = minimax(b, true);
            b[i][j] = null;
            bestScore = Math.min(score, bestScore);
          }
        }
      }
      return bestScore;
    }
  };

  // حرکت AI
  const aiMove = () => {
    const availableMoves: [number, number][] = [];
    board.forEach((row, i) => row.forEach((cell, j) => { if (!cell) availableMoves.push([i, j]); }));

    if (availableMoves.length === 0) return;

    let move: [number, number] = availableMoves[0];

    if (difficulty === "easy") {
      move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
    } else if (difficulty === "medium") {
      if (Math.random() < 0.5) {
        move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
      } else {
        let bestScore = -Infinity;
        for (let [i, j] of availableMoves) {
          board[i][j] = "O";
          const score = minimax(board, false);
          board[i][j] = null;
          if (score > bestScore) {
            bestScore = score;
            move = [i, j];
          }
        }
      }
    } else { // hard
      let bestScore = -Infinity;
      for (let [i, j] of availableMoves) {
        board[i][j] = "O";
        const score = minimax(board, false);
        board[i][j] = null;
        if (score > bestScore) {
          bestScore = score;
          move = [i, j];
        }
      }
    }

    const newBoard = board.map(row => row.slice());
    newBoard[move[0]][move[1]] = "O";
    setBoard(newBoard);
    setCurrentPlayer("X");
  };

  // کلیک کاربر
  const handleClick = (i: number, j: number) => {
    if (board[i][j] || winner || currentPlayer !== "X") return; // فقط وقتی نوبت X است اجازه حرکت
    const newBoard = board.map(row => row.slice());
    newBoard[i][j] = "X";
    setBoard(newBoard);
    setCurrentPlayer("O");
  };

  // بررسی تغییرات board یا نوبت
  useEffect(() => {
    const result = checkWinner(board);
    if (result) {
      setWinner(result);
      return;
    }
    if (currentPlayer === "O") {
      const timer = setTimeout(aiMove, 500);
      return () => clearTimeout(timer);
    }
  }, [board, currentPlayer]);

  // ریست بازی
  const resetGame = () => {
    setBoard([
      [null, null, null],
      [null, null, null],
      [null, null, null],
    ]);
    setCurrentPlayer("X");
    setWinner(null);
  };

  // ریست بازی هنگام تغییر مود
  useEffect(() => {
    resetGame();
  }, [difficulty]);

  return (
    <div id="container">
      <h1>Tic Tac Toe</h1>
      <div className="game-header">
        <div className="mode-selector">
          <label>Game Mode</label>
          <select value={difficulty} onChange={e => setDifficulty(e.target.value as Difficulty)}>
            <option value="easy">easy</option>
            <option value="medium">medium</option>
            <option value="hard">hard</option>
          </select>
        </div>
        <button className="reset-btn" onClick={resetGame}>Reset Game</button>
      </div>

      <div className="game-body">
        {board.map((row, i) => (
          <div key={i} className="board-row">
            {row.map((cell, j) => (
              <div key={j} className="cell" onClick={() => handleClick(i, j)}>
                {cell && <span className={cell === "X" ? "x" : "o"}>{cell}</span>}
              </div>
            ))}
          </div>
        ))}
      </div>

      {winner && (
        <div className="winner-message">
          {winner === "draw" ? "Equal" : `WINNER: ${winner}`}
        </div>
      )}
    </div>
  );
};

export default TicTacToe;
