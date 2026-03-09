export const jobs = [
  {
    id: "math-1",
    subject: "Matematiikka",
    title: "Alennusmyynti keskustassa",
    prompt: "Asiakas odottaa oikeanhintaista toimitusta. Aja oikeasta vastauksesta läpi.",
    gateQuestion: "Tuotteen hinta on 80 €. Alennus on 25 %. Mikä on uusi hinta?",
    lanes: ["70 €", "60 €", "50 €"],
    correctLane: 1,
    deliveryLabel: "Toimita paketti elektroniikkaliikkeeseen.",
    successText: "Juuri oikein. Toimitus hyväksyttiin.",
    explain: "25 % hinnasta 80 € on 20 €, joten uusi hinta on 60 €."
  },
  {
    id: "finance-1",
    subject: "Vaurastuminen ja riskien hallinta",
    title: "Säästöpaketti pankkikortteliin",
    prompt: "Valitse oikea reitti taloustiedon perusteella.",
    gateQuestion: "Kumpi on tyypillisesti turvallisempi vaihtoehto lyhyen aikavälin säästämiseen?",
    lanes: ["Säästötili", "Yksittäinen korkean riskin osake", "Satunnainen kryptovaluutta"],
    correctLane: 0,
    deliveryLabel: "Toimita paketti pankin neuvontapisteelle.",
    successText: "Hyvä valinta. Matka jatkuu vakaasti.",
    explain: "Lyhyellä aikavälillä säästötili on yleensä yksittäistä korkean riskin sijoitusta turvallisempi vaihtoehto."
  },
  {
    id: "fi-1",
    subject: "Viestintä ja vuorovaikutus",
    title: "Viesti mediataloon",
    prompt: "Valitse oikea viestityyppi ajamalla oikealle ovikaistalle.",
    gateQuestion: "Työpaikan koko henkilöstölle lähtevä virallinen tiedotus on useimmiten…",
    lanes: ["Pikaviesti", "Tiedote", "Yksityinen sähköposti yhdelle kaverille"],
    correctLane: 1,
    deliveryLabel: "Toimita paketti mediatalon vastaanottoon.",
    successText: "Oikea tekstilaji löytyi.",
    explain: "Virallinen koko henkilöstölle tai ryhmälle suunnattu viesti on yleensä tiedote."
  },
  {
    id: "soc-1",
    subject: "Yhteiskunnassa ja kansalaisena toimiminen",
    title: "Kansalaispalvelu kaupungintalolle",
    prompt: "Pysyttele liikkeessä ja valitse oikea palvelu.",
    gateQuestion: "Mistä suomalainen kansalainen yleensä hakee uutta passia?",
    lanes: ["Poliisilta", "Kirjastosta", "Kuntosalilta"],
    correctLane: 0,
    deliveryLabel: "Toimita asiakirjat kaupungintalon etupisteelle.",
    successText: "Reitti osui oikein.",
    explain: "Passiasiat hoidetaan yleensä poliisin kautta."
  },
  {
    id: "art-1",
    subject: "Taide ja luova ilmaisu",
    title: "Gallerian ripustuskeikka",
    prompt: "Aja oikean tulkinnan kaistan kautta galleriaan.",
    gateQuestion: "Mikä kuvaa parhaiten taideteoksen tulkintaa?",
    lanes: ["Siinä voi olla vain yksi täysin oikea merkitys", "Katsoja voi tehdä perusteltuja omia tulkintoja", "Teosta ei saa koskaan pohtia itse"],
    correctLane: 1,
    deliveryLabel: "Toimita kehystetty työ gallerian lastausalueelle.",
    successText: "Tulkinta oli perusteltu.",
    explain: "Taiteessa voi olla useita perusteltuja tulkintoja, kun ne nojaavat havaintoihin teoksesta."
  }
];
