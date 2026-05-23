-- Extend the disease enum to include all respiratory diseases covered by the
-- health-education content (influenza, bronchitis, COPD).
alter type public.disease add value if not exists 'influenza';
alter type public.disease add value if not exists 'bronchitis';
alter type public.disease add value if not exists 'copd';
