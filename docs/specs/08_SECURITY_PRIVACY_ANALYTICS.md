# Sécurité, vie privée, analytics et consentement

## Rate limiting

Prendre en compte dès l’architecture.

Zones prioritaires :

```text
Payload login
contact form
public POST endpoints
translation trigger endpoints
webhooks exposés
endpoints coûteux
```

Stratégie multi-couche :

```text
Cloudflare
+
application Next.js
+
contrôles Payload auth
```

Les seuils finaux restent `TODO(AJM)`.

Ne pas utiliser un seul seuil universel pour toutes les routes.

## Payload auth

Configurer les mécanismes disponibles de limitation / verrouillage des tentatives de login.

Ne jamais journaliser des mots de passe ou secrets.

## Contact form

Champs :

```text
Nom
E-mail
Sujet
Message
Consentement
```

Sujets :

```text
Information générale
Proposition de partenariat
Partage de documents ou témoignages
Presse
```

Ajouter :

```text
validation serveur
rate limiting
anti-spam
taille maximale
gestion d’erreurs
confirmation utilisateur
```

Provider d’envoi : `TODO(AJM)`.

Ne pas inventer Resend/SendGrid/etc. sans validation.

## GTM / GA4

Prévu :

```text
Google Tag Manager
Google Analytics 4
```

IDs : `TODO(AJM)`.

Les IDs/configurations non secrètes peuvent venir d’environnement ou de SiteSettings selon architecture retenue.

## Consentement

Catégories minimales :

```text
Necessary
Analytics
Marketing / Advertising si utilisé
```

Le choix de l’utilisateur doit être stocké dans un cookie first-party ou mécanisme équivalent adapté.

Le consentement doit pouvoir être modifié ultérieurement.

## Google Consent Mode

Prévoir les états nécessaires :

```text
analytics_storage
ad_storage
ad_user_data
ad_personalization
```

Choix final :

```text
Basic
ou
Advanced
```

reste `TODO(AJM)`.

## Chargement

Architecture :

```text
Visitor
  ↓
Consent UI
  ↓
Consent state
  ↓
GTM
  ↓
GA4 / marketing tags autorisés
```

Ne pas déclencher un tag non nécessaire avant l’état de consentement requis.

## Cookies

Maintenir une documentation claire des cookies utilisés :

```text
name
provider
purpose
category
duration
scope
```

La politique de confidentialité et la politique cookies restent `TODO(AJM)`.

## Secrets

Secrets uniquement via variables d’environnement / secret store :

```text
database credentials
Payload secret
translation API keys
email provider keys
Blob credentials
webhook secrets
```

Ne pas les stocker :

```text
Git
client bundle
public Payload fields
logs
llms.txt
```

## Headers / web security

Configurer les protections adaptées à l’application et aux intégrations réellement utilisées.

Éviter une CSP trop permissive créée uniquement pour contourner les problèmes GTM.

## Uploads

Valider :

```text
types autorisés
taille
nom de fichier
metadata
droits admin
```

## Logs

Ne pas logguer :

```text
contenu sensible inutile
tokens
secrets
cookies de session
mots de passe
```
