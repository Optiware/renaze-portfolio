# Portfolio — Alexis Renaze

Portfolio personnel de développeur Full Stack (BTS SIO option SLAM), réalisé avec React 19, Vite et Tailwind CSS.

https://optiware.github.io/renaze-portfolio/

![La planète / The planet](docs/captures/planete.webp)

<details>
<summary><b>🇫🇷 Français</b> (cliquer pour ouvrir)</summary>

## Présentation

Ce site présente mon parcours, mes compétences techniques, mon tableau de synthèse E5 (avec preuves PDF), mes certifications et mon projet phare **FlexiDevis**.

## La planète

Le site s'ouvre sur une petite planète au crépuscule, à parcourir avec un renard.

- **8 portails**, un par projet : on y entre et le projet s'ouvre dans une fenêtre, dans une autre dimension. Baie 3D, plan-ip et log-vigie s'y utilisent directement.
- **3 lieux** : la maison (à propos), l'observatoire (compétences) et la boîte aux lettres (contact).
- Clavier (ZQSD ou flèches, Maj, Espace, E), souris, ou manette tactile sur téléphone.
- Le bouton **Carte** mène partout, et la **version classique** (`#classique`) garde la page simple, sans 3D.

Tout est dessiné par le code de `src/monde/` (Three.js), sans modèle 3D à télécharger.

## Fonctionnalités

- Présentation du profil, du parcours professionnel et du cursus académique
- Consultation intégrée et téléchargement du CV et des certifications au format PDF (`react-pdf`)
- Tableau de synthèse BTS SIO E5 avec liens directs vers les fiches de preuves
- Présentation détaillée du projet PPE **FlexiDevis** (galerie d'images et fiche technique)

## Stack technique

- **Frontend** : React 19, Vite 7, Tailwind CSS 3, Three.js
- **Icônes** : Lucide React
- **Visionneuse PDF** : `react-pdf`

## Lancer le projet en local

```bash
npm install
npm run dev
```

Le serveur démarre sur `http://localhost:3000/renaze-portfolio/`.

## Build de production

```bash
npm run build
npm run preview
```

</details>

<details>
<summary><b>🇬🇧 English</b> (click to open)</summary>

## Overview

Personal Full Stack developer portfolio built for my BTS SIO (SLAM) degree using React 19, Vite, and Tailwind CSS.

## The planet

The site opens on a tiny planet at dusk that you explore as a fox.

- **8 portals**, one per project: walk in and the project opens in a window, in another dimension. Baie 3D, plan-ip and log-vigie can be used right there.
- **3 places**: the house (about), the observatory (skills) and the mailbox (contact).
- Keyboard (WASD or arrows, Shift, Space, E), mouse, or a touch stick on phones.
- The **Carte** button goes anywhere, and the **classic version** (`#classique`) keeps the plain page, without 3D.

Everything is drawn by the code in `src/monde/` (Three.js), with no 3D model to download.

## Features

- Profile overview, work experience, and academic background
- Built-in PDF viewer and download for resume and certifications (`react-pdf`)
- BTS SIO E5 competency matrix with direct links to PDF evidence sheets
- Detailed showcase of the **FlexiDevis** capstone project with image gallery

## Tech Stack

- **Frontend**: React 19, Vite 7, Tailwind CSS 3, Three.js
- **Icons**: Lucide React
- **PDF Viewer**: `react-pdf`

## Run locally

```bash
npm install
npm run dev
```

The dev server starts at `http://localhost:3000/renaze-portfolio/`.

## Production build

```bash
npm run build
npm run preview
```

</details>
