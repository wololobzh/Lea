export const settings = {
  name: 'Léa Caron de Fromentel',
  profession: 'Psychologue et psychanalyste',
  phone: '06 72 04 65 30',
  email: 'leacdf@gmail.com',
  address: '20 rue Francis Mariotte',
  postalCode: '35200',
  city: 'Rennes',
  qualification: '',
  version: 1
};

const cabinetImage = '/assets/cabinet-consultation.webp';
const cabinetAlt = 'Le cabinet de consultation à Rennes, avec son fauteuil, son divan et son bureau devant un mur vert.';
function page(slug, navTitle, title, description, intro, sections, extra = {}) {
  return {
    slug, navTitle, title, description, intro, sections: sections.map(([heading, body]) => ({ heading, body })),
    imageUrl: '', imageAlt: '', references: [], version: 1, author: settings.name, reviewedAt: '', ...extra
  };
}
export const pages = [
  page('accueil', 'Accueil', 'Un lieu pour prendre la parole.',
    'Léa Caron de Fromentel, psychologue et psychanalyste à Rennes, accueille enfants, adolescents et adultes au 20 rue Francis Mariotte. Découvrez son approche et le cabinet.',
    'Je vous accueille à Rennes pour une consultation ponctuelle, un soutien psychothérapeutique ou une demande d’analyse.',
    [
      ['Quand quelque chose se répète', 'Une parole qui blesse, un deuil dont on parle peu, une difficulté au travail… Il arrive qu’un événement occupe une place inattendue dans la vie quotidienne. Le déposer dans une première rencontre permet de commencer à poser ses propres questions.'],
      ['Une écoute au rythme de chacun', 'On peut venir pour une difficulté précise ou pour mieux comprendre ce qui se répète. La durée du travail se construit au fil des séances et au gré de ce que chacun souhaite y apporter.']
    ], { imageUrl: cabinetImage, imageAlt: cabinetAlt }),
  page('choisir-un-psy', 'Choisir un psy', 'Choisir un psy',
    'Psychologue, psychothérapeute, psychiatre ou psychanalyste : quelques repères pour préparer une première consultation à Rennes.',
    'Ces appellations recouvrent des formations et des pratiques différentes. Voici quelques repères pour choisir à qui adresser votre demande.',
    [
      ['Le psychologue clinicien', 'Sa formation universitaire en psychologie associe enseignement et stages cliniques. Dans sa pratique, il prête attention à la parole et à la vie psychique. Les approches varient, notamment entre orientations psychanalytique, systémique ou comportementale.'],
      ['Le psychothérapeute', 'Une psychothérapie propose un travail suivi autour d’une souffrance ou de conflits intérieurs. Son déroulement et sa durée dépendent de la personne et de l’approche du professionnel.'],
      ['Le psychiatre', 'Le psychiatre est un médecin spécialiste. Il peut poser une indication médicale et prescrire des médicaments. Certains psychiatres pratiquent également la psychothérapie ou la psychanalyse.'],
      ['Le psychanalyste', 'La formation de l’analyste accorde une place centrale à son analyse personnelle, au travail théorique et à la transmission de sa pratique auprès d’autres analystes.']
    ]),
  page('motifs-de-consultation', 'Motifs de consultation', 'Les motifs de consultation',
    'Enfants, adolescents et adultes : situations et questions que chacun peut apporter au cabinet de psychologie de Léa Caron de Fromentel à Rennes.',
    'Il n’est pas toujours facile de trouver les mots pour expliquer ce qui amène à consulter. La rencontre peut commencer avec une question, un doute, ou une difficulté du quotidien.',
    [
      ['Les enfants', 'Un enfant peut éprouver quelque chose qu’il n’arrive pas encore à dire. En séance, le jeu, le dessin, la lecture ou des objets peuvent l’aider à engager le dialogue à sa manière.'],
      ['Les adolescents', 'Les changements du corps, les relations avec les autres ou la famille, les questions d’identité et le retrait peuvent traverser cette période. La consultation donne à l’adolescent un lieu où parler de ce qui compte pour lui.'],
      ['Les adultes', 'Une séparation, des difficultés de couple, une conduite addictive, un questionnement sur la sexualité ou le rapport au corps peuvent motiver une consultation. L’écoute permet de revenir sur ce que l’on vit et sur les choix qui se présentent.']
    ]),
  page('psychanalyse', 'Psychanalyse', 'La psychanalyse',
    'Découvrez l’approche psychanalytique de Léa Caron de Fromentel à Rennes, la place de la parole et ce qui peut conduire à demander une analyse.',
    'L’analyse part de la parole de la personne qui consulte. Ce qui lui échappe, se répète ou la surprend peut devenir le point de départ d’un travail.',
    [
      ['Ce qui se dit en séance', 'Chacun peut apporter les mots qui lui viennent. L’analyste écoute les associations, les reprises et les silences. Une séance ne suit pas un questionnaire prédéfini. Sa durée s’inscrit dans le déroulement de ce qui s’y dit.'],
      ['La position de l’analyste', 'Une psychanalyste a elle-même fait l’expérience d’une analyse. Elle poursuit sa formation et son travail théorique. Son rôle est de soutenir le questionnement de la personne et la recherche d’une voie qui lui soit propre.'],
      ['Demander une analyse', 'Une phrase entendue, une plainte insistante ou une situation qui revient peuvent susciter cette demande. Il est possible de les évoquer lors d’une première rencontre. Le parcours et sa fin restent singuliers.']
    ]),
  page('se-documenter', 'Se documenter', 'Lectures et écoutes',
    'Une sélection de lectures et de ressources audio autour de la psychanalyse et de l’adolescence, réunie par le cabinet de psychologie à Rennes.',
    'Voici des textes, des articles et des émissions pour prolonger une question ou découvrir la psychanalyse à votre rythme.',
    [['Deux chroniques d’Hélène Bonnaud', 'Deux titres à rechercher dans les chroniques de l’École de la Cause freudienne : « Rencontrer un psychanalyste à l’adolescence » et « Les SMS dans la vie amoureuse des femmes ».']], {references:[
      ['Héritages', 'https://www.ecf-echoppe.com/produit/heritages/'],
      ['En direction de l’adolescence', 'https://www.lacan-universite.fr/wp-content/uploads/2015/04/en_direction_de_ladolescence-J_A-Miller-ie.pdf'],
      ['De la culture dans l’AIRe !', 'https://www.champsocial.com/book-de_la_culture_dans_l_aire_%2C1271.html'],
      ['L’inconscient du dimanche', 'https://www.radiofrance.fr/franceinter/podcasts/l-inconscient/l-inconscient-du-dimanche-18-fevrier-2024-8590216'],
      ['Présence de la clinique dans l’institution', 'https://www.rppsy.fr/news/presence-de-la-clinique-en-institution-a-quoi-ca-tient/'],
      ['Le symptôme politique', 'https://www.ecf-echoppe.com/produit/le-symptome-politique/'],
      ['Textes fondamentaux de l’École de la Cause freudienne', 'https://www.causefreudienne.org/publications-et-ressources/ressources-documentaires/']
    ].map(([label,url])=>({label,url}))}),
  page('rendez-vous-et-acces', 'Rendez-vous et accès', 'Rendez-vous et accès',
    'Téléphone, e-mail, adresse et demande de rappel pour prendre contact avec le cabinet de Léa Caron de Fromentel à Rennes.',
    'Pour une première rencontre ou une question pratique, vous pouvez appeler le cabinet ou laisser vos coordonnées pour être rappelé.',
    [], {imageUrl:cabinetImage, imageAlt:cabinetAlt})
];
