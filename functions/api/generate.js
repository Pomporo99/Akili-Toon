const MAX_IDEA_LENGTH = 2000;
const MAX_BODY_BYTES = 16 * 1024;

function jsonError(message, status) {
  return Response.json({ error: message }, { status });
}

export async function onRequestPost({ request, env }) {
  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonError('La requête est trop volumineuse.', 413);
  }

  let body;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
      return jsonError('La requête est trop volumineuse.', 413);
    }
    body = JSON.parse(rawBody);
  } catch {
    return jsonError('Le corps de la requête doit être un JSON valide.', 400);
  }

  const { idea, style = 'Aventure', duration = 1 } = body ?? {};
  if (typeof idea !== 'string' || idea.trim().length < 8) {
    return jsonError('Décris ton idée en au moins 8 caractères.', 400);
  }
  if (idea.length > MAX_IDEA_LENGTH) {
    return jsonError('Ton idée est trop longue (2 000 caractères maximum).', 400);
  }

  const minutes = Number(duration);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 5) {
    return jsonError('La durée doit être comprise entre 1 et 5 minutes.', 400);
  }
  if (!env.ANTHROPIC_API_KEY) {
    return jsonError('Le service IA n’est pas encore configuré. Ajoute ANTHROPIC_API_KEY dans les variables d’environnement Cloudflare.', 503);
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: env.ANTHROPIC_MODEL || 'claude-sonnet-4-5',
        max_tokens: 1800,
        system: 'Tu es Akili Toon, un scénariste jeunesse chaleureux et inventif. Tu écris en français, avec un ton adapté aux enfants et des histoires originales, positives et faciles à animer. Structure le résultat avec un titre, un pitch, les personnages et des scènes dialoguées.',
        messages: [{
          role: 'user',
          content: `Crée un dessin animé d’environ ${minutes} minute${minutes > 1 ? 's' : ''}. Style souhaité : ${String(style).slice(0, 60)}.\n\nIdée de départ :\n<idee>\n${idea.trim()}\n</idee>`,
        }],
      }),
    });

    if (!response.ok) {
      console.error('Anthropic request failed with status:', response.status);
      return jsonError(response.status === 401
        ? 'La clé du service IA est invalide. Vérifie la configuration du serveur.'
        : 'La génération a échoué. Réessaie dans un instant.', response.status === 401 ? 503 : 502);
    }

    const result = await response.json();
    const script = (result.content ?? [])
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .trim();
    if (!script) {
      console.error('Anthropic returned an empty response.');
      return jsonError('La génération a échoué. Réessaie dans un instant.', 502);
    }

    return Response.json({ script });
  } catch (error) {
    console.error('Script generation failed:', error?.message || 'Unknown error');
    return jsonError('La génération a échoué. Réessaie dans un instant.', 502);
  }
}
