-- Crear bucket de almacenamiento para imágenes de brainrots
INSERT INTO storage.buckets (id, name, public)
VALUES ('brainrots', 'brainrots', true)
ON CONFLICT (id) DO NOTHING;

-- Permitir subida de imágenes a cualquier usuario (puedes ajustar esto según tus necesidades)
CREATE POLICY "Permitir subida de imágenes" ON storage.objects
FOR INSERT TO public
WITH CHECK (bucket_id = 'brainrots');

-- Permitir lectura pública de imágenes
CREATE POLICY "Permitir lectura pública de imágenes" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'brainrots');

-- Permitir actualización de imágenes
CREATE POLICY "Permitir actualización de imágenes" ON storage.objects
FOR UPDATE TO public
USING (bucket_id = 'brainrots');

-- Permitir eliminación de imágenes
CREATE POLICY "Permitir eliminación de imágenes" ON storage.objects
FOR DELETE TO public
USING (bucket_id = 'brainrots');
