/** @type {import('next').NextConfig} */

import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

import nextEnv from '@next/env';

const { loadEnvConfig } = nextEnv;

const rootDir = process.cwd();
loadEnvConfig(rootDir);

// 获取 __dirname 的 ESM 替代方案
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const nextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  reactStrictMode: true,
  experimental: {
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
      resolveAlias: {
        canvas: './empty-module.ts',
      },
    },
  },
  webpack(config) {
    config.module?.rules?.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });
    config.resolve.alias = {
      ...config.resolve.alias,
      'pdfjs-dist': resolve(__dirname, 'node_modules/pdfjs-dist'),
    };
    /* eslint-disable-next-line @typescript-eslint/no-unsafe-return */
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'akim-oss.aikucun.com',
      },
      {
        protocol: 'https',
        hostname: 'filetest-oss.aikucun.com',
      },
      {
        protocol: 'https',
        hostname: 'file-oss.aikucun.com',
      },
    ],
  },
};
export default nextConfig;
