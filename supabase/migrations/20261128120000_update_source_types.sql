ALTER TYPE public.source_type RENAME VALUE 'module' TO 'supplement';
ALTER TYPE public.source_type ADD VALUE 'setting' AFTER 'supplement';
ALTER TYPE public.source_type ADD VALUE 'adventure' AFTER 'setting';
ALTER TYPE public.source_type ADD VALUE 'miscellaneous' AFTER 'adventure';
