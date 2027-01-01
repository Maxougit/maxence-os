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

## Aperçu Tabloko dans Safari

L’aperçu du site CV est isolé dans `https://tabloko.maxadev.fr/decouvrir/embed/` (FR/EN), distinct du jeu et de ses comptes. Le navigateur intégré ne rend visible l’iframe qu’après réception de `tabloko:ready` depuis cette origine **et** cette fenêtre. Le sandbox n’accorde que scripts et même origine ; le CSP du CV autorise ce chemin précis. En l’absence du point d’entrée dédié ou de son signal de disponibilité, la galerie locale et le lien vers la vitrine publique restent utilisables. Ne pas élargir `frame-ancestors` à l’ensemble de la vitrine ou du jeu.

La route dédiée doit être livrée séparément dans Tabloko avant que l’aperçu interactif puisse être considéré comme disponible en production. Les PDF FR/EN sont les versions V3 validées et servies par les liens existants.
