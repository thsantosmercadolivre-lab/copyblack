-- CopyBlack — Schema inicial
-- Execute no SQL Editor do Supabase antes de fazer deploy

-- Perfis de usuário
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  nome TEXT,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Perfis de clientes
CREATE TABLE IF NOT EXISTS client_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  nicho TEXT,
  produto TEXT,
  persona_descricao TEXT,
  persona_dor TEXT,
  persona_medo TEXT,
  persona_tentativas TEXT,
  diferencial TEXT,
  tom_voz TEXT,
  prova_social TEXT,
  nivel_consciencia_padrao INTEGER DEFAULT 3,
  total_copies INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Copies gerados
CREATE TABLE IF NOT EXISTS copies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  client_id UUID REFERENCES client_profiles(id),
  canal TEXT NOT NULL,
  objetivo TEXT NOT NULL,
  is_publi BOOLEAN DEFAULT false,
  publi_marca TEXT,
  publi_objetivo TEXT,
  publi_restricoes TEXT,
  situacao_especifica TEXT,
  nivel_consciencia INTEGER,
  operacao_scamper TEXT,
  tipo_historia TEXT,
  big_idea TEXT,
  gancho_a TEXT,
  gancho_b TEXT,
  copy_completa TEXT,
  legenda TEXT,
  score_geral NUMERIC(3,1),
  score_gancho NUMERIC(3,1),
  score_narrativa NUMERIC(3,1),
  score_dor NUMERIC(3,1),
  score_solucao NUMERIC(3,1),
  score_cta NUMERIC(3,1),
  diagnostico_texto TEXT,
  gancho_salvo BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.copies;
ALTER PUBLICATION supabase_realtime ADD TABLE public.client_profiles;

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE copies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own their data" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users own their clients" ON client_profiles FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their copies" ON copies FOR ALL USING (auth.uid() = user_id);

-- Função para incrementar contador de copies por cliente
CREATE OR REPLACE FUNCTION increment_client_copies(client_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE client_profiles
  SET total_copies = total_copies + 1,
      updated_at = now()
  WHERE id = client_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar profile automaticamente após signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (new.id, new.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
