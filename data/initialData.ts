
import { Prompt, Category } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'marketing', name: 'Marketing' },
  { id: 'code', name: 'Code' },
  { id: 'writing', name: 'Écriture' },
  { id: 'general', name: 'Général' },
];

export const INITIAL_PROMPTS: Prompt[] = [
  {
    id: '1',
    title: 'Générer un Texte Publicitaire',
    content: 'Créez 3 titres publicitaires percutants pour un nouveau produit nommé "{{product_name}}". Le public cible est {{audience}}, et le principal avantage est {{benefit}}.',
    category: 'Marketing',
    tags: ['pubs', 'rédaction'],
  },
  {
    id: '2',
    title: 'Expliquer un Hook React',
    content: 'Expliquez le hook React `{{hook_name}}` en termes simples. Fournissez un exemple de code pour un scénario de {{use_case}}.',
    category: 'Code',
    tags: ['react', 'frontend', 'docs'],
  },
  {
    id: '3',
    title: 'Plan d\'Article de Blog',
    content: 'Générez un plan d\'article de blog pour le sujet : "{{blog_topic}}". Le plan doit inclure une introduction, au moins 3 points principaux, et une conclusion.',
    category: 'Écriture',
    tags: ['blog', 'création de contenu'],
  },
  {
    id: '4',
    title: 'Résumer un Texte',
    content: 'Résumez le texte suivant en {{word_count}} mots :\n\n{{text_to_summarize}}',
    category: 'Général',
    tags: ['résumé', 'productivité'],
  },
];
