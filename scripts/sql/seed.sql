-- Dados iniciais

-- Senha do admin: admin123
-- Hash bcrypt gerado com custo 10.
INSERT INTO users (id, username, password_hash)
VALUES (
  '11111111-1111-4111-8111-111111111111',
  'admin',
  '$2a$10$9GXX07jKU2ttjV3fAkocm.S4czS6UIAPje6vUViS0W4V2Oqjwq1kC'
)
ON CONFLICT (username) DO NOTHING;

INSERT INTO medicines (id, name, supplier_name, purchase_price, sale_price, stock, expiry_date)
VALUES
  ('22222222-2222-4222-8222-222222222222', 'Paracetamol 750mg', 'Fornecedor A', 3.50, 7.90, 120, CURRENT_DATE + INTERVAL '90 days'),
  ('33333333-3333-4333-8333-333333333333', 'Ibuprofeno 400mg', 'Fornecedor B', 4.20, 9.50, 80, CURRENT_DATE + INTERVAL '45 days'),
  ('44444444-4444-4444-8444-444444444444', 'Omeprazol 20mg', 'Fornecedor C', 5.10, 12.90, 60, CURRENT_DATE + INTERVAL '20 days')
ON CONFLICT DO NOTHING;
