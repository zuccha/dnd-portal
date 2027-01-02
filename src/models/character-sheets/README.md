# DSL delle formule della scheda personaggio

### Selettori aggregati degli attacchi

Solo nei benefici, `attacks.all` seleziona tutti i profili e `attacks.all_physical`
seleziona quelli fisici (senz'armi, mischia, lancio e distanza). Oggi coincidono.
Entrambi supportano `attack_bonus`, `damage` e `save_dc`. Non creano nuove
statistiche o variabili del DSL. Per esempio, `attacks.all.attack_bonus` con
`advantage` assegna Vantaggio ai tiri per colpire di tutti i profili.

Un gruppo di filtri incompatibile con il profilo viene scartato per intero.
Se non rimane alcun gruppo di quelli specificati, il contributo non si applica.

Il [motore delle formule](./formula.ts) valuta una singola espressione e restituisce
un numero o un booleano. Una formula numerica può calcolare una statistica; una
condizione booleana può stabilire se un beneficio è applicabile.

| Esempio                                 | Espressione                                 |
| --------------------------------------- | ------------------------------------------- |
| Valore fisso                            | `10`                                        |
| Modificatore di Destrezza               | `floor((@dex - 10) / 2)`                    |
| Bonus di Competenza (`@pb`)             | `2 + floor((@level - 1) / 4)`               |
| Iniziativa (`@initiative`)              | `@dex_mod`                                  |
| CA con bonus di Destrezza limitato a +2 | `$self.base_armor_class + min(@dex_mod, 2)` |
| Senza armatura né scudo                 | `!@has_armor && !@has_shield`               |
| Bonus applicato solo dal quinto livello | `if(@level >= 5, 2, 0)`                     |

Il DSL calcola il risultato di ciascuna espressione. Non decide quali contributi
applicare, come combinarli o quale limite imporre a una statistica.

## Valori e riferimenti

Le velocità sono espresse in centimetri. `@speed` (camminare) deriva dalla specie,
con valore predefinito 900. `@fly_speed`, `@swim_speed`, `@climb_speed` e
`@burrow_speed` partono da 0. Per volare alla stessa velocità con cui si cammina,
usare `@speed` come formula per `speed.fly`.

`speed.ignore_armor_penalty` e `speed.ignore_encumbrance_penalty` espongono
`@ignore_armor_penalty` e `@ignore_encumbrance_penalty`. Partono da `false`:
vale l’ultimo `grant` (vero) o `revoke` (falso) con condizione soddisfatta.
Il primo esclude solo la penalità per requisiti dell’armatura non soddisfatti.
Il secondo è disponibile nelle formule, senza penalità automatica da sovraccarico.

I raggi dei sensi (`@darkvision`, `@tremorsense`, `@blindsight` e `@truesight`)
sono in centimetri e partono da 0. Per esempio, una contribution su
`senses.darkvision` con formula `1800` assegna 18 m di Scurovisione.

- **Numeri**: `0`, `42`, `-3`, `1.5`. Il separatore decimale è il punto, anche
  in italiano. Scrivere `0.5`, non `.5`. Non è supportata la notazione scientifica.
- **Unità di misura**: aggiungere il suffisso direttamente al numero, senza spazi.
  Le distanze (`cm`, `m`, `km`, `ft`, `mi`, `sq`) sono convertite in centimetri e
  i pesi (`g`, `kg`, `lb`, `ton`) in grammi, arrotondati all'intero prima del calcolo.
  Per esempio, `9m`, `30ft` e `900cm` valgono tutti `900`; `5kg` e `10lb` valgono
  `5000`. Sono valide anche espressioni come `@speed + 1.5m`. Dopo la conversione
  restano numeri: il DSL non controlla la compatibilità delle dimensioni.
  La tabella mostra formule localizzate, ma l'editor usa sempre i nomi originali
  delle variabili e il punto decimale.
- **Booleani**: `true` e `false`. Non ci sono conversioni implicite tra numeri e booleani.
- **`@nome`**: valore della scheda o del contesto, per esempio `@level`.
- **`$self.nome`**: proprietà della risorsa che fornisce la formula, per esempio
  `$self.base_armor_class` per un'armatura.

I nomi distinguono maiuscole e minuscole. Dopo il prefisso sono ammessi una lettera
ASCII o `_`, seguiti da lettere ASCII, cifre o `_`. Gli spazi tra i token sono ignorati.

**Non esistono variabili predefinite.** Chi integra il DSL dichiara i nomi ammessi
e i relativi tipi, poi fornisce i valori. Anche `$self.base_armor_class` è una chiave
completa: il motore non legge direttamente un oggetto né interroga il catalogo.
Non sono supportati percorsi annidati, riferimenti ad altre risorse per ID, stringhe,
assegnazioni o codice JavaScript.

Le variabili booleane `@bright_light`, `@dim_light` e `@darkness` corrispondono a
`illumination` nella scheda. Se il campo è `null` (default), tutte e tre valgono
`true`; altrimenti è vera solo quella selezionata. Le negazioni seguono la normale
logica booleana: con `null`, `!@bright_light` è falso. Per indicare penombra o
oscurità usare `@dim_light || @darkness`.

Le variabili booleane dell'equipaggiamento dipendono dagli oggetti equipaggiati
e riconosciuti nel catalogo, indipendentemente dalla competenza:

- `@wearing_armor`: indossa un'armatura, esclusi gli scudi.
- `@wearing_light_armor`, `@wearing_medium_armor`, `@wearing_heavy_armor`: indossa
  un'armatura rispettivamente leggera, media o pesante.
- `@holding_shield`: impugna uno scudo.

Per un beneficio che richiede sia l'assenza di armatura sia le mani libere
da scudi, usare `!@wearing_armor && !@holding_shield`.

Nelle condizioni dei benefici di equipaggiamento e dei loro contributi,
`$self.equipped` e `$self.attuned` indicano lo stato del singolo esemplare.
Per esempio, l'Anello di Protezione richiede `$self.equipped && $self.attuned`.
Una condizione vuota richiede soltanto che l'oggetto sia trasportato.
Le voci con quantità zero e gli oggetti in un contenitore non trasportato,
anche annidati, non conferiscono benefici. Il deposito non interrompe la sintonia.

Nella scheda, `@level` è il numero di voci in `levels`, anche per un personaggio
multiclasse. È un dato di sola lettura. `@max_hp` è il risultato della statistica
`hit_points.maximum`. I PF attuali (`hit_points.current`) e temporanei
(`hit_points.temporary`) sono valori salvati nella scheda, non statistiche
modificabili tramite formule. Ogni livello conserva i PF ottenuti prima della Costituzione
e il metodo scelto (`maximum`, `average` o `roll`). Un tiro di 6, per esempio,
genera il contributo `max(1, 6 + @con_mod)`. Cambiare la Costituzione aggiorna
tutti i livelli senza ripetere i tiri.

## Operazioni numeriche

1. `set_base`: l'ultimo valore base applicabile sostituisce i precedenti.
2. `set_base_if_better`: confronta le alternative con la base prima delle aggiunte.
3. `add`: applica le aggiunte in ordine, rispettando il limite di ciascuna.
4. `set_final_if_better`: confronta le alternative finali con il risultato delle aggiunte.
5. `set_final`: l'ultimo valore finale imposto prevale su tutte le altre operazioni numeriche.

Entrambi i confronti preferiscono il valore maggiore (minore con `best_value: "min"`).
A parità resta il valore corrente. Per esempio, con base 16 e aggiunta +2,
un'alternativa base di 19 produce 21, mentre un'alternativa finale di 19 produce 19.

## Tiri salvezza

Ogni caratteristica espone il grado di competenza e il modificatore del tiro
salvezza. Per esempio, per Forza:

| Target                                | Variabile        | Valore predefinito                       |
| ------------------------------------- | ---------------- | ---------------------------------------- |
| `abilities.strength.save_proficiency` | `@str_save_prof` | `0`                                      |
| `abilities.strength.save`             | `@str_save`      | `@str_mod + floor(@str_save_prof * @pb)` |

Il grado usa gli stessi moltiplicatori delle abilità. Per un bonus che si applica
solo al tiro salvezza, aggiungi una Contribution a `abilities.strength.save`.

## Abilità

Ogni abilità standard espone tre statistiche. Per esempio, per Intuizione:

| Target                       | Variabile          | Valore predefinito                      |
| ---------------------------- | ------------------ | --------------------------------------- |
| `skills.insight.proficiency` | `@insight_prof`    | `0`                                     |
| `skills.insight.modifier`    | `@insight`         | `@wis_mod + floor(@insight_prof * @pb)` |
| `skills.insight.passive`     | `@insight_passive` | `10 + @insight`                         |

Il grado moltiplica il Bonus di Competenza: `0` nessuna competenza, `0.5` mezza
competenza, `1` competenza, `2` maestria. Usa `set_base_if_better` per concedere un grado
senza sommarlo agli altri: con BC +3, Factotum concede +1, ma se il personaggio
ha già maestria mantiene +6. Per le altre abilità sostituisci `insight` con la
chiave dell'abilità, per esempio `sleight_of_hand`.

## Profili di attacco

Ogni profilo espone tre statistiche. Per esempio, per gli attacchi senz'armi:

| Target                         | Variabile               | Valore predefinito |
| ------------------------------ | ----------------------- | ------------------ |
| `attacks.unarmed.attack_bonus` | `@unarmed_attack_bonus` | `@str_mod`         |
| `attacks.unarmed.damage`       | `@unarmed_damage`       | `@str_mod`         |
| `attacks.unarmed.save_dc`      | `@unarmed_save_dc`      | `8 + @str_mod`     |

Sostituisci `unarmed` nel target e nella variabile con `melee_weapon`, `thrown_weapon`
o `ranged_weapon`. Solo `ranged_weapon` usa `@dex_mod` al posto di `@str_mod`.
Il BC non fa parte del profilo: la sua applicazione al tiro per colpire e alla CD
dipende dal singolo attacco. Anche il danno fisso o i dadi dell'arma sono contributi
del singolo attacco (`add` o `add_dice`). Per le armi versatili le due impugnature
usano lo stesso profilo e gli stessi contributi personalizzati, ma dadi diversi.
La variabile numerica del danno non include i dadi.

### Filtri degli attacchi

`condition` valuta lo stato del personaggio. `target_filters` seleziona gli attacchi
ai quali applicare il contributo. I gruppi sono alternativi (OR); tutti i criteri
di un gruppo devono essere soddisfatti (AND). Anche quando corrispondono più
gruppi, il contributo si applica una sola volta, nel suo ordine originale.

Esempio: usare Destrezza se migliore per le armi semplici o da guerra leggere.

```json
{
  "formula": "@dex_mod",
  "operation": "set_base_if_better",
  "target": "attacks.melee_weapon.attack_bonus",
  "target_filters": [
    { "all": [{ "kind": "weapon_category", "operator": "is", "values": ["simple"] }] },
    {
      "all": [
        { "kind": "weapon_category", "operator": "is", "values": ["martial"] },
        { "kind": "weapon_property", "operator": "all", "values": ["light"] }
      ]
    }
  ]
}
```

- `damage_type`: `is` o `is_not` su una lista di UUID. Verifica il tipo di danno
  principale dell'attacco, anche senz'armi, solo per i target `.damage`.
- `weapon_category` e `weapon`: `is` o `is_not` su una lista di categorie o UUID.
- `weapon_kind`: `is` o `is_not` con `value` pari a `melee` o `ranged`. Un'arma da
  mischia resta tale anche quando viene lanciata (Giavellotto), mentre il Dardo
  è un'arma a distanza con la proprietà Lancio.
- `weapon_property`: `any`, `all` o `none` sulle proprietà indicate.
- `grip`: `is` o `is_not` con `value` pari a `one_handed` o `two_handed`, solo in mischia.
- `self`: solo l'esemplare che concede il beneficio, senza operatore né valore.

Senza filtri, il contributo si applica anche al profilo generale. I contributi
filtrati sono valutati solo per l'attacco concreto, non nel valore della variabile
DSL del profilo.

L'operazione `note` mostra il testo localizzato di `circumstance` nella tooltip
della statistica senza modificare valori o dadi. Non richiede `formula` e
rispetta `condition` e `target_filters`.

## Effetti sui tiri

Su `attacks.<profilo>.damage` si possono aggiungere o sottrarre dadi con
`add_dice` e `subtract_dice`, ma non assegnare Vantaggio o Svantaggio.
Per `add`, `add_dice` e `subtract_dice`, il campo facoltativo `damage_type_id`
indica l'UUID del tipo di danno. Senza questo campo il contributo eredita il tipo
dell'attacco. I contributi dello stesso tipo vengono sommati; i tipi diversi
formano gruppi separati, senza replicare il modificatore di caratteristica.

Le quattro operazioni seguenti si applicano a `initiative`, `abilities.<nome>.modifier`,
`abilities.<nome>.save`, `skills.<nome>.modifier` e `attacks.<profilo>.attack_bonus`. Come le altre Contributions,
possono avere una `condition` booleana.

```json
[
  { "operation": "advantage", "target": "skills.stealth.modifier" },
  { "operation": "disadvantage", "target": "initiative" },
  { "formula": "1d4", "operation": "add_dice", "target": "skills.perception.modifier" },
  { "formula": "2d6", "operation": "subtract_dice", "target": "abilities.wisdom.save" }
]
```

Un vantaggio e uno svantaggio si annullano indipendentemente dal numero di fonti.
Per i dadi, `formula` indica un solo gruppo `NdM` con interi positivi. Il segno
dipende dall'operazione. I gruppi rimangono in ordine e non si compensano.

Gli effetti non eseguono lanci né modificano il valore numerico, anche in presenza
di un `set_final`. Non si propagano alle statistiche dipendenti: per esempio,
`@perception` non include dadi extra nel calcolo della Percezione passiva.

## Benefici della specie

Specie, talenti ed equipaggiamento dichiarano tre liste ordinate indipendenti:
`choices` per le domande, `counters` per gli utilizzi e `benefits` per gli effetti
e il testo della risorsa. Solo i benefici
contengono contributi. Una scelta può alimentare più benefici.

Nei target dei benefici, `all` al posto del nome di una caratteristica o abilità
applica lo stesso contributo a ciascuna voce. Per esempio, `abilities.all.save`
modifica tutti i tiri salvezza e `skills.all.modifier` tutti i modificatori
delle abilità. L'espansione conserva ordine, provenienza e condizioni.
`all` non è una variabile del DSL né un target dei contributi personalizzati.

Una scelta dipendente usa `requires_option: { choice_id, option_id }`. Un beneficio
usa `group: { choice_id, option_id }` per apparire sotto una specifica opzione
e applicarsi solo quando è selezionata. Il gruppo compare alla prima occorrenza.

Il catalogo mostra la descrizione generica. Nella scheda, `description_variants`
è una lista ordinata di coppie `{ condition, description }`: vince la prima
condizione soddisfatta con tutte le risposte richieste dal testo disponibili.
Per esempio, `#increase.single` può attivare il testo con `[[#single]]`.
In assenza di varianti applicabili rimane la descrizione generica.

`minimum_level` indica il livello minimo del personaggio. Solo questo campo
genera un'anteprima attenuata nella scheda. Se l'opzione non è selezionata
o la `condition` aggiuntiva non è soddisfatta, la voce rimane nascosta.

Per esempio, Robustezza Nanica aggiunge un PF per livello del personaggio:

```ts
{ formula: "@level", operation: "add", target: "hit_points.maximum" }
```

La scheda conserva il riferimento alla specie, non una copia dei benefici.
Il calcolo li applica dopo `base`, registrando `origin.id` (specie) e
`origin.benefit_id`. Se sia il beneficio sia il contributo hanno una
`condition`, devono risultare vere entrambe.

`circumstance` è una nota localizzata facoltativa per il tooltip, non una formula.
`is_situational: true` esclude un contributo numerico, di tiro o di difesa
dal valore ordinario e dai riferimenti del DSL. Se `condition` è soddisfatta
o assente, la scheda mostra l'effetto situazionale e la relativa circostanza.
Ogni anteprima viene calcolata separatamente, includendo i contributi ordinari.
Il contributo eredita la nota del beneficio nelle lingue per cui non ne specifica
una propria. La nota non modifica la valutazione di `condition`.

Per `condition_defenses` e `damage_defenses`, `value` è l'UUID della condizione
o del tipo di danno, oppure `"all"` per tutte le risorse disponibili di quel tipo.
Con `"all"`, `except` è una lista facoltativa di UUID da escludere: le difese
precedenti per questi ID restano invariate. Le operazioni sono `resistance`, `vulnerability`,
`immunity` e `revoke`. Vale l'ultima operazione applicabile per ciascun UUID.
Per annullare una difesa ereditata, aggiungere un contributo `revoke` in
`custom`. Rimuovendolo torna a valere la difesa precedente.

## Contatori

Ogni contatore ha un `id` stabile, una `key` univoca nella risorsa, un nome
localizzato, un eventuale `maximum` e le regole di ricarica. Un beneficio
attivabile elenca in `counter_ids` gli UUID dei contatori da mostrare.
Più benefici possono controllare lo stesso contatore: gli utilizzi spesi sono
comuni e ogni evento lo ricarica una sola volta. Il consumo è manuale.

Nelle condizioni di benefici e contributi, `remaining("ruby") > 0` verifica
se resta almeno un utilizzo del contatore con chiave `ruby` nella stessa
istanza della risorsa. Il contatore deve avere un massimo. Il riferimento
non implica consumo né aggiunge il contatore a quelli mostrati.
Le chiavi iniziano con una lettera ASCII o un trattino basso e possono
contenere anche cifre. Se si cambia una chiave, vanno aggiornate le formule.

## Utilizzi iniziali dell'equipaggiamento

Solo per l'equipaggiamento, `maximum` del contatore accetta anche `NdM` con un eventuale
bonus o malus intero (es. `1d6 + 4`, minimo possibile 1). Il giocatore tira
o inserisce il totale quando aggiunge la copia. L'intervallo dei dadi è
indicativo: si può inserire qualsiasi intero non negativo.
Con `maximum: "manual"` il campo parte da zero, senza tiro, e resta modificabile
nell'inventario. Se tutti i contatori associati hanno massimo zero, il beneficio
è assente. Esaurire gli utilizzi di un contatore non nasconde il beneficio. Il risultato è salvato in
`initial_uses[counter_id]` sulla voce d'inventario, separato dagli utilizzi
spesi. Queste copie non vengono aggregate. Le formule senza dadi continuano
a essere ricalcolate normalmente.

## Ricarica dei benefici

`recharge` del contatore elenca gli eventi che recuperano utilizzi. Una lista vuota
non prevede alcun recupero automatico.

```ts
{
  maximum: "5",
  recharge: [
    { amount: "2 - @remaining", condition: "@remaining < 2", event: "initiative" },
    { event: "long_rest" },
  ],
}
```

In questo esempio, tirare l'iniziativa riporta gli utilizzi disponibili a due
solo se ne rimangono meno di due. Un Riposo Lungo li recupera tutti.

- `condition` vuota o assente vale sempre. Altrimenti deve essere booleana.
- `amount` vuoto o assente recupera tutti gli utilizzi spesi. Una formula
  numerica deve restituire un intero positivo per recuperare utilizzi.
  Solo in `amount` sono ammessi anche dadi, per esempio `1d3`, `1d6 + 1`
  o `2d4 + @pb` (massimo 512 dadi per formula). Il tiro avviene solo
  all'evento di ricarica, se la condizione è soddisfatta e ci sono utilizzi
  spesi. Non si recuperano più utilizzi di quelli spesi.
- Solo in questi due campi, `@remaining` indica gli utilizzi disponibili prima
  dell'evento. Senza massimo, le formule che richiedono questo valore non
  possono essere valutate e non producono recupero.
- `long_rest` attiva anche `short_rest`; `own_turn_start` attiva anche
  `turn_start`. Se più regole sono applicabili, vale il recupero più alto.
  `initiative`, `dawn` (alba) e `dusk` (tramonto) sono eventi indipendenti.
- `{ event: "interval", interval: 604800 }` indica una ricarica dopo 7 giorni.
  Solo questo evento richiede il campo `interval` (secondi interi positivi).
  Come per gli altri eventi sono disponibili `amount` e `condition`. Il tempo
  trascorso non viene tracciato: il giocatore ripristina gli utilizzi manualmente.
- `{ event: "random_interval", dice: "1d8", unit: "hr" }` indica una ricarica
  dopo 1d8 ore. Il giocatore tira i dadi e tiene traccia del tempo. Solo questo
  evento richiede `dice` e `unit` (`s`, `rnd`, `min`, `hr`, `d`). La durata è
  distinta da `amount`, che indica quanti utilizzi vengono recuperati.

## Scelte

La scheda salva in
`species.choices` un record indicizzato per UUID della scelta. Ogni risposta
è un array di UUID di opzioni (`explicit`), UUID di risorse (`resource`) o
chiavi di abilità/caratteristiche (`enum`). Le chiavi DSL non sono tradotte.
Le liste di risorse o valori enum vuote consentono tutte le alternative.

Ogni scelta contiene una lista ordinata `sources`. Ciascuna sorgente è di tipo
`explicit`, `resource` o `enum`. La quantità `count` è condivisa tra tutte le
sorgenti. Le chiavi delle sorgenti sono univoche e al massimo una può essere
omessa. Un riferimento senza `/` indica esclusivamente la sorgente senza chiave,
indipendentemente dall'ordine e dal numero di sorgenti.

- `#ancestry/dragon.red` verifica l'opzione `red` della sorgente `dragon`.
- `#ancestry/dragon:damage_type` legge il campo dell'opzione selezionata.
- `#ancestry/dragon:bonus / 2` divide il campo numerico per due.
- Abile usa `skills.#training/skill.proficiency` e `value: "#training/tool"`.
  Le risposte hanno il formato `skill/stealth` o `tool/<uuid>`. Per una sorgente
  senza chiave si salva solo il valore.
- Nel testo `[[#training/*]]` elenca tutte le selezioni, mentre
  `[[#training/tool]]` mostra solo gli strumenti.

- `#lineage.drow` è vero se Drow è selezionato, anche in una scelta multipla.
- `#lineage.high && @level >= 3` combina una scelta con il livello.
- `#ancestry:damage_type` legge il campo risorsa dell'opzione selezionata:
  la resistenza del Dragonide usa questo UUID come valore del contributo.
- `skills.#training.proficiency` e `abilities.#increase.score` generano un
  contributo per ciascuna risposta. Per una lingua si usa invece
  `target: "proficiencies.language_ids", value: "#languages"`.
- Un campo numerico di una scelta singola, ad esempio `#lineage:bonus`,
  può comparire in una formula. I riferimenti sono locali alla risorsa.

Una scelta può dipendere da `@level`, dall’illuminazione e da scelte precedenti. Solo le risposte
complete e valide generano contributi. Cambiare l'ordine non cambia gli UUID.
Le risposte inattive vengono conservate, ma non applicate.

### Scelte nel rich text

Nelle descrizioni si può usare `[[#chiave]]` per la risposta o
`[[#chiave:campo]]` per il valore di un campo. Ad esempio:
`1d10 danni [[#ancestry:damage_type|del tipo determinato dalla discendenza]]`.
La scheda trasforma i riferimenti a risorse in link con il nome di visualizzazione
localizzato (in sua assenza, il nome). Per le risposte multiple usa una lista
nella lingua corrente. Senza una risposta valida, anche nella carta e nel
dettaglio della specie, rimane il testo dopo `|` oppure una stringa vuota.

## Dati anagrafici

`age` (`@age`, anni), `height_cm` (`@height_cm`, centimetri) e `weight_g`
(`@weight_g`, grammi) sono statistiche numeriche senza valore predefinito.
Per `alignment` e `size` vale l'ultimo `set` applicabile, con il valore
dell'enum in `value`. La specie fornisce la propria taglia o quella scelta
in `species.size` prima di applicare i suoi benefici.

### Talenti concessi

`{ "operation": "grant", "target": "feats", "value": "#versatile" }` concede
il talento selezionato. Il valore può anche essere un UUID. Una scelta di tipo
`resource` con `kind: "feat"` può limitare le categorie con
`filters: { categories: ["origin"] }`.

Ogni concessione espone in `computed.feats` un `path` composto dagli ID della
fonte, del beneficio o scelta e del talento, separati da slash. I talenti
successivi estendono il percorso. Le risposte sono in `feat_choices[path]`;
gli utilizzi in `spent_uses[path + "/" + counter_id]`. Un talento già presente
nel ramo corrente interrompe quel ramo con `error: "cycle"`. Un riferimento
non disponibile produce `error: "missing"`.

## Competenze

Le operazioni `grant` e `revoke` aggiungono e rimuovono una competenza.
Usano `value` invece di `formula`. La `condition` facoltativa viene valutata
sulle statistiche già calcolate.

```ts
{ operation: "grant", target: "proficiencies.armor_types", value: "light" }
{ operation: "revoke", target: "proficiencies.armor_types", value: "light", condition: "@level < 3" }
```

I target `proficiencies.armor_types` e `proficiencies.weapon_types` richiedono
un valore del rispettivo enum. Per `proficiencies.armor_ids`, `proficiencies.language_ids`,
`proficiencies.tool_ids` e `proficiencies.weapon_ids` si usa l'UUID della risorsa.

Per `proficiencies.weapon_filter` si specifica una categoria facoltativa e almeno
una proprietà, ad esempio `value: { category: "martial", properties_any: ["finesse", "light"] }`.
L'arma deve appartenere alla categoria indicata e avere almeno una delle proprietà.
La revoca confronta la categoria e l'insieme delle proprietà, indipendentemente dall'ordine.

L'ordine è base, background, classe iniziale, modifiche personalizzate.
Per ogni coppia target/valore conta l'ultima operazione applicabile.
Una revoca azzera le provenienze attive, ma non cancella la cronologia
in `computed.proficiencies.contributions`.

## Operatori

In ordine di precedenza decrescente. Le parentesi permettono di cambiare l'ordine
di valutazione. Gli operatori binari di pari precedenza si associano da sinistra:
`10 - 3 - 2` equivale a `(10 - 3) - 2`.

| Operatori            | Operandi                     | Risultato                    |
| -------------------- | ---------------------------- | ---------------------------- |
| `+`, `-` unari       | Numero                       | Numero con il segno indicato |
| `!` unario           | Booleano                     | Negazione                    |
| `*`, `/`, `%`        | Numeri                       | Prodotto, quoziente, resto   |
| `+`, `-`             | Numeri                       | Somma, differenza            |
| `<`, `<=`, `>`, `>=` | Numeri                       | Booleano                     |
| `==`, `!=`           | Due valori dello stesso tipo | Booleano                     |
| `&&`                 | Booleani                     | AND logico                   |
| `\|\|`               | Booleani                     | OR logico                    |

La divisione non arrotonda: `5 / 2` restituisce `2.5`. Il resto segue il segno
del dividendo: `-5 % 2` restituisce `-1`.

## Funzioni

| Funzione               | Comportamento                                           | Esempio                 |
| ---------------------- | ------------------------------------------------------- | ----------------------- |
| `min(x, ...)`          | Minimo di uno o più numeri                              | `min(4, 2)` → `2`       |
| `max(x, ...)`          | Massimo di uno o più numeri                             | `max(1, 3, 2)` → `3`    |
| `floor(x)`             | Arrotonda verso il basso                                | `floor(-0.5)` → `-1`    |
| `ceil(x)`              | Arrotonda verso l'alto                                  | `ceil(1.25)` → `2`      |
| `abs(x)`               | Valore assoluto                                         | `abs(-3)` → `3`         |
| `if(condizione, a, b)` | Restituisce `a` se la condizione è vera, altrimenti `b` | `if(false, 1, 2)` → `2` |

In `if` la condizione deve essere booleana e i due rami devono avere lo stesso
tipo. La compilazione controlla entrambi i rami, ma la valutazione esegue solo
quello scelto. Anche `&&` e `||` saltano l'operando destro quando il risultato è
già noto. Per esempio, `if(@n == 0, 0, 10 / @n)` è valida anche con `@n` pari a zero.

## Compilare e valutare

`compileFormula(source, allowed)` controlla sintassi, tipi, funzioni e riferimenti.
Per le espressioni senza riferimenti si può omettere `allowed`.
La formula compilata può essere riutilizzata quando cambiano i valori.

```ts
import { compileFormula } from "./formula.ts";

const ac = compileFormula("$self.base_armor_class + min(@dex_mod, 2)", {
  "$self.base_armor_class": "number",
  "@dex_mod": "number",
});

ac.type; // "number"
ac.references; // ["$self.base_armor_class", "@dex_mod"]
ac.evaluate({ "$self.base_armor_class": 14, "@dex_mod": 4 }); // 16
ac.evaluate({ "$self.base_armor_class": 14, "@dex_mod": -1 }); // 13
```

`references` elenca le chiavi una sola volta, nell'ordine della prima occorrenza.
`evaluate(values)` richiede un valore del tipo dichiarato per ogni riferimento
effettivamente letto. Non sostituisce i valori mancanti con zero.

## Dipendenze tra formule

`formulaDependencyOrder` restituisce le chiavi nell'ordine in cui calcolarle.
Non valuta le formule. I riferimenti senza una formula associata sono input
esterni: nell'esempio, la scheda fornisce `@dex`.

```ts
import {
  compileFormula,
  formulaDependencyOrder,
  type CompiledFormula,
  type FormulaValue,
} from "./formula.ts";

const formulas: Record<string, CompiledFormula> = {
  "@ac": compileFormula("10 + @dex_mod", { "@dex_mod": "number" }),
  "@dex_mod": compileFormula("floor((@dex - 10) / 2)", { "@dex": "number" }),
};

const values: Record<string, FormulaValue> = { "@dex": 16 };
for (const key of formulaDependencyOrder(formulas)) {
  values[key] = formulas[key]!.evaluate(values);
}
// Ordine: @dex_mod, @ac. Risultati: @dex_mod = 3, @ac = 13.
```

L'analisi include anche i riferimenti nei rami inattivi. In caso di ciclo,
`formulaDependencyOrder` solleva un `Error` con il percorso, per esempio
`Circular dependency: @ac -> @dex_mod -> @ac`.

## Errori e limiti

La compilazione e la valutazione segnalano gli errori con `FormulaError`.
La proprietà `position` è un indice a partire da zero nella stringa originale;
il messaggio mostra la posizione a partire da uno.

| Espressione          | Fase         | Motivo                                       |
| -------------------- | ------------ | -------------------------------------------- |
| `10 + @unknown`      | Compilazione | Riferimento non dichiarato                   |
| `true + 1`           | Compilazione | L'addizione richiede due numeri              |
| `if(true, 1, false)` | Compilazione | I rami hanno tipi diversi                    |
| `abs(1, 2)`          | Compilazione | Numero di argomenti errato                   |
| `10 / @n`            | Valutazione  | Se `@n` vale zero, il risultato non è finito |

Sono accettati solo numeri finiti, anche per gli input e i risultati intermedi.
Ogni espressione può contenere al massimo 512 token. Ad esempio, `10 + @dex_mod`
contiene tre token.

Per eseguire i test della scheda e del DSL
dalla radice del progetto:

```sh
npm test
```

## Capacità di carico

La taglia di trasporto (`carrying_capacity.size`) segue la taglia del personaggio
salvo contributi specifici. Il DSL ne ricava `@carrying_multiplier`, il carico in grammi
per punto di Forza: 3750 per Minuscola, 7500 per Piccola e Media, 15000 per
Grande, 30000 per Enorme e 60000 per Mastodontica.
Se la taglia di trasporto manca, il moltiplicatore non è disponibile.

- `carrying_capacity.maximum` (`@carrying_capacity`): `@str * @carrying_multiplier`.
- `carrying_capacity.drag_lift_push` (`@drag_lift_push`): `@str * @carrying_multiplier * 2`.

I limiti sono indipendenti. Il peso trasportato è la somma del peso degli oggetti
trasportati e, se abilitato, delle monete. Un peso nullo vale zero. Superare il limite non modifica la velocità.

## Capacità di equipaggiamento

Ogni area ha una statistica numerica `equipment_capacity.<area>`, disponibile
nelle formule come `@<area>_capacity`. Un risultato negativo indica posti
illimitati, zero impedisce di equipaggiare nuovi oggetti. I posti frazionari
si arrotondano per difetto. Ridurre il limite non rimuove gli oggetti già equipaggiati.

- `armor`, `cloak`, `clothing`, `footwear`, `gloves`, `headwear`: 1 posto.
- `held`: 2 posti. Un'arma a due mani li occupa entrambi.
- `accessory`: -1 (illimitati). Usare `set_base` per impostare un limite finito.

Per concedere due posti aggiuntivi agli impugnabili:

```ts
{ formula: "2", operation: "add", target: "equipment_capacity.held" }
```

## Sintonia

La statistica `attunement.maximum` (`@max_attunement`) parte da 3 posti.
Ogni copia in sintonia occupa i posti indicati da `required_attunement_slots`
anche quando non è equipaggiata. Ridurre il massimo non interrompe le sintonie esistenti.

## Monete

Il target `currencies` definisce le valute disponibili. Le cinque definizioni base
sono `copper`, `silver`, `electrum`, `gold` e `platinum` (10 g ciascuna).
Un nuovo `grant` con lo stesso ID sostituisce la definizione, senza convertire
il saldo. `revoke` esclude la valuta dai totali senza cancellarne la quantità
in `inventory.currency`. I saldi sono numeri interi non negativi.

```ts
{
  operation: "grant",
  target: "currencies",
  value: {
    abbreviation: { en: "DS", it: "DR" },
    color: "#dda923",
    id: "dragon",
    name: { en: "Dragon", it: "Dragone" },
    value_gp: 5,
    weight_g: 4,
  },
}

{ operation: "revoke", target: "currencies", value: "dragon" }
```
