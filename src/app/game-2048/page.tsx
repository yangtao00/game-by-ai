'use client';

import {
  type FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

import { Button, message } from 'antd';

type Grid = number[][]; // 0 表示空

const GRID_SIZE = 4;
const START_TILES = 2;

const randomTileValue = () => (Math.random() < 0.9 ? 2 : 4);

const createEmptyGrid = (): Grid =>
  Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));

const getEmptyCells = (grid: Grid): Array<{ r: number; c: number }> => {
  const cells: Array<{ r: number; c: number }> = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) cells.push({ r, c });
    }
  }
  return cells;
};

const spawnRandom = (grid: Grid): Grid => {
  const empty = getEmptyCells(grid);
  if (empty.length === 0) return grid;
  const pick = empty[Math.floor(Math.random() * empty.length)];
  const next = grid.map(row => row.slice());
  next[pick.r][pick.c] = randomTileValue();
  return next;
};

const equalGrid = (a: Grid, b: Grid): boolean => {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (a[r][c] !== b[r][c]) return false;
    }
  }
  return true;
};

type MoveResult = { grid: Grid; scoreGain: number };

const slideAndMerge = (
  line: number[],
): { line: number[]; scoreGain: number } => {
  const filtered = line.filter(v => v !== 0);
  const result: number[] = [];
  let scoreGain = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
      const merged = filtered[i] * 2;
      result.push(merged);
      scoreGain += merged;
      i++; // 跳过合并的下一个
    } else {
      result.push(filtered[i]);
    }
  }
  while (result.length < GRID_SIZE) result.push(0);
  return { line: result, scoreGain };
};

const moveLeft = (grid: Grid): MoveResult => {
  let totalGain = 0;
  const next = grid.map(row => {
    const { line, scoreGain } = slideAndMerge(row);
    totalGain += scoreGain;
    return line;
  });
  return { grid: next, scoreGain: totalGain };
};

const reverse = (arr: number[]) => arr.slice().reverse();
const transpose = (g: Grid): Grid => {
  const t = createEmptyGrid();
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      t[c][r] = g[r][c];
    }
  }
  return t;
};

const moveRight = (grid: Grid): MoveResult => {
  let totalGain = 0;
  const next = grid.map(row => {
    const { line, scoreGain } = slideAndMerge(reverse(row));
    totalGain += scoreGain;
    return reverse(line);
  });
  return { grid: next, scoreGain: totalGain };
};

const moveUp = (grid: Grid): MoveResult => {
  const { grid: moved, scoreGain } = moveLeft(transpose(grid));
  return { grid: transpose(moved), scoreGain };
};

const moveDown = (grid: Grid): MoveResult => {
  const { grid: moved, scoreGain } = moveRight(transpose(grid));
  return { grid: transpose(moved), scoreGain };
};

const anyMovesAvailable = (grid: Grid): boolean => {
  if (getEmptyCells(grid).length > 0) return true;
  // 检查相邻可合并
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const v = grid[r][c];
      if (r + 1 < GRID_SIZE && grid[r + 1][c] === v) return true;
      if (c + 1 < GRID_SIZE && grid[r][c + 1] === v) return true;
    }
  }
  return false;
};

const tileClass = (value: number): string => {
  const base =
    'rounded-md font-bold flex items-center justify-center select-none';
  const size = 'h-[72px] w-[72px] md:h-[88px] md:w-[88px] text-xl md:text-2xl';
  if (value === 0) return `${base} ${size} bg-[#cdc1b4]`;
  const text = value <= 4 ? 'text-[#776e65]' : 'text-white';
  const map: Record<number, string> = {
    2: 'bg-[#eee4da]',
    4: 'bg-[#ede0c8]',
    8: 'bg-[#f2b179]',
    16: 'bg-[#f59563]',
    32: 'bg-[#f67c5f]',
    64: 'bg-[#f65e3b]',
    128: 'bg-[#edcf72]',
    256: 'bg-[#edcc61]',
    512: 'bg-[#edc850]',
    1024: 'bg-[#edc53f]',
    2048: 'bg-[#edc22e]',
  };
  const bg = map[value] ?? 'bg-[#3c3a32]';
  return `${base} ${size} ${bg} ${text}`;
};

const BEST_SCORE_KEY = 'akc_agent_2048_best_score';

const Game2048Page: FC = () => {
  const [grid, setGrid] = useState<Grid>(() => {
    let g = createEmptyGrid();
    for (let i = 0; i < START_TILES; i++) g = spawnRandom(g);
    return g;
  });
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [isOver, setIsOver] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = Number(localStorage.getItem(BEST_SCORE_KEY) || '0');
    if (!Number.isNaN(stored)) setBest(stored);
  }, []);

  useEffect(() => {
    if (score > best) {
      setBest(score);
      if (typeof window !== 'undefined') {
        localStorage.setItem(BEST_SCORE_KEY, String(score));
      }
    }
  }, [score, best]);

  const resetGame = useCallback(() => {
    let g = createEmptyGrid();
    for (let i = 0; i < START_TILES; i++) g = spawnRandom(g);
    setGrid(g);
    setScore(0);
    setIsOver(false);
  }, []);

  const doMove = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      if (isOver) return;
      let result: MoveResult;
      if (dir === 'left') result = moveLeft(grid);
      else if (dir === 'right') result = moveRight(grid);
      else if (dir === 'up') result = moveUp(grid);
      else result = moveDown(grid);

      if (!equalGrid(result.grid, grid)) {
        const withSpawn = spawnRandom(result.grid);
        setGrid(withSpawn);
        setScore(prev => prev + result.scoreGain);
        if (!anyMovesAvailable(withSpawn)) {
          setIsOver(true);
          message.warning('游戏结束');
        }
      }
    },
    [grid, isOver],
  );

  // 键盘控制
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['arrowleft', 'a'].includes(key)) {
        e.preventDefault();
        doMove('left');
      } else if (['arrowright', 'd'].includes(key)) {
        e.preventDefault();
        doMove('right');
      } else if (['arrowup', 'w'].includes(key)) {
        e.preventDefault();
        doMove('up');
      } else if (['arrowdown', 's'].includes(key)) {
        e.preventDefault();
        doMove('down');
      }
    };
    window.addEventListener('keydown', handleKey, { passive: false });
    return () => window.removeEventListener('keydown', handleKey);
  }, [doMove]);

  // 触控滑动
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!touchStartRef.current) return;
      const { x, y } = touchStartRef.current;
      const t = e.changedTouches[0];
      const dx = t.clientX - x;
      const dy = t.clientY - y;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      if (Math.max(ax, ay) < 24) return; // 最小滑动阈值
      if (ax > ay) doMove(dx > 0 ? 'right' : 'left');
      else doMove(dy > 0 ? 'down' : 'up');
      touchStartRef.current = null;
    },
    [doMove],
  );

  const gridContainerStyle = useMemo<CSSProperties>(() => {
    return {
      gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
      gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
    };
  }, []);

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <div className="w-[360px] md:w-[420px]">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <div className="text-2xl font-extrabold text-[#776e65]">2048</div>
            <div className="text-xs text-[#8f8a86]">
              方向键 / WASD / 触控滑动
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-md bg-[#bbada0] px-3 py-2 text-center text-white">
              <div className="text-[10px] leading-none">SCORE</div>
              <div className="text-lg leading-none font-bold">{score}</div>
            </div>
            <div className="rounded-md bg-[#bbada0] px-3 py-2 text-center text-white">
              <div className="text-[10px] leading-none">BEST</div>
              <div className="text-lg leading-none font-bold">{best}</div>
            </div>
            <Button onClick={resetGame}>新游戏</Button>
          </div>
        </div>

        <div className="mb-3 grid grid-cols-4 gap-2">
          <Button onClick={() => doMove('up')}>上</Button>
          <div />
          <div />
          <div />
          <Button onClick={() => doMove('left')}>左</Button>
          <div />
          <Button onClick={() => doMove('right')}>右</Button>
          <div />
          <div />
          <div />
          <Button onClick={() => doMove('down')}>下</Button>
          <div />
        </div>

        <div
          className="rounded-lg bg-[#bbada0] p-2 select-none md:p-3"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="grid gap-2 md:gap-3" style={gridContainerStyle}>
            {grid.map((row, rIdx) =>
              row.map((v, cIdx) => (
                <div key={`${rIdx}-${cIdx}`} className={tileClass(v)}>
                  {v !== 0 ? v : ''}
                </div>
              )),
            )}
          </div>
        </div>

        {isOver && (
          <div className="mt-3 rounded-md bg-yellow-50 p-3 text-center text-yellow-700">
            游戏结束，点击“新游戏”再来一把！
          </div>
        )}
      </div>
    </div>
  );
};

export default Game2048Page;
