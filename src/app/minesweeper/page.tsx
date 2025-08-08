import Link from 'next/link';

export default function MinesweeperPage() {
  return (
    <main className="min-h-dvh bg-[linear-gradient(180deg,#f6f7fb,white)] dark:bg-[linear-gradient(180deg,#0b0b0f,#0f1115)]">
      <div className="mx-auto max-w-screen-md px-5 pt-12 pb-10 md:pt-16">
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            扫雷
          </h1>
          <Link
            href="/"
            className="text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            返回首页
          </Link>
        </header>

        <div className="rounded-2xl border border-white/20 bg-white/70 p-6 text-zinc-700 shadow-[0_8px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/5 backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
          开发中，敬请期待。
        </div>
      </div>
    </main>
  );
}
