import * as migration_20261203_185736 from "./20261203_185736";
import * as migration_20261207_131900_section_title_rich_text from "./20261207_131900_section_title_rich_text";
import * as migration_20261210_192815_position_content_optional_fields from "./20261210_192815_position_content_optional_fields";
import * as migration_20261211_220517_case_study_position_and_rich_title from "./20261211_220517_case_study_position_and_rich_title";

export const migrations = [
  {
    up: migration_20261203_185736.up,
    down: migration_20261203_185736.down,
    name: "20261203_185736",
  },
  {
    up: migration_20261207_131900_section_title_rich_text.up,
    down: migration_20261207_131900_section_title_rich_text.down,
    name: "20261207_131900_section_title_rich_text",
  },
  {
    up: migration_20261210_192815_position_content_optional_fields.up,
    down: migration_20261210_192815_position_content_optional_fields.down,
    name: "20261210_192815_position_content_optional_fields",
  },
  {
    up: migration_20261211_220517_case_study_position_and_rich_title.up,
    down: migration_20261211_220517_case_study_position_and_rich_title.down,
    name: "20261211_220517_case_study_position_and_rich_title",
  },
];
