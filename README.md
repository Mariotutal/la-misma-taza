# Taza A

Cata a ciegas en español. Un anfitrión abre la ronda, comparte el enlace y revela la taza después de recibir votos.

La ronda de ejemplo usa cuatro votos simulados y agrega el voto del visitante en su navegador. La cata real guarda los votos en Supabase.

## Arranque local

1. Ejecutá `npm ci`.
2. Aplicá la migración de `supabase/migrations/` al proyecto de Supabase (por ejemplo, con `supabase db push` después de vincular el proyecto).
3. Copiá `.env.example` a `.env.local` y configurá `SUPABASE_URL` y `SUPABASE_SECRET_KEY`. La clave se usa exclusivamente en el servidor.
4. Ejecutá `npm run dev`. Para validar producción, usá `npm run build`.

En Vercel, agregá las mismas variables al entorno Production y desplegá la rama `main`. El navegador comparte el enlace de la ronda, mientras que una cookie HttpOnly conserva el rol y el voto de cada visitante. Postgres serializa cada voto y revelación con un bloqueo de la fila de la ronda.
