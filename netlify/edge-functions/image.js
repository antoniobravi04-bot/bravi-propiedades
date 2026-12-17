// Netlify Edge Function — proxy de imágenes MapaProp
// Edge functions tienen 3M invocaciones/mes vs 125K de functions normales.
// La CDN cachea las respuestas (Cache-Control: immutable), así cada imagen
// solo se proxya una vez por semana desde el origen.
export default async (request) => {
  const url = new URL(request.url);
  const imageUrl = url.searchParams.get('url');

  if (!imageUrl || !imageUrl.startsWith('https://images.mapaprop.app/')) {
    return new Response('URL inválida', { status: 400 });
  }

  try {
    const upstream = await fetch(imageUrl, {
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
        'Cache-Control': 'public, max-age=604800, s-maxage=604800, immutable',
      }
    });
  } catch (err) {
    return new Response('Error: ' + err.message, { status: 500 });
  }
};

export const config = { path: '/api/image' };
