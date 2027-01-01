# Jogos

O site **jogos.lojasjatoba.com.br**: a vitrine e a versão aprovada de cada jogo.

Ramos:

- **`main`**: onde a gente prepara as novidades.
- **`master`**: o que está no ar. Só recebe mudança depois que o Celito aprova.

| Pasta | O que é | Onde o jogo é desenvolvido |
| --- | --- | --- |
| `index.html` | A vitrine | aqui mesmo |
| `steel-rumble/` | Cópia aprovada do Steel Rumble | `celitotkatch52/steel-rumble` |
| `jungle-rush/` | Cópia aprovada do Jungle Rush | `Tkatch-01/fuga-da-onca`, ramo `jungle-rush/fliperama` |
| `vespeiro/` | Cópia aprovada do Vespeiro | `celitotkatch52/vespeiro` |
| `river-fury/` | Jogo do rio (o original mora aqui mesmo) | este repositório |
| `asas-de-combate/` | Jogo do caça em 3D (o original mora aqui mesmo). `three.js` é a biblioteca Three.js 0.188 (licença MIT), já reduzida | este repositório |
| `bolotinha/` | Jogo do ouriço Bolotinha (o original mora aqui mesmo) | este repositório |
| `painel/` | Painel do gerente: quem está jogando e os jogos mais jogados | este repositório |
| `crianca.js` | Modo criança do River Fury e do Asas de Combate | este repositório |
| `conta.php`, `conta.js` | Cadastro único: contas, progresso e ranking | este repositório |
| `manifest.webmanifest`, `sw.js` | Deixam o fliperama instalável e guardam os jogos já abertos para jogar sem internet |
| `capas/` | Imagens das máquinas e do convite do WhatsApp | aqui mesmo |

No Jungle Rush, a pasta é o `dist/` do jogo montado mais o `fliperama/ranking.php`. Os recordes ficam só no site, em `jungle-rush/dados/`.

**Não mude os jogos aqui.** Mude no repositório de cada um; depois de aprovado, a versão nova é copiada para cá.

## Como vai para o ar

Quando o `master` muda, o GitHub chama `jogos.lojasjatoba.com.br/atualizar.php`, e o site busca a versão nova aqui.
Não tem senha. Para isso funcionar, este repositório precisa ser público. Também dá para abrir esse endereço na mão.

## Trocar o nome do site

Procure por `Fliperama Jatobá` no `index.html`: aparece no título, no convite do WhatsApp e no letreiro.
O nome também está desenhado em `capas/convite.jpg`.

## Colocar um jogo novo

1. Crie uma pasta com o jogo.
2. Ponha a capa em `capas/` (640 por 800).
3. No `index.html`, copie uma máquina inteira e troque o endereço, a capa, os textos e as cores.

4. No `sw.js`, ponha o nome da pasta na lista das capas.

## Repetidor

A pasta `repetidor/` não vai para o site. É um programinha em Node, instalado à parte, que repassa a luta
quando a rede não deixa um celular falar direto com o outro.
