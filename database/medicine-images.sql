-- Optional demo photos. Apply after seed.sql. Existing image references are preserved.
USE medi_vault;

START TRANSACTION;

UPDATE medicines
SET image_url = '/medicine-images/panadol-gsk-500mg.jpg'
WHERE name = 'Panadol' AND manufacturer = 'GSK' AND dosage = '500 mg tablet'
  AND (image_url IS NULL OR image_url = '');

UPDATE medicines
SET image_url = '/medicine-images/glucophage-merck-500mg.jpg'
WHERE name = 'Glucophage' AND manufacturer = 'Merck' AND dosage = '500 mg tablet'
  AND (image_url IS NULL OR image_url = '');

COMMIT;
