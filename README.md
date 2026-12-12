<img src="assets/icon.svg" width="64" height="64" alt="">

# Unifilar BTS

[Obre l’aplicació a GitHub Pages](https://ddelapaz1.github.io/esquema_unifilar/)

Editor d’esquemes unifilars del sistema radiant d’una estació base. Obre `index.html` en un navegador modern. No cal instal·lar res ni tenir connexió a Internet. Mantén els fitxers de l’aplicació i la carpeta `assets` junts.

## Primers passos

1. Explora l’exemple de tres sectors o prem el nom del projecte i tria **Esquema nou**.
2. Cerca els equips a **Components**. Arrossega’ls a l’espai de treball o prem una fitxa per afegir-los.
3. Uneix dos ports lliures amb dos clics o arrossegant el cursor. Les sortides són a dalt i les entrades, a baix. Els ports verds són de fibra òptica i els blaus, de radiofreqüència (RF).
4. Selecciona una línia per canviar el tipus de cable o la longitud. Selecciona un equip per editar l’identificador, la banda o, si és una antena, el sector i l’azimut.
5. Prem **Comprova** i selecciona una incidència per anar a l’equip afectat. Obre la **Guia ràpida** amb `?` per consultar les dreceres.

El navegador intenta desar localment l’últim esquema editat. **Exporta → Projecte editable · JSON** permet conservar còpies i recuperar-les amb **Obre un fitxer JSON**. Els formats SVG i PNG són per compartir el dibuix, no per tornar-lo a editar a l’aplicació.

## Abast de la comprovació

L’editor impedeix connectar ports ocupats, dos ports del mateix sentit o una fibra a un port de RF. El validador identifica ports obligatoris lliures, equips desconnectats, identificadors repetits, bucles, incompatibilitats de banda i fonts de RF sense camí fins a cap antena. També avisa de connexions òptiques entre fabricants diferents.

Els perfils són didàctics: els ports lògics, les bandes i les variants són simplificacions, no especificacions garantides dels models comercials. La comprovació no certifica el muntatge. No calcula pèrdues ni potències i no verifica els connectors físics, la sintonia, l’aïllament o els protocols òptics. Cal contrastar el disseny amb les fitxes tècniques dels equips concrets.

## Ampliació del catàleg

`catalog.js` defineix els equips, els ports, les bandes i els cables. `art.js` en dibuixa els símbols i `checks.js` comprova els recorreguts. Per ampliar l’editor a sistemes d’antenes distribuïdes (DAS), es poden afegir perfils d’antenes d’interior i ramificadors, amb les regles de validació corresponents.
