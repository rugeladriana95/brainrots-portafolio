-- Tabla de Brainrots
CREATE TABLE IF NOT EXISTS brainrots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  imagen_url TEXT,
  precio DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de Cuentas
CREATE TABLE IF NOT EXISTS cuentas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de Eventos/Tags
CREATE TABLE IF NOT EXISTS eventos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  color TEXT DEFAULT '#3b82f6',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de Asignaciones (relación entre brainrots y cuentas)
CREATE TABLE IF NOT EXISTS asignaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brainrot_id UUID NOT NULL REFERENCES brainrots(id) ON DELETE CASCADE,
  cuenta_id UUID NOT NULL REFERENCES cuentas(id) ON DELETE CASCADE,
  evento_id UUID REFERENCES eventos(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(brainrot_id, cuenta_id)
);

-- Habilitar Row Level Security (RLS) en todas las tablas
ALTER TABLE brainrots ENABLE ROW LEVEL SECURITY;
ALTER TABLE cuentas ENABLE ROW LEVEL SECURITY;
ALTER TABLE eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE asignaciones ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para acceso público (sin autenticación requerida)
-- Brainrots
CREATE POLICY "Allow public read access to brainrots" ON brainrots FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to brainrots" ON brainrots FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to brainrots" ON brainrots FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access to brainrots" ON brainrots FOR DELETE USING (true);

-- Cuentas
CREATE POLICY "Allow public read access to cuentas" ON cuentas FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to cuentas" ON cuentas FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to cuentas" ON cuentas FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access to cuentas" ON cuentas FOR DELETE USING (true);

-- Eventos
CREATE POLICY "Allow public read access to eventos" ON eventos FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to eventos" ON eventos FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to eventos" ON eventos FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access to eventos" ON eventos FOR DELETE USING (true);

-- Asignaciones
CREATE POLICY "Allow public read access to asignaciones" ON asignaciones FOR SELECT USING (true);
CREATE POLICY "Allow public insert access to asignaciones" ON asignaciones FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access to asignaciones" ON asignaciones FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access to asignaciones" ON asignaciones FOR DELETE USING (true);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_asignaciones_brainrot ON asignaciones(brainrot_id);
CREATE INDEX IF NOT EXISTS idx_asignaciones_cuenta ON asignaciones(cuenta_id);
CREATE INDEX IF NOT EXISTS idx_asignaciones_evento ON asignaciones(evento_id);
