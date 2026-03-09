# Skill City Delivery

Selainpohjainen oppimispeliproto, jossa pelaaja ajaa oikeaan kaistaan ja toimittaa paketteja. Demo toimii suoraan GitHub Pagesissa ilman build-vaihetta.

## Mitä tämä versio sisältää

- top-down ajomekaniikka
- 5 demokeikkaa eri oppisisällöillä
- automaattinen paikallinen tallennus selaimeen
- valinnainen Supabase-pilvitallennus eri laitteiden jatkamista varten
- julkaisu GitHub Pagesissa

## Käynnistys paikallisesti

Avaa `index.html` selaimessa tai käytä mitä tahansa paikallista web-palvelinta.

Esimerkiksi VS Coden Live Server toimii hyvin.

## GitHub Pages -julkaisu

1. Luo uusi GitHub-repo.
2. Lataa tämän kansion tiedostot repoon.
3. Mene GitHubissa kohtaan **Settings -> Pages**.
4. Valitse **Build and deployment -> Source -> Deploy from a branch**.
5. Valitse branchiksi `main` ja kansioksi `/ (root)`.
6. Tallenna.
7. GitHub julkaisee sivun osoitteeseen `https://KAYTTAJANIMI.github.io/REPO-NIMI/`.

GitHub Pages hostaa staattisia HTML-, CSS- ja JavaScript-tiedostoja suoraan repositoriosta. Sivun voi julkaista branchista tai GitHub Actionsin kautta. GitHubin dokumentaation mukaan Actions on nykyisin suositeltu tapa, jos tarvitset build-prosessia, mutta tässä projektissa branch-julkaisu riittää hyvin. citeturn0search0turn0search4turn0search11

## Tallennus

### 1) Paikallinen tallennus

Peli tallentaa automaattisesti etenemisen selaimen `localStorage`-muistiin. Tämä toimii samalla laitteella ja samalla selaimella.

### 2) Pilvitallennus eri laitteille

Jos haluat, että pelaaja voi jatkaa eri laitteella, tarvitset kirjautumisen ja pilvitallennuksen. GitHub Pages yksin ei tarjoa käyttäjäkohtaisia tallennuksia, koska se on staattinen hosting-palvelu. Tähän projektiin on valmiiksi lisätty Supabase-yhteensopiva pilvitallennus, jonka voi ottaa käyttöön lisäämällä julkiset Supabase-asetukset `config.js`-tiedostoon. Supabase tarjoaa autentikoinnin ja tietokannan, joihin selaimesta voi yhdistää suoraan supabase-js-kirjastolla. citeturn0search1turn0search2turn0search5

## Näin otat pilvitallennuksen käyttöön

1. Luo Supabase-projekti.
2. Avaa Supabase Dashboard.
3. Mene SQL Editoriin ja aja tiedoston `supabase.sql` sisältö.
4. Kopioi `config.example.js` tiedostoksi `config.js`.
5. Lisää siihen oman projektisi:
   - Project URL
   - anon public key
6. Julkaise päivitetty tiedosto GitHubiin.
7. Pelaaja voi nyt rekisteröityä, kirjautua sisään ja painaa **Tallenna pilveen**.

## Sisällön muokkaus

Lisää uusia keikkoja tiedostoon `content.js`.

Jokainen keikka sisältää:
- oppiaineen
- tehtävän otsikon
- porttikysymyksen
- kolme kaistaa
- oikean kaistan
- toimitusvaiheen tekstin

## Seuraavat järkevät kehitysaskeleet

- useampi kartta ja kaupunginosa
- oikeat sprite-kuvat autoille ja rakennuksille
- ääniä ja partikkeliefektejä
- heittomekaniikka toimituksiin
- opettajan sisältöeditori JSON/CSV-syötöllä
- useampia tehtävätyyppejä kuin yksi 3-kaistainen valinta
