# BlaiBot a l’iPad

[Torna a la portada](../README.md) · [Comandament](comandament.md) · [Primera instal·lació](taller.md#primera-installació-i-prova-amb-el-robot)

**Pots fer servir Chrome a l’iPad per programar, seguir els tutorials i conduir al simulador.** [Google explica](https://support.google.com/chrome/answer/6362090?co=GENIE.Platform%3DiOS&hl=ca) que Chrome a l’iPad i a l’iPhone no permet connectar una web a un dispositiu Bluetooth. Activar el Bluetooth als ajustos o reinstal·lar el receptor no canvia aquesta limitació.

## Més espai per programar

Al [Taller lliure](https://borborborja.github.io/blaibot/#taller), **Simulador** amaga la columna de la dreta. **Amplia** amaga el menú superior. Toca **Menú** per recuperar-lo. En vertical pots alternar entre **Blocs** i **Simulador** per deixar espai a la pila. Si toques un nombre, pots escriure’n un de nou o moure el lliscador. Toca **Fet** abans de girar la tauleta si ja has acabat d’editar-lo.

Prova [Cor sense fi](https://borborborja.github.io/blaibot/#batec). Prem **A** al simulador per iniciar el bucle i **B** per aturar-lo. La còpia conserva intactes els blocs del taller fins que triïs **Desa al taller**.

## Vull connectar el robot

1. Amb un adult, instal·la [Bluefy des de l’App Store](https://apps.apple.com/es/app/bluefy-web-ble-browser/id1492822055). Activa el Bluetooth i dona-li permís. La [guia de Bluefy](https://bluefy.app/guide.html) explica com utilitzar l’aplicació amb dispositius de baix consum.
2. Copia l’enllaç de la [prova del cor](https://borborborja.github.io/blaibot/#cor) o del [comandament](https://borborborja.github.io/blaibot/#comandament) i enganxa’l a la barra d’adreces de Bluefy. Així t’assegures que la web HTTPS s’obri a Bluefy encara que Chrome sigui el navegador per defecte.
3. Per provar la connexió amb la micro:bit ja preparada, obre la prova del cor, aixeca les rodes i fes **Envia ▾ → Per Bluetooth**. Tria la teva **BBC micro:bit**. Espera **Enviat** i prem **A** a la placa. S’hi ha de dibuixar un cor.
4. Si vols conduir, obre **Comandament → Robot real**. Per seguir un programa pas a pas, tria **En directe → Bloc a bloc** al costat dels blocs. Si no et funciona Bluefy, prova Chrome en un ordinador compatible o en un dispositiu Android.

Si apareix un avís d’UART, consulta la [guia de vinculació i connexió](connexio.md). Per deixar lliure la placa, prem **Connectat → Desconnecta**. Si no apareix, comprova la bateria i els permisos, tanca les altres connexions i revisa la [vinculació de la micro:bit](https://support.microbit.org/support/solutions/articles/19000051025). Torna al mode normal del receptor abans d’enviar el programa. L’aplicació de micro:bit per a iOS serveix per a [projectes de MakeCode](https://support.microbit.org/support/solutions/articles/19000117215-micro-bit-ios-app-connect-and-send-programs). Enviar-hi un altre HEX substituiria el receptor de BlaiBot.

## Ja tinc els blocs a Chrome

- A **Taller lliure**, també pots fer **Desa → Descarrega un fitxer editable**. A l’altre navegador, fes **Programes → Obre un fitxer** i selecciona el **.blaibot**. Els [blocs propis](programes.md) viatgen amb el programa.
- Amb el programa obert, obre **El meu robot → Passa el programa a un altre navegador → Copia l’enllaç amb els blocs**. Enganxa’l a la barra d’adreces de Bluefy. Si ets al comandament, el botó copia l’enllaç del comandament.
- Si l’aplicació és un fitxer local o funciona amb HTTP, l’enllaç s’obre a la [web pública](https://borborborja.github.io/blaibot/). Per passar el programa sense internet, tria **Copia només el codi**. Obre BlaiBot v4.7.0 al navegador de destinació i fes servir el botó d’ajustos al costat de **Connecta**. Tria **Enganxa els blocs que has copiat**, enganxa el codi sencer i prem **Obre una còpia temporal**. Si el navegador bloqueja el porta-retalls, selecciona el text i copia’l manualment.
- Revisa la còpia i prem **Prova**. Pots modificar-la, enviar-la o seguir-la en directe. **Desa al taller** conserva els canvis. Si ja hi ha un programa desat, BlaiBot et demanarà confirmació abans de substituir-lo.

La còpia conté els blocs connectats, amb els noms i les peces dels blocs propis, i el nivell. Les estrelles, els passos superats, els valors del simulador i les preferències es queden al navegador d’origen. L’enllaç duu el programa després de `#blocs/`. Qualsevol persona que tingui l’enllaç pot veure els blocs. Obrir-lo no connecta el Bluetooth ni executa ordres.

![Ajuda que ofereix BlaiBot en un navegador amb perfil d’iPad sense Web Bluetooth](ipad.png)

## Què s’ha verificat?

BlaiBot comprova si el navegador ofereix Web Bluetooth. Els perfils d’iPad serveixen per presentar les instruccions corresponents. Les proves de Chromium i WebKitGTK cobreixen la vista del taller, el simulador i les còpies. Els enviaments i el comandament s’han provat amb comunicació Bluetooth simulada. Queda pendent verificar Bluefy amb un iPad físic i el robot. Els programes curts continuen funcionant amb els receptors anteriors compatibles. Per als programes llargs o «per sempre», instal·la el [receptor v4.4 per USB](usb.md) des d’un ordinador.
