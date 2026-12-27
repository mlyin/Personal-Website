const CANONICAL_HOST = 'matthewlandonyin.com';

function parseByteRange(rangeHeader, totalSize) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;
  const [, startStr, endStr] = match;
  if (startStr === '' && endStr === '') return null;

  let start;
  let end;
  if (startStr === '') {
    const suffix = Number(endStr);
    if (!Number.isFinite(suffix) || suffix <= 0) return { invalid: true };
    start = Math.max(0, totalSize - suffix);
    end = totalSize - 1;
  } else {
    start = Number(startStr);
    end =
      endStr === ''
        ? totalSize - 1
        : Math.min(Number(endStr), totalSize - 1);
  }

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    start >= totalSize ||
    start > end
  ) {
    return { invalid: true };
  }
  return { start, end };
}

function sliceStream(body, start, end) {
  if (!body) return null;
  const reader = body.getReader();
  let offset = 0;

  return new ReadableStream({
    async pull(controller) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          controller.close();
          return;
        }
        const chunkStart = offset;
        const chunkEnd = offset + value.byteLength - 1;
        offset += value.byteLength;

        if (chunkEnd < start) {
          continue;
        }
        const sliceFrom = Math.max(0, start - chunkStart);
        const sliceTo = Math.min(value.byteLength, end - chunkStart + 1);
        if (sliceTo > sliceFrom) {
          controller.enqueue(
            sliceFrom === 0 && sliceTo === value.byteLength
              ? value
              : value.subarray(sliceFrom, sliceTo)
          );
        }
        if (chunkEnd >= end) {
          await reader.cancel();
          controller.close();
        }
        return;
      }
    },
    cancel(reason) {
      return reader.cancel(reason);
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname !== CANONICAL_HOST || url.protocol !== 'https:') {
      const target = `https://${CANONICAL_HOST}${url.pathname}${url.search}`;
      return Response.redirect(target, 301);
    }

    if (url.pathname === '/api/health') {
      return Response.json({ status: 'ok' });
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const headers = new Headers(assetResponse.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

    const contentType = headers.get('content-type') || '';
    const isMedia =
      contentType.startsWith('video/') ||
      contentType.startsWith('audio/') ||
      url.pathname.endsWith('.mp4') ||
      url.pathname.endsWith('.webm');

    if (isMedia && assetResponse.status === 200) {
      headers.set('Accept-Ranges', 'bytes');
      const rangeHeader = request.headers.get('range');
      const totalSize = Number(headers.get('content-length'));

      if (rangeHeader && request.method === 'GET' && Number.isFinite(totalSize) && totalSize > 0) {
        const parsed = parseByteRange(rangeHeader, totalSize);
        if (parsed && parsed.invalid) {
          await assetResponse.body?.cancel();
          headers.delete('content-length');
          headers.set('Content-Range', `bytes */${totalSize}`);
          return new Response(null, { status: 416, statusText: 'Range Not Satisfiable', headers });
        }
        if (parsed) {
          const { start, end } = parsed;
          const length = end - start + 1;
          headers.set('Content-Range', `bytes ${start}-${end}/${totalSize}`);
          headers.set('Content-Length', String(length));
          const body =
            start === 0 && end === totalSize - 1
              ? assetResponse.body
              : sliceStream(assetResponse.body, start, end);
          return new Response(body, {
            status: 206,
            statusText: 'Partial Content',
            headers
          });
        }
      }
    }

    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers
    });
  }
};
