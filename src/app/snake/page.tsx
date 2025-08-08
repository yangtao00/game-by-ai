'use client';

import Link from 'next/link';
import { Button, message } from 'antd';
import {
  type CSSProperties,
  type FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

type Direction = 'up' | 'down' | 'left' | 'right';

interface Position {
  row: number;
  col: number;
}

const GRID_ROWS = 20;
const GRID_COLS = 20;
const INITIAL_SPEED_MS = 160;
const MIN_SPEED_MS = 70;
const SPEED_STEP_MS = 6;
const BEST_SCORE_KEY = 'akc_agent_snake_best_score';

const addPosition = (p: Position, dir: Direction): Position => {
  if (dir === 'up') return { row: p.row - 1, col: p.col };
  if (dir === 'down') return { row: p.row + 1, col: p.col };
  if (dir === 'left') return { row: p.row, col: p.col - 1 };
  return { row: p.row, col: p.col + 1 };
};

const isSame = (a: Position, b: Position) => a.row === b.row && a.col === b.col;

const inBounds = (p: Position) =>
  p.row >= 0 && p.row < GRID_ROWS && p.col >= 0 && p.col < GRID_COLS;

const createInitialSnake = (): Position[] => {
  const centerRow = Math.floor(GRID_ROWS / 2);
  const centerCol = Math.floor(GRID_COLS / 2);
  return [
    { row: centerRow, col: centerCol + 1 },
    { row: centerRow, col: centerCol },
    { row: centerRow, col: centerCol - 1 },
  ];
};

const randomFood = (snake: Position[]): Position => {
  // 尽量在空格里随机一个点
  const occupied = new Set(snake.map(p => `${p.row}-${p.col}`));
  const empty: Position[] = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const key = `${r}-${c}`;
      if (!occupied.has(key)) empty.push({ row: r, col: c });
    }
  }
  if (empty.length === 0) return { row: 0, col: 0 };
  return empty[Math.floor(Math.random() * empty.length)];
};

const SnakePage: FC = () => {
  const [snake, setSnake] = useState<Position[]>(() => createInitialSnake());
  const [direction, setDirection] = useState<Direction>('right');
  const [nextDirection, setNextDirection] = useState<Direction>('right');
  const [food, setFood] = useState<Position>(() =>
    randomFood(createInitialSnake()),
  );
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [speedMs, setSpeedMs] = useState(INITIAL_SPEED_MS);
  const [isRunning, setIsRunning] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // 读取最高分
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = Number(localStorage.getItem(BEST_SCORE_KEY) || '0');
    if (!Number.isNaN(stored)) setBest(stored);
  }, []);

  // 写入最高分
  useEffect(() => {
    if (score > best) {
      setBest(score);
      if (typeof window !== 'undefined') {
        localStorage.setItem(BEST_SCORE_KEY, String(score));
      }
    }
  }, [score, best]);

  const resetGame = useCallback(() => {
    setSnake(createInitialSnake());
    setDirection('right');
    setNextDirection('right');
    const initial = createInitialSnake();
    setFood(randomFood(initial));
    setScore(0);
    setSpeedMs(INITIAL_SPEED_MS);
    setIsOver(false);
    setIsRunning(false);
  }, []);

  // 逻辑步进
  const tick = useCallback(() => {
    setSnake(prevSnake => {
      const currentDirection = nextDirection;
      setDirection(currentDirection);
      const head = prevSnake[0];
      const nextHead = addPosition(head, currentDirection);

      if (!inBounds(nextHead)) {
        setIsOver(true);
        setIsRunning(false);
        message.warning('撞墙了，游戏结束');
        return prevSnake;
      }

      for (let i = 0; i < prevSnake.length; i++) {
        if (isSame(prevSnake[i], nextHead)) {
          setIsOver(true);
          setIsRunning(false);
          message.warning('咬到自己了，游戏结束');
          return prevSnake;
        }
      }

      const willEat = isSame(nextHead, food);
      const nextSnake = [nextHead, ...prevSnake];
      if (!willEat) nextSnake.pop();

      if (willEat) {
        setScore(s => s + 1);
        setFood(randomFood(nextSnake));
        setSpeedMs(s => Math.max(MIN_SPEED_MS, s - SPEED_STEP_MS));
      }
      return nextSnake;
    });
  }, [food, nextDirection]);

  // 计时器
  useEffect(() => {
    if (!isRunning || isOver) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      tick();
    }, speedMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, speedMs, tick, isOver]);

  const canTurnTo = useCallback(
    (dir: Direction): boolean => {
      if (direction === 'up' && dir === 'down') return false;
      if (direction === 'down' && dir === 'up') return false;
      if (direction === 'left' && dir === 'right') return false;
      if (direction === 'right' && dir === 'left') return false;
      return true;
    },
    [direction],
  );

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      let dir: Direction | null = null;
      if (key === 'arrowup' || key === 'w') dir = 'up';
      else if (key === 'arrowdown' || key === 's') dir = 'down';
      else if (key === 'arrowleft' || key === 'a') dir = 'left';
      else if (key === 'arrowright' || key === 'd') dir = 'right';
      if (dir) {
        e.preventDefault();
        setNextDirection(prev =>
          canTurnTo(dir as Direction) ? (dir as Direction) : prev,
        );
      }
      if (key === ' ' || key === 'spacebar') {
        e.preventDefault();
        setIsRunning(r => !r);
      }
    },
    [canTurnTo],
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKey, { passive: false });
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  // 触控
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
      if (Math.max(ax, ay) < 20) return;
      const dir: Direction =
        ax > ay ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      setNextDirection(prev => (canTurnTo(dir) ? dir : prev));
      touchStartRef.current = null;
    },
    [canTurnTo],
  );

  const gridStyle = useMemo<CSSProperties>(() => {
    return {
      gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
      gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
    };
  }, []);

  const snakeSet = useMemo(
    () => new Set(snake.map(p => `${p.row}-${p.col}`)),
    [snake],
  );
  const headKey = `${snake[0].row}-${snake[0].col}`;
  const foodKey = `${food.row}-${food.col}`;

  return (
    <main className="min-h-dvh bg-[linear-gradient(180deg,#f6f7fb,white)] dark:bg-[linear-gradient(180deg,#0b0b0f,#0f1115)]">
      <div className="mx-auto max-w-screen-md px-5 pt-12 pb-10 md:pt-16">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            贪吃蛇
          </h1>
          <Link
            href="/"
            className="text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            返回首页
          </Link>
        </header>

        <div className="rounded-2xl border border-white/20 bg-white/70 p-5 text-zinc-700 shadow-[0_8px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/5 backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-emerald-600/90 px-3 py-2 text-white">
                <div className="text-[10px] leading-none">SCORE</div>
                <div className="text-lg leading-none font-bold">{score}</div>
              </div>
              <div className="rounded-md bg-zinc-900/80 px-3 py-2 text-white dark:bg-zinc-700/80">
                <div className="text-[10px] leading-none">BEST</div>
                <div className="text-lg leading-none font-bold">{best}</div>
              </div>
              <div className="rounded-md bg-zinc-800/10 px-3 py-2 text-zinc-600 dark:text-zinc-300">
                <div className="text-[10px] leading-none">SPEED</div>
                <div className="text-lg leading-none font-bold">
                  {Math.round(1000 / speedMs)} /s
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={() => setIsRunning(r => !r)}>
                {isRunning ? '暂停' : '开始'}
              </Button>
              <Button onClick={tick} disabled={!isRunning}>
                单步
              </Button>
              <Button onClick={resetGame}>重开</Button>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[480px] select-none">
            <div
              className="aspect-square rounded-lg border border-zinc-200 bg-zinc-50 p-1 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <div
                className="grid h-full w-full gap-[2px] md:gap-0.5"
                style={gridStyle}
              >
                {Array.from({ length: GRID_ROWS }).map((_, r) =>
                  Array.from({ length: GRID_COLS }).map((_, c) => {
                    const key = `${r}-${c}`;
                    const isSnake = snakeSet.has(key);
                    const isHead = key === headKey;
                    const isFood = key === foodKey;
                    const base = 'rounded-[3px] md:rounded-[4px]';
                    const tile = isFood
                      ? 'bg-red-500 shadow-[inset_0_0_0_2px_rgba(255,255,255,0.6)]'
                      : isHead
                        ? 'bg-emerald-600'
                        : isSnake
                          ? 'bg-emerald-400'
                          : 'bg-white dark:bg-zinc-800';
                    return <div key={key} className={`${base} ${tile}`} />;
                  }),
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center md:hidden">
              <div />
              <Button
                onClick={() =>
                  setNextDirection(prev => (canTurnTo('up') ? 'up' : prev))
                }
              >
                上
              </Button>
              <div />
              <Button
                onClick={() =>
                  setNextDirection(prev => (canTurnTo('left') ? 'left' : prev))
                }
              >
                左
              </Button>
              <Button onClick={() => setIsRunning(r => !r)}>
                {isRunning ? '暂停' : '开始'}
              </Button>
              <Button
                onClick={() =>
                  setNextDirection(prev =>
                    canTurnTo('right') ? 'right' : prev,
                  )
                }
              >
                右
              </Button>
              <div />
              <Button
                onClick={() =>
                  setNextDirection(prev => (canTurnTo('down') ? 'down' : prev))
                }
              >
                下
              </Button>
              <div />
            </div>

            {isOver && (
              <div className="mt-3 rounded-md bg-yellow-50 p-3 text-center text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-200">
                游戏结束，点击“重开”再来一把！
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default SnakePage;
