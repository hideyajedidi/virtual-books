# seed-francais3.ps1 - Seeds Francais 3eme Annee (book id=84)
$BASE = "http://localhost:3001"
$BOOK_ID = 84

function PostUnit($title, $idx) {
    $body = @{ unitId="fr3-u$idx"; title=$title; orderIndex=$idx; bookId=$BOOK_ID; emoji=""; color="#7C3AED"; bg="#F5F3FF" } | ConvertTo-Json -Compress
    return Invoke-RestMethod -Uri "$BASE/units" -Method POST -Body $body -ContentType "application/json; charset=utf-8"
}

function PostLesson($title, $idx, $unitId) {
    $body = @{ lessonId="fr3-l$unitId-$idx"; title=$title; orderIndex=$idx; unitId=$unitId } | ConvertTo-Json -Compress
    return Invoke-RestMethod -Uri "$BASE/lessons" -Method POST -Body $body -ContentType "application/json; charset=utf-8"
}

function PostBlock($type, $text, $idx, $lessonId) {
    $body = @{ type=$type; text=$text; orderIndex=$idx; lessonId=$lessonId } | ConvertTo-Json -Depth 5 -Compress
    return Invoke-RestMethod -Uri "$BASE/content-blocks" -Method POST -Body $body -ContentType "application/json; charset=utf-8"
}

function PostQuiz($question, $choices, $answer, $idx, $lessonId) {
    $body = @{ type="quiz"; question=$question; choices=$choices; answer=$answer; orderIndex=$idx; lessonId=$lessonId } | ConvertTo-Json -Depth 5 -Compress
    return Invoke-RestMethod -Uri "$BASE/content-blocks" -Method POST -Body $body -ContentType "application/json; charset=utf-8"
}

function PostQuestion($text, $idx, $lessonId) {
    $body = @{ type="question"; text=$text; orderIndex=$idx; lessonId=$lessonId } | ConvertTo-Json -Compress
    return Invoke-RestMethod -Uri "$BASE/content-blocks" -Method POST -Body $body -ContentType "application/json; charset=utf-8"
}

function PostExercise($text, $idx, $lessonId) {
    $body = @{ type="exercise"; text=$text; orderIndex=$idx; lessonId=$lessonId } | ConvertTo-Json -Compress
    return Invoke-RestMethod -Uri "$BASE/content-blocks" -Method POST -Body $body -ContentType "application/json; charset=utf-8"
}

Write-Host "=== Seeding Francais 3eme Annee ===" -ForegroundColor Cyan

# Clean existing
Write-Host "Cleaning existing data for book $BOOK_ID..." -ForegroundColor Yellow
$existing = Invoke-RestMethod -Uri "$BASE/units/book/$BOOK_ID" -Method GET -ErrorAction SilentlyContinue
foreach ($u in $existing) {
    $lessons = Invoke-RestMethod -Uri "$BASE/lessons/unit/$($u.id)" -Method GET -ErrorAction SilentlyContinue
    foreach ($l in $lessons) {
        $blocks = Invoke-RestMethod -Uri "$BASE/content-blocks/lesson/$($l.id)" -Method GET -ErrorAction SilentlyContinue
        foreach ($b in $blocks) {
            Invoke-RestMethod -Uri "$BASE/content-blocks/$($b.id)" -Method DELETE -ErrorAction SilentlyContinue | Out-Null
        }
        Invoke-RestMethod -Uri "$BASE/lessons/$($l.id)" -Method DELETE -ErrorAction SilentlyContinue | Out-Null
    }
    Invoke-RestMethod -Uri "$BASE/units/$($u.id)" -Method DELETE -ErrorAction SilentlyContinue | Out-Null
}
Write-Host "Cleaned." -ForegroundColor Green

# UNIT 1
Write-Host "Unit 1: Ma famille, mon amour !" -ForegroundColor Cyan
$u = PostUnit "Unite 1 : Ma famille, mon amour !" 1

$l = PostLesson "Mon chant - Mes parents" 1 $u.id
PostBlock "reading" "Maman ! maman ! maman ! Je t'aime, je t'aime tant. Je suis un petit enfant, J'adore mes parents. Papa ! papa ! papa ! Je suis si fier(e) de toi, Je suis un petit enfant, J'adore mes parents." 1 $l.id | Out-Null

$l = PostLesson "Seance 1 - La lettre A" 2 $u.id
PostBlock "reading" "Je lis des mots avec A : un arbre, un jardin, Lina, Elyssa. Je retiens : papa, maman." 1 $l.id | Out-Null
PostQuiz "Quel mot contient la lettre A ?" @("arbre","stylo","porte") "arbre" 2 $l.id | Out-Null

$l = PostLesson "Seance 2 - La lettre L" 3 $u.id
PostBlock "reading" "Je lis des mots : la lune, Elyssa, la table. Je retiens : le papa, la maman, elle." 1 $l.id | Out-Null
PostQuiz "Quel mot commence par L ?" @("lune","arbre","maman") "lune" 2 $l.id | Out-Null

$l = PostLesson "Seance 4 - La lettre I" 4 $u.id
PostBlock "reading" "Je lis des mots : l'oncle Emile, un joli oiseau. Je retiens : il (garcon), elle (fille)." 1 $l.id | Out-Null
PostQuiz "Comment dit-on pour une fille ?" @("il","elle","ils") "elle" 2 $l.id | Out-Null

$l = PostLesson "Seance 5 - La lettre M" 5 $u.id
PostBlock "reading" "Je lis des mots : la famille, maman, ma mere. Je retiens : mon frere, ma soeur." 1 $l.id | Out-Null
PostQuiz "Quel mot utilise-t-on devant un nom masculin ?" @("mon","ma","mes") "mon" 2 $l.id | Out-Null

$l = PostLesson "Seance 6 - Phrase complete" 6 $u.id
PostBlock "reading" "Je lis une phrase : Elyssa a un ami." 1 $l.id | Out-Null
PostExercise "Ecris une phrase avec le mot ami ou amie." 2 $l.id | Out-Null

$l = PostLesson "Seance 8 - Ma famille" 7 $u.id
PostBlock "reading" "Je me documente sur ma famille : le pere, la mere, le frere, la soeur, le grand-pere, la grand-mere." 1 $l.id | Out-Null
PostExercise "Dessine ta famille et ecris un mot sous chaque personne." 2 $l.id | Out-Null

Write-Host "  Unit 1 done." -ForegroundColor Green

# UNIT 2
Write-Host "Unit 2: Mon ecole" -ForegroundColor Cyan
$u = PostUnit "Unite 2 : Mon ecole" 2

$l = PostLesson "Mon chant - J'aime mon ecole" 1 $u.id
PostBlock "reading" "J'aime mon ecole. Je suis dans ma classe, Voici ma place. Je suis dans la cour Et mes amis autour. Je suis a l'ecole, On apprend Et on rigole." 1 $l.id | Out-Null

$l = PostLesson "Seance 1 - La lettre O" 2 $u.id
PostBlock "reading" "Je lis des mots : moto, un ordinateur, une porte, la colle, mon stylo. Je retiens : C'est mon ecole. C'est mon stylo." 1 $l.id | Out-Null
PostQuiz "Quel objet trouve-t-on dans une classe ?" @("stylo","voiture","lit") "stylo" 2 $l.id | Out-Null

$l = PostLesson "Seance 2 - La lettre D" 3 $u.id
PostBlock "reading" "Je lis des mots : directeur, une date, un ordinateur, un sac a dos. Je retiens : date, domino, midi." 1 $l.id | Out-Null
PostQuiz "Quel mot commence par D ?" @("date","stylo","arbre") "date" 2 $l.id | Out-Null

$l = PostLesson "Seance 4 - La lettre U" 4 $u.id
PostBlock "reading" "Je lis des mots : mur, une jupe, un bureau, un bus. Je retiens : mon bureau / son bureau." 1 $l.id | Out-Null
PostQuiz "Comment dit-on pour quelqu'un d'autre ?" @("mon","son","ma") "son" 2 $l.id | Out-Null

$l = PostLesson "Seance 5 - La lettre R" 5 $u.id
PostBlock "reading" "Je lis des mots : regle, la radio, le crayon, la cour. Je retiens : un garcon / une fille." 1 $l.id | Out-Null
PostQuiz "Quel article utilise-t-on devant garcon ?" @("un","une","des") "un" 2 $l.id | Out-Null

$l = PostLesson "Seance 6 - Phrase avec L, O, R" 6 $u.id
PostBlock "reading" "Je lis une phrase : Lola aide son amie Elyssa." 1 $l.id | Out-Null
PostExercise "Ecris une phrase avec le mot ecole ou classe." 2 $l.id | Out-Null

$l = PostLesson "Seance 8 - Les coins de mon ecole" 7 $u.id
PostBlock "reading" "Je me documente : la salle de classe, la salle d'informatique, la bibliotheque de l'ecole, la salle de sport, le terrain de sport, la cantine." 1 $l.id | Out-Null
PostQuiz "Ou lit-on des livres a l'ecole ?" @("la bibliotheque","la cantine","le terrain de sport") "la bibliotheque" 2 $l.id | Out-Null

Write-Host "  Unit 2 done." -ForegroundColor Green

# UNIT 3
Write-Host "Unit 3: Mon corps" -ForegroundColor Cyan
$u = PostUnit "Unite 3 : Mon corps" 3

$l = PostLesson "Mon chant - Comptine corporelle" 1 $u.id
PostBlock "reading" "J'ai deux pieds pour marcher, Pour courir et pour sauter. J'ai deux mains pour ecrire, Pour peindre et pour applaudir. J'ai un nez pour sentir, J'ai une bouche pour rire, Pour manger et pour parler." 1 $l.id | Out-Null

$l = PostLesson "Seance 1 - Le son OU" 2 $u.id
PostBlock "reading" "Je lis : une douche, la mousse, Il bouge. Je retiens des mots : ma bouche, ma trousse." 1 $l.id | Out-Null
PostQuiz "Quel mot contient le son OU ?" @("bouche","nez","pied") "bouche" 2 $l.id | Out-Null

$l = PostLesson "Seance 2 - La lettre T" 3 $u.id
PostBlock "reading" "Je lis : la tete, trois, une tomate, Il ecoute. Je retiens : le matin, Tu fais la toilette." 1 $l.id | Out-Null

$l = PostLesson "Seance 4 - CH et les yeux" 4 $u.id
PostBlock "reading" "Je lis des mots : cheveux, un genou, deux, des yeux. Je lis une phrase : Il a les yeux bleus. Je retiens : mes oreilles, ses oreilles." 1 $l.id | Out-Null
PostQuiz "Comment dit-on pour moi ?" @("mes oreilles","ses oreilles","les oreilles") "mes oreilles" 2 $l.id | Out-Null

$l = PostLesson "Seance 5 - La lettre J" 5 $u.id
PostBlock "reading" "Je lis : jambe, des joues, le judo, Je joue. Je retiens : Il joue. / Ils jouent." 1 $l.id | Out-Null
PostQuiz "Complete : Ils ___ au football." @("joue","jouent","joues") "jouent" 2 $l.id | Out-Null

$l = PostLesson "Seance 6 - Phrase avec J et T" 6 $u.id
PostBlock "reading" "Je lis une phrase : Le jeudi, Poupou fait sa toilette." 1 $l.id | Out-Null
PostExercise "Ecris une phrase sur ce que tu fais le matin pour ta toilette." 2 $l.id | Out-Null

$l = PostLesson "Seance 8 - Les conseils de monsieur Savon" 7 $u.id
PostBlock "reading" "Je me documente : Je me lave les mains. Je prends une douche. Je me lave le visage. Je me brosse les dents." 1 $l.id | Out-Null
PostQuiz "Que fait-on pour avoir les dents propres ?" @("Je me brosse les dents","Je me lave les mains","Je prends une douche") "Je me brosse les dents" 2 $l.id | Out-Null

Write-Host "  Unit 3 done." -ForegroundColor Green

# UNIT 4
Write-Host "Unit 4: Dans mon assiette" -ForegroundColor Cyan
$u = PostUnit "Unite 4 : Dans mon assiette" 4

$l = PostLesson "Mon chant - J'aime la galette" 1 $u.id
PostBlock "reading" "J'aime la galette, Savez-vous comment ? Quand elle est bien faite Avec du beurre dedans. On aime la galette, Savez-vous comment ? Quand elle est bien faite Avec des oeufs dedans." 1 $l.id | Out-Null

$l = PostLesson "Seance 1 - La lettre S" 2 $u.id
PostBlock "reading" "Je lis des mots : salade, de la semoule, du sucre, une tasse. Je lis une phrase : Sur la table, il y a du sel, du salami et de la salade. Je retiens : Le panier est sur la table." 1 $l.id | Out-Null
PostQuiz "Ou est le panier ?" @("sur la table","sous la chaise","dans le sac") "sur la table" 2 $l.id | Out-Null

$l = PostLesson "Seance 2 - La lettre E accent" 3 $u.id
PostBlock "reading" "Je lis des mots : un cafe, des legumes, un diner, un navet. Je lis une phrase : Elyssa met des legumes dans un saladier. Je retiens : le petit dejeuner, le dejeuner, le diner." 1 $l.id | Out-Null
PostQuiz "Quel repas mange-t-on le soir ?" @("le diner","le dejeuner","le petit dejeuner") "le diner" 2 $l.id | Out-Null

$l = PostLesson "Seance 3 - La classe de madame Omelette" 4 $u.id
PostBlock "reading" "Dans la classe de madame Omelette, tous les eleves ont des tabliers. Sur la table, il y a de la salade, de la soupe et des legumes." 1 $l.id | Out-Null
PostQuestion "Qu'est-ce qu'il y a sur la table dans la classe de madame Omelette ?" 2 $l.id | Out-Null

$l = PostLesson "Seance 4 - La lettre B" 5 $u.id
PostBlock "reading" "Je lis des mots : beurre, une banane, des biscottes, une betterave. Je lis une phrase : Bilal a une bonne salade de betteraves et un bon lablabi. Je retiens : un bon dejeuner, une bonne banane." 1 $l.id | Out-Null
PostQuiz "Quel aliment commence par B ?" @("banane","salade","navet") "banane" 2 $l.id | Out-Null

$l = PostLesson "Seance 5 - La lettre P" 6 $u.id
PostBlock "reading" "Je lis des mots : pomme, le poulpe, la soupe, le poisson. Je lis une phrase : Elyssa aime beaucoup la soupe au poulpe avec un peu de persil. Je retiens : peu, beaucoup, trop." 1 $l.id | Out-Null
PostQuiz "Quel mot est le contraire de peu ?" @("beaucoup","trop","assez") "beaucoup" 2 $l.id | Out-Null

$l = PostLesson "Seance 8 - Les conseils de madame Omelette" 7 $u.id
PostBlock "reading" "Pour avoir une bonne sante : je mange des fruits et des legumes, je bois de l'eau, je ne mange pas trop de sucre ni trop de sel. La bonne sante est dans ton assiette !" 1 $l.id | Out-Null
PostExercise "Ecris deux aliments bons pour la sante et deux aliments a eviter." 2 $l.id | Out-Null

Write-Host "  Unit 4 done." -ForegroundColor Green

# UNIT 5
Write-Host "Unit 5: Mes amis les animaux !" -ForegroundColor Cyan
$u = PostUnit "Unite 5 : Mes amis les animaux !" 5

$l = PostLesson "Mon chant - Mon oiseau" 1 $u.id
PostBlock "reading" "Mon oiseau s'est envole, Rose, rose comme il est ! Il s'envole dans les cieux, Il s'envole, Il est heureux ! Il plane, quand il veut. Il plane, il est joyeux !" 1 $l.id | Out-Null

$l = PostLesson "Seance 1 - La lettre N" 2 $u.id
PostBlock "reading" "Je lis des mots : renard, un ane, des animaux, un canard, l'automne. Je lis une phrase : Nanan est dans son nid. Je retiens : un animal -> des animaux." 1 $l.id | Out-Null
PostQuiz "Quel est le pluriel de un animal ?" @("des animaux","des animals","des animales") "des animaux" 2 $l.id | Out-Null

$l = PostLesson "Seance 2 - Le son AN/EN" 3 $u.id
PostBlock "reading" "Je lis des mots : enfant, un flamant, trente, un serpent, un milan. Je lis une phrase : Dans la bande, il y a trente canards. Je retiens les saisons : l'automne, l'hiver, le printemps, l'ete." 1 $l.id | Out-Null
PostQuiz "Quelle saison vient apres l'hiver ?" @("le printemps","l'ete","l'automne") "le printemps" 2 $l.id | Out-Null

$l = PostLesson "Seance 3 - Texte : Ou est Nanan ?" 4 $u.id
PostBlock "reading" "Nanan le flamant n'est plus dans son nid. Malia dit : Ou est Nanan ? Elle est triste. Elle rentre a la maison." 1 $l.id | Out-Null
PostQuestion "Pourquoi Malia est-elle triste ?" 2 $l.id | Out-Null

$l = PostLesson "Seance 4 - La lettre F" 5 $u.id
PostBlock "reading" "Je lis des mots : fennec, la ferme, la fleur, la fourmi, la foret. Je lis une phrase : Dans la ferme de Farid, il y a un boeuf tres fort. Je retiens : Il fait froid. Il fait beau. Il fait chaud." 1 $l.id | Out-Null
PostQuiz "Quel animal vit dans la foret ?" @("la fourmi","le poisson","le canard") "la fourmi" 2 $l.id | Out-Null

$l = PostLesson "Seance 5 - Le son ON" 6 $u.id
PostBlock "reading" "Je lis des mots : dindon, onze chatons, un anon, un mouton, un caneton. Je lis une phrase : L'anon de Marion adore les potirons et les melons. Je retiens : Il est petit. -> Ils sont petits." 1 $l.id | Out-Null
PostQuiz "Complete : Il est grand. -> Ils sont ___." @("grands","grande","grand") "grands" 2 $l.id | Out-Null

$l = PostLesson "Seance 6 - Texte : Nanan est la !" 7 $u.id
PostBlock "reading" "Les enfants sont dans la ferme. Elyssa dit a son amie Malia : Ton flamant est la ! La petite fille est contente. Elle dessine son flamant." 1 $l.id | Out-Null
PostQuestion "Comment se sent Malia quand elle retrouve son flamant ?" 2 $l.id | Out-Null

$l = PostLesson "Seance 8 - Les animaux de la ferme" 8 $u.id
PostBlock "reading" "Je me documente : L'oiseau chante sur l'arbre. La vache donne du lait. Le chat attrape les rats. Le chien garde la ferme." 1 $l.id | Out-Null
PostQuiz "Que fait la vache ?" @("donne du lait","chante","garde la ferme") "donne du lait" 2 $l.id | Out-Null

Write-Host "  Unit 5 done." -ForegroundColor Green

# UNIT 6
Write-Host "Unit 6: Mon ami le livre" -ForegroundColor Cyan
$u = PostUnit "Unite 6 : Mon ami le livre" 6

$l = PostLesson "Mon chant - Mon alphabet" 1 $u.id
PostBlock "reading" "Je connais mon alphabet. Chante avec moi, s'il te plait ! a b c d e f g h i j k l m n o p q r s t u v w x y z." 1 $l.id | Out-Null

$l = PostLesson "Seance 1 - La lettre C" 2 $u.id
PostBlock "reading" "Je lis des mots : un coin-lecture, des crayons de couleur, un crocodile. Je lis une phrase : Le crocodile pleure. Camelia a un joli sac. Je retiens : Elle lit. -> Elles lisent." 1 $l.id | Out-Null
PostQuiz "Complete : Elle lit. -> Elles ___." @("lisent","lit","lisons") "lisent" 2 $l.id | Out-Null

$l = PostLesson "Seance 2 - La lettre V" 3 $u.id
PostBlock "reading" "Je lis des mots : un livre, des couvertures, des eleves. Je lis une phrase : Vite, les eleves decorent le coin-lecture. Je retiens : va -> vont. Elle va a la foret. -> Ils vont a la foret." 1 $l.id | Out-Null
PostQuiz "Complete : Elle va. -> Ils ___." @("vont","va","vas") "vont" 2 $l.id | Out-Null

$l = PostLesson "Seance 3 - Texte : Le coin-lecture (1)" 4 $u.id
PostBlock "reading" "Les eleves sont en classe. Malo decore le mur avec beaucoup de couleurs. Malia colle des cartons. Elyssa ecrit les titres des contes et Tao dessine de belles images. Bravo les enfants ! dit madame Jade." 1 $l.id | Out-Null
PostQuestion "Que fait chaque eleve pour decorer le coin-lecture ?" 2 $l.id | Out-Null

$l = PostLesson "Seance 4 - Le son E accent grave" 5 $u.id
PostBlock "reading" "Je lis des mots : la fete, une etagere, un eleve, Il repete un poeme. Je lis une phrase : Eveline est une bonne eleve. La petite Sirene prefere les poemes. Je retiens : belle -> belles." 1 $l.id | Out-Null
PostQuiz "Quel est le pluriel de une belle robe ?" @("de belles robes","des belle robes","des belles robe") "de belles robes" 2 $l.id | Out-Null

$l = PostLesson "Seance 5 - C et cedille" 6 $u.id
PostBlock "reading" "Je lis des mots : cette sorciere, ce petit prince, ce garcon. Je retiens : ce grand livre -> cette grande etagere." 1 $l.id | Out-Null
PostQuiz "Quel mot utilise-t-on devant un nom feminin ?" @("cette","ce","cet") "cette" 2 $l.id | Out-Null

$l = PostLesson "Seance 6 - Texte : Le coin-lecture (2)" 7 $u.id
PostBlock "reading" "Cecile aide ses camarades. Elle ecrit des titres, elle decoupe des images et elle les colle sur les couvertures. Les eleves classent les contes dans l'etagere. Je prefere ce livre ! dit Elyssa. C'est le conte du prince et de la sorciere, dit Malo." 1 $l.id | Out-Null
PostQuestion "Quel livre prefere Elyssa ? Que dit Malo ?" 2 $l.id | Out-Null

$l = PostLesson "Seance 8 - Dans le coin-lecture" 8 $u.id
PostBlock "reading" "Je me documente : Je regarde un illustre et je reve. Je lis un joli conte avec mon ami(e). Je regarde un album et j'apprends. Je consulte un dictionnaire et je comprends." 1 $l.id | Out-Null
PostExercise "Quel est ton livre prefere ? Ecris son titre et explique pourquoi tu l'aimes." 2 $l.id | Out-Null

Write-Host "  Unit 6 done." -ForegroundColor Green

# UNIT 7
Write-Host "Unit 7: Mes jeux preferes !" -ForegroundColor Cyan
$u = PostUnit "Unite 7 : Mes jeux preferes !" 7

$l = PostLesson "Mon chant - Jouer ensemble" 1 $u.id
PostBlock "reading" "Veux-tu la poupee ou le ballon ? Moi, je prends le jeu de societe. Veux-tu le livre, le cheval de bois ? Jouons ensemble cette fois. Oh oui jouer, tout partager, C'est quand meme amusant. A deux, c'est quand meme plus marrant." 1 $l.id | Out-Null

$l = PostLesson "Seance 1 - G son GE/GI" 2 $u.id
PostBlock "reading" "Je lis des mots : Gina plonge, un ballon rouge, Il nage. Je lis une phrase : Dans le manege, Gina monte sur une girafe. C'est genial ! Je retiens : Il nage. -> Il est nageur." 1 $l.id | Out-Null
PostQuiz "Quel mot contient le son GE ?" @("manege","ballon","sport") "manege" 2 $l.id | Out-Null

$l = PostLesson "Seance 2 - Le son EI/AI" 3 $u.id
PostBlock "reading" "Je lis des mots : un aigle, la neige, un capitaine, un jeu de plein air. Je lis une phrase : C'est le mois de mai, Claire aime jouer en plein air. Je retiens : Il s'amuse. -> Ils s'amusent." 1 $l.id | Out-Null
PostQuiz "Complete : Il s'amuse. -> Ils ___." @("s'amusent","s'amuse","s'amusons") "s'amusent" 2 $l.id | Out-Null

$l = PostLesson "Seance 3 - Texte : Dans le terrain" 4 $u.id
PostBlock "reading" "C'est la seance de sport. Les enfants sont en plein air. Tao court et saute. Elyssa et ses camarades jouent au tennis. Serge est seul. Malo apporte un ballon rouge. Maintenant, les deux enfants jouent ensemble. Serge s'amuse. Il dit : Oh ! C'est genial ! Le maitre est fier de ses eleves." 1 $l.id | Out-Null
PostQuestion "Pourquoi le maitre est-il fier de ses eleves ?" 2 $l.id | Out-Null

$l = PostLesson "Seance 4 - G son GUE/GUI" 5 $u.id
PostBlock "reading" "Je lis des mots : un gardien, un groupe, un toboggan. Je lis une phrase : Gaston glisse sur le toboggan. Le grand garcon joue de la guitare. Je retiens : un joueur -> des joueurs." 1 $l.id | Out-Null
PostQuiz "Quel est le pluriel de un joueur ?" @("des joueurs","des joueures","des joueur") "des joueurs" 2 $l.id | Out-Null

$l = PostLesson "Seance 5 - Le son IN/AIN" 6 $u.id
PostBlock "reading" "Je lis des mots : la main, le jardin, colin-maillard, le plein air. Je lis une phrase : Maintenant, Justin fait une promenade avec ses copains. Je retiens : maintenant, soudain, demain, enfin." 1 $l.id | Out-Null

$l = PostLesson "Seance 6 - Texte : C'est trop, Gustave !" 7 $u.id
PostBlock "reading" "Les amis de Gustave veulent jouer ensemble. Ils vont au parc. Mais, ils ne trouvent pas leur ami. Soudain, Malo voit Gustave. Il est pres d'un arbre, il joue toujours avec son portable. Ses yeux sont rouges. Son visage est pale. Les amis arrivent. Maintenant les enfants jouent ensemble. C'est marrant !" 1 $l.id | Out-Null
PostQuestion "Pourquoi les yeux de Gustave sont-ils rouges ?" 2 $l.id | Out-Null

$l = PostLesson "Seance 8 - Mon jeu prefere" 8 $u.id
PostBlock "reading" "Je me documente : Au club, les copains preferent jouer au ping-pong. Dans le parc, Alain prefere jouer au manege. Les enfants preferent jouer aux jeux video a la maison. Je prefere jouer au ballon avec mon ami au stade." 1 $l.id | Out-Null
PostExercise "Quel est ton jeu prefere ? Ecris deux phrases pour l'expliquer." 2 $l.id | Out-Null

Write-Host "  Unit 7 done." -ForegroundColor Green

# UNIT 8
Write-Host "Unit 8: Quelle fete !" -ForegroundColor Cyan
$u = PostUnit "Unite 8 : Quelle fete !" 8

$l = PostLesson "Mon chant - Si tu as de la joie au coeur" 1 $u.id
PostBlock "reading" "Si tu as de la joie au coeur, Frappe des mains ! Si tu as de la joie au coeur, Frappe du pied ! Si tu as de la joie au coeur, Fais HOURRA ! Si tu as de la joie au coeur, Fais les trois !" 1 $l.id | Out-Null

$l = PostLesson "Seance 1 - Le son OI" 2 $u.id
PostBlock "reading" "Je lis des mots : une etoile, le coiffeur, la boisson, le miroir. Je lis des phrases : Le soir, je vois trois etoiles dorees. L'enfant regarde son visage dans le miroir. Je retiens : une etoile -> des etoiles." 1 $l.id | Out-Null
PostQuiz "Quel est le pluriel de une histoire ?" @("des histoires","des histoire","des histoiress") "des histoires" 2 $l.id | Out-Null

$l = PostLesson "Seance 2 - La lettre K" 3 $u.id
PostBlock "reading" "Je lis des mots : un kepi, un kimono, des baskets, un souk. Je lis des phrases : Le jour de la fete, la mere de Tao met un joli kimono. Malia porte de jolies baskets. Je retiens : Le joueur met des baskets. -> Les joueurs mettent des baskets." 1 $l.id | Out-Null
PostQuiz "Complete : Le joueur met. -> Les joueurs ___." @("mettent","met","mettons") "mettent" 2 $l.id | Out-Null

$l = PostLesson "Seance 3 - Texte : La fete a l'ecole" 4 $u.id
PostBlock "reading" "Les eleves preparent la fete de fin d'annee. Elyssa et ses amis collent des etoiles dorees sur des guirlandes. Madame Jade apporte des kepis noirs et des baskets pour les danseurs. Le directeur offre des kimonos de karate aux joueurs. L'ecole est en fete. Tout le monde est content." 1 $l.id | Out-Null
PostQuestion "Que font les eleves pour preparer la fete ?" 2 $l.id | Out-Null

$l = PostLesson "Seance 4 - CH : chapeau, chemise" 5 $u.id
PostBlock "reading" "Je lis des mots : un chapeau, une chemise, la chechia, Ils chantent. Je lis des phrases : La chanteuse boit du chocolat chaud. Tao achete une chemise blanche. Je retiens : a la maison -> chez. Il y a une fete chez la famille Tounsi." 1 $l.id | Out-Null
PostQuiz "Comment dit-on a la maison de Paul ?" @("chez Paul","a Paul","dans Paul") "chez Paul" 2 $l.id | Out-Null

$l = PostLesson "Seance 5 - AU/EAU : cadeau, gateau" 6 $u.id
PostBlock "reading" "Je lis des mots : un cadeau, un rideau, un gateau, Elle applaudit. Je lis une phrase : C'est la fete, Papa offre un joli cadeau a Elyssa. C'est un beau manteau et des chaussures mauves. Je retiens : un oiseau -> des oiseaux." 1 $l.id | Out-Null
PostQuiz "Quel est le pluriel de un oiseau ?" @("des oiseaux","des oiseaus","des oiseau") "des oiseaux" 2 $l.id | Out-Null

$l = PostLesson "Seance 6 - Texte : Ou est Tao ?" 7 $u.id
PostBlock "reading" "C'est le jour de la fete. Les invites arrivent, ils portent de beaux vetements. A cinq heures, le spectacle commence. Malia presente un film court sur les animaux. Elyssa chante. Malo et son groupe jouent une scene. Les invites applaudissent tres fort. Quel spectacle ! Elyssa et ses amis cherchent leur camarade Tao. Ils ne le trouvent pas. Le petit garcon est en train de preparer une belle surprise avec madame Omelette." 1 $l.id | Out-Null
PostQuestion "Quelle surprise Tao prepare-t-il avec madame Omelette ?" 2 $l.id | Out-Null

$l = PostLesson "Seance 8 - Les fetes de chez nous" 8 $u.id
PostBlock "reading" "Je me documente : Pendant la fete, je mets mes vetements neufs et je vais chez mes grands-parents. En mars, je mets mes beaux vetements tunisiens et je prends des photos avec mes amis. Le jour de la fete du Mouled, je prepare l'Assida avec ma mere." 1 $l.id | Out-Null
PostExercise "Decris une fete que tu aimes. Qu'est-ce que tu fais ? Qu'est-ce que tu manges ? Avec qui tu la fetes ?" 2 $l.id | Out-Null

Write-Host "  Unit 8 done." -ForegroundColor Green

Write-Host ""
Write-Host "=== DONE! Francais 3eme seeded: 8 units, 56 lessons ===" -ForegroundColor Cyan
