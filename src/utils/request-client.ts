'use client';

import Cookies from 'js-cookie';

/* eslint-disable @typescript-eslint/no-explicit-any */

type BizReqOptions<T> = {
  baseUrl?: string; // 用于拼接普通的http请求域名
  data?: Record<string, any>; // 需要通过body传递的参数
  query?: Record<string, any>; // 需要挂在到url上的参数
  timeout?: number;
  /**
   * 默认直接返回响应中的 data 部分，设置为false 返回如下格式
    {
      code: 'xx',
      message: 'xx',
      data: 'xx',
      success: true,
    }
  */
  unwrap?: T;
  parallel?: boolean; // 是否允许并行请求， 默认允许
  handlerFn?: (controller: AbortController) => void; // 句柄函数，主动中止请求
  // withSign?: boolean;
} & RequestInit;

interface BizResponse<T> {
  code: number | string;
  message: string;
  data: T;
  success: boolean;
  status?: string;
}

// 请求池，维护正在进行的请求
const requestPool = new Map<string, AbortController>();

function requestClient<Res = any>(
  url: string,
  options: BizReqOptions<true>,
): Promise<Res>;
function requestClient<Res = any>(
  url: string,
  options: BizReqOptions<false | undefined>,
): Promise<BizResponse<Res>>;
async function requestClient<Res>(
  url: string,
  options: BizReqOptions<boolean | undefined>,
) {
  const {
    data,
    query,
    method = 'get',
    baseUrl,
    unwrap = true,
    timeout = 30 * 1000,
    parallel = true,
    handlerFn,
  } = options || {};

  const initHeaders: Record<string, any> = options?.headers || {};

  const fetchOptions = {
    method,
    body: (initHeaders['Content-Type'] === 'multipart/form-data'
      ? data
      : JSON.stringify(data)) as BodyInit,
  };

  // 构建请求头
  const headers = buildHeader(options?.headers);
  if (method === 'get' || headers['Content-Type'] !== 'application/json') {
    delete headers['Content-Type'];
  }
  // 构建请求url
  const requestUrlWithoutSign = buildUrl({
    baseUrl,
    url,
    query,
  });

  // 检查是否已有相同请求在进行，若有则中止
  if (requestPool.has(url) && !parallel) {
    const existingController = requestPool.get(url);
    existingController?.abort(); // 中止旧请求
    requestPool.delete(url);
  }

  // 创建新请求的 AbortController
  const controller = new AbortController();
  if (handlerFn) {
    handlerFn(controller);
  }
  const { signal } = controller;

  // 将当前请求加入请求池
  requestPool.set(url, controller);

  try {
    const res = await Promise.race([
      new Promise((_, reject) => {
        setTimeout(() => {
          controller.abort();
          return reject(new Error('请求超时，请重试'));
        }, timeout);
      }),
      fetch(requestUrlWithoutSign, { ...fetchOptions, headers, signal }),
    ]);
    return resInterceptor<Res>(res as Response, unwrap);
  } catch (err) {
    console.error('request error:', err);
    throw err;
  } finally {
    // 请求完成后从请求池中移除
    requestPool.delete(url);
  }
}

const buildHeader = (headers?: Record<string, any>): Record<string, any> => {
  const token = Cookies.get('auth-token') ?? '';
  const newHeaders: Record<string, any> = {
    'auth-token': token,
    'Content-Type': 'application/json',
    ...headers,
  };

  const xHadesEnvIdentity = Cookies.get('X-Hades-Env-Identity');

  if (xHadesEnvIdentity) {
    newHeaders['X-Hades-Env-Identity'] = xHadesEnvIdentity;
  }

  return newHeaders;
};

const buildUrl = ({
  baseUrl = '',
  url,
  query,
}: {
  baseUrl?: string;
  url: string;
  eurekaAppName?: string;
  query?: Record<string, any>;
}) => {
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = url.startsWith('/') ? url : '/' + url;
  }
  baseUrl = baseUrl.endsWith('/')
    ? baseUrl.substring(0, baseUrl.length - 1)
    : baseUrl;

  let newUrl = `${baseUrl}${url}`;

  if (query) {
    const queryString = Object.entries(query ?? {})
      .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
      .join('&');
    newUrl += `?${queryString}`;
  }
  return newUrl;
};

async function resInterceptor<Res = any>(response: Response, unwrap?: boolean) {
  // 401 toke过期
  if (response.status === 401) {
    Cookies.remove('auth-token');
    window.location.reload();
  }
  const res: BizResponse<Res> = await response.json?.();

  if (!unwrap) {
    return res;
  }

  if (
    !res.success ||
    res.status === 'failed' ||
    (res.code !== 0 && res.code !== 200)
  ) {
    throw new Error(res.message);
  }

  return res.data;
}
export default requestClient;
