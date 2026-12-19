import * as migration_20261218_155248_initial from './20261218_155248_initial';
import * as migration_20261219_074030_drinks_layout_choices from './20261219_074030_drinks_layout_choices';
import * as migration_20261219_081226_drinks_table from './20261219_081226_drinks_table';

export const migrations = [
  {
    up: migration_20261218_155248_initial.up,
    down: migration_20261218_155248_initial.down,
    name: '20261218_155248_initial',
  },
  {
    up: migration_20261219_074030_drinks_layout_choices.up,
    down: migration_20261219_074030_drinks_layout_choices.down,
    name: '20261219_074030_drinks_layout_choices',
  },
  {
    up: migration_20261219_081226_drinks_table.up,
    down: migration_20261219_081226_drinks_table.down,
    name: '20261219_081226_drinks_table'
  },
];
