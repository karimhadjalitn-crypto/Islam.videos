// Recherche und Skript: Surah al-Ikhlas (112). Alle Zitate werden vom Verifikations-Tor woertlich gegen die Quellen geprueft.
import { getChapter } from "../../src/sources/quran.mjs";

const ch = await getChapter(112);
const IK = { ikhtilaf: null };

// Ikhtilaf-Befunde nach der Lektuere von at-Tabari (Quran.com-Ressource 15) zu 112:1-4 und Ibn Kathir (169).
const ikNone = (summary, checkedSources) => ({ checked: true, status: "none", summary, checkedSources });

export const research = {
  slug: "al-ikhlas",
  version: "v4",
  hookType: "most-people-dont-know",
  // Loop: der letzte Satz endet mit dieser Bruecke und laeuft nahtlos in den ersten Satz ("And yet, almost every Muslim ...").
  loop: { bridge: "And yet," },
  topic: "Surah al-Ikhlas (112)",
  claims: [
    { id: "c-name", sentence: "Surah al-Ikhlas.", kind: "numeric", computed: { what: "Name der Sure 112 laut Quelle", expected: "Al-Ikhlas", actual: ch.name } },
    { id: "o-hook", sentence: "Almost every Muslim knows this Surah by heart. But almost no one knows what it's worth.", kind: "other" },
    { id: "c-id", sentence: "Chapter one hundred and twelve.", kind: "numeric", computed: { what: "Kapitelnummer der Sure laut Quelle", expected: 112, actual: ch.id } },
    { id: "c-count", sentence: "Four short verses. / Four verses.", kind: "numeric", computed: { what: "Verse in Sure 112 laut Quelle", expected: 4, actual: ch.verses } },
    { id: "v1", sentence: "Verse one. Say: He is Allah, One.", kind: "quran-quote", verse: { surah: 112, ayah: 1, quote: "He is Allāh, [who is] One" } },
    { id: "v2", sentence: "Verse two. Allah, the Eternal Refuge.", kind: "quran-quote", verse: { surah: 112, ayah: 2, quote: "Allāh, the Eternal Refuge" } },
    { id: "v3", sentence: "Verse three. He neither begets, nor is born.", kind: "quran-quote", verse: { surah: 112, ayah: 3, quote: "He neither begets nor is born" } },
    { id: "v4", sentence: "Verse four. Nor is there to Him any equivalent.", kind: "quran-quote", verse: { surah: 112, ayah: 4, quote: "Nor is there to Him any equivalent" } },
    {
      id: "l1",
      sentence: "Ibn Kathir explains: no peer, no assistant, no rival, no equal.",
      kind: "quran-lesson",
      verse: { surah: 112, ayah: 1 },
      tafsir: { surah: 112, ayah: 1, edition: "en", quote: "the One, the Singular, Who has no peer, no assistant, no rival, no equal" },
      ikhtilaf: ikNone("Keine abweichende Deutung der Bedeutung von 'Ahad'; at-Tabari nennt Meinungsverschiedenheit nur zur Grammatik (i'rab) und zu Lesarten sowie zum Offenbarungsanlass (Goetzendiener oder Juden) - beides kommt im Video nicht vor.", ["Tafsir at-Tabari 112:1", "Tafsir Ibn Kathir (Abridged) 112:1"]),
    },
    {
      id: "l2",
      sentence: "Scholars explained this in several ways. Ibn Abbas said: the One all of creation depends upon for their needs.",
      kind: "quran-lesson",
      verse: { surah: 112, ayah: 2 },
      tafsir: { surah: 112, ayah: 1, edition: "en", quote: "the One Who all of the creation depends upon for their needs and their requests" },
      ikhtilaf: {
        checked: true,
        status: "present",
        presentedAsOnlyPosition: false,
        summary: "at-Tabari zu 112:2: 'Die Gelehrten der Auslegung waren uneins ueber die Bedeutung von as-Samad.' Das Video nennt die Deutung von Ibn Abbas als eine von mehreren und sagt das ausdruecklich.",
        positions: [
          { name: "at-Tabari: Gelehrte waren uneins (Einleitung)", tafsirId: 15, surah: 112, ayah: 2, quote: "واختلف أهل التأويل في معنى الصمد" },
          { name: "Ibn Abbas: der, auf den die ganze Schoepfung in ihren Beduerfnissen angewiesen ist", tafsirId: 169, surah: 112, ayah: 2, quote: "the One Who all of the creation depends upon for their needs and their requests" },
          { name: "Abu Wa'il: der Herr, dessen Herrschaft vollendet ist", tafsirId: 169, surah: 112, ayah: 2, quote: "is the Master Whose control is complete" },
          { name: "Mudschahid u. a.: der ohne Hohlraum", tafsirId: 15, surah: 112, ayah: 2, quote: "الذي لا جوف له" },
          { name: "at-Tabari (bevorzugt): der Herr, zu dem man sich wendet, ueber dem niemand steht", tafsirId: 15, surah: 112, ayah: 2, quote: "الصمد عند العرب: هو السيد الذي يُصمد إليه, الذي لا أحد فوقه" },
        ],
      },
    },
    {
      id: "l3",
      sentence: "No child. No parent. No spouse.",
      kind: "quran-lesson",
      verse: { surah: 112, ayah: 3 },
      tafsir: { surah: 112, ayah: 1, edition: "en", quote: "He does not have any child, parent or spouse" },
      ikhtilaf: ikNone("at-Tabari zu 112:3 nennt keine abweichenden Deutungen (kein 'ikhtilaf' im Text); Ibn Kathir stimmt sinngemaess ueberein.", ["Tafsir at-Tabari 112:3", "Tafsir Ibn Kathir (Abridged) 112:1"]),
    },
    {
      id: "l4",
      sentence: "Ibn Kathir asks: He created everything, so how can any creature be His equal?",
      kind: "quran-lesson",
      verse: { surah: 112, ayah: 4 },
      tafsir: { surah: 112, ayah: 1, edition: "en", quote: "He owns everything and He created everything. So how can He have a peer among His creatures who can be equal to Him" },
      ikhtilaf: {
        checked: true,
        status: "present",
        presentedAsOnlyPosition: false,
        summary: "at-Tabari zu 112:4: zwei Deutungen von 'kufuwan' ('Aehnliches/Gleiches' bzw. 'Gefaehrtin'); beide stehen auch bei Ibn Kathir und widersprechen sich nicht. Das Video zitiert Ibn Kathir woertlich und gibt keine als einzige aus.",
        positions: [
          { name: "Abu al-Aliyah / Ibn Abbas: nichts Aehnliches, nichts Gleiches", tafsirId: 15, surah: 112, ayah: 4, quote: "لم يكن له شبيه, ولا عِدْل, وليس كمثله شيء" },
          { name: "Mudschahid: keine Gefaehrtin", tafsirId: 15, surah: 112, ayah: 4, quote: "معنى ذلك, أنه لم يكن له صاحبة" },
          { name: "Mudschahid bei Ibn Kathir", tafsirId: 169, surah: 112, ayah: 1, quote: "This means He does not have a spouse" },
        ],
      },
    },
    { id: "h1", sentence: "So what is this Surah worth? The Prophet, peace be upon him, said: By Him in Whose Hand my life is, this Surah is equal to one-third of the Qur'an.", kind: "hadith", hadith: { collection: "bukhari", number: 5013, quote: "By Him in Whose Hand my life is, this Surah is equal to one-third of the Qur'an" } },
    { id: "p1", sentence: "Nothing is like Him.", kind: "quran-quote", verse: { surah: 112, ayah: 4, quote: "Nor is there to Him any equivalent" } },
  ],
  // Ehrliche Hinweise fuer den Pruefbericht (nicht maschinell belegbar).
  notes: [
    "In der Vers-Anzeige sind die Anfuehrungszeichen der Saheeh-International-Uebersetzung weggelassen (sie umschliessen dort die ganze Sure und wirken bei Einzelversen wie Fehler). Ein Komma am Versende (die Sure laeuft dort weiter) wird bei Einzelversen als Punkt gezeigt. Wortlaut sonst unveraendert.",
    "Hook (\"Almost every Muslim knows this Surah by heart. But almost no one knows what it's worth.\") ist eine rhetorische Zuspitzung, keine gemessene Statistik.",
    "Arabische Begriffe (z. B. As-Samad, al-Ikhlas) werden nicht gesprochen, nur im Bild gezeigt (Feedback v3). Gesprochen wird die Saheeh-International-Uebersetzung.",
    "Hadith 5013 wird ohne die Rahmengeschichte zitiert; der Satz des Propheten ist woertlich aus der englischen Uebersetzung.",
    "Die englische Ibn-Kathir-Ausgabe auf Quran.com ist die gekuerzte Fassung (Abridged), nicht der volle Tafsir. Die Zitate sind woertlich aus dieser Ausgabe.",
    "Die Ibn-Kathir-Zitate stehen in der Quelle unter 112:1 (zusammengefasster Text der ganzen Sure); im Video wird der jeweils erklaerte Vers genannt.",
    "Die Aussprache der IPA-Begriffe (Allah, Surah, Ibn Kathir, Ibn Abbas, Qur'an) konnte ich nicht hoeren. Bitte die Sprachspur anhoeren.",
    "Der arabische Text (Uthmani) kommt von Quran.com; ein Abgleich mit Tanzil wurde nicht gemacht.",
    "Hadith-Text und -Nummer stammen aus dem Datensatz fawazahmed0/hadith-api; sunnah.com war aus der Umgebung nicht erreichbar. Sahih gilt hier wegen Sahih al-Bukhari (Sammlungs-Ebene).",
    "Die Ikhtilaf-Negativbefunde zu 112:1 und 112:3 beruhen auf meiner Lektuere von at-Tabari und Ibn Kathir und sind nicht maschinell nachpruefbar.",
    "Die kurzen englischen Bezeichnungen der as-Samad-Deutungen im Bild (z. B. \"Has no hollowness\") sind meine Uebersetzungen der belegten arabischen Stellen bei at-Tabari bzw. der englischen Stellen bei Ibn Kathir.",
    "Im Video wird kein Grund der Offenbarung genannt, weil dieser strittig ist.",
  ],
  // Skript: genau diese Saetze werden gesprochen und eingeblendet. religious/claims: Belegpflicht fuer das Tor.
  script: [
    { id: "s1", text: "Almost every Muslim knows this Surah by heart. But almost no one knows what it's worth.", religious: false, claims: ["o-hook"], keys: ["every", "heart.", "worth."] },
    { id: "s2", text: "Chapter one hundred and twelve. Four short verses. Let's open them.", religious: true, claims: ["c-name", "c-id", "c-count"], keys: ["Four"] },
    { id: "s3", text: "Verse one. Say: He is Allah, One.", religious: true, claims: ["v1"], keys: ["One."] },
    { id: "s4", text: "Ibn Kathir explains: no peer, no assistant, no rival, no equal.", religious: true, claims: ["l1"], keys: ["peer,", "equal."] },
    { id: "s5", text: "Verse two. Allah, the Eternal Refuge.", religious: true, claims: ["v2"], keys: ["Refuge."] },
    { id: "s6", text: "Scholars explained this in several ways. Ibn Abbas said: the One all of creation depends upon for their needs.", religious: true, claims: ["l2"], keys: ["several", "depends"] },
    { id: "s7", text: "Verse three. He neither begets, nor is born.", religious: true, claims: ["v3"], keys: ["begets,", "born."] },
    { id: "s8", text: "No child. No parent. No spouse.", religious: true, claims: ["l3"], keys: ["child.", "parent.", "spouse."] },
    { id: "s9", text: "Verse four. Nor is there to Him any equivalent.", religious: true, claims: ["v4"], keys: ["equivalent."] },
    { id: "s10", text: "Ibn Kathir asks: He created everything, so how can any creature be His equal?", religious: true, claims: ["l4"], keys: ["everything,", "equal?"] },
    { id: "s11", text: "So what is this Surah worth? The Prophet, peace be upon him, said: By Him in Whose Hand my life is, this Surah is equal to one-third of the Qur'an.", religious: true, claims: ["h1"], keys: ["worth?", "one-third"] },
    { id: "s12", text: "Four verses. Nothing is like Him. One-third of the Qur'an. And yet,", religious: true, claims: ["p1", "c-count", "h1"], keys: ["Nothing", "Him.", "One-third", "yet,"] },
  ],
};
void IK;
