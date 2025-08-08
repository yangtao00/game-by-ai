import Link from 'next/link';

type NavItem = {
  title: string;
  desc: string;
  href: string;
  icon: string; // emoji for simplicity
  gradient: string; // tailwind gradient class suffix, e.g., "from-indigo-500 to-purple-500"
};

const navItems: NavItem[] = [
  {
    title: '2048',
    desc: '数字合成小游戏',
    href: '/game-2048',
    icon: '🎯',
    gradient: 'from-indigo-500 to-purple-500',
  },
  {
    title: '贪吃蛇',
    desc: '经典像素小蛇',
    href: '/snake',
    icon: '🐍',
    gradient: 'from-emerald-500 to-lime-500',
  },
  {
    title: '扫雷',
    desc: '逻辑推理找雷',
    href: '/minesweeper',
    icon: '💣',
    gradient: 'from-rose-500 to-orange-500',
  },
  {
    title: '数独',
    desc: '九宫格填数',
    href: '/sudoku',
    icon: '🧩',
    gradient: 'from-sky-500 to-cyan-500',
  },
];

export default function Page() {
  return (
    <main className="min-h-dvh bg-[linear-gradient(180deg,#f6f7fb,white)] dark:bg-[linear-gradient(180deg,#0b0b0f,#0f1115)]">
      <div className="mx-auto max-w-screen-md px-5 pt-12 pb-10 md:pt-16">
        <header className="mb-6 md:mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            小游戏集合
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            点选下方宫格开始游戏
          </p>
        </header>

        <section className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative overflow-hidden rounded-2xl border border-white/20 bg-white/70 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/5 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(0,0,0,0.15)] dark:border-white/10 dark:bg-white/5"
            >
              {/* gradient background */}
              <div
                className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br opacity-80 blur-[2px] transition-opacity group-hover:opacity-90 ${item.gradient}`}
              />
              {/* subtle highlight */}
              <div className="pointer-events-none absolute top-10 -right-10 -z-10 h-32 w-32 rounded-full bg-white/30 blur-2xl dark:bg-white/10" />

              <div className="flex items-center gap-3 md:gap-4">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-white/80 text-xl shadow-inner backdrop-blur-sm dark:bg-white/10">
                  <span aria-hidden>{item.icon}</span>
                </div>
                <div className="min-w-0">
                  <div className="truncate text-base font-semibold text-zinc-900 drop-shadow-sm dark:text-zinc-100">
                    {item.title}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {item.desc}
                  </div>
                </div>
              </div>

              <div className="pointer-events-none absolute right-3 bottom-3 text-zinc-800/60 transition-transform group-hover:translate-x-0.5 dark:text-zinc-200/50">
                →
              </div>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
