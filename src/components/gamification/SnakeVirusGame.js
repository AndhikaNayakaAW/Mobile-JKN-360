import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const BOARD_ROWS = 16;
const BOARD_COLS = 16;
const TARGET_SCORE = 6;

const createInitialSnake = () => [
  { x: 5, y: 8 },
  { x: 4, y: 8 },
  { x: 3, y: 8 },
];

const randomCell = (exclude = []) => {
  const occupied = new Set(exclude.map((cell) => `${cell.x}-${cell.y}`));
  let attempt = 0;
  while (attempt < 200) {
    const x = Math.floor(Math.random() * BOARD_COLS);
    const y = Math.floor(Math.random() * BOARD_ROWS);
    const key = `${x}-${y}`;
    if (!occupied.has(key)) {
      return { x, y };
    }
    attempt += 1;
  }
  return { x: 1, y: 1 };
};

const isOpposite = (dirA, dirB) => {
  if (dirA === 'UP' && dirB === 'DOWN') return true;
  if (dirA === 'DOWN' && dirB === 'UP') return true;
  if (dirA === 'LEFT' && dirB === 'RIGHT') return true;
  if (dirA === 'RIGHT' && dirB === 'LEFT') return true;
  return false;
};

const getNextHead = (head, direction) => {
  switch (direction) {
    case 'UP':
      return { x: head.x, y: head.y - 1 };
    case 'DOWN':
      return { x: head.x, y: head.y + 1 };
    case 'LEFT':
      return { x: head.x - 1, y: head.y };
    case 'RIGHT':
    default:
      return { x: head.x + 1, y: head.y };
  }
};

const SnakeVirusGame = ({ onProgress, onComplete, onRequestClose }) => {
  const [snake, setSnake] = useState(createInitialSnake());
  const [direction, setDirection] = useState('RIGHT');
  const [food, setFood] = useState(() => randomCell(createInitialSnake()));
  const [score, setScore] = useState(0);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [tickSpeed, setTickSpeed] = useState(220);
  const completedRef = useRef(false);

  const handleSetDirection = useCallback(
    (nextDirection) => {
      setDirection((prev) => {
        if (isOpposite(prev, nextDirection)) {
          return prev;
        }
        return nextDirection;
      });
    },
    [setDirection]
  );

  const resetGame = useCallback(() => {
    const initialSnake = createInitialSnake();
    setSnake(initialSnake);
    setDirection('RIGHT');
    setFood(randomCell(initialSnake));
    setScore(0);
    setRunning(false);
    setGameOver(false);
    setTickSpeed(220);
    completedRef.current = false;
    onProgress?.(0);
  }, [onProgress]);

  const startGame = useCallback(() => {
    resetGame();
    setRunning(true);
  }, [resetGame]);

  const advanceSnake = useCallback(() => {
    setSnake((prevSnake) => {
      const currentHead = prevSnake[0];
      const nextHead = getNextHead(currentHead, direction);

      const hitsWall =
        nextHead.x < 0 ||
        nextHead.x >= BOARD_COLS ||
        nextHead.y < 0 ||
        nextHead.y >= BOARD_ROWS;
      const hitsBody = prevSnake.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);

      if (hitsWall || hitsBody) {
        setGameOver(true);
        setRunning(false);
        if (!completedRef.current) {
          onProgress?.(0);
        }
        return prevSnake;
      }

      const eatsFood = nextHead.x === food.x && nextHead.y === food.y;
      const nextSnake = [nextHead, ...prevSnake];
      if (!eatsFood) {
        nextSnake.pop();
      }

      if (eatsFood) {
        setScore((prev) => {
          const nextScore = prev + 1;
          const progress = Math.min((nextScore / TARGET_SCORE) * 100, 100);
          onProgress?.(progress);
          if (nextScore >= TARGET_SCORE && !completedRef.current) {
            completedRef.current = true;
            onComplete?.({ score: nextScore });
            setRunning(false);
          }
          return nextScore;
        });
        setFood(randomCell(nextSnake));
        setTickSpeed((prev) => Math.max(prev - 10, 120));
      }

      return nextSnake;
    });
  }, [direction, food, onComplete, onProgress]);

  useEffect(() => {
    if (!running || gameOver) {
      return undefined;
    }
    const interval = setInterval(() => {
      advanceSnake();
    }, tickSpeed);
    return () => clearInterval(interval);
  }, [advanceSnake, running, gameOver, tickSpeed]);

  useEffect(() => {
    const cleanup = () => {
      setRunning(false);
    };
    return cleanup;
  }, []);

  const board = useMemo(() => {
    const cells = [];
    const snakeCells = new Set(snake.map((segment) => `${segment.x}-${segment.y}`));
    for (let row = 0; row < BOARD_ROWS; row += 1) {
      const rowCells = [];
      for (let col = 0; col < BOARD_COLS; col += 1) {
        const key = `${col}-${row}`;
        let type = 'empty';
        if (food.x === col && food.y === row) {
          type = 'food';
        } else if (snakeCells.has(key)) {
          type = 'snake';
        }
        rowCells.push({ key, type });
      }
      cells.push(rowCells);
    }
    return cells;
  }, [food, snake]);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.heading}>Snake Virus Hunter</Text>
      <Text style={styles.subheading}>
        Kendalikan ular untuk memakan virus hijau. Hindari menabrak dinding maupun tubuh sendiri.
      </Text>
      <View style={styles.statsRow}>
        <Text style={styles.statLabel}>Skor: {score}</Text>
        <Text style={styles.statLabel}>Target: {TARGET_SCORE}</Text>
      </View>

      <View style={styles.boardWrapper}>
        {board.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.boardRow}>
            {row.map((cell) => (
              <View
                key={cell.key}
                style={[
                  styles.boardCell,
                  cell.type === 'snake' && styles.boardCellSnake,
                  cell.type === 'food' && styles.boardCellFood,
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      <View style={styles.controls}>
        <View style={styles.controlRow}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleSetDirection('UP')}
            activeOpacity={0.85}
          >
            <Text style={styles.controlText}>↑</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.controlRow}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleSetDirection('LEFT')}
            activeOpacity={0.85}
          >
            <Text style={styles.controlText}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleSetDirection('DOWN')}
            activeOpacity={0.85}
          >
            <Text style={styles.controlText}>↓</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => handleSetDirection('RIGHT')}
            activeOpacity={0.85}
          >
            <Text style={styles.controlText}>→</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.footer}>
        {gameOver ? <Text style={styles.gameOverText}>Game Over! Coba lagi, ya.</Text> : null}
        {completedRef.current ? (
          <Text style={styles.gameWinText}>Misi selesai! Virus berhasil dibersihkan.</Text>
        ) : null}
        <TouchableOpacity style={styles.primaryButton} onPress={startGame} activeOpacity={0.85}>
          <Text style={styles.primaryButtonText}>{running ? 'Restart' : 'Mulai Game'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={onRequestClose} activeOpacity={0.85}>
          <Text style={styles.secondaryButtonText}>Tutup</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#081226',
    borderRadius: 18,
    padding: 20,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f8fbff',
  },
  subheading: {
    marginTop: 6,
    fontSize: 13,
    color: '#dbeafe',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#38bdf8',
  },
  boardWrapper: {
    marginTop: 16,
    alignSelf: 'center',
    backgroundColor: '#0b1b36',
    padding: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  boardRow: {
    flexDirection: 'row',
  },
  boardCell: {
    width: 16,
    height: 16,
    margin: 1,
    borderRadius: 3,
    backgroundColor: '#13284b',
  },
  boardCellSnake: {
    backgroundColor: '#38bdf8',
  },
  boardCellFood: {
    backgroundColor: '#22c55e',
  },
  controls: {
    marginTop: 18,
    alignItems: 'center',
  },
  controlRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  controlButton: {
    width: 64,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#38bdf8',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  controlText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#38bdf8',
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  gameOverText: {
    fontSize: 13,
    color: '#fda4af',
    marginBottom: 8,
  },
  gameWinText: {
    fontSize: 13,
    color: '#bbf7d0',
    marginBottom: 8,
  },
  primaryButton: {
    marginTop: 8,
    borderRadius: 16,
    backgroundColor: '#38bdf8',
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  primaryButtonText: {
    color: '#081226',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    marginTop: 12,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 24,
    backgroundColor: 'transparent',
  },
  secondaryButtonText: {
    color: '#dbeafe',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default SnakeVirusGame;
