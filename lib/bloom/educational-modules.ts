import type { NeedId } from "./product-catalog";

export interface EducationalModule {
  id: NeedId;
  title: string;
  intro: string;
  problem: string;
  mechanisms: string[];
  commonMistakes: string[];
  principles: [string, string, string];
  practicalAdvice: string[];
  exercise: { title: string; duration: string; steps: string[] };
  conclusion: string;
  productTransition: string;
}

export const EDUCATIONAL_MODULES: Record<NeedId, EducationalModule> = {
  self_knowledge: {
    id: "self_knowledge",
    title: "Mieux se connaître pour choisir avec plus de justesse",
    intro: "La connaissance de soi se construit par l’observation de situations ordinaires. Elle aide à distinguer ce que l’on ressent, ce que l’on suppose et ce que l’on veut vraiment faire.",
    problem: "Quand ces trois niveaux se confondent, une attente extérieure peut sembler être un désir personnel. On risque alors de répéter une réponse familière sans vérifier si elle nous convient encore.",
    mechanisms: ["Un déclencheur (situation, parole, fatigue) provoque une réaction rapide.", "L’interprétation que l’on ajoute à la situation influence ensuite l’émotion et l’action.", "Une conséquence immédiate, comme éviter un malaise, peut renforcer une habitude même si elle ne sert pas nos objectifs à long terme."],
    commonMistakes: ["Chercher une étiquette définitive au lieu de remarquer des tendances qui varient selon le contexte.", "Confondre une pensée automatique avec un fait vérifié.", "Vouloir tout comprendre avant de tester un petit changement."],
    principles: ["Décrire avant d’expliquer : les faits observables sont un meilleur point de départ que les jugements.", "Une réaction donne une information; elle ne résume pas toute ta personnalité.", "Les valeurs deviennent plus claires quand on les relie à des choix concrets."],
    practicalAdvice: ["Après une situation marquante, note le fait, ton interprétation et ton besoin dans trois lignes séparées.", "Repère une activité qui te donne de l’énergie et une autre qui en prend; cherche ce qui diffère.", "Pour une décision, écris ce que tu choisirais sans chercher à impressionner quelqu’un."],
    exercise: { title: "La carte d’une réaction", duration: "5 minutes", steps: ["Décris une situation récente sans adjectif ni conclusion.", "Note la première pensée, puis l’émotion et l’action qui ont suivi.", "Demande-toi : quel besoin ou quelle valeur cette réaction essaie-t-elle peut-être de protéger ?", "Choisis une autre réponse possible à essayer la prochaine fois." ] },
    conclusion: "Tu n’as pas besoin de te définir une fois pour toutes. Une observation honnête, répétée dans des situations différentes, suffit à rendre tes prochains choix plus conscients.",
    productTransition: "Pour prolonger cette réflexion, le guide recommandé propose des repères pour explorer tes mécanismes et tes choix personnels.",
  },
  confidence: {
    id: "confidence",
    title: "La confiance grandit par des preuves d’action",
    intro: "La confiance en soi n’exige pas de ne plus douter. Elle se développe quand on apprend à agir avec une part d’incertitude, puis à tirer un enseignement honnête de l’expérience.",
    problem: "Attendre de se sentir parfaitement prêt peut repousser indéfiniment les occasions de progresser. À l’inverse, une action trop grande et trop risquée peut confirmer la peur si l’on n’a pas défini une première marche accessible.",
    mechanisms: ["L’anticipation du jugement augmente l’attention portée aux signes de menace.", "Éviter une situation soulage à court terme, mais laisse peu d’occasions de vérifier ce qui se passerait réellement.", "Une action graduée fournit une preuve d’expérience plus utile qu’une affirmation positive répétée sans mise en pratique."],
    commonMistakes: ["Se comparer à quelqu’un qui a déjà des années de pratique.", "Interpréter une hésitation comme la preuve d’une incapacité.", "Se fixer un défi disproportionné pour se prouver quelque chose."],
    principles: ["Le courage peut précéder le sentiment de confiance.", "Un objectif bien calibré est assez important pour compter et assez petit pour être tenté.", "La confiance durable s’appuie sur des engagements réalistes tenus envers soi-même."],
    practicalAdvice: ["Découpe la situation redoutée en une action de deux minutes ou une première phrase.", "Après l’action, évalue ce que tu as appris plutôt que de chercher une note parfaite.", "Remplace « je dois être sûr » par « quelle information me manque pour faire le prochain pas ? »"],
    exercise: { title: "Une marche de courage", duration: "10 minutes", steps: ["Choisis une situation que tu évites et note ton niveau d’appréhension de 0 à 10.", "Écris trois versions graduées : facile, intermédiaire, ambitieuse.", "Réalise la version facile dans les 48 heures.", "Note le résultat observable et ce que tu ajusterais; ne juge pas ta valeur personnelle." ] },
    conclusion: "La confiance n’est pas une condition préalable à toute action. Elle devient souvent plus solide après une série de petites expériences où tu t’es donné une chance réelle.",
    productTransition: "Le produit associé approfondit les repères et les exercices pour développer une confiance plus stable dans tes choix et tes actions.",
  },
  resilience: {
    id: "resilience",
    title: "Reprendre appui après un revers",
    intro: "La résilience ne signifie pas rester invulnérable ou tout supporter. Elle consiste à reconnaître la difficulté, mobiliser des ressources et retrouver une prochaine action soutenable.",
    problem: "Après un revers, l’esprit peut transformer un événement limité en conclusion globale : « cela n’a pas marché » devient « rien ne marchera ». Cette généralisation ferme des options qui restent pourtant disponibles.",
    mechanisms: ["Le stress réduit parfois la capacité à voir plusieurs solutions en même temps.", "La rumination répète une explication sans nécessairement produire une décision.", "Le soutien, le repos et une prochaine étape claire aident à rétablir de la marge de manœuvre."],
    commonMistakes: ["Se reprocher de ne pas aller mieux assez vite.", "Tenter de résoudre toute la situation quand une seule prochaine étape est possible.", "Confondre persévérance et maintien d’une stratégie qui ne fonctionne plus."],
    principles: ["Accueillir le fait difficile n’oblige pas à approuver ce qui s’est passé.", "On peut conserver le but et changer de méthode.", "La récupération fait partie de l’effort; elle n’en est pas l’opposé."],
    practicalAdvice: ["Sépare ce qui dépend de toi, ce que tu peux influencer et ce que tu dois accepter pour l’instant.", "Fixe une règle de reprise très petite après une interruption.", "Demande un soutien précis : écoute, information, retour ou aide pratique."],
    exercise: { title: "Le plan de reprise en trois cases", duration: "7 minutes", steps: ["Écris le revers en une phrase factuelle.", "Note une chose que tu peux apprendre et une chose qui échappait à ton contrôle.", "Choisis une action de moins de quinze minutes qui remet le mouvement en route.", "Décide de quand tu la feras et de la personne à qui demander un appui si nécessaire." ] },
    conclusion: "Un revers peut demander du temps et du soutien. Pour avancer, tu n’as pas besoin de résoudre toute l’histoire aujourd’hui : une prochaine étape bien choisie peut suffire.",
    productTransition: "Le guide recommandé rassemble des pistes de réflexion sur l’endurance mentale, le rebond et la continuité de l’action.",
  },
  discipline: {
    id: "discipline",
    title: "Rendre les bonnes habitudes plus faciles à répéter",
    intro: "La discipline repose moins sur une volonté héroïque que sur un environnement et une routine qui rendent l’action utile plus accessible.",
    problem: "Quand une tâche est vague, coûteuse à démarrer ou entourée de distractions, l’effort initial devient disproportionné. Reporter l’action procure alors un soulagement immédiat, ce qui renforce le report.",
    mechanisms: ["Un signal concret aide à se souvenir du comportement souhaité.", "La friction (préparation, accès, décisions) influence la probabilité de commencer.", "Une récompense proche, comme cocher l’action, aide à maintenir le comportement avant que les bénéfices lointains apparaissent."],
    commonMistakes: ["Construire une routine trop ambitieuse pour une semaine ordinaire.", "Compter sur la motivation au lieu de préparer le premier geste.", "Manquer un jour et considérer que toute la routine est perdue."],
    principles: ["Un comportement précis se répète plus facilement qu’une intention générale.", "La régularité commence par une version minimale.", "Une interruption appelle une reprise, pas une punition."],
    practicalAdvice: ["Associe l’habitude à un signal existant : après le café, avant d’ouvrir les messages.", "Prépare la veille le matériel nécessaire et éloigne une distraction évidente.", "Définis une version minimale de l’action pour les jours chargés."],
    exercise: { title: "Le démarrage en deux minutes", duration: "5 minutes de préparation", steps: ["Choisis une habitude que tu veux rendre plus régulière.", "Réécris-la sous la forme : « Après [signal], je fais [action précise] pendant deux minutes. »", "Prépare l’environnement pour que le premier geste soit déjà prêt.", "Fixe une marque simple à cocher et une règle de reprise après un oubli." ] },
    conclusion: "Une routine utile n’est pas celle qui impressionne sur le papier. C’est celle qui peut survivre à une journée ordinaire, avec ses imprévus et son énergie variable.",
    productTransition: "Le produit recommandé développe des méthodes pour transformer une intention en habitudes et engagements plus réguliers.",
  },
  productivity: {
    id: "productivity",
    title: "Choisir où va ton attention",
    intro: "Être productif ne veut pas dire remplir chaque minute. C’est orienter une part de son attention vers un résultat important tout en gardant un rythme qui peut durer.",
    problem: "Quand les tâches, messages et urgences sont mélangés, le cerveau doit arbitrer sans cesse. Les changements fréquents de contexte consomment du temps et peuvent donner l’impression d’être occupé sans faire avancer le travail essentiel.",
    mechanisms: ["Une priorité explicite réduit le nombre de décisions à reprendre dans la journée.", "Le coût de reprise après une interruption rend les tâches profondes plus difficiles à terminer.", "Une estimation de durée trop optimiste crée une journée surchargée avant même qu’elle commence."],
    commonMistakes: ["Traiter chaque demande entrante comme si elle était urgente.", "Planifier 100 % du temps disponible et ne laisser aucune marge.", "Multitâcher sur des tâches qui demandent de la réflexion."],
    principles: ["La priorité est un choix : dire oui à une tâche implique parfois de repousser une autre.", "Le temps protégé compte davantage que la liste parfaite.", "Une journée réaliste contient du travail, des transitions et des imprévus."],
    practicalAdvice: ["Choisis un résultat important avant d’ouvrir tes messages.", "Regroupe les tâches courtes et réserve une plage sans notifications pour le travail concentré.", "À la fin d’une plage, note la prochaine action pour réduire le coût de reprise."],
    exercise: { title: "Une priorité, une plage", duration: "8 minutes", steps: ["Liste les tâches qui occupent ton esprit.", "Entoure celle qui ferait la plus grande différence aujourd’hui.", "Définis son résultat visible et une plage de 25 minutes pour la commencer.", "Décide quelle tâche tu déplaces ou refuses pour protéger cette plage." ] },
    conclusion: "La clarté ne vient pas d’une liste toujours plus longue. Elle vient du choix explicite de ce qui mérite ton attention maintenant et de ce qui peut attendre.",
    productTransition: "Le guide recommandé apporte des méthodes pour clarifier les priorités, reprendre la maîtrise du temps et avancer sans dispersion.",
  },
  emotional_intelligence: {
    id: "emotional_intelligence",
    title: "Écouter l’émotion sans lui confier toute la décision",
    intro: "Une émotion contient une information sur ce qui se passe pour toi. Elle mérite d’être remarquée, mais elle n’est pas toujours une consigne immédiate à suivre.",
    problem: "Si l’émotion reste floue ou très intense, on peut agir trop vite, éviter une conversation ou attribuer la cause à la mauvaise chose. Nommer l’expérience crée un peu d’espace pour choisir une réponse.",
    mechanisms: ["Le corps détecte parfois la tension avant que l’on puisse l’expliquer.", "Mettre un mot précis sur un ressenti aide à distinguer plusieurs besoins possibles.", "Une courte pause réduit la pression de répondre immédiatement et laisse place à une intention."],
    commonMistakes: ["Se juger pour ressentir une émotion désagréable.", "Chercher à supprimer l’émotion au lieu de comprendre ce qu’elle signale.", "Répondre au contenu d’une conversation quand l’intensité est encore trop forte."],
    principles: ["Ressentir n’est pas la même chose qu’agir.", "La précision d’un mot vaut mieux qu’une étiquette globale comme « ça va mal ».", "La régulation est un choix de réponse, pas un contrôle total sur ce qui apparaît."],
    practicalAdvice: ["Repère une sensation corporelle et donne-lui un nom provisoire.", "Demande-toi quel besoin, quelle limite ou quelle valeur pourrait être concerné.", "Si la discussion le permet, annonce une pause et un moment concret pour reprendre."],
    exercise: { title: "Nommer, comprendre, choisir", duration: "4 minutes", steps: ["Pense à une situation récente et nomme une émotion avec précision.", "Évalue son intensité de 0 à 10 et note un signal physique.", "Complète : « Cette émotion essaie peut-être de m’indiquer que… »", "Choisis une réponse utile pour la situation, même si l’émotion reste présente." ] },
    conclusion: "Comprendre une émotion ne la fait pas forcément disparaître. Cela peut toutefois te rendre une marge de choix entre ce que tu ressens et la manière dont tu souhaites agir.",
    productTransition: "Le produit associé approfondit les repères pour mieux lire les émotions, se comprendre et choisir des réponses plus conscientes.",
  },
  relationships: {
    id: "relationships",
    title: "Comprendre les interactions sans deviner à la place de l’autre",
    intro: "Les relations deviennent plus lisibles quand on sépare ce que l’on a observé de ce que l’on imagine sur les intentions de l’autre.",
    problem: "Un silence, un ton bref ou un désaccord peut recevoir plusieurs interprétations. Si l’on traite immédiatement une hypothèse comme un fait, la réaction qui suit peut créer la tension que l’on voulait éviter.",
    mechanisms: ["Chacun arrive dans une conversation avec son histoire, ses besoins et son niveau d’énergie.", "Les attentes non dites laissent l’autre deviner ce qui est important.", "Une question de clarification peut interrompre une boucle d’interprétation et de défense."],
    commonMistakes: ["Lire dans les pensées et répondre à une intention supposée.", "Écouter uniquement pour préparer sa réplique.", "Éviter tout désaccord au point de laisser les frustrations s’accumuler."],
    principles: ["La curiosité donne souvent plus d’informations que la certitude.", "Une limite claire peut protéger la relation autant que soi-même.", "Réparer un échange commence par décrire son effet sans réduire l’autre à une étiquette."],
    practicalAdvice: ["Reformule ce que tu as compris avant d’ajouter ton point de vue.", "Utilise des observations précises : « quand X arrive, je ressens Y et j’aurais besoin de Z ».", "Demande à l’autre comment il comprend la situation plutôt que de conclure à sa place."],
    exercise: { title: "La conversation de clarification", duration: "10 minutes", steps: ["Choisis un sujet de faible intensité que tu repousses.", "Écris les faits observables, sans attribuer d’intention.", "Prépare une phrase sur ton ressenti et ton besoin.", "Pose une question ouverte, puis reformule la réponse avant de proposer une suite." ] },
    conclusion: "Tu ne peux pas contrôler l’interprétation de l’autre, mais tu peux réduire les zones de devinette et rendre ton propre message plus clair.",
    productTransition: "Le guide recommandé propose des pistes pour mieux comprendre les comportements et rendre les échanges plus constructifs.",
  },
  wellbeing: {
    id: "wellbeing",
    title: "Protéger son énergie dans une vie déjà bien remplie",
    intro: "Le bien-être n’est pas une récompense que l’on obtient après avoir tout terminé. Il dépend aussi de la place donnée à la récupération et aux besoins de base dans une semaine réelle.",
    problem: "Quand les signaux de fatigue sont ignorés, les tâches ordinaires peuvent coûter davantage et la capacité à décider diminue. Le repos devient alors plus difficile à organiser précisément au moment où il devient nécessaire.",
    mechanisms: ["Les efforts et les sollicitations s’accumulent, même quand chacun semble modeste.", "Les limites protègent du temps et de l’énergie avant que l’épuisement ne tranche à notre place.", "Une pause courte et régulière peut être plus accessible qu’un grand projet de récupération repoussé."],
    commonMistakes: ["Attendre d’avoir mérité le repos.", "Confondre disponibilité permanente et attention aux autres.", "Se fixer une routine de bien-être qui devient une obligation de plus."],
    principles: ["Le repos fait partie du fonctionnement, pas d’un écart au fonctionnement.", "Un besoin reconnu tôt coûte souvent moins cher à satisfaire.", "Une limite peut être formulée avec respect et rester ferme."],
    practicalAdvice: ["Fais un bref point d’énergie à deux moments de la journée.", "Protège une petite transition entre deux engagements au lieu d’enchaîner sans pause.", "Prépare une phrase de limite simple : ce que tu peux faire, et ce que tu ne peux pas promettre."],
    exercise: { title: "Le budget d’énergie", duration: "8 minutes", steps: ["Note trois activités qui te rechargent et trois qui te demandent un effort important.", "Choisis une activité énergivore à simplifier, partager ou déplacer.", "Place une récupération concrète de dix minutes dans les prochaines 24 heures.", "Écris une limite qui rendra cette récupération possible." ] },
    conclusion: "Un équilibre parfait n’est pas nécessaire. Une petite place protégée pour récupérer peut déjà rendre le quotidien plus soutenable.",
    productTransition: "Le produit associé aborde le soin de soi et les choix quotidiens qui aident à préserver un équilibre personnel.",
  },
  achievement: {
    id: "achievement",
    title: "Transformer une ambition en prochaines étapes visibles",
    intro: "Un objectif devient plus maniable quand il décrit un résultat que l’on peut reconnaître, avec une prochaine étape à portée de main.",
    problem: "Une ambition vague peut nourrir l’envie tout en rendant le démarrage difficile. Sans critère de fin, on risque d’ajouter du travail, de changer de direction ou de repousser la satisfaction.",
    mechanisms: ["La distance entre le désir et la première action est un espace de planification.", "Un retour fréquent permet d’ajuster la méthode avant que des semaines soient investies dans la mauvaise direction.", "Des critères de fin protègent un projet contre l’élargissement permanent de son périmètre."],
    commonMistakes: ["Écrire un objectif qui dépend entièrement de la réaction d’une autre personne.", "Découper le travail en grandes intentions sans prochaine action concrète.", "Changer sans cesse de stratégie au premier inconfort."],
    principles: ["Définis un résultat observable et une échéance raisonnable.", "Choisis une action qui produit une information utile, pas seulement de l’activité.", "Prévois quand tu réviseras le plan et ce qui comptera comme terminé."],
    practicalAdvice: ["Remplace « réussir » par un résultat visible et vérifiable.", "Ajoute une étape de moins d’une heure à ton calendrier.", "Fais un bilan court chaque semaine : progrès, obstacle, prochain ajustement."],
    exercise: { title: "Le plan sur sept jours", duration: "10 minutes", steps: ["Décris un projet important en une phrase de résultat.", "Écris le prochain jalon que tu peux atteindre dans les sept jours.", "Choisis une première action, une durée et un créneau.", "Note un signal qui te dira si le plan doit être ajusté." ] },
    conclusion: "Tu n’as pas besoin d’avoir toute la route dessinée. Un résultat clair, une première action et un point de révision forment déjà un plan utilisable.",
    productTransition: "Le guide recommandé développe des repères pour structurer les objectifs, tenir le cap et faire avancer ses projets.",
  },
  meaning: {
    id: "meaning",
    title: "Faire une place concrète à ce qui compte",
    intro: "Le sens ne se résume pas toujours à trouver une seule grande mission. Il peut aussi se manifester dans les activités et relations auxquelles on choisit de donner une attention régulière.",
    problem: "Quand la routine est remplie par des demandes et des objectifs hérités, on peut atteindre des étapes sans se sentir davantage aligné. Cette impression mérite une enquête concrète plutôt qu’une conclusion hâtive sur toute sa vie.",
    mechanisms: ["Les valeurs orientent des comportements; elles sont plus observables que des résultats lointains.", "Les rôles et les attentes changent, alors qu’un même besoin peut trouver plusieurs formes d’expression.", "De petits essais donnent de l’information sur ce qui nourrit réellement l’engagement."],
    commonMistakes: ["Attendre une certitude totale avant de modifier un choix.", "Croire qu’une activité doit être rentable ou impressionnante pour avoir du sens.", "Prendre une période de fatigue comme une preuve que tout est sans valeur."],
    principles: ["Une valeur se traduit par une action répétée, même modeste.", "Le sens peut se construire par exploration et ajustement.", "Un choix aligné n’est pas toujours facile; il est plus cohérent avec ce que l’on veut honorer."],
    practicalAdvice: ["Repère un moment récent où tu t’es senti utile, vivant ou pleinement présent.", "Demande-toi quelle valeur était en jeu et quelle petite action l’exprimerait cette semaine.", "Traite un changement comme une expérience limitée dans le temps, pas comme une décision irréversible."],
    exercise: { title: "Une valeur, un geste", duration: "8 minutes", steps: ["Choisis trois moments récents qui ont compté pour toi.", "Pour chacun, note ce que tu faisais, avec qui et quelle qualité était présente.", "Donne un nom à cette qualité : apprendre, contribuer, créer, relier, protéger…", "Planifie un geste de quinze minutes qui lui donne une place cette semaine." ] },
    conclusion: "La direction peut devenir plus claire en marchant. Un geste cohérent cette semaine t’apprendra souvent davantage qu’une longue attente de certitude.",
    productTransition: "Le produit associé invite à relier les choix, les valeurs et la quête d’un épanouissement plus personnel.",
  },
  communication: {
    id: "communication",
    title: "Faire passer une idée avec une structure simple",
    intro: "La clarté à l’oral ne dépend pas d’un vocabulaire spectaculaire. Un message compréhensible donne rapidement son idée principale, explique pourquoi elle compte et propose une suite.",
    problem: "Sous la pression, on peut commencer par trop de contexte, perdre le fil ou surveiller chaque mot. L’auditeur doit alors deviner le point essentiel pendant que l’orateur cherche encore sa structure.",
    mechanisms: ["Une intention claire aide à sélectionner les détails utiles.", "Des repères verbaux rendent le chemin du message plus facile à suivre.", "La respiration et une pause permettent de retrouver le fil sans remplir chaque silence."],
    commonMistakes: ["Vouloir tout dire au lieu de choisir un message principal.", "Mémoriser chaque phrase et paniquer dès qu’un mot change.", "Parler plus vite pour terminer avant que le stress monte."],
    principles: ["Commence par l’idée que tu veux que l’autre retienne.", "Un exemple concret rend une idée abstraite plus facile à comprendre.", "Une pause peut renforcer la clarté; elle ne signifie pas que tu as échoué."],
    practicalAdvice: ["Prépare une phrase principale, deux points d’appui et une conclusion.", "Annonce les transitions : « voici le point », « un exemple », « ce que je propose ».", "Entraîne-toi une fois à voix haute avec des mots-clés plutôt qu’un texte récité."],
    exercise: { title: "Le message en 90 secondes", duration: "10 minutes", steps: ["Choisis une idée que tu dois expliquer prochainement.", "Écris : mon idée principale / pourquoi elle compte / un exemple / ma proposition.", "Présente ces quatre éléments à voix haute en 90 secondes.", "Refais une fois en ralentissant et en supprimant un détail secondaire." ] },
    conclusion: "Une structure simple libère de l’attention pour écouter et s’adapter. Tu peux être précis et naturel sans réciter un discours parfait.",
    productTransition: "Le produit recommandé propose des pistes pour structurer tes idées, prendre la parole et rendre tes messages plus clairs.",
  },
  charisma: {
    id: "charisma",
    title: "Une présence qui relie plutôt qu’une image à jouer",
    intro: "Le charisme peut se travailler sans adopter un personnage. Une présence attentive, une expression cohérente et un intérêt réel pour l’échange comptent souvent davantage qu’une technique de persuasion.",
    problem: "Quand on se surveille de l’extérieur, l’attention quitte la conversation pour vérifier si l’on donne la bonne impression. Cela rend les réponses moins spontanées et peut accentuer la distance que l’on cherchait à réduire.",
    mechanisms: ["L’attention à l’autre améliore la qualité des questions et des réponses.", "La cohérence entre les paroles, le ton et les actes rend une présence plus crédible.", "Les échanges réciproques se construisent par de petits signes d’écoute et de suivi."],
    commonMistakes: ["Imiter une posture ou un style qui ne nous ressemble pas.", "Chercher à impressionner au lieu de chercher un point de rencontre.", "Utiliser une technique pour obtenir une réaction sans écouter la réponse réelle."],
    principles: ["La présence commence par l’attention donnée à la situation.", "La chaleur et la clarté peuvent coexister avec des limites.", "Une relation se construit dans les deux sens : curiosité, réponse et suivi."],
    practicalAdvice: ["Pose une question ouverte puis écoute jusqu’au bout avant de préparer la suite.", "Partage une opinion ou une expérience personnelle avec mesure, sans reprendre toute la conversation.", "Après une rencontre utile, donne suite à un détail précis évoqué par l’autre."],
    exercise: { title: "Un échange plus présent", duration: "Lors d’une conversation", steps: ["Avant de commencer, choisis une intention simple : comprendre, partager ou contribuer.", "Pose une question ouverte liée au contexte, puis écoute la réponse complète.", "Reformule un élément que tu as réellement entendu.", "Ajoute ensuite un point de vue personnel et observe si l’échange reste réciproque." ] },
    conclusion: "Une présence marquante ne vient pas d’un personnage parfait. Elle peut naître d’une attention sincère, d’une parole claire et d’actes cohérents dans le temps.",
    productTransition: "Le guide associé traite de la présence, de l’aisance sociale et de la manière de créer des échanges plus naturels.",
  },
};

export function getEducationalModule(moduleId: string) {
  if (!Object.hasOwn(EDUCATIONAL_MODULES, moduleId)) return null;
  return EDUCATIONAL_MODULES[moduleId as NeedId] ?? null;
}

