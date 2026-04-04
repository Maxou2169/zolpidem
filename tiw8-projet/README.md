# Zolpidem

Un outil collaboratif de liste de courses.

Objectif initial : pouvoir manipuler un CRDT dans des environnements ou le serveur n'est pas toujours disponible et qu'il faut faire du P2P.

Notre premier objectif était de créer un mesh avec des technologies P2P, en se concentrant d'abord sur du Bluetooth (Low Energy). Se référer à la présentation et au wiki pour plus d'infos sur le mesh et le système de transmission.

## Pourquoi on mérite une bonne note même si le BLE marche pas

- On a fait un truc joli
- On a réfléchi
- On a pris des risques
- On a du WebSocket si l'utilisateur a accès au server
- On détourne quand même le WebRTC pour arriver à nos fins et faire du P2P sans serveur autre que le signaling
- On emploie derrière un CRDT

## La stack

- React Native
- Express pour les serveurs de signaling
- (Docker + Caddy) pour le déploiement des serveurs

## Les features

- Une liste de course synchronisée en P2P via WebRTC
- Une liste de course synchronisée en semi-P2P via un broadcast sur un WebSocket.

### Ce qu'il n'y a pas

- Le système transparent de payloads agnostiques qui font le mesh derrière (chaque techno est disponnible indépendemment)
- Le BLE
- La synchro initiale sur la liste de course si on rejoint en chemin

## L'utilisation de l'IA dans notre projet

- Amélioration visuel de certains composants
- Génération du polyfills.ts
- Les tests côté BLE

## Comment lancer

### L'offre plug-n-play

On offre une APK précompilée (regarder dans les liens utiles) et des serveurs de signaling déjà remplis pour ce build.

### Je suis une personne indépendante qui ne fait pas confiance en le build de trois clampins de la fac

- Clôner le repo
- `npm i` depuis `tiw8-projet/`
- Lancer expo depuis `npx expo start`
- Lancer la compilation de l'APK via : `cd android` puis `./gradlew assembleRelease`
- L'apk se trouvera dans `/android/app/build/outputs/release`

## Le scénario de test

- Pour une meilleure expérience utilisateur, merci de vous mettre en thème clair (le thème sombre n'étant pas encore totalement finalisé)
- Avoir ses deux appareils (qui peuvent être sur des réseaux différents d'après nos tests, mais le NAT reste piégeux).
- Entrer un nom de dession qui matche pour les deux
- Attendre que les deux appareils aient chargé la liste
- Interagir avec la liste
- Changer de méthode de transmission en retournant en arrière sur les deux appareils
- Attendre que les deux aient chargé puis interagir
- Se mettre sur deux sessions différentes et voir qu'il n'y a pas de collisions

## Ressources utiles

- Un build de l'app [https://ftp.pegeot-kaiser.fr/app-release.apk](https://ftp.pegeot-kaiser.fr/app-release.apk)
- Notre wiki avec toutes nos informations sur la partie bas-niveau du projet [https://forge.univ-lyon1.fr/zolpidem/tiw8-projet/-/wikis/pages](https://docs.google.com/presentation/d/1ArxwJ0X4K5MxabH_kABAJqopWUpWtxs36FgAzuOjy_k/edit?usp=sharing) 
- Les maquettes du projet [https://www.figma.com/design/GM1DYIjtmzUOr1lNbe4Tgz/zolpidem?node-id=0-1&t=g2P3vV48HTgP8Sjl-1](https://www.figma.com/design/GM1DYIjtmzUOr1lNbe4Tgz/zolpidem?node-id=0-1&t=g2P3vV48HTgP8Sjl-1)
- Les slides de notre présentation [https://docs.google.com/presentation/d/1ArxwJ0X4K5MxabH_kABAJqopWUpWtxs36FgAzuOjy_k/edit?usp=sharing](https://docs.google.com/presentation/d/1ArxwJ0X4K5MxabH_kABAJqopWUpWtxs36FgAzuOjy_k/edit?usp=sharing)
- Le repo du serveur (pour voir une jolie CI en composants) [https://git.chevro.fr/ethaaannn/zolpidem-server](https://git.chevro.fr/ethaaannn/zolpidem-server)