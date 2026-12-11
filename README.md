# Taza A

Cata a ciegas en español. Un anfitrión abre la ronda, invita con un enlace o QR y revela los votos. Después puede mostrar las notas de la bolsa.

La ronda de ejemplo usa cuatro votos simulados y agrega el voto del visitante en su navegador. La cata real guarda los votos en Supabase.

## Arranque local

1. Ejecutá `npm ci`.
2. Aplicá la migración de `supabase/migrations/` al proyecto de Supabase (por ejemplo, con `supabase db push` después de vincular el proyecto).
3. Copiá `.env.example` a `.env.local` y configurá `SUPABASE_URL` y `SUPABASE_SECRET_KEY`. La clave se usa exclusivamente en el servidor.
4. Ejecutá `npm run dev`. Para validar producción, usá `npm run build`.

## Prueba de las rondas

Ejecutá `npm run test:rounds`. La prueba arranca Next y PostgreSQL en un entorno aislado, reproduce el cambio de esquema y verifica la llegada de los votos y las notas a las sesiones de anfitrión e invitado.

## Publicación en Vercel

1. Ejecutá `npm run test:rounds` sobre el código que vas a publicar.
2. Aplicá las migraciones pendientes al proyecto de Supabase de producción. Confirmá que la migración `reveal_bag_notes` aparece en el historial y que `to_regprocedure('public.taza_bag_state(uuid)')` devuelve la función.
3. Confirmá las variables `SUPABASE_URL` y `SUPABASE_SECRET_KEY` en Production. Una vez verificado el esquema, publicá la rama `main`.

Las rondas que ya existían y las creadas por pestañas de la versión anterior conservan una sola revelación. La aplicación actual solicita dos revelaciones al crear una ronda nueva. Una cookie HttpOnly conserva el rol y el voto de cada visitante. Postgres serializa las acciones del anfitrión con los votos mediante un bloqueo de la fila de la ronda.
