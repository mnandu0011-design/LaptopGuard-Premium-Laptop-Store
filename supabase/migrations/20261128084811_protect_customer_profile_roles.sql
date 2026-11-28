create or replace function public.protect_profile_role()
returns trigger language plpgsql as $$
begin
 if tg_op = 'INSERT' then
   new.role := 'customer';
 elsif not public.is_admin() then
   new.role := old.role;
 end if;
 return new;
end;
$$;
drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger before insert or update of role on public.profiles
for each row execute function public.protect_profile_role();
