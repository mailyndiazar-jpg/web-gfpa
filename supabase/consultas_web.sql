-- =====================================================================
-- Formulario de Contacto de la web de GFPA: versión INDEPENDIENTE,
-- para ejecutar en una base de Supabase nueva (por ejemplo "GFPA_Web").
-- No depende de nada de Imayiro.
--
-- Cómo usarlo:
--   1. En supabase.com, abrí el proyecto nuevo y andá a "SQL Editor".
--   2. Pegá todo este archivo y tocá "Run".
--   3. En Vercel (proyecto gfpaconsultores), cambiá NEXT_PUBLIC_SUPABASE_URL y
--      NEXT_PUBLIC_SUPABASE_ANON_KEY por los de la base nueva
--      (Supabase > Project Settings > API) y volvé a publicar.
-- =====================================================================

create table if not exists public.consultas_web (
  id          uuid primary key default gen_random_uuid(),
  nombre      text not null,
  email       text not null,
  mensaje     text not null default '',
  ip          text,
  user_agent  text,
  leida       boolean not null default false,
  leida_en    timestamptz,
  creado_en   timestamptz not null default now()
);
create index if not exists consultas_web_fecha on public.consultas_web (creado_en desc);
create index if not exists consultas_web_ip    on public.consultas_web (ip, creado_en desc);

-- Nadie de afuera puede leer ni escribir la tabla directamente.
-- Los mensajes se leen desde el panel de Supabase (Table Editor).
alter table public.consultas_web enable row level security;
revoke all on public.consultas_web from anon, authenticated;

create or replace function public.enviar_consulta_web(p_nombre text, p_email text, p_mensaje text, p_ip text, p_user_agent text)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare n text := btrim(coalesce(p_nombre, '')); e text := lower(btrim(coalesce(p_email, ''))); m text := btrim(coalesce(p_mensaje, ''));
begin
  if length(n) < 2 or length(n) > 120 then return 'Escribí tu nombre.'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(e) > 200 then return 'Revisá el email: no parece válido.'; end if;
  if length(m) > 5000 then return 'El mensaje es muy largo (máximo 5000 caracteres).'; end if;
  if p_ip is not null and (select count(*) from consultas_web where ip = p_ip and creado_en > now() - interval '1 hour') >= 5 then
    return 'Recibimos varias consultas desde tu conexión. Probá de nuevo en un rato o escribinos por WhatsApp.';
  end if;
  if (select count(*) from consultas_web where creado_en > now() - interval '1 day') >= 200 then
    return 'No pudimos recibir la consulta en este momento. Escribinos por WhatsApp o por email.';
  end if;
  insert into consultas_web (nombre, email, mensaje, ip, user_agent) values (n, e, m, left(p_ip, 100), left(p_user_agent, 300));
  return null;
end $function$;
revoke all on function public.enviar_consulta_web(text, text, text, text, text) from public;
grant execute on function public.enviar_consulta_web(text, text, text, text, text) to anon, authenticated;
