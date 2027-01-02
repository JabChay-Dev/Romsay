alter table public.user_profiles
  add column first_name varchar(80),
  add column last_name varchar(80),
  add column avatar_data text check (
    octet_length(avatar_data) <= 180000 and
    avatar_data ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$'
  ),
  add column hide_provider_photo boolean not null default false,
  add column share_with_sora boolean not null default false;

-- Preserve the original spelling and name order, including multi-word names.
update public.user_profiles set first_name = preferred_name where preferred_name is not null;
