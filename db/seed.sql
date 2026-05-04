-- Seed ~30 popular garden plants so the catalog is useful pre-sync.
-- Idempotent via permapeople_id sentinel ('seed:<slug>').

insert into public.plants
  (permapeople_id, common_name, scientific_name, category, sun, water,
   spacing_inches, days_to_harvest, zones,
   sow_indoor_weeks_before_frost, sow_outdoor_weeks_after_frost)
values
  -- vegetables
  ('seed:tomato',     'Tomato',     'Solanum lycopersicum', 'vegetable', 'full',    'medium', 24, 75, '{3,4,5,6,7,8,9,10,11}', 6,  2),
  ('seed:pepper',     'Bell Pepper','Capsicum annuum',      'vegetable', 'full',    'medium', 18, 75, '{4,5,6,7,8,9,10,11}',   8,  2),
  ('seed:cucumber',   'Cucumber',   'Cucumis sativus',      'vegetable', 'full',    'high',   24, 60, '{4,5,6,7,8,9,10,11}',   3,  2),
  ('seed:zucchini',   'Zucchini',   'Cucurbita pepo',       'vegetable', 'full',    'medium', 36, 55, '{3,4,5,6,7,8,9,10,11}', 3,  1),
  ('seed:lettuce',    'Lettuce',    'Lactuca sativa',       'vegetable', 'partial', 'medium', 8,  55, '{3,4,5,6,7,8,9,10}',    4, -2),
  ('seed:spinach',    'Spinach',    'Spinacia oleracea',    'vegetable', 'partial', 'medium', 6,  45, '{3,4,5,6,7,8,9}',       4, -4),
  ('seed:kale',       'Kale',       'Brassica oleracea',    'vegetable', 'full',    'medium', 18, 60, '{3,4,5,6,7,8,9,10}',    6,  0),
  ('seed:carrot',     'Carrot',     'Daucus carota',        'vegetable', 'full',    'medium', 3,  70, '{3,4,5,6,7,8,9,10}',    null, -2),
  ('seed:radish',     'Radish',     'Raphanus sativus',     'vegetable', 'full',    'medium', 2,  28, '{2,3,4,5,6,7,8,9,10}',  null, -2),
  ('seed:onion',      'Onion',      'Allium cepa',          'vegetable', 'full',    'medium', 6,  100,'{3,4,5,6,7,8,9}',       10, -4),
  ('seed:garlic',     'Garlic',     'Allium sativum',       'vegetable', 'full',    'low',    6,  240,'{3,4,5,6,7,8,9}',       null, null),
  ('seed:beet',       'Beet',       'Beta vulgaris',        'vegetable', 'full',    'medium', 4,  60, '{2,3,4,5,6,7,8,9,10}',  null, -2),
  ('seed:bush-bean',  'Bush Bean',  'Phaseolus vulgaris',   'vegetable', 'full',    'medium', 6,  55, '{3,4,5,6,7,8,9,10}',    null, 1),
  ('seed:snap-pea',   'Snap Pea',   'Pisum sativum',        'vegetable', 'full',    'medium', 4,  65, '{3,4,5,6,7,8,9}',       null, -4),
  ('seed:broccoli',   'Broccoli',   'Brassica oleracea',    'vegetable', 'full',    'medium', 18, 70, '{3,4,5,6,7,8,9,10}',    6, -2),
  ('seed:cabbage',    'Cabbage',    'Brassica oleracea',    'vegetable', 'full',    'medium', 18, 80, '{3,4,5,6,7,8,9}',       6, -2),
  ('seed:butternut',  'Butternut Squash','Cucurbita moschata','vegetable','full',   'medium', 36, 100,'{3,4,5,6,7,8,9,10}',    3,  1),
  ('seed:eggplant',   'Eggplant',   'Solanum melongena',    'vegetable', 'full',    'medium', 24, 80, '{4,5,6,7,8,9,10,11}',   8,  2),
  ('seed:potato',     'Potato',     'Solanum tuberosum',    'vegetable', 'full',    'medium', 12, 90, '{3,4,5,6,7,8,9}',       null, -2),

  -- herbs
  ('seed:basil',      'Basil',      'Ocimum basilicum',     'herb',      'full',    'medium', 12, 60, '{4,5,6,7,8,9,10,11}',   6,  2),
  ('seed:rosemary',   'Rosemary',   'Salvia rosmarinus',    'herb',      'full',    'low',    24, null,'{7,8,9,10,11}',        10, 2),
  ('seed:thyme',      'Thyme',      'Thymus vulgaris',      'herb',      'full',    'low',    12, null,'{5,6,7,8,9,10}',        8, 2),
  ('seed:oregano',    'Oregano',    'Origanum vulgare',     'herb',      'full',    'low',    12, null,'{5,6,7,8,9,10}',        8, 2),
  ('seed:mint',       'Mint',       'Mentha spicata',       'herb',      'partial', 'medium', 18, null,'{3,4,5,6,7,8,9,10}',    8, 2),
  ('seed:cilantro',   'Cilantro',   'Coriandrum sativum',   'herb',      'full',    'medium', 6,  45, '{3,4,5,6,7,8,9,10,11}', null, -2),
  ('seed:parsley',    'Parsley',    'Petroselinum crispum', 'herb',      'partial', 'medium', 8,  75, '{4,5,6,7,8,9}',         8,  0),
  ('seed:dill',       'Dill',       'Anethum graveolens',   'herb',      'full',    'medium', 12, 55, '{3,4,5,6,7,8,9,10}',    null, 1),

  -- flowers
  ('seed:marigold',   'Marigold',   'Tagetes erecta',       'flower',    'full',    'medium', 8,  50, '{2,3,4,5,6,7,8,9,10,11}', 6, 1),
  ('seed:sunflower',  'Sunflower',  'Helianthus annuus',    'flower',    'full',    'medium', 18, 80, '{2,3,4,5,6,7,8,9,10,11}', null, 1),
  ('seed:zinnia',     'Zinnia',     'Zinnia elegans',       'flower',    'full',    'medium', 9,  65, '{3,4,5,6,7,8,9,10,11}', 4,  1),
  ('seed:nasturtium', 'Nasturtium', 'Tropaeolum majus',     'flower',    'full',    'low',    12, 50, '{3,4,5,6,7,8,9,10,11}', null, 1),
  ('seed:lavender',   'Lavender',   'Lavandula angustifolia','flower',   'full',    'low',    24, null,'{5,6,7,8,9}',           8, null),

  -- fruit
  ('seed:strawberry', 'Strawberry', 'Fragaria × ananassa',  'fruit',     'full',    'medium', 12, null,'{3,4,5,6,7,8,9,10}',    null, null),
  ('seed:blueberry',  'Blueberry',  'Vaccinium corymbosum', 'fruit',     'full',    'medium', 60, null,'{3,4,5,6,7,8,9}',       null, null)
on conflict (permapeople_id) do nothing;
