import { NextRequest, NextResponse } from 'next/server';
import { getApiOrigin } from '@/lib/env';

const ALLOWED_PREFIXES = new Set(['auth', 'tasks', 'admin', 'health']);
const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailers',
  'transfer-encoding',
  'upgrade',
  'host',
  'content-length',
]);

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<NextResponse> {
  const { path } = await context.params;
  if (!path || path.length === 0 || !ALLOWED_PREFIXES.has(path[0])) {
    return NextResponse.json(
      {
        statusCode: 404,
        code: 'NOT_FOUND',
        message: 'Unknown API route',
      },
      { status: 404 },
    );
  }

  const upstreamBase = getApiOrigin();
  const targetUrl = new URL(`/${path.join('/')}`, upstreamBase);
  targetUrl.search = request.nextUrl.search;

  const forwardHeaders = new Headers();
  for (const headerName of [
    'content-type',
    'cookie',
    'origin',
    'x-csrf-token',
    'x-request-id',
    'accept',
  ]) {
    const val = request.headers.get(headerName);
    if (val) {
      forwardHeaders.set(headerName, val);
    }
  }

  if (!forwardHeaders.has('origin')) {
    forwardHeaders.set('origin', request.nextUrl.origin);
  }

  const hasBody =
    request.method !== 'GET' &&
    request.method !== 'HEAD' &&
    request.body !== null;

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(targetUrl, {
      method: request.method,
      headers: forwardHeaders,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: 'manual',
    });
  } catch {
    return NextResponse.json(
      {
        statusCode: 503,
        code: 'UPSTREAM_UNAVAILABLE',
        message: 'Backend API is currently unavailable',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const responseHeaders = new Headers();
  upstreamResponse.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (!HOP_BY_HOP_HEADERS.has(lower) && lower !== 'set-cookie') {
      responseHeaders.set(key, value);
    }
  });

  const getSetCookie = (
    upstreamResponse.headers as Headers & { getSetCookie?: () => string[] }
  ).getSetCookie;
  if (typeof getSetCookie === 'function') {
    for (const cookie of getSetCookie.call(upstreamResponse.headers)) {
      responseHeaders.append('set-cookie', cookie);
    }
  } else {
    const rawCookie = upstreamResponse.headers.get('set-cookie');
    if (rawCookie) {
      responseHeaders.append('set-cookie', rawCookie);
    }
  }

  responseHeaders.set('Cache-Control', 'no-store');

  if (upstreamResponse.status === 204 || upstreamResponse.status === 304) {
    return new NextResponse(null, {
      status: upstreamResponse.status,
      headers: responseHeaders,
    });
  }

  const body = await upstreamResponse.arrayBuffer();
  return new NextResponse(body, {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
