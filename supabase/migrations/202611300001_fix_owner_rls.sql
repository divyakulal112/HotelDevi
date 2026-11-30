-- ====================================================================
-- Fix recursion in public.profiles and ensure public.is_owner() runs cleanly
-- ====================================================================

-- 1. Create or replace public.is_owner() with security definer and normalized role check
create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and lower(trim(role)) = 'owner'
  );
$$;

grant execute on function public.is_owner() to authenticated, anon;

-- 2. Drop existing SELECT policies on public.profiles to prevent recursion
drop policy if exists "Profiles readable by owner or self" on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Owners can view all profiles" on public.profiles;

-- 3. Policy: Authenticated users can view their own profile directly by auth.uid()
-- (Crucial: Evaluating id = auth.uid() directly eliminates infinite recursion)
create policy "Users can view own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

-- 4. Policy: Owners can view all other customer profiles
create policy "Owners can view all profiles" on public.profiles
  for select to authenticated
  using (
    id != (select auth.uid())
    and (select public.is_owner())
  );

-- 5. Ensure the owner account has role = 'owner' in public.profiles
update public.profiles
set role = 'owner'
where id in (
  select id from auth.users where lower(email) = 'divyakulal112@gmail.com'
);
