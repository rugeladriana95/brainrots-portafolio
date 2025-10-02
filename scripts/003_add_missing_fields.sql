-- Agregar campos faltantes a la tabla brainrots
ALTER TABLE brainrots 
ADD COLUMN IF NOT EXISTS precio_compra DECIMAL(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS precio_ganancia DECIMAL(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS rareza TEXT DEFAULT 'Común';

-- Actualizar brainrots existentes: copiar precio a precio_compra y calcular ganancia
UPDATE brainrots 
SET precio_compra = precio, 
    precio_ganancia = precio * 1.2
WHERE precio_compra = 0;
