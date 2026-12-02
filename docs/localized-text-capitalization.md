# English-Italian Capitalization Reference

This reference describes how to normalize capitalization in English and Italian text from DnD content while preserving meaning and markup. Apply it to any bundle; the procedure does not depend on a specific bundle or resource catalog.

## Inputs

- Identify the localized rich-text fields to process. Do not infer fields from names alone; confirm their schemas and consumers.
- Choose a reference language whose capitalization is authoritative for the content.
- Define a domain glossary of canonical terms and their translations, including relevant inflections and spelling variants.
- Define target-language title casing rules, including minor words, apostrophes, and other language-specific conventions.

## Rules

1. Preserve the reference-language text. Use it only to determine whether a term or heading is intentionally capitalized.
2. In target-language text, capitalize paragraph headings to reflect the reference-language heading, applying the target language's title-case rules. For Italian, capitalize significant words and keep articles, prepositions, and conjunctions lowercase except at the beginning of a heading.
3. Propagate a multiword heading's capitalization into its body text only when both conditions hold: the equivalent reference-language phrase is capitalized at a non-sentence-initial position in the body, and the first corresponding target-language occurrence is already capitalized at a non-sentence-initial position. Otherwise preserve the original body capitalization. Do not automatically propagate single-word headings, which may also be ordinary words.
4. For glossary terms, use exact, case-sensitive reference-language matches to identify corresponding target-language occurrences. Apply target-language casing rules, including sentence-initial capitalization where appropriate.
5. Compare translations line by line when their newline counts align. If a term's counts differ on corresponding lines, compare that term's occurrence counts over the full localized value as a fallback. When newline counts differ, compare all occurrence counts over the full value. Normalize only terms whose English and Italian counts align; leave mismatched counts for manual review.
6. Preserve identifiers, link syntax, markup, non-text data, and unrelated fields. Visible link labels may be capitalized only under the same rules as surrounding text.
7. In names of spell components, keep `componente` and `componenti` lowercase in running text while capitalizing the component type. Capitalize the first word when the phrase starts a sentence or paragraph heading, for example `Componenti Materiali` at the beginning and `componenti Materiali` within a sentence.
8. English capitalization identifies which source term to match, but does not require title case in Italian when the equivalent is a common noun. Use `Action` → `azione` in running text, capitalizing it at the beginning of a sentence or heading. Keep the noun lowercase in phrases such as `azione di Magia`; use `Azione Bonus` and `Azione Leggendaria` for those canonical terms. Capitalize `Range` as `Gittata` when it is a weapon property or begins a sentence/heading; otherwise use `gittata`. Capitalize `Line` as `Linea` at the beginning of a sentence/heading, and otherwise use `linea`. Capitalize `Reaction` as `Reazione`. Capitalize `Speed` as `Velocità` when it appears alone; compound terms such as `Swim Speed` become `Velocità di Nuoto` (and follow the same pattern for other movement types). Capitalize `Reach` as `Portata` only when the English use denotes the weapon property; ordinary reach remains lowercase.
9. In Italian paragraph headings, keep the elided preposition `all'` lowercase except at the beginning of the heading.

## Validation

- Validate the resulting bundle against its data format and schema.
- Confirm that only configured target-language text fields changed.
- Confirm that reference-language text, identifiers, and structured data are unchanged.
- Review ambiguous matches, newline-mismatched values, and headings whose capitalization could alter ordinary prose.
- Keep the transformation reproducible and scoped. Use `tools/normalize_localized_text_capitalization.mjs` when applying this procedure to another bundle.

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

| English         | Italian                |
| --------------- | ---------------------- |
| Tiny            | Minuscolo              |
| Small           | Piccolo                |
| Medium          | Medio, Media           |
| Large           | Grande                 |
| Huge            | Enorme                 |
| Gargantuan      | Mastodontico           |
| Any Alignment   | Qualsiasi Allineamento |
| Chaotic Evil    | Caotico Malvagio       |
| Chaotic Good    | Caotico Buono          |
| Chaotic Neutral | Caotico Neutrale       |
| Lawful Evil     | Legale Malvagio        |
| Lawful Good     | Legale Buono           |
| Lawful Neutral  | Legale Neutrale        |
| Neutral Evil    | Neutrale Malvagio      |
| Neutral Good    | Neutrale Buono         |
| Neutral         | Neutrale               |
| Unaligned       | Senza Allineamento     |
| Aberration      | Aberrazione            |
| Beast           | Bestia                 |
| Celestial       | Celestiale             |
| Construct       | Costrutto              |
| Dragon          | Drago                  |
| Elemental       | Elementale             |
| Fey             | Folletto               |
| Fiend           | Immondo                |
| Giant           | Gigante                |
| Humanoid        | Umanoide               |
| Monstrosity     | Mostruosità            |
| Ooze            | Melma                  |
| Plant           | Vegetale               |
| Undead          | Non Morto              |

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
| Unconscious   | Privo di sensi, Priva di sensi                         |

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

| English        | Italian           |
| -------------- | ----------------- |
| Light Armor    | Armatura Leggera  |
| Medium Armor   | Armatura Media    |
| Heavy Armor    | Armatura Pesante  |
| Shield         | Scudo             |
| Simple Weapon  | Arma Semplice     |
| Martial Weapon | Arma da Guerra    |
| Ammunition     | Munizioni         |
| Finesse        | Accurata          |
| Heavy          | Pesante           |
| Light          | Leggera           |
| Loading        | Ricarica          |
| Range          | Gittata           |
| Reach          | Portata           |
| Throw          | Lancio            |
| Two-Handed     | A due mani        |
| Versatile      | Versatile         |
| Cleave         | Doppio fendente   |
| Graze          | Colpo di striscio |
| Nick           | Graffio           |
| Push           | Spinta            |
| Sap            | Fiaccare          |
| Slow           | Lentezza          |
| Topple         | Rovesciamento     |
| Vex            | Vessazione        |
| Common         | Comune            |
| Uncommon       | Non Comune        |
| Rare           | Raro              |
| Very Rare      | Molto Raro        |
| Legendary      | Leggendario       |
| Artifact       | Manufatto         |
| Various        | Variabile         |
| Potion         | Pozione           |
| Ring           | Anello            |
| Rod            | Verga             |
| Scroll         | Pergamena         |
| Staff          | Bastone           |
| Wand           | Bacchetta         |
| Drawn Vehicle  | Veicolo da Traino |
| Generic        | Generico          |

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
| Blindsight            | Vista cieca                                  |
| Darkvision            | Scurovisione                                 |
| Tremorsense           | Percezione tellurica                         |
| Truesight             | Vista pura                                   |
| Proficiency Bonus     | bonus di competenza                          |
| Critical Hit          | colpo critico, colpi critici                 |
| Unarmed Strike        | Colpo senz'Armi, colpi senz'Armi             |
| Hit Die               | dado vita                                    |
| Hit Dice              | dadi vita                                    |
| Hit Point             | punto ferita                                 |
| Hit Points            | punti ferita                                 |
| Temporary Hit Point   | Punto Ferita Temporaneo                      |
| Temporary Hit Points  | Punti Ferita Temporanei                      |
| Short Rest            | riposo breve                                 |
| Long Rest             | riposo lungo                                 |
| Heroic Inspiration    | ispirazione eroica                           |
| Advantage             | vantaggio                                    |
| Disadvantage          | svantaggio                                   |
| Bonus Action          | Azione Bonus                                 |
| Bonus Actions         | Azioni Bonus                                 |
| Action                | azione                                       |
| Action                | azioni                                       |
| Reaction              | Reazione                                     |
| Reactions             | Reazioni                                     |
| Legendary Action      | Azione Leggendaria                           |
| Legendary Actions     | Azioni Leggendarie                           |
| Legendary Action Uses | Utilizzi di Azioni Leggendarie               |
| Armor Class           | classe armatura                              |
| Spell Save DC         | CD del tiro salvezza sull'incantesimo        |
| Spell Attack Modifier | modificatore di attacco dell'incantesimo     |
| Difficult Terrain     | terreno difficile                            |
| Half Cover            | copertura per metà                           |
| Three-Quarters Cover  | copertura per tre quarti                     |
| Total Cover           | copertura totale                             |
| Material component    | componente Materiale                         |
| Material components   | componenti Materiali                         |
| Somatic component     | componente Somatica                          |
| Somatic components    | componenti Somatiche                         |
| Verbal component      | componente Verbale                           |
| Verbal components     | componenti Verbali                           |
| Ritual                | rituale                                      |
| Concentration         | concentrazione                               |
| Burrow Speed          | Velocità di Scavo                            |
| Climb Speed           | Velocità di Scalata                          |
| Fly Speed             | Velocità di Volo                             |
| Speed                 | Velocità                                     |
| Swim Speed            | Velocità di Nuoto                            |
| Mastery               | maestria                                     |
| Damage Resistance     | resistenza ai danni                          |
| Damage Immunity       | immunità ai danni                            |
| Damage Vulnerability  | vulnerabilità ai danni                       |
| Resistance            | Resistenza                                   |
| Resistances           | Resistenze                                   |
| Immunity              | Immunità                                     |
| Immunities            | Immunità                                     |
| Vulnerability         | Vulnerabilità                                |
| Vulnerabilities       | Vulnerabilità                                |
| Condition Immunity    | Immunità alle Condizioni                     |
| Condition Immunities  | Immunità alle Condizioni                     |
| Attack action         | azione di Attacco                            |
| Opportunity Attack    | Attacco di opportunità                       |
| Opportunity Attacks   | Attacchi di opportunità                      |
| Long Jump             | salto in lungo                               |
| Long Jumps            | salti in lungo                               |
| High Jump             | salto in alto                                |
| High Jumps            | salti in alto                                |
| Cone                  | cono                                         |
| Cube                  | cubo                                         |
| Cylinder              | cilindro                                     |
| Emanation             | emanation                                    |
| Line                  | linea                                        |
| Sphere                | sfera                                        |
| Bright Light          | luce intensa                                 |
| Dim Light             | luce fioca                                   |
| Lightly Obscured      | leggermente oscurato, leggermente oscurata   |
| Lightly Obscured      | leggermente oscurati, leggermente oscurate   |
| Heavily Obscured      | pesantemente oscurato, pesantemente oscurata |
| Heavily Obscured      | pesantemente oscurati, pesantemente oscurate |
