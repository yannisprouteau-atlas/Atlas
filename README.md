# Atlas

Application de suivi de projets avec assistant IA intégré, construite avec Next.js.

## Fonctionnalités

- **Assistant IA flottant** : Bouton en bas à droite qui ouvre un panneau de chat
- **Réponses en français** : Ton bref et amical
- **Recherche dans les données** : Trouvez vos projets via le chat
- **CRUD depuis le chat** : Créez, modifiez ou supprimez des projets
- **Confirmation requise** : L'assistant demande confirmation avant toute modification
- **Appels serveur sécurisés** : La clé API reste côté serveur dans une variable d'environnement
- **Gestion d'erreurs** : Messages clairs en cas de problème réseau ou quota

## Configuration

1. Copiez `.env.local.example` vers `.env.local`
2. Ajoutez votre clé API Mistral dans `.env.local` :
   ```
   MISTRAL_API_KEY=votre_cle_api
   MISTRAL_MODEL=mistral-small-latest
   ```
3. Obtenez votre clé API sur [console.mistral.ai](https://console.mistral.ai/)

## Développement

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## Structure

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts    # Route API pour l'appel au modèle IA
│   │   └── data/route.ts    # Route API pour le CRUD des projets
│   ├── layout.tsx           # Layout principal
│   ├── page.tsx             # Page d'accueil
│   └── globals.css          # Styles globaux
├── components/
│   └── ChatWidget.tsx       # Composant du widget chat
└── types/
    └── chat.ts              # Types TypeScript
```

## Technologies

- [Next.js 16](https://nextjs.org/) - Framework React
- [TypeScript](https://www.typescriptlang.org/) - Typage statique
- [Tailwind CSS](https://tailwindcss.com/) - Styles
- [Mistral AI](https://mistral.ai/) - Modèle IA
