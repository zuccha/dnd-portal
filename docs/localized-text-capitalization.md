# English-Italian Capitalization Reference

This reference describes how to normalize capitalization in English and Italian text from DnD content while preserving meaning and markup. Apply it to any bundle; the procedure does not depend on a specific bundle or resource catalog.

## Inputs

- Identify the localized rich-text fields to process. Do not infer fields from names alone; confirm their schemas and consumers.
- Choose a reference language whose capitalization is authoritative for the content.
- Define a domain glossary of canonical terms and their translations, including relevant inflections and spelling variants.
- Define target-language title casing rules, including minor words, apostrophes, and other language-specific conventions.

## Rules

1. Preserve the reference-language text. Use it only to determine whether a term or heading is intentionally capitalized.
2. Preserve capitalization at the start of a sentence or paragraph heading, including for words that normally stay lowercase in running text. When reviewing the rest of a heading, capitalize significant words according to its reference-language heading and keep Italian articles, prepositions, and conjunctions lowercase.
3. Do not match headings to their translations by position or automatically propagate heading capitalization to the body. Review non-glossary headings and their references in context.
4. Match glossary terms exactly and case-sensitively in English, including at the beginning of a sentence. Search for the listed variants case-insensitively in Italian. Prefer the most specific phrase when glossary matches overlap.
5. Compare counts across each entire localized field. Do not match lines, sentences, paragraphs, or individual occurrences by order. Report missing, unmatched, or ambiguous counterparts for review. Only normalize a term automatically when the counts match unambiguously and the casing rule is consistent across the field.
6. Preserve identifiers, link syntax, markup, non-text data, and unrelated fields. Visible link labels may be capitalized only under the same rules as surrounding text.
7. In names of spell components, keep `componente` and `componenti` lowercase in running text while capitalizing the component type. Capitalize the first word when the phrase starts a sentence or paragraph heading, for example `Componenti Materiali` at the beginning and `componenti Materiali` within a sentence.
8. English capitalization identifies which source term to match, but does not require title case in Italian when the equivalent is a common noun. Use `Action` → `azione` in running text, capitalizing it at the beginning of a sentence or heading. Keep the noun lowercase in phrases such as `azione di Magia`; use `Azione Bonus` and `Azione Leggendaria` for those canonical terms. Capitalize `Range` as `Gittata` when it is a weapon property or begins a sentence/heading; otherwise use `gittata`. Capitalize `Line` as `Linea` at the beginning of a sentence/heading, and otherwise use `linea`. Capitalize `Reaction` as `Reazione`. Capitalize `Speed` as `Velocità` when it appears alone; compound terms such as `Swim Speed` become `Velocità di Nuoto` (and follow the same pattern for other movement types). Capitalize `Reach` as `Portata` at the beginning of a sentence or heading, or when the English use denotes the weapon property; ordinary reach in running text remains lowercase.
9. In Italian paragraph headings, keep the elided preposition `all'` lowercase except at the beginning of the heading.
10. In weapon categories, match the English category even when it is combined with another category or with `Melee` or `Ranged`. In running text, `Simple weapons` becomes `armi Semplici`, `Martial weapons` becomes `armi da Guerra`, and `Simple Melee weapons` becomes `armi da Mischia Semplici`. The same rule applies to singular forms and coordinated phrases such as `armi da Mischia Semplici o da Guerra`. Capitalize `Arma` or `Armi` when the English noun is capitalized or the phrase begins a sentence or heading.

## Validation

- Validate the resulting bundle against its data format and schema.
- Confirm that only configured target-language text fields changed.
- Confirm that reference-language text, identifiers, and structured data are unchanged.
- Review ambiguous matches, newline-mismatched values, and headings whose capitalization could alter ordinary prose.
- Keep the transformation reproducible and scoped. Use `tools/normalize_localized_text_capitalization.mjs` when applying this procedure to another bundle.
- Use `--report=path.txt` to save the unresolved terms with their resource, field, English and Italian occurrence counts, and expected Italian variants. Fields without an Italian translation are skipped.

## Domain Glossary

The English form is the capitalization reference. Italian forms are searchable variants; apply capitalization only when the contextual rules above are satisfied. Keep Italian articles, prepositions, and conjunctions lowercase within terms, except at the start of a heading. For elisions, keep the elided prefix lowercase and capitalize the following word when appropriate (for example, `d'Aria`, `dell'Incantesimo`, `senz'Armi`).

### Ability Scores and Skills

| English         | Italian            |
| --------------- | ------------------ |
| Strength        | Forza              |
| Dexterity       | Destrezza          |
| Constitution    | Costituzione       |
| Intelligence    | Intelligenza       |
| Wisdom          | Saggezza           |
| Charisma        | Carisma            |
| Acrobatics      | Acrobazia          |
| Animal Handling | Addestrare Animali |
| Arcana          | Arcano             |
| Athletics       | Atletica           |
| Deception       | Inganno            |
| History         | Storia             |
| Insight         | Intuizione         |
| Intimidation    | Intimidire         |
| Investigation   | Indagare           |
| Medicine        | Medicina           |
| Nature          | Natura             |
| Perception      | Percezione         |
| Performance     | Intrattenere       |
| Persuasion      | Persuasione        |
| Religion        | Religione          |
| Sleight of Hand | Rapidità di Mano   |
| Stealth         | Furtività          |
| Survival        | Sopravvivenza      |

### Sizes, Alignments, and Creature Types

| English         | Italian                                    |
| --------------- | ------------------------------------------ |
| Tiny            | Minuscolo, Minuscola                       |
| Small           | Piccolo, Piccola                           |
| Medium          | Medio, Media                               |
| Large           | Grande                                     |
| Huge            | Enorme                                     |
| Gargantuan      | Mastodontico, Mastodontica                 |
| Any Alignment   | Qualsiasi Allineamento                     |
| Chaotic Evil    | Caotico Malvagio                           |
| Chaotic Good    | Caotico Buono                              |
| Chaotic Neutral | Caotico Neutrale                           |
| Lawful Evil     | Legale Malvagio                            |
| Lawful Good     | Legale Buono                               |
| Lawful Neutral  | Legale Neutrale                            |
| Neutral Evil    | Neutrale Malvagio                          |
| Neutral Good    | Neutrale Buono                             |
| Neutral         | Neutrale                                   |
| Unaligned       | Senza Allineamento                         |
| Aberration      | Aberrazione, Aberrazioni                   |
| Aberrations     | Aberrazioni                                |
| Beast           | Bestia                                     |
| Beasts          | Bestie                                     |
| Celestial       | Celestiale, Celestiali                     |
| Celestials      | Celestiali                                 |
| Construct       | Costrutto                                  |
| Constructs      | Costrutti                                  |
| Dragon          | Drago                                      |
| Dragons         | Draghi                                     |
| Elemental       | Elementale, Elementali                     |
| Elementals      | Elementali                                 |
| Fey             | Folletto, Folletti                         |
| Fiend           | Immondo, Immondi                           |
| Fiends          | Immondi                                    |
| Giant           | Gigante                                    |
| Giants          | Giganti                                    |
| Humanoid        | Umanoide                                   |
| Humanoids       | Umanoidi                                   |
| Monstrosity     | Mostruosità                                |
| Monstrosities   | Mostruosità                                |
| Ooze            | Melma                                      |
| Oozes           | Melme                                      |
| Plant           | Vegetale                                   |
| Plants          | Vegetali                                   |
| Undead          | Non Morto, Non Morta, Non Morti, Non Morte |

### Conditions

| English       | Italian                                                |
| ------------- | ------------------------------------------------------ |
| Blinded       | Accecato, Accecata, Accecati, Accecate                 |
| Charmed       | Affascinato, Affascinata, Affascinati, Affascinate     |
| Deafened      | Assordato, Assordata, Assordati, Assordate             |
| Frightened    | Spaventato, Spaventata, Spaventati, Spaventate         |
| Grappled      | Afferrato, Afferrata, Afferrati, Afferrate             |
| Incapacitated | Incapacitato, Incapacitata, Incapacitati, Incapacitate |
| Paralyzed     | Paralizzato, Paralizzata, Paralizzati, Paralizzate     |
| Petrified     | Pietrificato, Pietrificata, Pietrificati, Pietrificate |
| Poisoned      | Avvelenato, Avvelenata, Avvelenati, Avvelenate         |
| Prone         | Prono, Prona, Proni, Prone                             |
| Restrained    | Trattenuto, Trattenuta, Trattenuti, Trattenute         |
| Stunned       | Stordito, Stordita, Storditi, Stordite                 |
| Exhaustion    | Indebolimento                                          |
| Invisible     | Invisibile                                             |
| Unconscious   | Privo di Sensi, Priva di Sensi                         |

### Damage Types

| English     | Italian                  |
| ----------- | ------------------------ |
| Acid        | Acido                    |
| Bludgeoning | Contundente, Contundenti |
| Cold        | Freddo, da freddo        |
| Fire        | Fuoco, da fuoco          |
| Force       | Forza, da forza          |
| Lightning   | Fulmine, da fulmine      |
| Necrotic    | Necrotico, Necrotici     |
| Piercing    | Perforante, Perforanti   |
| Poison      | Veleno, da veleno        |
| Psychic     | Psichico, Psichici       |
| Radiant     | Radioso, Radiosi         |
| Slashing    | Tagliente, Taglienti     |
| Thunder     | Tuono, da tuono          |

### Equipment, Properties, and Rarity

| English        | Italian                            |
| -------------- | ---------------------------------- |
| Light Armor    | Armatura Leggera                   |
| Medium Armor   | Armatura Media                     |
| Heavy Armor    | Armatura Pesante                   |
| Light armor    | armatura Leggera, armature Leggere |
| Medium armor   | armatura Media, armature Medie     |
| Heavy armor    | armatura Pesante, armature Pesanti |
| Shield         | Scudo                              |
| Simple Weapon  | Arma Semplice                      |
| Martial Weapon | Arma da Guerra                     |
| Ammunition     | Munizioni                          |
| Finesse        | Accurata                           |
| Heavy          | Pesante                            |
| Light          | Leggera                            |
| Loading        | Ricarica                           |
| Range          | Gittata                            |
| Reach          | Portata                            |
| Throw          | Lancio                             |
| Two-Handed     | A due mani                         |
| Versatile      | Versatile                          |
| Cleave         | Doppio fendente                    |
| Graze          | Colpo di striscio                  |
| Nick           | Graffio                            |
| Push           | Spinta                             |
| Sap            | Fiaccare                           |
| Slow           | Lentezza                           |
| Topple         | Rovesciamento                      |
| Vex            | Vessazione                         |
| Common         | Comune                             |
| Uncommon       | Non Comune                         |
| Rare           | Raro                               |
| Very Rare      | Molto Raro                         |
| Legendary      | Leggendario                        |
| Artifact       | Manufatto                          |
| Various        | Variabile                          |
| Potion         | Pozione                            |
| Ring           | Anello                             |
| Rod            | Verga                              |
| Scroll         | Pergamena                          |
| Staff          | Bastone                            |
| Wand           | Bacchetta                          |
| Drawn Vehicle  | Veicolo da Traino                  |
| Generic        | Generico                           |
| Melee          | da Mischia                         |
| Ranged         | a Distanza                         |

### Feats, Schools, Planes, and Tools

| English            | Italian                |
| ------------------ | ---------------------- |
| Origin             | Origini                |
| General            | Generale               |
| Fighting Style     | Stile di Combattimento |
| Epic Boon          | Dono Epico             |
| Abjuration         | Abiurazione            |
| Conjuration        | Evocazione             |
| Divination         | Divinazione            |
| Enchantment        | Ammaliamento           |
| Evocation          | Invocazione            |
| Illusion           | Illusione              |
| Necromancy         | Necromanzia            |
| Transmutation      | Trasmutazione          |
| Inner Plane        | Piano Interno          |
| Material Realm     | Regno Materiale        |
| Outer Plane        | Piano Esterno          |
| Transitive Plane   | Piano di Transizione   |
| Artisan's Tool     | Strumento da Artigiano |
| Gaming Set         | Gioco                  |
| Musical Instrument | Strumento Musicale     |
| Other Tools        | Altri Strumenti        |

### Senses and Game Terms

| English               | Italian                                      |
| --------------------- | -------------------------------------------- |
| Blindsight            | Vista Cieca                                  |
| Darkvision            | Scurovisione                                 |
| Tremorsense           | Percezione Tellurica                         |
| Truesight             | Vista Pura                                   |
| Proficiency Bonus     | Bonus di Competenza                          |
| Critical Hit          | Colpo Critico, Colpi Critici                 |
| Unarmed Strike        | Colpo senz'Armi, Colpi senz'Armi             |
| Hit Die               | Dado Vita                                    |
| Hit Dice              | Dadi Vita                                    |
| Hit Point Die         | Dado Vita                                    |
| Hit Point Dice        | Dadi Vita                                    |
| Hit Point             | Punto Ferita                                 |
| Hit Points            | Punti Ferita                                 |
| Bloodied              | Sanguinante, Sanguinanti                     |
| Temporary Hit Point   | Punto Ferita Temporaneo                      |
| Temporary Hit Points  | Punti Ferita Temporanei                      |
| Short Rest            | Riposo Breve                                 |
| Long Rest             | Riposo Lungo                                 |
| Short or Long Rest    | Riposo Breve o Lungo                         |
| Short or Long Rests   | Riposi Brevi o Lunghi                        |
| Heroic Inspiration    | Ispirazione Eroica                           |
| Advantage             | Vantaggio                                    |
| Disadvantage          | Svantaggio                                   |
| Bonus Action          | Azione Bonus                                 |
| Bonus Actions         | Azioni Bonus                                 |
| Reaction              | Reazione                                     |
| Reactions             | Reazioni                                     |
| Legendary Action      | Azione Leggendaria                           |
| Legendary Actions     | Azioni Leggendarie                           |
| Legendary Action Uses | Utilizzi di Azioni Leggendarie               |
| Armor Class           | Classe Armatura                              |
| Spell Save DC         | CD del Tiro Salvezza sull'Incantesimo        |
| Spell Attack Modifier | Modificatore di Attacco dell'Incantesimo     |
| Difficult Terrain     | Terreno Difficile                            |
| Half Cover            | Mezza Copertura                              |
| Three-Quarters Cover  | Tre Quarti di Copertura                      |
| Total Cover           | Copertura Totale                             |
| Material component    | componente Materiale                         |
| Material components   | componenti Materiali                         |
| Somatic component     | componente Somatica                          |
| Somatic components    | componenti Somatiche                         |
| Verbal component      | componente Verbale                           |
| Verbal components     | componenti Verbali                           |
| Ritual                | Rituale                                      |
| Concentration         | Concentrazione                               |
| Burrow Speed          | Velocità di Scavo                            |
| Climb Speed           | Velocità di Scalata                          |
| Fly Speed             | Velocità di Volo                             |
| Speed                 | Velocità                                     |
| Swim Speed            | Velocità di Nuoto                            |
| Mastery               | Maestria                                     |
| Damage Resistance     | Resistenza ai Danni                          |
| Damage Immunity       | Immunità ai Danni                            |
| Damage Vulnerability  | Vulnerabilità ai Danni                       |
| Resistance            | Resistenza                                   |
| Resistances           | Resistenze                                   |
| Immunity              | Immunità                                     |
| Immunities            | Immunità                                     |
| Vulnerability         | Vulnerabilità                                |
| Vulnerabilities       | Vulnerabilità                                |
| Condition Immunity    | Immunità alle Condizioni                     |
| Condition Immunities  | Immunità alle Condizioni                     |
| Attack action         | Azione di Attacco                            |
| Opportunity Attack    | Attacco di opportunità                       |
| Opportunity Attacks   | Attacchi di opportunità                      |
| Long Jump             | Salto in Lungo                               |
| Long Jumps            | Salti in Lungo                               |
| High Jump             | Salto in Alto                                |
| High Jumps            | Salti in Alto                                |
| Cone                  | Cono                                         |
| Cube                  | Cubo                                         |
| Cylinder              | Cilindro                                     |
| Emanation             | Emanazione                                   |
| Line                  | Linea                                        |
| Sphere                | Sfera                                        |
| Bright Light          | Luce Intensa                                 |
| Dim Light             | Luce Fioca                                   |
| Darkness              | Oscurità                                     |
| Lightly Obscured      | Leggermente Oscurato, Leggermente Oscurata   |
| Lightly Obscured      | Leggermente Oscurati, Leggermente Oscurate   |
| Heavily Obscured      | Pesantemente Oscurato, Pesantemente Oscurata |
| Heavily Obscured      | Pesantemente Oscurati, Pesantemente Oscurate |
| Initiative            | Iniziativa                                   |
| Spellcasting Focus    | Focus da Incantatore                         |
| Arcane Focus          | Focus Arcano                                 |
| Druidic Focus         | Focus Druidico                               |
| Circle spell          | incantesimo del Circolo                      |
