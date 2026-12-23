// Adresse d'un fichier de public/ : ajoute le préfixe du site (/renaze-portfolio/ sur GitHub Pages).
export const asset = (chemin) => import.meta.env.BASE_URL + chemin.replace(/^\//, '');
