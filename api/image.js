// Vercel Edge Function — proxy de imágenes MapaProp
// Edge Runtime: streaming, caching CDN automático con s-maxage.
// La CDN de Vercel cachea la respuesta 7 días — cada imagen se proxya UNA sola vez.
export const config = { runtime: 'edge' };

export default async function handler(req) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get('url');

  if (!url || !url.startsWith('https://images.mapaprop.app/')) {
    return new Response('URL inválida', { status: 400 });
  }

  try {
    const upstream = await fetch(url, {
      headers: {
        Referer: 'https://mapaprop.app/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
      }
    });

    if (!upstream.ok) {
      return new Response('Error al obtener imagen', { status: upstream.status });
    }

    return new Response(upstream.body, {
      status: 200,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'image/jpeg',
        // s-maxage → Vercel CDN cachea 7 días; max-age → browser también cachea
        'Cache-Control': 'public, max-age=604800, s-maxage=604800, stale-while-revalidate=86400, immutable',
      }
    });
  } catch (err) {
    return new Response('Error: ' + err.message, { status: 500 });
  }
}
