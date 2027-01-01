```bash
docker build -t maxence-os .
```

# and

```bash
sudo docker run -d -p 3001:3000 --restart always --name maxenceOS maxence-os
```

## Statistiques (maxa-analytics)

Le site peut envoyer des statistiques sans cookie à l'instance auto-hébergée maxa-analytics. Google Analytics reste actif en parallèle.

Copier `.env.example` vers `.env`, renseigner `MAXA_ANALYTICS_HOST=https://t.maxadev.fr` et `MAXA_ANALYTICS_SITE_ID` avec l'identifiant fourni par le dashboard, puis relancer `make docker-build`. Les deux valeurs vides désactivent le tracker. Le domaine à déclarer dans le dashboard est `cv.maxenceleroux.fr`.

## Déploiement et mémoire

Voir [les commandes de build et les limites pour petits VPS](docs/VPS.md).

## Vitrine Tabloko dans Safari

Le navigateur intégré affiche la véritable vitrine publique `https://tabloko.maxadev.fr/decouvrir/`, sans copie. Le site CV conserve sa propre langue ; la vitrine d’origine conserve son choix de langue natif. Les ancres restent dans la page ; les destinations hors de cette page (langues, jeux, boutiques) s’ouvrent dans un onglet normal lors d’un clic explicite, sans opener ni referrer. Aucun droit de formulaire, de navigation de la fenêtre parente ou d’accès aux capteurs n’est accordé. L’iframe n’est visible qu’après réception de `tabloko:ready` depuis cette origine **et** cette fenêtre. En l’absence du signal ou si le site refuse l’encadrement, la galerie locale et le lien vers la vitrine restent utilisables. Seule la page publique d’accueil est autorisée par le serveur Tabloko ; le jeu et ses autres pages conservent leurs protections. Les PDF FR/EN sont les versions V3 validées et servies par les liens existants.
