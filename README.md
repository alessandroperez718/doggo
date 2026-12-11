# 🐶 Doggo

Vecinos de la Ciudad de México que pasean y cuidan al perro de otros vecinos. El dueño publica una solicitud (mascota, fecha, hora, duración, colonia y pago **en efectivo**), los vecinos se postulan, el dueño acepta a uno, y al terminar ambos se califican.

- **Sin pagos en la app**: el efectivo se acuerda y se entrega en persona.
- **Sin direcciones exactas**: solo se muestra la colonia.

## Funciones
- Registro e inicio de sesión con correo y contraseña. La misma cuenta es dueño y paseador.
- Mascotas con foto y notas. Solicitudes con vista previa en vivo.
- Explorar con filtros por colonia y tipo. Las solicitudes nuevas aparecen sin recargar (Realtime).
- Postulaciones, aceptar con una función SQL atómica, avisos en vivo al postularse y al ser aceptado.
- Completar, reseñas de 1 a 5 estrellas en ambos sentidos, perfiles con insignias e historial en "Mis paseos".
- Portada con "Perro del día", paseadores destacados, contadores animados y ranking. Pantalla `/demo` con QR.

## Stack
Next.js 16 (App Router) · Tailwind CSS 4 · Supabase (Auth, Postgres con RLS, Storage, Realtime) · Vercel.

## Seguridad (RLS en todas las tablas)
- Solo usuarios con sesión leen solicitudes y perfiles; cada quien modifica solo lo suyo.
- Las postulaciones solo las ven quien se postuló y el dueño de la solicitud.
- Nadie se postula a su propia solicitud. Solo el dueño acepta, completa o cancela (funciones `aceptar_postulacion`, `completar_solicitud`, `cancelar_solicitud`).
- Solo quienes participaron en una solicitud completada pueden reseñarse, una vez cada uno.
- Fotos en el bucket `fotos`, cada quien sube únicamente a su carpeta.

## Correrlo
```bash
npm install
cp .env.example .env.local   # URL y clave publicable de tu proyecto Supabase
npm run dev
```
Esquema: `supabase/migrations/`. Datos de ejemplo: `supabase/seed.sql`.
En Supabase, desactiva "Confirm email" (Authentication → Sign In / Providers → Email) para que el registro entre directo.

## Cuentas de prueba (contraseña `Doggo2026!`)
`sofia@doggo.mx`, `diego@doggo.mx`, `valeria@doggo.mx` (paseadora estrella), `mateo@doggo.mx`, `camila@doggo.mx`, `andres@doggo.mx`, `regina@doggo.mx`, `emiliano@doggo.mx`.
