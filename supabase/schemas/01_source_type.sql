--------------------------------------------------------------------------------
-- SOURCE TYPE
--------------------------------------------------------------------------------

CREATE TYPE public.source_type AS ENUM (
  'core',
  'supplement',
  'setting',
  'adventure',
  'miscellaneous',
  'campaign'
);

