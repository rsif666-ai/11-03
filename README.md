# TOEIC Focus Lab

Projet Next.js prêt à publier sur Vercel.

## 1) Lancer en local

```bash
npm install
npm run dev
```

## 2) Publier en ligne avec GitHub + Vercel

1. Dézipper ce dossier.
2. Créer un dépôt GitHub.
3. Mettre tous les fichiers du projet dedans.
4. Aller sur Vercel.
5. Cliquer sur **Add New Project**.
6. Importer le dépôt GitHub.
7. Vercel détecte automatiquement Next.js.
8. Cliquer sur **Deploy**.

## 3) Variables d'environnement

Si tu veux Supabase, copie `.env.example` en `.env.local` puis remplis :

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

Sur Vercel, ajoute les mêmes variables dans **Settings > Environment Variables**.

## 4) Important

- Le site fonctionne déjà sans Supabase en mode démo locale.
- Les paiements Stripe et les emails transactionnels ne sont pas branchés ici.
- Pour un vrai abonnement public, il faudra ajouter Stripe Checkout/Billing et une route API pour les emails.
