// Netlify Function — proxy de imágenes MapaProp (bloquean hotlinking sin Referer propio)
exports.handler = async function(event) {
  const url = event.queryStringParameters && event.queryStringParameters.url;

  if (!url || !/^https:\/\/images\.mapaprop\.app\//.test(url)) {
    return { statusCode: 400, body: 'URL inválida' };
  }

  try {
    const upstream = await fetch(url, {
      headers: {
        Referer: 'https://mapaprop.app/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
      }
    });

    if (!upstream.ok) {
      return { statusCode: upstream.status, body: 'Error al obtener imagen' };
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    return {
      statusCode: 200,
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'image/jpeg',
        'Cache-Control': 'public, max-age=604800, immutable'
      },
      body: buf.toString('base64'),
      isBase64Encoded: true
    };
  } catch (err) {
    return { statusCode: 500, body: 'Error: ' + err.message };
  }
};
