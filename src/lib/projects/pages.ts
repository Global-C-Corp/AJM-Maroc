/**
 * Publication des pages projet (`/projets/`, `/projets/<slug>/`).
 *
 * Les gabarits (D-06 Phase 2) attendent la maquette `docs/reference/projet-jewish-days.html`.
 * Tant que ce drapeau vaut `false`, aucune URL projet n’est publiée (sitemap, llms.txt, liens) :
 * on n’annonce pas une page qui répondrait 404. Il passe à `true` avec le commit des gabarits.
 */
export const PROJECT_PAGES_LIVE = false
