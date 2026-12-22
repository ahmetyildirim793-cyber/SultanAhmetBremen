import * as migration_20261218_155248_initial from './20261218_155248_initial';
import * as migration_20261219_074030_drinks_layout_choices from './20261219_074030_drinks_layout_choices';
import * as migration_20261219_081226_drinks_table from './20261219_081226_drinks_table';
import * as migration_20261219_083236_news_ticker from './20261219_083236_news_ticker';
import * as migration_20261219_090000_content_sync from './20261219_090000_content_sync';
import * as migration_20261220_090000_breakfast_card from './20261220_090000_breakfast_card';
import * as migration_20261222_103506_ordering from './20261222_103506_ordering';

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
    name: '20261219_081226_drinks_table',
  },
  {
    up: migration_20261219_083236_news_ticker.up,
    down: migration_20261219_083236_news_ticker.down,
    name: '20261219_083236_news_ticker',
  },
  {
    up: migration_20261219_090000_content_sync.up,
    down: migration_20261219_090000_content_sync.down,
    name: '20261219_090000_content_sync',
  },
  {
    up: migration_20261220_090000_breakfast_card.up,
    down: migration_20261220_090000_breakfast_card.down,
    name: '20261220_090000_breakfast_card',
  },
  {
    up: migration_20261222_103506_ordering.up,
    down: migration_20261222_103506_ordering.down,
    name: '20261222_103506_ordering'
  },
];
