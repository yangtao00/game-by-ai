// import { Inter } from 'next/font/google';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { App } from 'antd';
import NextTopLoader from 'nextjs-toploader';

import AntV5Patch from '@/components/ant-v5-patch';

import '@/styles/globals.css';
import '@/styles/preset.scss';

import 'dayjs/locale/zh-cn';

import type { Metadata } from 'next';

import 'core-js/full/promise/with-resolvers';

// const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '梦饷AI',
  description: '梦饷AI应用引擎',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <NextTopLoader
          color="#1677ff"
          initialPosition={0.08}
          crawlSpeed={200}
          height={2}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #1677ff,0 0 5px #1677ff"
        />
        <AntdRegistry>
          <AntV5Patch />
          <App>{children}</App>
        </AntdRegistry>
      </body>
    </html>
  );
}
