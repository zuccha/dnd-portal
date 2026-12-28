//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  "all": {
    en: "All",
    it: "Tutte",
  },
  "auto_update": {
    en: "Auto-updates",
    it: "Aggiornamenti automatici",
  },
  "campaign": {
    en: "Campaign",
    it: "Campagna",
  },
  "adventure": {
    en: "Adventure",
    it: "Avventura",
  },
  "cancel": {
    en: "Cancel",
    it: "Annulla",
  },
  "core": {
    en: "Core",
    it: "Core",
  },
  "create": {
    en: "Create",
    it: "Crea",
  },
  "dependencies.continue": {
    en: "Continue without downloading",
    it: "Continua senza scaricare",
  },
  "dependencies.continue_description": {
    en: "Continuing without these sources may leave references, options, and related content unavailable.",
    it: "Continuando senza queste fonti, riferimenti, opzioni e contenuti correlati potrebbero non essere disponibili.",
  },
  "dependencies.description": {
    en: "<1> references additional sources that are not installed on this device.",
    it: "<1> fa riferimento a fonti aggiuntive che non sono installate su questo dispositivo.",
  },
  "dependencies.download": {
    en: "Download dependencies",
    it: "Scarica dipendenze",
  },
  "dependencies.missing": {
    en: "Missing local sources",
    it: "Fonti locali mancanti",
  },
  "dependencies.missing_description": {
    en: "These sources are not in the catalog, so they cannot be downloaded automatically.",
    it: "Queste fonti non sono nel catalogo e non possono essere scaricate automaticamente.",
  },
  "dependencies.repository": {
    en: "Catalog sources",
    it: "Fonti del catalogo",
  },
  "dependencies.title": {
    en: "Additional sources",
    it: "Fonti aggiuntive",
  },
  "download": {
    en: "Download",
    it: "Scarica",
  },
  "empty": {
    en: "No sources found",
    it: "Nessuna fonte trovata",
  },
  "error.create": {
    en: "The source could not be created.",
    it: "La fonte non può essere creata.",
  },
  "error.create_required": {
    en: "Name and code are required.",
    it: "Nome e codice sono obbligatori.",
  },
  "error.download": {
    en: "The source could not be downloaded.",
    it: "La fonte non può essere scaricata.",
  },
  "error.export": {
    en: "The selected source could not be exported.",
    it: "La fonte selezionata non può essere esportata.",
  },
  "error.import": {
    en: "The selected file is not a valid source JSON.",
    it: "Il file selezionato non è una fonte JSON valida.",
  },
  "error.make_local": {
    en: "The source could not be made local.",
    it: "La fonte non può essere resa locale.",
  },
  "error.publish": {
    en: "The source could not be published.",
    it: "La fonte non può essere pubblicata.",
  },
  "error.register": {
    en: "The source could not be registered.",
    it: "La fonte non può essere registrata.",
  },
  "error.remove": {
    en: "The selected source could not be removed.",
    it: "La fonte selezionata non può essere rimossa.",
  },
  "export": {
    en: "Export",
    it: "Esporta",
  },
  "export.all": {
    en: "Export",
    it: "Esporta",
  },
  "export.all_description": {
    en: "Installed sources matching the version filter: <1>. Each downloads as a separate JSON file. Your browser may ask you to allow multiple downloads.",
    it: "Fonti installate incluse nel filtro di versione: <1>. Ogni fonte verrà scaricata come file JSON separato. Il browser potrebbe chiederti di consentire i download multipli.",
  },
  "export.description": {
    en: "Export <1> as a JSON source bundle.",
    it: "Esporta <1> come fonte JSON.",
  },
  "export.include_private": {
    en: "Include private resources",
    it: "Includi risorse private",
  },
  "export.requested": {
    en: "JSON downloads requested: <1>.",
    it: "Download JSON richiesti: <1>.",
  },
  "import.batch.duplicates": {
    en: "Conflicting files (skipped)",
    it: "File con lo stesso ID fonte (ignorati)",
  },
  "import.batch.invalid": { en: "Invalid files (skipped)", it: "File non validi (ignorati)" },
  "import.batch.missing": { en: "Missing dependencies", it: "Dipendenze mancanti" },
  "import.batch.overwrite": { en: "Sources to overwrite", it: "Fonti che verranno sovrascritte" },
  "import.count": { en: "Sources to import: <1>", it: "Fonti da importare: <1>" },
  "import.summary": {
    en: "Imported: <1>. Skipped or failed: <2>.",
    it: "Fonti importate: <1>. File ignorati o non importati: <2>.",
  },
  "import": {
    en: "Import",
    it: "Importa",
  },
  "import.overwrite.confirm": {
    en: "Overwrite source",
    it: "Sovrascrivi fonte",
  },
  "import.overwrite.description": {
    en: "This source is already installed on this device.",
    it: "Questa fonte è già installata su questo dispositivo.",
  },
  "import.overwrite.title": {
    en: "Overwrite source?",
    it: "Sovrascrivere la fonte?",
  },
  "import.overwrite.warning": {
    en: "Importing will replace its local resources and cannot be undone.",
    it: "L'importazione sostituirà le risorse locali e non può essere annullata.",
  },
  "import.success": {
    en: "Source imported successfully.",
    it: "Fonte importata correttamente.",
  },
  "make_local": {
    en: "Make local",
    it: "Rendi locale",
  },
  "make_local.confirm": {
    en: "Make <1> local? It will no longer receive registry updates on this device.",
    it: "Rendere <1> locale? Non riceverà più aggiornamenti dal registro su questo dispositivo.",
  },
  "make_local.confirm_action": {
    en: "Make local",
    it: "Rendi locale",
  },
  "make_local.confirm_title": {
    en: "Make source local?",
    it: "Rendere locale la fonte?",
  },
  "make_official": {
    en: "Make official",
    it: "Rendi ufficiale",
  },
  "make_official.confirm": {
    en: "Download the official version of <1> and replace the local source? Local changes will be lost.",
    it: "Scaricare la versione ufficiale di <1> e sostituire la fonte locale? Le modifiche locali andranno perse.",
  },
  "make_official.confirm_action": {
    en: "Download and replace",
    it: "Scarica e sostituisci",
  },
  "make_official.confirm_title": {
    en: "Replace local source?",
    it: "Sostituire la fonte locale?",
  },
  "miscellaneous": {
    en: "Miscellaneous",
    it: "Varie",
  },
  "setting": {
    en: "Setting",
    it: "Ambientazione",
  },
  "supplement": {
    en: "Supplement",
    it: "Supplemento",
  },
  "my_sources": {
    en: "My Sources",
    it: "Le Mie Fonti",
  },
  "publish": {
    en: "Publish",
    it: "Pubblica",
  },
  "readonly": {
    en: "Read-only",
    it: "Sola lettura",
  },
  "register": {
    en: "Register",
    it: "Registra",
  },
  "registry_unavailable": {
    en: "The registry is currently unavailable.",
    it: "Il registro non è attualmente disponibile.",
  },
  "remove": {
    en: "Remove",
    it: "Rimuovi",
  },
  "remove.confirm_action": {
    en: "Remove source",
    it: "Rimuovi fonte",
  },
  "remove.dependents": {
    en: "Sources that depend on it",
    it: "Fonti che dipendono da essa",
  },
  "remove.decks_checkbox": {
    en: "Also delete these decks",
    it: "Elimina anche questi mazzi",
  },
  "remove.decks_description_many": {
    en: "This source has <1> personal decks. You can keep them as orphaned decks or delete them now.",
    it: "Questa fonte ha <1> mazzi personali. Puoi conservarli come mazzi senza fonte o eliminarli ora.",
  },
  "remove.decks_description_one": {
    en: "This source has <1> personal deck. You can keep it as an orphaned deck or delete it now.",
    it: "Questa fonte ha <1> mazzo personale. Puoi conservarlo come mazzo senza fonte o eliminarlo ora.",
  },
  "remove.dependents_description": {
    en: "Removing this source may make content from these sources unavailable.",
    it: "La rimozione di questa fonte potrebbe rendere non disponibili i contenuti di queste fonti.",
  },
  "remove.description": {
    en: "Remove <1> from this device?",
    it: "Rimuovere <1> da questo dispositivo?",
  },
  "remove.irreversible": {
    en: "This action cannot be undone.",
    it: "Questa azione non può essere annullata.",
  },
  "remove.title": {
    en: "Remove source",
    it: "Rimuovi fonte",
  },
  "repository": {
    en: "Catalog",
    it: "Catalogo",
  },
  "settings": {
    en: "Settings",
    it: "Impostazioni",
  },
  "status.available": {
    en: "Not installed",
    it: "Non installato",
  },
  "status.detached": {
    en: "Local copy",
    it: "Copia locale",
  },
  "status.installed": {
    en: "Installed",
    it: "Installato",
  },
  "status.local": {
    en: "Local",
    it: "Locale",
  },
  "status.update": {
    en: "Update available",
    it: "Aggiornamento disponibile",
  },
  "title": {
    en: "Sources",
    it: "Fonti",
  },
  "version_filter": {
    en: "Visible source versions",
    it: "Versioni visibili delle fonti",
  },
  "version_filter.all": {
    en: "All versions",
    it: "Tutte le versioni",
  },
} as const;

export default i18nContext;
