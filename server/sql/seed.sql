INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@test.com', '1234', 'ADMIN'),
('Buyer', 'buyer@test.com', '1234', 'BUYER'),
('Supplier1', 'sup1@test.com', '1234', 'SUPPLIER'),
('Supplier2', 'sup2@test.com', '1234', 'SUPPLIER'),
('Supplier3', 'sup3@test.com', '1234', 'SUPPLIER')
ON CONFLICT (email) DO NOTHING;
