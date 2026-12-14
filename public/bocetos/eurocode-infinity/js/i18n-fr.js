// Eurocode Infinity · textos de la interfaz en francés (fr-FR). Se carga antes de js/main.js en fr/*.html.
// Mismas claves que el objeto de textos de main.js.   = espacio fino insecable (tipografía francesa).
window.ECI_I18N = {
  add: 'Ajouter',
  added: 'Ajouté',
  pedido: 'Ma commande',
  mas: (n) => `Voir plus de produits (${n})`,
  lines: (n) => `${n} ligne${n > 1 ? 's' : ''}`,
  msgHead: 'Je souhaite un devis pour :',
  falta: (x, m) => `Encore ${x} pour atteindre le minimum de commande de ${m} HT.`,
  alcanzado: 'Minimum de commande atteint.',
  sent: 'Merci. Le formulaire n’est pas encore connecté : écrivez-nous ou appelez-nous, nous vous répondrons sous 24 heures ouvrées.',
  invalid: 'Vérifiez les champs obligatoires signalés dans le formulaire.',
  revisa: 'Vérifiez ce champ.',
  largo: (n) => `Ce champ est trop long (${n} caractères maximum).`,
  email: 'Saisissez une adresse e-mail valide, par exemple nom@entreprise.fr.',
  tel: 'Saisissez un numéro de téléphone valide (9 à 15 chiffres).',
  cif: 'Ce numéro de TVA ou ce NIF ne semble pas valide. Vérifiez-le ou laissez le champ vide.',
  limite: 'Vous avez déjà envoyé plusieurs demandes depuis cette page. Pour toute autre demande, appelez-nous ou écrivez-nous par e-mail.',
  ok: 'Merci. Nous avons bien reçu votre demande et nous vous répondrons sous 24 heures ouvrées.',
  error: 'Votre demande n’a pas pu être envoyée. Réessayez dans quelques minutes ou écrivez-nous par e-mail.',
  quitarUno: 'Retirer une unité : ',
  anadirUno: 'Ajouter une unité : '
};
