-- Dá o usuário "ericsilva" para a conta do Administrador Master.
-- Depois de rodar, o login passa a ser: usuário ericsilva + a mesma senha.
-- O e-mail atual continua guardado como e-mail de contato.
--
-- ANTES DE RODAR: troque SEU-EMAIL@exemplo.com pelo e-mail com que você entra hoje.

DO $$
DECLARE
  v_old_email text := lower('SEU-EMAIL@exemplo.com');
  v_username  text := 'ericsilva';
  v_login     text := 'ericsilva@login.agendapoint.efcsys.com';
  v_user_id   uuid;
BEGIN
  SELECT id INTO v_user_id FROM auth.users WHERE lower(email) = v_old_email;
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Nenhuma conta com o e-mail %', v_old_email;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = v_user_id AND role::text = 'admin_master') THEN
    RAISE EXCEPTION 'A conta % não é Administrador Master', v_old_email;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE lower(email) = v_login AND id <> v_user_id) THEN
    RAISE EXCEPTION 'O usuário % já está em uso', v_username;
  END IF;

  UPDATE auth.users
  SET email = v_login,
      raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb)
        || jsonb_build_object('username', v_username, 'contact_email', v_old_email)
  WHERE id = v_user_id;

  UPDATE auth.identities
  SET identity_data = coalesce(identity_data, '{}'::jsonb) || jsonb_build_object('email', v_login)
  WHERE user_id = v_user_id AND provider = 'email';

  RAISE NOTICE 'Pronto: entre com o usuário % e a sua senha de sempre.', v_username;
END $$;
