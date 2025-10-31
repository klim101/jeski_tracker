# Timeline Tracker (Next.js + PWA + Supabase)

Минималистичный «планировщик-нотная тетрадь»: клики/тапы по дорожкам создают заметки (♪/♫).
Работает офлайн (PWA), хранит состояние локально; по желанию — Supabase для аккаунтов/синхронизации.

## Запуск локально
```bash
npm i
npm run dev
# http://localhost:3000
```

## Деплой бесплатно
- **Vercel**: импортируй репозиторий → Deploy (PWA и мобильная версия готовы).
- **Supabase** (опц.): создай проект и положи ключи в `.env.local`.

## Supabase (опционально)
`.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```
Черновик схемы и RLS — в README (ниже).

## PWA
`next-pwa` включён — в проде будет service worker и офлайн‑режим.

## Мини‑схема Supabase
```sql
create table groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  name text not null,
  position int not null default 1,
  created_at timestamptz default now()
);
create table tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  group_id uuid references groups(id) on delete cascade,
  name text not null,
  position int not null default 1,
  created_at timestamptz default now()
);
create table entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  track_id uuid references tracks(id) on delete cascade,
  date date not null,
  note text not null default '',
  created_at timestamptz default now(),
  unique(track_id, date)
);
alter table groups enable row level security;
alter table tracks enable row level security;
alter table entries enable row level security;
create policy "groups_isolation" on groups
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "tracks_isolation" on tracks
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "entries_isolation" on entries
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
```

MIT © 2025 Klim Nelyubov
