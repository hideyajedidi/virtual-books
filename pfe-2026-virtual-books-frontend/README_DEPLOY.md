# Instructions de déploiement

## Importer les données dans la base de production

Le fichier `data_export.sql` contient toutes les données (livres, unités, leçons, blocs de contenu).

### Sur le serveur de production, exécuter :

```bash
psql -U postgres -d NOM_BASE_PROD < data_export.sql
```

Remplacer `NOM_BASE_PROD` par le nom de la base de données sur le serveur.

### Vérifier après import :

```bash
psql -U postgres -d NOM_BASE_PROD -c "SELECT COUNT(*) FROM unit;"
psql -U postgres -d NOM_BASE_PROD -c "SELECT COUNT(*) FROM lesson;"
psql -U postgres -d NOM_BASE_PROD -c "SELECT COUNT(*) FROM content_block;"
```

### Variable d'environnement frontend :

Le fichier `.env` pointe déjà vers le bon backend :
```
NEXT_PUBLIC_API_URL=https://primaire-tunisie-back.educap.io
```
