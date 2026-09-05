/**
 * Catch-all proxy route: /api/backend/** → http://localhost:8000/api/v1/**
 *
 * Using a Route Handler instead of next.config rewrites gives us:
 *  - No timeout cap (rewrites hard-kill at ~30 s)
 *  - Proper multipart/form-data forwarding for PDF uploads
 *  - Full control over error surfacing
 */

import { NextRequest, NextResponse } from "next/server";

const BACKEND = "http://localhost:8000/api/v1";

async function proxy(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const tail = path.join("/");
  const search = req.nextUrl.search ?? "";
  const url = `${BACKEND}/${tail}${search}`;

  // Forward every header except the host so the backend sees the real
  // content-type (including multipart boundaries for PDF uploads).
  const headers = new Headers(req.headers);
  headers.delete("host");

  const init: RequestInit = {
    method: req.method,
    headers,
    // Required so the ReadableStream body is forwarded without buffering.
    // @ts-expect-error -- Node 18 fetch supports duplex
    duplex: "half",
  };

  // Attach body for non-GET/HEAD requests
  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = req.body;
  }

  let upstream: Response;
  try {
    upstream = await fetch(url, init);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Backend unreachable";
    return NextResponse.json(
      { detail: `Proxy error: ${msg}` },
      { status: 502 },
    );
  }

  // Stream the response body straight through — no buffering, no extra copies.
  const resHeaders = new Headers(upstream.headers);
  // Strip hop-by-hop headers that are illegal in a fetch response
  resHeaders.delete("transfer-encoding");
  resHeaders.delete("connection");

  return new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: resHeaders,
  });
}

export const GET     = (req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) => proxy(req, ctx);
export const POST    = (req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) => proxy(req, ctx);
export const PUT     = (req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) => proxy(req, ctx);
export const PATCH   = (req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) => proxy(req, ctx);
export const DELETE  = (req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) => proxy(req, ctx);

// Tell Next.js not to parse/buffer the request body — essential for large PDFs.
export const dynamic = "force-dynamic";
