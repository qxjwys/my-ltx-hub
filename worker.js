// Worker 入口：/api/* 交给原 Pages Functions，其余请求交给静态资源
import { onRequest as apiFallback } from './functions/api/[[path]].js';
import { onRequestGet as img } from './functions/api/img.js';
import { onRequestGet as video } from './functions/api/v.js';
import { onRequestGet as fx } from './functions/api/fx.js';
import { onRequestGet as ts } from './functions/api/ts.js';
import { onRequestGet as xsearch } from './functions/api/xsearch.js';
import { onRequestGet as xtest } from './functions/api/xtest.js';
import { onRequestGet as xtest2 } from './functions/api/xtest2.js';
import { onRequestGet as syncGet, onRequestPost as syncPost } from './functions/api/sync.js';

/** 按路径分发 API 请求，未命中的走 KV 兜底路由 */
async function routeApi(context) {
  const path = new URL(context.request.url).pathname;
  const method = context.request.method;
  if (path === '/api/img') return img(context);
  if (path === '/api/v') return video(context);
  if (path === '/api/fx') return fx(context);
  if (path === '/api/ts') return ts(context);
  if (path === '/api/xsearch') return xsearch(context);
  if (path === '/api/xtest') return xtest(context);
  if (path === '/api/xtest2') return xtest2(context);
  if (path === '/api/sync') return method === 'POST' ? syncPost(context) : syncGet(context);
  return apiFallback(context);
}

/** Worker 主入口：区分 API 与静态文件 */
export default {
  async fetch(request, env, ctx) {
    const context = { request, env, ctx };
    if (new URL(request.url).pathname.startsWith('/api/')) {
      return routeApi(context);
    }
    return env.ASSETS.fetch(request);
  },
};
