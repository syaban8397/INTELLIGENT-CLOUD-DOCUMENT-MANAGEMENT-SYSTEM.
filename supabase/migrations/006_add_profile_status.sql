-- 006: status aktif/nonaktif pengguna untuk manajemen user oleh admin
alter table public.profiles
  add column if not exists is_active boolean not null default true;

comment on column public.profiles.is_active is ' false = akun dinonaktifkan admin dan tidak dapat masuk';
