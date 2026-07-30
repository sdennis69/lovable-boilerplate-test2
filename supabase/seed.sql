-- Optional sample data so the site looks alive immediately after setup.
-- Run after 0001_init.sql, then replace with real client content.

insert into public.services (title, description, icon, price_label, sort_order) values
  ('Service One', 'A short description of the first flagship service the client offers.', 'wrench', 'From $99', 1),
  ('Service Two', 'A short description of the second service, focused on customer benefits.', 'sparkles', 'From $149', 2),
  ('Service Three', 'A short description of the third service to round out the offering.', 'shield', 'Custom quote', 3);

insert into public.testimonials (author_name, author_role, quote, rating, sort_order) values
  ('Alex Johnson', 'Homeowner', 'Fantastic experience from start to finish. Highly recommend!', 5, 1),
  ('Maria Garcia', 'Small Business Owner', 'Professional, on time, and great value for the money.', 5, 2),
  ('Sam Lee', 'Property Manager', 'They have handled all our properties for two years. Never disappointed.', 4, 3);

insert into public.site_settings (key, value) values
  ('business_name', 'ClientBrand'),
  ('phone', '+1 (555) 000-0000'),
  ('email', 'hello@clientbrand.com'),
  ('address', '123 Main Street, Springfield')
on conflict (key) do update set value = excluded.value, updated_at = now();
