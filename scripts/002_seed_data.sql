-- Datos de ejemplo para Eventos/Tags
INSERT INTO eventos (nombre, color) VALUES
  ('Urgente', '#ef4444'),
  ('Importante', '#f59e0b'),
  ('Normal', '#3b82f6'),
  ('Bajo', '#10b981')
ON CONFLICT DO NOTHING;

-- Cuenta principal de ejemplo
INSERT INTO cuentas (nombre, descripcion) VALUES
  ('Cuenta principal de trading', 'Cuenta principal para gestionar brainrots')
ON CONFLICT DO NOTHING;
