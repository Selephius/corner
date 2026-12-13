// Story, source and photo of each special belt (texts written from the WBC's own articles; photos © WBC).
import type { Locale } from "@/i18n";

export type BeltStory = { source: string; photo: string | null; story: Record<Locale, string> };

export const BELT_STORIES: Record<string, BeltStory> = {
  "Huichol I": {
    "source": "https://wbcboxing.com/en/5-de-mayo-wbc-commemorative-belts-2/",
    "photo": "/img/special-belts/huichol-i.jpg",
    "story": {
      "en": "The very first WBC commemorative belt, made for Mexico's Cinco de Mayo fight weekend. Huichol (Wixárika) artisans led by artist Luis de la Cruz López covered it in beadwork with moons, suns, trees, labyrinths, spirals and cosmic oceans from Huichol art and religion.",
      "cs": "Úplně první pamětní pás WBC, vyrobený pro mexický víkend Cinco de Mayo. Indiánští umělci z kmene Huičolů pod vedením Luise de la Cruz Lópeze ho pokryli korálkovou mozaikou s měsíci, slunci, stromy, labyrinty, spirálami a kosmickými oceány z huičolského umění a víry.",
      "pl": "Pierwszy w historii pamiątkowy pas WBC, wykonany na meksykański weekend Cinco de Mayo. Artyści z ludu Huiczoli pod kierunkiem Luisa de la Cruz Lópeza pokryli go mozaiką z koralików: księżyce, słońca, drzewa, labirynty, spirale i kosmiczne oceany ze sztuki i wierzeń Huiczoli.",
      "de": "Der allererste WBC-Gedenkgürtel, gefertigt für das mexikanische Cinco-de-Mayo-Kampfwochenende. Huichol-Kunsthandwerker unter Leitung von Luis de la Cruz López bedeckten ihn mit Perlenarbeit: Monde, Sonnen, Bäume, Labyrinthe, Spiralen und kosmische Ozeane aus Kunst und Glauben der Huichol."
    }
  },
  "Huichol II": {
    "source": "https://wbcboxing.com/en/legacy-and-tradition-the-wbc-presents-the-september-16-commemorative-crown-jewels-plus-the-masterpiece-created-for-garcia-vs-benn/",
    "photo": "/img/special-belts/huichol-ii.jpg",
    "story": {
      "en": "A monochrome beadwork belt by Luis de la Cruz and his brother Sergio for the first Canelo–Golovkin fight on Mexican Independence weekend. The beads stand for the sun, fire, wind and the deer's heart, framed by the corn cycle, joining Mexico and Kazakhstan.",
      "cs": "Jednobarevný korálkový pás od Luise de la Cruze a jeho bratra Sergia pro první zápas Canelo–Golovkin o víkendu mexického Dne nezávislosti. Korálky znázorňují slunce, oheň, vítr a srdce jelena v rámci cyklu kukuřice a spojují Mexiko s Kazachstánem.",
      "pl": "Jednobarwny pas z koralików autorstwa Luisa de la Cruza i jego brata Sergia na pierwszą walkę Canelo–Gołowkin w weekend meksykańskiego Dnia Niepodległości. Koraliki oznaczają słońce, ogień, wiatr i serce jelenia w cyklu kukurydzy, łącząc Meksyk z Kazachstanem.",
      "de": "Ein einfarbiger Perlengürtel von Luis de la Cruz und seinem Bruder Sergio für den ersten Kampf Canelo–Golowkin am mexikanischen Unabhängigkeitswochenende. Die Perlen stehen für Sonne, Feuer, Wind und das Herz des Hirsches im Maiszyklus und verbinden Mexiko mit Kasachstan."
    }
  },
  "Chiapaneco I": {
    "source": "https://wbcboxing.com/en/5-de-mayo-wbc-commemorative-belts-2/",
    "photo": "/img/special-belts/chiapaneco-i.jpg",
    "story": {
      "en": "Called “Bats'il Ajaw” – “True Hero” – and embroidered in blue by artisans from Chiapas, with the serpent as the symbol of earth and fertility.",
      "cs": "Nese jméno „Bats'il Ajaw“ – „Pravý hrdina“. Modře ho vyšili řemeslníci z Chiapasu a hlavním motivem je had, symbol země a plodnosti.",
      "pl": "Nosi nazwę „Bats'il Ajaw” – „Prawdziwy bohater”. Wyhaftowali go na niebiesko rzemieślnicy z Chiapas, a głównym motywem jest wąż, symbol ziemi i płodności.",
      "de": "Er heißt „Bats'il Ajaw“ – „Wahrer Held“ – und wurde von Kunsthandwerkern aus Chiapas in Blau bestickt, mit der Schlange als Symbol für Erde und Fruchtbarkeit."
    }
  },
  "Chiapaneco II": {
    "source": "https://wbcboxing.com/en/legacy-and-tradition-the-wbc-presents-the-september-16-commemorative-crown-jewels-plus-the-masterpiece-created-for-garcia-vs-benn/",
    "photo": "/img/special-belts/chiapaneco-ii.jpg",
    "story": {
      "en": "Its Tzotzil name “Majbanéj-Maya” means “Maya Warrior”. Mostly white, embroidered with corn, flowers and jaguars on rhombuses that represent the Maya view of the universe.",
      "cs": "Jeho jméno v jazyce tzotzil „Majbanéj-Maya“ znamená „Mayský válečník“. Převládá bílá barva a výšivky kukuřice, květin a jaguárů na kosočtvercích, které znázorňují mayskou představu vesmíru.",
      "pl": "Jego nazwa w języku tzotzil „Majbanéj-Maya” oznacza „Majański wojownik”. Przeważa biel, a hafty kukurydzy, kwiatów i jaguarów na rombach przedstawiają majańską wizję wszechświata.",
      "de": "Sein Tzotzil-Name „Majbanéj-Maya“ bedeutet „Maya-Krieger“. Überwiegend weiß, bestickt mit Mais, Blumen und Jaguaren auf Rauten, die das Weltbild der Maya darstellen."
    }
  },
  "Maya I": {
    "source": "https://wbcboxing.com/en/5-de-mayo-wbc-commemorative-belts-2/",
    "photo": "/img/special-belts/maya-i.jpg",
    "story": {
      "en": "Shows the jaguar warriors seeking the favour of Kukulcán: four symbols on the left – warrior, jaguar, leader and fame – Kukulcán on the right, and the Mayan calendar on the plate.",
      "cs": "Zobrazuje jaguáří válečníky, kteří usilují o přízeň boha Kukulkána: vlevo čtyři symboly – válečník, jaguár, vůdce a sláva –, vpravo Kukulkán a na štítu mayský kalendář.",
      "pl": "Przedstawia jaguarowych wojowników zabiegających o łaskę Kukulkana: po lewej cztery symbole – wojownik, jaguar, przywódca i sława – po prawej Kukulkan, a na płycie kalendarz Majów.",
      "de": "Zeigt die Jaguarkrieger, die um die Gunst Kukulcáns werben: links vier Symbole – Krieger, Jaguar, Anführer und Ruhm –, rechts Kukulcán und auf der Platte der Maya-Kalender."
    }
  },
  "Maya II": {
    "source": "https://wbcboxing.com/en/legacy-and-tradition-the-wbc-presents-the-september-16-commemorative-crown-jewels-plus-the-masterpiece-created-for-garcia-vs-benn/",
    "photo": "/img/special-belts/maya-ii.jpg",
    "story": {
      "en": "Inspired by Kukulcán, the Feathered Serpent; the winding serpent stands for the hardships and the moments of glory in every life.",
      "cs": "Inspirovaný Kukulkánem, opeřeným hadem. Jeho vinoucí se tělo symbolizuje těžkosti i chvíle slávy v každém životě.",
      "pl": "Inspirowany Kukulkanem, pierzastym wężem. Jego wijące się ciało symbolizuje trudności i chwile chwały w każdym życiu.",
      "de": "Inspiriert von Kukulcán, der Gefiederten Schlange; ihr gewundener Körper steht für Mühen und Ruhmesmomente in jedem Leben."
    }
  },
  "Mazahua": {
    "source": "https://wbcboxing.com/en/5-de-mayo-wbc-commemorative-belts-2/",
    "photo": "/img/special-belts/mazahua.jpg",
    "story": {
      "en": "Made for the 2020 Cinco de Mayo fight, which the pandemic cancelled, so the WBC dedicated it to the “Heroes of Humanity” fighting Covid-19. Embroidered by Angélica and Lilia Reyes Martínez from the State of Mexico, with an obsidian mirror showing the god Tezcatlipoca at its centre.",
      "cs": "Vznikl pro zápas na Cinco de Mayo 2020, který zrušila pandemie, a WBC ho proto věnovala „Hrdinům lidstva“ bojujícím s covidem-19. Vyšily ho Angélica a Lilia Reyes Martínezovy ze státu México, uprostřed je obsidiánové zrcadlo s bohem Tezcatlipocou.",
      "pl": "Powstał na walkę z okazji Cinco de Mayo 2020, którą odwołała pandemia, więc WBC zadedykowała go „Bohaterom ludzkości” walczącym z COVID-19. Wyhaftowały go Angélica i Lilia Reyes Martínez ze stanu Meksyk; w środku jest obsydianowe lustro z bogiem Tezcatlipocą.",
      "de": "Gefertigt für den Cinco-de-Mayo-Kampf 2020, den die Pandemie absagte – deshalb widmete der WBC ihn den „Helden der Menschheit“ im Kampf gegen Covid-19. Bestickt von Angélica und Lilia Reyes Martínez aus dem Bundesstaat México, in der Mitte ein Obsidianspiegel mit dem Gott Tezcatlipoca."
    }
  },
  "Otomi": {
    "source": "https://wbcboxing.com/en/legacy-and-tradition-the-wbc-presents-the-september-16-commemorative-crown-jewels-plus-the-masterpiece-created-for-garcia-vs-benn/",
    "photo": "/img/special-belts/otomi.jpg",
    "story": {
      "en": "Embroidered entirely by hand by artisan Reyna Rayón with the State of Mexico government and the Rubicó gallery, around an obsidian centrepiece; it stands for unity and equity and was awarded at the Chávez–Arce charity exhibition.",
      "cs": "Celý ho ručně vyšila řemeslnice Reyna Rayón ve spolupráci s vládou státu México a galerií Rubicó, uprostřed je obsidián. Symbolizuje jednotu a rovnost a byl udělen na charitativní exhibici Chávez–Arce.",
      "pl": "W całości wyhaftowała go ręcznie rzemieślniczka Reyna Rayón we współpracy z rządem stanu Meksyk i galerią Rubicó; w środku jest obsydian. Symbolizuje jedność i równość, a wręczono go na charytatywnej pokazówce Chávez–Arce.",
      "de": "Vollständig von Hand bestickt von der Kunsthandwerkerin Reyna Rayón mit der Regierung des Bundesstaats México und der Galerie Rubicó, mit einem Obsidian im Zentrum; er steht für Einheit und Gleichheit und wurde beim Benefiz-Schaukampf Chávez–Arce verliehen."
    }
  },
  "Mestizo": {
    "source": "https://wbcboxing.com/en/creating-the-mestizo-belt-for-canelosaunders/",
    "photo": "/img/special-belts/mestizo.jpg",
    "story": {
      "en": "Inspired by charrería, Mexico's national sport, with its riders and escaramuza horsewomen. Raúl Pérez Carmona and Vianey Rebeca Flores Martínez from Toluca spent about 300 hours on the pita-fibre embroidery on black leather; Miguel Ángel Jurado made the obsidian plate.",
      "cs": "Inspirovaný charrerií, mexickým národním sportem jezdců a jezdkyň escaramuza. Raúl Pérez Carmona a Vianey Rebeca Flores Martínez z Tolucy strávili asi 300 hodin vyšíváním vláknem pita na černou kůži, obsidiánový štít vyrobil Miguel Ángel Jurado.",
      "pl": "Inspirowany charrerią, narodowym sportem Meksyku z jeźdźcami i amazonkami escaramuza. Raúl Pérez Carmona i Vianey Rebeca Flores Martínez z Toluki poświęcili około 300 godzin na haft włóknem pita na czarnej skórze; obsydianową płytę wykonał Miguel Ángel Jurado.",
      "de": "Inspiriert von der Charrería, Mexikos Nationalsport mit Reitern und den Reiterinnen der Escaramuza. Raúl Pérez Carmona und Vianey Rebeca Flores Martínez aus Toluca arbeiteten rund 300 Stunden an der Pita-Faser-Stickerei auf schwarzem Leder; die Obsidianplatte fertigte Miguel Ángel Jurado."
    }
  },
  "Teotihuacan": {
    "source": "https://wbcboxing.com/en/the-wbc-teotihuacan-belt/",
    "photo": "/img/special-belts/teotihuacan.jpg",
    "story": {
      "en": "Honours Teotihuacán, the “City of the Gods”: more than 40 pieces of golden obsidian and jade, the Pyramids of the Sun and the Moon and two feathered serpents. Made by Taller de Obsidiana (Topacio and Gerardo Cuevas Campos with Gerardo Cuevas Nájera); leather by the Cleto Reyes workshop.",
      "cs": "Pocta Teotihuacánu, „Městu bohů“: přes 40 kusů zlatého obsidiánu a nefritu, pyramidy Slunce a Měsíce a dva opeření hadi. Vyrobila ho dílna Taller de Obsidiana (Topacio a Gerardo Cuevas Campos s Gerardem Cuevasem Nájerou), kůži dílna Cleto Reyes.",
      "pl": "Hołd dla Teotihuacán, „Miasta Bogów”: ponad 40 elementów ze złotego obsydianu i jadeitu, Piramidy Słońca i Księżyca oraz dwa pierzaste węże. Wykonała go pracownia Taller de Obsidiana (Topacio i Gerardo Cuevas Campos z Gerardem Cuevasem Nájerą), skórę pracownia Cleto Reyes.",
      "de": "Eine Hommage an Teotihuacán, die „Stadt der Götter“: über 40 Teile aus Goldobsidian und Jade, die Sonnen- und Mondpyramide und zwei Federschlangen. Gefertigt von Taller de Obsidiana (Topacio und Gerardo Cuevas Campos mit Gerardo Cuevas Nájera); das Leder stammt aus der Werkstatt Cleto Reyes."
    }
  },
  "Guerrero Jaguar Zapoteca": {
    "source": "https://wbcboxing.com/en/legacy-and-tradition-the-wbc-presents-the-september-16-commemorative-crown-jewels-plus-the-masterpiece-created-for-garcia-vs-benn/",
    "photo": "/img/special-belts/guerrero-jaguar-zapoteca.jpg",
    "story": {
      "en": "Hand-decorated with tribal patterns, gold leaf and jaguar claws carved from copal wood, with Zapotec symbols – the labyrinth, the rattlesnake and the house – for effort and protecting the community.",
      "cs": "Ručně zdobený kmenovými vzory, plátkovým zlatem a jaguářími drápy vyřezanými z kopálového dřeva, se zapotéckými symboly – labyrintem, chřestýšem a domem – pro úsilí a ochranu společenství.",
      "pl": "Ręcznie zdobiony plemiennymi wzorami, płatkami złota i pazurami jaguara wyrzeźbionymi z drewna kopalowego, z symbolami Zapoteków – labiryntem, grzechotnikiem i domem – oznaczającymi wysiłek i ochronę wspólnoty.",
      "de": "Von Hand verziert mit Stammesmustern, Blattgold und aus Kopalholz geschnitzten Jaguarkrallen, dazu zapotekische Symbole – Labyrinth, Klapperschlange und Haus – für Anstrengung und den Schutz der Gemeinschaft."
    }
  },
  "Puebla-Jalisco": {
    "source": "https://wbcboxing.com/en/the-genus-of-genius-talavera-de-la-reyna-craftsmen-and-craftswomen-create-the-puebla-jalisco-belt/",
    "photo": "/img/special-belts/puebla-jalisco.jpg",
    "story": {
      "en": "Made in the Talavera de la Reyna workshop, embroidery by Rosa Parrilla, for Canelo's homecoming fight in Guadalajara: the China Poblana and the Popocatépetl volcano on the Puebla side, agave, the charro suit and the Tequila volcano on the Jalisco side.",
      "cs": "Vyrobený v dílně Talavera de la Reyna, výšivku dodala Rosa Parrilla, pro Caneloův zápas doma v Guadalajaře: na straně Puebly postava China Poblana a sopka Popocatépetl, na straně Jalisca agáve, oblek charro a sopka Tequila.",
      "pl": "Wykonany w pracowni Talavera de la Reyna, haft Rosy Parrilli, na walkę Canelo u siebie w Guadalajarze: po stronie Puebli postać China Poblana i wulkan Popocatépetl, po stronie Jalisco agawa, strój charro i wulkan Tequila.",
      "de": "Gefertigt in der Werkstatt Talavera de la Reyna, Stickerei von Rosa Parrilla, für Canelos Heimkampf in Guadalajara: auf der Puebla-Seite die China Poblana und der Vulkan Popocatépetl, auf der Jalisco-Seite Agave, Charro-Anzug und der Vulkan Tequila."
    }
  },
  "Puebla": {
    "source": "https://wbcboxing.com/en/legacy-and-tradition-the-wbc-presents-the-september-16-commemorative-crown-jewels-plus-the-masterpiece-created-for-garcia-vs-benn/",
    "photo": "/img/special-belts/puebla.jpg",
    "story": {
      "en": "Conceived by Angélica Moreno in the Talavera de la Reyna workshop: Puebla talavera ceramics combined with regional embroidery and a black feathering pattern around the main plate.",
      "cs": "Navrhla ho Angélica Moreno v dílně Talavera de la Reyna: pueblanská keramika talavera ve spojení s místní výšivkou a černým vzorem peří kolem hlavního štítu.",
      "pl": "Zaprojektowała go Angélica Moreno w pracowni Talavera de la Reyna: ceramika talavera z Puebli połączona z regionalnym haftem i czarnym wzorem piór wokół głównej płyty.",
      "de": "Entworfen von Angélica Moreno in der Werkstatt Talavera de la Reyna: Talavera-Keramik aus Puebla, kombiniert mit regionaler Stickerei und einem schwarzen Federmuster um die Hauptplatte."
    }
  },
  "Tamaulipas I": {
    "source": "https://wbcboxing.com/en/5-de-mayo-wbc-commemorative-belts-2/",
    "photo": "/img/special-belts/tamaulipas-i.jpg",
    "story": {
      "en": "Made by the family workshop Haeberli Piel Artesanía Tamaulipeca after the cuera tamaulipeca, the state's traditional leather jacket: suede embroidered with local plants and bone buttons, with a plate by Imperio de Metal.",
      "cs": "Vyrobila ho rodinná dílna Haeberli Piel Artesanía Tamaulipeca podle tradiční kožené bundy cuera tamaulipeca: semiš vyšitý místními rostlinami a kostěné knoflíky, štít od firmy Imperio de Metal.",
      "pl": "Wykonała go rodzinna pracownia Haeberli Piel Artesanía Tamaulipeca na wzór tradycyjnej skórzanej kurtki cuera tamaulipeca: zamsz wyszyty miejscową roślinnością i kościane guziki, płyta od Imperio de Metal.",
      "de": "Gefertigt von der Familienwerkstatt Haeberli Piel Artesanía Tamaulipeca nach der Cuera Tamaulipeca, der traditionellen Lederjacke des Bundesstaats: Wildleder mit Stickereien der heimischen Flora und Knöpfen aus Knochen, die Platte von Imperio de Metal."
    }
  },
  "Tamaulipas II": {
    "source": "https://wbcboxing.com/en/legacy-and-tradition-the-wbc-presents-the-september-16-commemorative-crown-jewels-plus-the-masterpiece-created-for-garcia-vs-benn/",
    "photo": "/img/special-belts/tamaulipas-ii.jpg",
    "story": {
      "en": "Again inspired by the cuera tamaulipeca, tailored by REYZA with metalwork by Imperio de Metal; the hand-engraved, 24-karat gold-plated plate shows a heart – the courage a true champion needs.",
      "cs": "Opět inspirovaný bundou cuera tamaulipeca, ušitý dílnou REYZA s kovovými prvky od Imperio de Metal. Ručně rytý štít pozlacený 24karátovým zlatem zobrazuje srdce – odvahu, kterou pravý šampion potřebuje.",
      "pl": "Ponownie inspirowany kurtką cuera tamaulipeca, uszyty przez REYZA z metalowymi elementami od Imperio de Metal. Ręcznie grawerowana płyta pozłacana 24-karatowym złotem przedstawia serce – odwagę, jakiej potrzebuje prawdziwy mistrz.",
      "de": "Erneut inspiriert von der Cuera Tamaulipeca, geschneidert von REYZA, Metallarbeiten von Imperio de Metal; die handgravierte, 24-karätig vergoldete Platte zeigt ein Herz – den Mut, den ein wahrer Champion braucht."
    }
  },
  "Xicotencatl": {
    "source": "https://wbcboxing.com/en/5-de-mayo-wbc-commemorative-belts-2/",
    "photo": "/img/special-belts/xicotencatl.jpg",
    "story": {
      "en": "Made by Imperio de Metal for the state of Tlaxcala: the plate reinterprets the Birdman mural of Cacaxtla, and the name honours Xicoténcatl, the young Tlaxcalan warrior who resisted Hernán Cortés.",
      "cs": "Vyrobila ho firma Imperio de Metal pro stát Tlaxcala: štít přetváří nástěnnou malbu Ptačího muže z Cacaxtly a jméno připomíná Xicoténcatla, mladého tlaxcalského válečníka, který vzdoroval Hernánu Cortésovi.",
      "pl": "Wykonała go firma Imperio de Metal dla stanu Tlaxcala: płyta nawiązuje do malowidła Człowieka-Ptaka z Cacaxtli, a nazwa upamiętnia Xicoténcatla, młodego wojownika z Tlaxcali, który sprzeciwił się Hernánowi Cortésowi.",
      "de": "Gefertigt von Imperio de Metal für den Bundesstaat Tlaxcala: Die Platte interpretiert das Vogelmensch-Wandbild von Cacaxtla neu, der Name ehrt Xicoténcatl, den jungen Krieger aus Tlaxcala, der sich Hernán Cortés widersetzte."
    }
  },
  "Nahui Huey Altepemeh": {
    "source": "https://wbcboxing.com/en/legacy-and-tradition-the-wbc-presents-the-september-16-commemorative-crown-jewels-plus-the-masterpiece-created-for-garcia-vs-benn/",
    "photo": "/img/special-belts/nahui-huey-altepemeh.jpg",
    "story": {
      "en": "A second tribute to Tlaxcala: paintings by Guadalupe Xicohténcatl on the leather and 70 pieces of talavera in yellow and pink with 10-karat gold accents by Jaqueline España.",
      "cs": "Druhá pocta Tlaxcale: malby Guadalupe Xicohténcatl na kůži a 70 kusů keramiky talavera ve žluté a růžové s detaily z 10karátového zlata od Jaqueline España.",
      "pl": "Drugi hołd dla Tlaxcali: malowidła Guadalupe Xicohténcatl na skórze i 70 elementów ceramiki talavera w żółci i różu z detalami z 10-karatowego złota autorstwa Jaqueline España.",
      "de": "Eine zweite Hommage an Tlaxcala: Malereien von Guadalupe Xicohténcatl auf dem Leder und 70 Talavera-Stücke in Gelb und Rosa mit Akzenten aus 10-karätigem Gold von Jaqueline España."
    }
  },
  "Tollan Tlatequi": {
    "source": "https://wbcboxing.com/en/wbc-unveils-tollan-tlatequi-commemorative-belt/",
    "photo": "/img/special-belts/tollan-tlatequi.jpg",
    "story": {
      "en": "Made by Imperio de Metal and inspired by Tollan-Xicocotitlan, the Toltec capital in today's Hidalgo, and its Atlantes of Tula: a solar disc at the centre, a shell-like texture on the strap like Toltec armour, and ornaments in pure silver from Hidalgo's mining tradition.",
      "cs": "Vyrobila ho firma Imperio de Metal podle Tollan-Xicocotitlanu, toltéckého hlavního města v dnešním Hidalgu, a jeho soch Atlantů z Tuly: uprostřed sluneční disk, na pásku textura mušlí jako na toltécké zbroji a ozdoby z čistého stříbra z hidalgské hornické tradice.",
      "pl": "Wykonała go firma Imperio de Metal na wzór Tollan-Xicocotitlan, stolicy Tolteków w dzisiejszym Hidalgo, i jej posągów Atlantów z Tuli: w środku dysk słoneczny, na pasku faktura muszli jak na toltekańskiej zbroi i ozdoby z czystego srebra z górniczej tradycji Hidalgo.",
      "de": "Gefertigt von Imperio de Metal, inspiriert von Tollan-Xicocotitlan, der Hauptstadt der Tolteken im heutigen Hidalgo, und ihren Atlanten von Tula: in der Mitte eine Sonnenscheibe, am Riemen eine Muscheltextur wie bei toltekischen Rüstungen und Ornamente aus reinem Silber aus Hidalgos Bergbautradition."
    }
  },
  "Tollan Topiltzin": {
    "source": "https://wbcboxing.com/en/legacy-and-tradition-the-wbc-presents-the-september-16-commemorative-crown-jewels-plus-the-masterpiece-created-for-garcia-vs-benn/",
    "photo": "/img/special-belts/tollan-topiltzin.jpg",
    "story": {
      "en": "By artisans from Hidalgo and named after the Toltec capital and its ruler Ce Ácatl Topiltzin Quetzalcóatl, “Our Noble Lord”. The central plate is carved from natural obsidian, with gold-plated reliefs of the jaguar and the eagle, sacred symbols of warrior strength.",
      "cs": "Vyrobili ho řemeslníci z Hidalga a jméno nese po toltéckém hlavním městě a jeho vládci Ce Ácatl Topiltzin Quetzalcóatlovi, „Našem urozeném pánovi“. Střední štít je vyřezaný z přírodního obsidiánu s pozlacenými reliéfy jaguára a orla, posvátných symbolů válečnické síly.",
      "pl": "Wykonali go rzemieślnicy z Hidalgo, a nazwa pochodzi od stolicy Tolteków i jej władcy Ce Ácatl Topiltzina Quetzalcóatla, „Naszego Szlachetnego Pana”. Centralna płyta jest wyrzeźbiona z naturalnego obsydianu, z pozłacanymi płaskorzeźbami jaguara i orła, świętych symboli siły wojownika.",
      "de": "Von Kunsthandwerkern aus Hidalgo, benannt nach der Hauptstadt der Tolteken und ihrem Herrscher Ce Ácatl Topiltzin Quetzalcóatl, „Unser edler Herr“. Die Mittelplatte ist aus natürlichem Obsidian geschnitzt, mit vergoldeten Reliefs von Jaguar und Adler, heiligen Symbolen der Kriegerkraft."
    }
  },
  "King of the Nile": {
    "source": "https://wbcboxing.com/en/world-boxing-council-unveils-the-king-of-the-nile-belt-for-historic-usyk-vs-verhoeven-wbc-heavyweight-world-championship/",
    "photo": "/img/special-belts/king-of-the-nile.jpg",
    "story": {
      "en": "Made by Imperio de Metal for the fight at the foot of the Pyramids of Giza, as a tribute to ancient Egypt: the winged solar disc of Ra, the Eye of Horus, the pharaoh's crossed crook and flail, sacred scarabs in 24-karat gold, lapis lazuli and the flags of the nations of Africa.",
      "cs": "Vyrobila ho firma Imperio de Metal pro zápas u paty pyramid v Gíze jako poctu starověkému Egyptu: okřídlený sluneční kotouč boha Ra, Horovo oko, zkřížená faraonova berla a důtky, posvátní skarabeové z 24karátového zlata, lapis lazuli a vlajky afrických států.",
      "pl": "Wykonała go firma Imperio de Metal na walkę u stóp piramid w Gizie jako hołd dla starożytnego Egiptu: skrzydlaty dysk słoneczny Ra, Oko Horusa, skrzyżowane berło i bicz faraona, święte skarabeusze z 24-karatowego złota, lapis lazuli i flagi państw Afryki.",
      "de": "Gefertigt von Imperio de Metal für den Kampf am Fuß der Pyramiden von Gizeh, als Hommage an das alte Ägypten: die geflügelte Sonnenscheibe des Ra, das Horusauge, Krummstab und Geißel des Pharaos, heilige Skarabäen aus 24-karätigem Gold, Lapislazuli und die Flaggen der Staaten Afrikas."
    }
  },
  "Health Care Hero": {
    "source": "https://wbcboxing.com/en/austins-health-care-hero-masterpiece-is-the-focal-point-of-spence-jr-vs-garcia-wbc-belt/",
    "photo": "/img/special-belts/health-care-hero.jpg",
    "story": {
      "en": "Its centre is a mural by Denver artist Austin Zucchini-Fowler, whose brothers are doctors and their wives nurses: a masked medic with angel wings wearing boxing gloves, honouring frontline workers in the Covid-19 pandemic.",
      "cs": "Uprostřed je malba umělce Austina Zucchini-Fowlera z Denveru, jehož bratři jsou lékaři a jejich manželky zdravotní sestry: zdravotník v roušce s andělskými křídly a boxerskými rukavicemi, pocta lidem v první linii pandemie covidu-19.",
      "pl": "W środku jest mural artysty Austina Zucchini-Fowlera z Denver, którego bracia są lekarzami, a ich żony pielęgniarkami: medyk w masce ze skrzydłami anioła i w rękawicach bokserskich, hołd dla pracowników pierwszej linii w pandemii COVID-19.",
      "de": "Im Zentrum steht ein Wandbild des Künstlers Austin Zucchini-Fowler aus Denver, dessen Brüder Ärzte und deren Frauen Krankenschwestern sind: eine maskierte Pflegekraft mit Engelsflügeln und Boxhandschuhen – eine Ehrung der Helfer an vorderster Front der Covid-19-Pandemie."
    }
  },
  "Celtic-Boricua": {
    "source": "https://wbcboxing.com/en/the-power-of-women-conquers-new-york/",
    "photo": "/img/special-belts/celtic-boricua.jpg",
    "story": {
      "en": "Made for the first women's main event at Madison Square Garden: Ireland's Katie Taylor against Puerto Rico's Amanda Serrano – hence Celtic and Boricua.",
      "cs": "Vznikl pro první ženský hlavní zápas v Madison Square Garden: Irka Katie Taylor proti Portoričance Amandě Serrano – odtud „keltský“ a „boricua“.",
      "pl": "Powstał na pierwszą kobiecą walkę wieczoru w Madison Square Garden: Irlandka Katie Taylor przeciw Portorykance Amandzie Serrano – stąd „celtycki” i „boricua”.",
      "de": "Gefertigt für den ersten Frauen-Hauptkampf im Madison Square Garden: die Irin Katie Taylor gegen die Puerto-Ricanerin Amanda Serrano – daher „keltisch“ und „Boricua“."
    }
  },
  "Ubuntu African Spirit": {
    "source": "https://wbcboxing.com/en/wbc-ubuntu-african-spirit-belt/",
    "photo": "/img/special-belts/ubuntu-african-spirit.jpg",
    "story": {
      "en": "Designed by Rwandan-born, Cape Town-based fashion designer Nyambo MasaMara. The honeycomb stands for the bond between past, present and future generations; black and gold for the blessings of Mother Africa.",
      "cs": "Navrhl ho módní návrhář Nyambo MasaMara, rodák ze Rwandy žijící v Kapském Městě. Plástev symbolizuje pouto mezi minulými, současnými a budoucími generacemi, černá a zlatá požehnání Matky Afriky.",
      "pl": "Zaprojektował go projektant mody Nyambo MasaMara, urodzony w Rwandzie i mieszkający w Kapsztadzie. Plaster miodu symbolizuje więź między pokoleniami przeszłymi, obecnymi i przyszłymi, a czerń i złoto błogosławieństwa Matki Afryki.",
      "de": "Entworfen vom in Ruanda geborenen Modedesigner Nyambo MasaMara aus Kapstadt. Die Bienenwabe steht für die Verbindung zwischen vergangenen, heutigen und künftigen Generationen, Schwarz und Gold für die Segnungen von Mutter Afrika."
    }
  },
  "Diriyah": {
    "source": "https://wbcboxing.com/en/wbc-special-belt-for-combat-jake-paul-vs-tommy-fury/",
    "photo": "/img/special-belts/diriyah.jpg",
    "story": {
      "en": "Created to mark “The Truth”, Jake Paul vs Tommy Fury at the Diriyah Arena in Saudi Arabia – an event the WBC credited with drawing thousands of new viewers to boxing.",
      "cs": "Vznikl k akci „The Truth“, zápasu Jake Paul vs. Tommy Fury v Diriyah Areně v Saúdské Arábii – podle WBC přivedla k boxu tisíce nových diváků.",
      "pl": "Powstał z okazji gali „The Truth”, walki Jake Paul – Tommy Fury w Diriyah Arena w Arabii Saudyjskiej, która według WBC przyciągnęła do boksu tysiące nowych widzów.",
      "de": "Geschaffen für „The Truth“, Jake Paul gegen Tommy Fury in der Diriyah Arena in Saudi-Arabien – ein Event, das laut WBC Tausende neue Zuschauer zum Boxen brachte."
    }
  },
  "Rumble in the Jungle": {
    "source": "https://wbcboxing.com/en/wbc-rumble-in-the-jungle-belt-for-usykfury2/",
    "photo": "/img/special-belts/rumble-in-the-jungle.jpg",
    "story": {
      "en": "For the Usyk–Fury rematch, 50 years after Ali beat Foreman in Kinshasa: the central medallion shows a map of Africa with Zaire in gold leaf among the flags of WBC member countries, with gold medallions of Ali and Foreman.",
      "cs": "Pro odvetu Usyk–Fury, 50 let poté, co Ali porazil Foremana v Kinshase: na středním medailonu je mapa Afriky se Zairem z plátkového zlata mezi vlajkami členských zemí WBC a zlaté medailony Aliho a Foremana.",
      "pl": "Na rewanż Usyk–Fury, 50 lat po tym, jak Ali pokonał Foremana w Kinszasie: na centralnym medalionie mapa Afryki z Zairem z płatków złota wśród flag krajów członkowskich WBC oraz złote medaliony Alego i Foremana.",
      "de": "Für den Rückkampf Usyk–Fury, 50 Jahre nachdem Ali Foreman in Kinshasa besiegte: Das zentrale Medaillon zeigt eine Afrikakarte mit Zaire in Blattgold zwischen den Flaggen der WBC-Mitgliedsländer, dazu goldene Medaillons von Ali und Foreman."
    }
  },
  "Gray in May": {
    "source": "https://wbcboxing.com/en/brain-cancer-awareness-month-gray-in-may-the-wbc-presents-commemorative-belt-to-honor-jesszilla/",
    "photo": "/img/special-belts/gray-in-may.jpg",
    "story": {
      "en": "Grey for Brain Cancer Awareness Month, in honour of the late Jesselyn “JessZilla” Silva, a three-time US national champion; it launched the WBC's “Gray in May” campaign.",
      "cs": "Šedý na počest měsíce boje proti rakovině mozku a zesnulé Jesselyn „JessZilly“ Silvy, trojnásobné mistryně USA. Zahájil kampaň WBC „Gray in May“.",
      "pl": "Szary dla uczczenia miesiąca świadomości raka mózgu i zmarłej Jesselyn „JessZilli” Silvy, trzykrotnej mistrzyni USA. Rozpoczął kampanię WBC „Gray in May”.",
      "de": "Grau zum Monat der Aufklärung über Hirntumoren, zu Ehren der verstorbenen Jesselyn „JessZilla“ Silva, dreifache US-Meisterin; er startete die WBC-Kampagne „Gray in May“."
    }
  },
  "Dia de Muertos": {
    "source": "https://wbcboxing.com/en/wbc-day-of-the-dead-belt-impact-in-boxing-events-across-mexico-and-the-united-states/",
    "photo": "/img/special-belts/dia-de-muertos.jpg",
    "story": {
      "en": "Designed by Francisco Salanueva, winner of the Talent Pitch “Flow of Designers” contest for emerging artists: a golden skull, a crown of marigolds, and purple and gold details for strength, transformation and glory.",
      "cs": "Navrhl ho Francisco Salanueva, vítěz soutěže mladých výtvarníků Talent Pitch „Flow of Designers“: zlatá lebka, koruna z aksamitníků a fialovozlaté detaily pro sílu, proměnu a slávu.",
      "pl": "Zaprojektował go Francisco Salanueva, zwycięzca konkursu młodych artystów Talent Pitch „Flow of Designers”: złota czaszka, korona z aksamitek i fioletowo-złote detale symbolizujące siłę, przemianę i chwałę.",
      "de": "Entworfen von Francisco Salanueva, Gewinner des Nachwuchswettbewerbs „Flow of Designers“ von Talent Pitch: ein goldener Schädel, eine Krone aus Studentenblumen und Details in Violett und Gold für Stärke, Wandlung und Ruhm."
    }
  },
  "Mental Health": {
    "source": "https://wbcboxing.com/en/a-duel-with-dual-significance-badou-jack-vs-noel-mikaelian-ii/",
    "photo": "/img/special-belts/mental-health.jpg",
    "story": {
      "en": "Created for the “Championing Mental Health” event: it honours inner strength and raises awareness of mental health in sport and society.",
      "cs": "Vznikl pro akci „Championing Mental Health“: oceňuje vnitřní sílu a upozorňuje na duševní zdraví ve sportu i ve společnosti.",
      "pl": "Powstał na galę „Championing Mental Health”: honoruje siłę wewnętrzną i zwraca uwagę na zdrowie psychiczne w sporcie i społeczeństwie.",
      "de": "Geschaffen für das Event „Championing Mental Health“: Er ehrt innere Stärke und schärft das Bewusstsein für psychische Gesundheit in Sport und Gesellschaft."
    }
  },
  "Independence": {
    "source": "https://wbcboxing.com/en/the-wbc-presents-the-historic-independence-belt-to-celebrate-250-years-of-the-united-states-in-a-grand-top-rank-event/",
    "photo": "/img/special-belts/independence.jpg",
    "story": {
      "en": "Celebrates 250 years of the United States on 4 July 2026 – in the WBC's words, the country that has produced more world champions and legendary title fights than any other.",
      "cs": "Oslavuje 250 let Spojených států 4. července 2026 – podle WBC země, která dala světu nejvíc mistrů světa a legendárních titulových zápasů.",
      "pl": "Upamiętnia 250-lecie Stanów Zjednoczonych 4 lipca 2026 roku – według WBC kraju, który dał światu najwięcej mistrzów świata i legendarnych walk o tytuł.",
      "de": "Feiert 250 Jahre Vereinigte Staaten am 4. Juli 2026 – laut WBC das Land mit den meisten Weltmeistern und legendären Titelkämpfen."
    }
  },
  "Metta Humanitarian": {
    "source": "https://wbcboxing.com/en/world-boxing-council-will-present-inaugural-wbc-metta-humanitarian-belt-in-thailand/",
    "photo": "/img/special-belts/metta-humanitarian.jpg",
    "story": {
      "en": "“Metta” is Thai for loving-kindness. The first belt of its kind, for Tyson Fury's fight in Pattaya, where he gave the proceeds of 1,500 VIP tickets to charity; decorated with the traditional Thai kanok pattern in gold.",
      "cs": "„Metta“ znamená thajsky laskavost a soucit. Vůbec první pás svého druhu, pro zápas Tysona Furyho v Pattaye, kde věnoval výtěžek z 1 500 VIP vstupenek na charitu. Zdobí ho tradiční thajský zlatý vzor kanok.",
      "pl": "„Metta” to po tajsku życzliwość i współczucie. Pierwszy pas tego rodzaju, na walkę Tysona Fury'ego w Pattayi, gdzie przekazał dochód z 1500 biletów VIP na cele charytatywne. Zdobi go tradycyjny tajski złoty wzór kanok.",
      "de": "„Metta“ ist Thai für liebende Güte. Der erste Gürtel seiner Art, für Tyson Furys Kampf in Pattaya, bei dem er die Einnahmen aus 1.500 VIP-Tickets spendete; verziert mit dem traditionellen thailändischen Kanok-Muster in Gold."
    }
  },
  "Queen of the Celts": {
    "source": "https://wbcboxing.com/en/wbc-to-honor-katie-taylor-with-the-queen-of-the-celts-belt-following-historic-croke-park-farewell/",
    "photo": "/img/special-belts/queen-of-the-celts.jpg",
    "story": {
      "en": "A one-of-a-kind belt for Katie Taylor's farewell fight at Croke Park in Dublin – the first professional boxing there since Muhammad Ali in 1972 – celebrating her career and legacy.",
      "cs": "Jedinečný pás pro rozlučkový zápas Katie Taylor na stadionu Croke Park v Dublinu – první profesionální box tam od Muhammada Aliho v roce 1972 – jako oslava její kariéry a odkazu.",
      "pl": "Jedyny w swoim rodzaju pas na pożegnalną walkę Katie Taylor na stadionie Croke Park w Dublinie – pierwszy zawodowy boks tam od Muhammada Alego w 1972 roku – dla uczczenia jej kariery i dziedzictwa.",
      "de": "Ein einzigartiger Gürtel für Katie Taylors Abschiedskampf im Croke Park in Dublin – das erste Profiboxen dort seit Muhammad Ali 1972 – zur Würdigung ihrer Karriere und ihres Vermächtnisses."
    }
  },
  "Super Bowl XX": {
    "source": "https://wbcboxing.com/en/the-chicago-bears-honored-by-the-wbc/",
    "photo": "/img/special-belts/super-bowl-xx.jpg",
    "story": {
      "en": "For the 40th anniversary of the 1985 Chicago Bears' Super Bowl XX win, presented at Soldier Field.",
      "cs": "K 40. výročí vítězství Chicago Bears v Super Bowlu XX z roku 1985, předaný na stadionu Soldier Field.",
      "pl": "Na 40. rocznicę zwycięstwa Chicago Bears w Super Bowl XX z 1985 roku, wręczony na stadionie Soldier Field.",
      "de": "Zum 40. Jahrestag des Super-Bowl-XX-Siegs der Chicago Bears von 1985, überreicht im Soldier Field."
    }
  },
  "Money": {
    "source": "https://en.wikipedia.org/wiki/Floyd_Mayweather_Jr._vs._Conor_McGregor",
    "photo": null,
    "story": {
      "en": "Made for Mayweather vs McGregor: Italian alligator leather, about 1.5 kg of 24-karat gold, 3,360 diamonds, 600 sapphires and 300 emeralds.",
      "cs": "Vyrobený pro zápas Mayweather vs. McGregor: italská aligátoří kůže, asi 1,5 kg 24karátového zlata, 3 360 diamantů, 600 safírů a 300 smaragdů.",
      "pl": "Wykonany na walkę Mayweather – McGregor: włoska skóra aligatora, około 1,5 kg 24-karatowego złota, 3360 diamentów, 600 szafirów i 300 szmaragdów.",
      "de": "Gefertigt für Mayweather gegen McGregor: italienisches Alligatorleder, rund 1,5 kg 24-karätiges Gold, 3.360 Diamanten, 600 Saphire und 300 Smaragde."
    }
  },
  "Emerald": {
    "source": "https://en.wikipedia.org/wiki/Floyd_Mayweather_Jr._vs._Manny_Pacquiao",
    "photo": null,
    "story": {
      "en": "For Mayweather vs Pacquiao: the WBC logo set with emeralds and portraits of Mayweather, Pacquiao, José Sulaimán and Muhammad Ali. Fans chose this green version over a black onyx one.",
      "cs": "Pro zápas Mayweather vs. Pacquiao: logo WBC osazené smaragdy a portréty Mayweathera, Pacquiaa, José Sulaimána a Muhammada Aliho. Fanoušci tuto zelenou verzi vybrali místo černé onyxové.",
      "pl": "Na walkę Mayweather – Pacquiao: logo WBC wysadzane szmaragdami oraz portrety Mayweathera, Pacquiao, José Sulaimána i Muhammada Alego. Kibice wybrali tę zieloną wersję zamiast czarnej z onyksu.",
      "de": "Für Mayweather gegen Pacquiao: das WBC-Logo mit Smaragden besetzt, dazu Porträts von Mayweather, Pacquiao, José Sulaimán und Muhammad Ali. Die Fans wählten diese grüne Version statt einer schwarzen aus Onyx."
    }
  },
  "Freedom 2021": {
    "source": "https://wbcboxing.com/en/wbc-unveils-the-2026-freedom-belt-unbroken-legacy-juneteenth-freedom-day/",
    "photo": "/img/special-belts/freedom-2021.jpg",
    "story": {
      "en": "The first WBC Freedom belt, made for Juneteenth, the day the end of slavery in the United States is celebrated. Jermall Charlo won it in Houston by beating Juan Macías Montiel on points, and the belt has returned every June since.",
      "cs": "První pás WBC Freedom, vyrobený k Juneteenth, dni oslav konce otroctví ve Spojených státech. V Houstonu ho získal Jermall Charlo výhrou na body nad Juanem Macíasem Montielem a od té doby se pás vrací každý červen.",
      "pl": "Pierwszy pas WBC Freedom, wykonany na Juneteenth, dzień świętowania końca niewolnictwa w Stanach Zjednoczonych. W Houston zdobył go Jermall Charlo, wygrywając na punkty z Juanem Macíasem Montielem, a pas wraca co roku w czerwcu.",
      "de": "Der erste WBC-Freedom-Gürtel, gemacht für Juneteenth, den Tag, an dem das Ende der Sklaverei in den USA gefeiert wird. Jermall Charlo gewann ihn in Houston mit einem Punktsieg über Juan Macías Montiel; seitdem kehrt der Gürtel jeden Juni zurück."
    }
  },
  "Union": {
    "source": "https://wbcboxing.com/en/union-belt-is-top-notch-in-england/",
    "photo": "/img/special-belts/union.jpg",
    "story": {
      "en": "Made for Tyson Fury against Dillian Whyte at Wembley, the first all-British heavyweight world title fight in decades, in front of about 94,000 fans. The white belt carries the Union Jack and British emblems; before the fight it toured London's landmarks. Fury won by knockout in round six.",
      "cs": "Vyrobený pro souboj Tysona Furyho s Dillianem Whytem ve Wembley, první čistě britský zápas o titul v těžké váze po desítkách let, před zhruba 94 000 diváky. Bílý pás nese britskou vlajku a britské symboly; před zápasem objížděl londýnské památky. Fury vyhrál KO v 6. kole.",
      "pl": "Wykonany na walkę Tysona Fury'ego z Dillianem Whyte'em na Wembley, pierwsze od dekad czysto brytyjskie starcie o mistrzostwo wagi ciężkiej, przy około 94 000 widzów. Biały pas zdobi flaga Wielkiej Brytanii i brytyjskie symbole; przed walką objeżdżał londyńskie zabytki. Fury wygrał przez nokaut w 6. rundzie.",
      "de": "Gemacht für Tyson Fury gegen Dillian Whyte im Wembley-Stadion, den ersten rein britischen Schwergewichts-WM-Kampf seit Jahrzehnten, vor rund 94.000 Fans. Der weiße Gürtel trägt den Union Jack und britische Symbole; vor dem Kampf tourte er durch Londons Wahrzeichen. Fury gewann durch K. o. in Runde sechs."
    }
  },
  "Elizabethan": {
    "source": "https://wbcboxing.com/wp-content/uploads/2022/Elizabeth_II_Belt.jpg",
    "photo": "/img/special-belts/elizabethan.jpg",
    "story": {
      "en": "A purple belt in honour of Queen Elizabeth II, who died a month before Claressa Shields fought Savannah Marshall at London's O2 Arena, on the first all-women card to headline there. Shields won on points and became undisputed middleweight champion again.",
      "cs": "Fialový pás na počest královny Alžběty II., která zemřela měsíc předtím, než se Claressa Shields utkala se Savannah Marshall v londýnské O2 Areně, na prvním čistě ženském galavečeru, který tam byl hlavní akcí. Shields vyhrála na body a znovu se stala absolutní šampionkou střední váhy.",
      "pl": "Fioletowy pas na cześć królowej Elżbiety II, która zmarła miesiąc przed walką Claressy Shields z Savannah Marshall w londyńskiej O2 Arenie, na pierwszej gali z samymi kobietami w roli gwiazd wieczoru. Shields wygrała na punkty i ponownie została niekwestionowaną mistrzynią wagi średniej.",
      "de": "Ein violetter Gürtel zu Ehren von Königin Elisabeth II., die einen Monat bevor Claressa Shields in Londons O2 Arena gegen Savannah Marshall boxte, gestorben war, beim ersten reinen Frauen-Kampfabend dort als Hauptkampf. Shields siegte nach Punkten und war wieder unumstrittene Mittelgewichtsweltmeisterin."
    }
  },
  "Freedom 2023": {
    "source": "https://wbcboxing.com/wp-content/uploads/2023/Juneteenth-2.jpg",
    "photo": "/img/special-belts/freedom-2023.jpg",
    "story": {
      "en": "The 2023 edition of the WBC Juneteenth Freedom belt, celebrating the end of slavery in the United States. It went to Floyd Mayweather after his exhibition with John Gotti III in Florida.",
      "cs": "Ročník 2023 pásu WBC Juneteenth Freedom, který oslavuje konec otroctví ve Spojených státech. Získal ho Floyd Mayweather po exhibici s Johnem Gottim III na Floridě.",
      "pl": "Edycja 2023 pasa WBC Juneteenth Freedom, upamiętniającego koniec niewolnictwa w Stanach Zjednoczonych. Otrzymał go Floyd Mayweather po pokazowej walce z Johnem Gottim III na Florydzie.",
      "de": "Die Ausgabe 2023 des WBC-Juneteenth-Freedom-Gürtels, der das Ende der Sklaverei in den USA feiert. Er ging nach dem Schaukampf gegen John Gotti III in Florida an Floyd Mayweather."
    }
  },
  "Freedom 2024": {
    "source": "https://wbcboxing.com/en/wbc-unveils-the-2026-freedom-belt-unbroken-legacy-juneteenth-freedom-day/",
    "photo": "/img/special-belts/freedom-2024.jpg",
    "story": {
      "en": "The 2024 Juneteenth Freedom belt was not won in a fight: in an emotional ceremony the WBC presented it to the Russell brothers in memory of their late father and trainer, Gary Russell Sr.",
      "cs": "Pás Juneteenth Freedom 2024 se nevybojoval v ringu: WBC ho v dojemném ceremoniálu předala bratrům Russellovým na památku jejich zesnulého otce a trenéra Garyho Russella st.",
      "pl": "Pas Juneteenth Freedom 2024 nie został wywalczony w ringu: podczas wzruszającej ceremonii WBC przekazała go braciom Russellom ku pamięci ich zmarłego ojca i trenera, Gary'ego Russella seniora.",
      "de": "Der Juneteenth-Freedom-Gürtel 2024 wurde nicht im Ring gewonnen: In einer bewegenden Zeremonie überreichte ihn der WBC den Russell-Brüdern im Gedenken an ihren verstorbenen Vater und Trainer Gary Russell Sr."
    }
  },
  "Undisputed I": {
    "source": "https://wbcboxing.com/wp-content/uploads/2026/09/undisputed-fury-usyk.jpg",
    "photo": "/img/special-belts/undisputed-i.jpg",
    "story": {
      "en": "Made for Oleksandr Usyk against Tyson Fury in Riyadh, the first fight for the undisputed heavyweight title in almost 25 years. The belt joins the colours of Ukraine and Great Britain. Usyk won a split decision and became the first undisputed heavyweight champion since Lennox Lewis.",
      "cs": "Vyrobený pro souboj Oleksandra Usyka s Tysonem Furym v Rijádu, první zápas o absolutní titul v těžké váze po téměř 25 letech. Pás spojuje barvy Ukrajiny a Velké Británie. Usyk vyhrál dělenými body a stal se prvním absolutním šampionem těžké váhy od Lennoxe Lewise.",
      "pl": "Wykonany na walkę Ołeksandra Usyka z Tysonem Furym w Rijadzie, pierwszą od prawie 25 lat walkę o niekwestionowane mistrzostwo wagi ciężkiej. Pas łączy barwy Ukrainy i Wielkiej Brytanii. Usyk wygrał niejednogłośnie na punkty i został pierwszym niekwestionowanym mistrzem wagi ciężkiej od czasów Lennoxa Lewisa.",
      "de": "Gemacht für Oleksandr Usyk gegen Tyson Fury in Riad, den ersten Kampf um die unumstrittene Schwergewichtskrone seit fast 25 Jahren. Der Gürtel verbindet die Farben der Ukraine und Großbritanniens. Usyk gewann nach geteilter Punktwertung und wurde der erste unumstrittene Schwergewichtsweltmeister seit Lennox Lewis."
    }
  },
  "Guerrero Azteca I": {
    "source": "https://wbcboxing.com/en/pitbull-cruz-presented-with-his-wbc-guerrero-azteca-belt/",
    "photo": "/img/special-belts/guerrero-azteca-i.jpg",
    "story": {
      "en": "The first “Aztec Warrior” belt, created for fights between Mexican boxers in honour of rivalries such as Morales–Barrera and Vázquez–Márquez. Isaac “Pitbull” Cruz won it by beating Ángel Fierro on points over ten rounds in Las Vegas.",
      "cs": "První pás „Aztécký válečník“, vytvořený pro zápasy mezi mexickými boxery na počest rivalit jako Morales–Barrera nebo Vázquez–Márquez. Isaac „Pitbull“ Cruz ho získal v Las Vegas výhrou na body nad Ángelem Fierrem po deseti kolech.",
      "pl": "Pierwszy pas „Aztecki Wojownik”, stworzony na walki meksykańskich bokserów ku czci rywalizacji takich jak Morales–Barrera czy Vázquez–Márquez. Isaac „Pitbull” Cruz zdobył go w Las Vegas, pokonując na punkty Ángela Fierro po dziesięciu rundach.",
      "de": "Der erste „Aztekenkrieger“-Gürtel, geschaffen für Kämpfe zwischen mexikanischen Boxern zu Ehren von Rivalitäten wie Morales–Barrera und Vázquez–Márquez. Isaac „Pitbull“ Cruz gewann ihn in Las Vegas mit einem Punktsieg über zehn Runden gegen Ángel Fierro."
    }
  },
  "Super Bowl LIX": {
    "source": "https://wbcboxing.com/en/sweet-wbc-and-wynn-resorts-celebrate-super-bowl-winner/",
    "photo": "/img/special-belts/super-bowl-lix.jpg",
    "story": {
      "en": "An American-football belt: the WBC and Wynn Resorts in Las Vegas made it for the winner of Super Bowl LIX. The Philadelphia Eagles beat the Kansas City Chiefs and stopped their bid for a third title in a row; champions Stephen Fulton and Caleb Plant handed the belts to the players.",
      "cs": "Pás pro americký fotbal: WBC a Wynn Resorts v Las Vegas ho vyrobily pro vítěze Super Bowlu LIX. Philadelphia Eagles porazili Kansas City Chiefs a zastavili jejich cestu za třetím titulem v řadě; hráčům pásy předali šampioni Stephen Fulton a Caleb Plant.",
      "pl": "Pas dla futbolu amerykańskiego: WBC i Wynn Resorts w Las Vegas przygotowały go dla zwycięzcy Super Bowl LIX. Philadelphia Eagles pokonali Kansas City Chiefs, przerywając ich marsz po trzeci tytuł z rzędu; pasy wręczyli zawodnikom mistrzowie Stephen Fulton i Caleb Plant.",
      "de": "Ein Football-Gürtel: Der WBC und Wynn Resorts in Las Vegas ließen ihn für den Sieger des Super Bowl LIX fertigen. Die Philadelphia Eagles schlugen die Kansas City Chiefs und stoppten deren Jagd auf den dritten Titel in Folge; die Weltmeister Stephen Fulton und Caleb Plant überreichten die Gürtel."
    }
  },
  "Undisputed II": {
    "source": "https://wbcboxing.com/wp-content/uploads/beterbiev-bivol-2-belt.jpg",
    "photo": "/img/special-belts/undisputed-ii.jpg",
    "story": {
      "en": "Made for the rematch of Artur Beterbiev and Dmitry Bivol in Riyadh with all four light-heavyweight belts at stake; the strap carries both fighters' names and portraits. Bivol avenged his only loss on points and became undisputed champion.",
      "cs": "Vyrobený pro odvetu Artura Beterbieva s Dmitrijem Bivolem v Rijádu, kde šly do hry všechny čtyři pásy polotěžké váhy; řemen nese jména a portréty obou boxerů. Bivol na body oplatil svou jedinou porážku a stal se absolutním šampionem.",
      "pl": "Wykonany na rewanż Artura Beterbijewa z Dmitrijem Biwołem w Rijadzie, w którym stawką były wszystkie cztery pasy wagi półciężkiej; na pasie widnieją nazwiska i portrety obu pięściarzy. Biwoł zrewanżował się na punkty za jedyną porażkę i został niekwestionowanym mistrzem.",
      "de": "Gemacht für das Rückkampf-Duell von Artur Beterbiew und Dmitri Biwol in Riad, bei dem alle vier Halbschwergewichtsgürtel auf dem Spiel standen; das Band trägt Namen und Porträts beider Boxer. Biwol revanchierte sich nach Punkten für seine einzige Niederlage und wurde unumstrittener Weltmeister."
    }
  },
  "Homecoming": {
    "source": "https://wbcboxing.com/en/nicolson-vs-brown-only-one-can-wear-the-tiarra/",
    "photo": "/img/special-belts/homecoming.jpg",
    "story": {
      "en": "A red belt with Australian dot-art patterns for Skye Nicolson's first title defence at home, in Sydney, against American Tiara Brown. Brown spoiled the homecoming: she won on points and took the WBC featherweight title.",
      "cs": "Červený pás s australskými tečkovanými motivy pro první domácí obhajobu Skye Nicolson v Sydney proti Američance Tiaře Brown. Brown jí návrat domů pokazila: vyhrála na body a vzala si titul WBC v pérové váze.",
      "pl": "Czerwony pas z australijskimi wzorami kropkowymi na pierwszą obronę tytułu Skye Nicolson u siebie, w Sydney, przeciwko Amerykance Tiarze Brown. Brown zepsuła jej powrót do domu: wygrała na punkty i odebrała tytuł WBC w wadze piórkowej.",
      "de": "Ein roter Gürtel mit australischer Punktkunst für Skye Nicolsons erste Titelverteidigung in der Heimat, in Sydney, gegen die US-Amerikanerin Tiara Brown. Brown verdarb die Heimkehr: Sie gewann nach Punkten und holte den WBC-Federgewichtstitel."
    }
  },
  "Freedom 2025": {
    "source": "https://wbcboxing.com/en/juneteenth-belt-franchon-crews-dezurn-vs-citlali-ortiz/",
    "photo": "/img/special-belts/freedom-2025.jpg",
    "story": {
      "en": "The 2025 Juneteenth Freedom belt, painted in bold colours. Franchón Crews-Dezurn won it by beating Citlali Ortiz on points on the Hall of Fame Fight Night in upstate New York.",
      "cs": "Pás Juneteenth Freedom 2025 v pestrých barvách. Franchón Crews-Dezurn ho získala výhrou na body nad Citlali Ortiz na galavečeru Hall of Fame Fight Night ve státě New York.",
      "pl": "Pas Juneteenth Freedom 2025 w żywych kolorach. Franchón Crews-Dezurn zdobyła go, wygrywając na punkty z Citlali Ortiz na gali Hall of Fame Fight Night w stanie Nowy Jork.",
      "de": "Der Juneteenth-Freedom-Gürtel 2025 in kräftigen Farben. Franchón Crews-Dezurn gewann ihn mit einem Punktsieg über Citlali Ortiz bei der Hall of Fame Fight Night im Bundesstaat New York."
    }
  },
  "Africa": {
    "source": "https://wbcboxing.com/en/the-year-of-africa-tabiti-knocks-out-dickson-in-a-striking-strident-performance/",
    "photo": "/img/special-belts/africa.jpg",
    "story": {
      "en": "Part of the WBC's “Year of Africa”. Nigerian-born Andrew Tabiti won it at the Bukom Arena in Accra, Ghana, knocking down local hero Jacob Dickson three times and stopping him in round four.",
      "cs": "Součást „Roku Afriky“ WBC. V Bukom Areně v ghanské Akkře ho získal Andrew Tabiti, rodák z Nigérie, který domácího Jacoba Dicksona třikrát poslal k zemi a ve 4. kole ukončil zápas.",
      "pl": "Część „Roku Afryki” WBC. W Bukom Arenie w Akrze w Ghanie zdobył go urodzony w Nigerii Andrew Tabiti, który trzykrotnie posłał na deski miejscowego Jacoba Dicksona i zakończył walkę w 4. rundzie.",
      "de": "Teil des „Jahres Afrikas“ des WBC. Der gebürtige Nigerianer Andrew Tabiti gewann ihn in der Bukom Arena in Accra (Ghana): Er schickte Lokalmatador Jacob Dickson dreimal zu Boden und beendete den Kampf in Runde vier."
    }
  },
  "Guerrero Azteca II": {
    "source": "https://wbcboxing.com/wp-content/uploads/guerrero-azteca-fundora-and-manny.jpg",
    "photo": "/img/special-belts/guerrero-azteca-ii.jpg",
    "story": {
      "en": "The second “Aztec Warrior” belt, from the night Mario Barrios and Manny Pacquiao fought to a draw at the MGM Grand in Las Vegas. The WBC presented it to Pacquiao and to Sebastian Fundora, who won on the same card.",
      "cs": "Druhý pás „Aztécký válečník“, z večera, kdy Mario Barrios a Manny Pacquiao remizovali v MGM Grand v Las Vegas. WBC ho předala Pacquiaovi a Sebastianu Fundorovi, který na stejném galavečeru vyhrál.",
      "pl": "Drugi pas „Aztecki Wojownik”, z wieczoru, gdy Mario Barrios i Manny Pacquiao zremisowali w MGM Grand w Las Vegas. WBC przekazała go Pacquiao oraz Sebastianowi Fundorze, który wygrał na tej samej gali.",
      "de": "Der zweite „Aztekenkrieger“-Gürtel, aus der Nacht, in der Mario Barrios und Manny Pacquiao im MGM Grand in Las Vegas unentschieden boxten. Der WBC überreichte ihn Pacquiao und Sebastian Fundora, der am selben Abend gewann."
    }
  },
  "Reynosa Tamaulipas": {
    "source": "https://wbcboxing.com/en/seventh-heaven-for-alacran-in-reynosa/",
    "photo": "/img/special-belts/reynosa-tamaulipas.jpg",
    "story": {
      "en": "A green belt honouring the boxing city of Reynosa in Tamaulipas, Mexico. Miguel “Alacrán” Berchelt won it in his comeback fight: Venezuelan Edixon Pérez stayed on his stool after round seven. The mayor and WBC president Mauricio Sulaimán put it on him.",
      "cs": "Zelený pás na počest boxerského města Reynosa v mexickém Tamaulipasu. Miguel „Alacrán“ Berchelt ho získal v zápase po návratu: Venezuelan Edixon Pérez po 7. kole zůstal sedět v rohu. Pás mu předali starosta a prezident WBC Mauricio Sulaimán.",
      "pl": "Zielony pas na cześć bokserskiego miasta Reynosa w meksykańskim stanie Tamaulipas. Miguel „Alacrán” Berchelt zdobył go w walce po powrocie: Wenezuelczyk Edixon Pérez nie wyszedł z narożnika po 7. rundzie. Pas wręczyli mu burmistrz i prezydent WBC Mauricio Sulaimán.",
      "de": "Ein grüner Gürtel zu Ehren der Boxstadt Reynosa im mexikanischen Tamaulipas. Miguel „Alacrán“ Berchelt gewann ihn bei seinem Comeback: Der Venezolaner Edixon Pérez blieb nach Runde sieben in seiner Ecke sitzen. Bürgermeister und WBC-Präsident Mauricio Sulaimán legten ihm den Gürtel um."
    }
  },
  "Samurai": {
    "source": "https://wbcboxing.com/en/november-2025-wbc-activity/",
    "photo": "/img/special-belts/samurai.jpg",
    "story": {
      "en": "A one-off belt named “Samurai”, made for Takuma Inoue's WBC bantamweight title fight in Tokyo; he won and kept it as a souvenir of the night.",
      "cs": "Jednorázový pás s názvem „Samuraj“, vyrobený pro zápas Takumy Inoueho o titul WBC v bantamové váze v Tokiu; Inoue vyhrál a pás si nechal na památku večera.",
      "pl": "Jednorazowy pas o nazwie „Samuraj”, wykonany na walkę Takumy Inoue o tytuł WBC w wadze koguciej w Tokio; Inoue wygrał i zachował pas na pamiątkę tego wieczoru.",
      "de": "Ein einmaliger Gürtel namens „Samurai“, gemacht für Takuma Inoues Kampf um den WBC-Titel im Bantamgewicht in Tokio; Inoue gewann und behielt ihn als Andenken an den Abend."
    }
  },
  "Freedom 2026": {
    "source": "https://wbcboxing.com/en/wbc-unveils-the-2026-freedom-belt-unbroken-legacy-juneteenth-freedom-day/",
    "photo": "/img/special-belts/freedom-2026.jpg",
    "story": {
      "en": "“Unbroken Legacy – Juneteenth Freedom Day”: the 2026 Freedom belt, its centre ringed with the flags of the world around a raised fist. It was made for unbeaten Tiara Brown against Hannah Rapp in Orlando, Florida, as a tribute to freedom and the end of slavery in the United States.",
      "cs": "„Unbroken Legacy – Juneteenth Freedom Day“: pás Freedom 2026, jehož střed obklopují vlajky celého světa kolem zdvižené pěsti. Vznikl pro souboj neporažené Tiary Brown s Hannah Rapp v Orlandu na Floridě jako pocta svobodě a konci otroctví ve Spojených státech.",
      "pl": "„Unbroken Legacy – Juneteenth Freedom Day”: pas Freedom 2026, którego środek otaczają flagi całego świata wokół uniesionej pięści. Powstał na walkę niepokonanej Tiary Brown z Hannah Rapp w Orlando na Florydzie jako hołd dla wolności i końca niewolnictwa w Stanach Zjednoczonych.",
      "de": "„Unbroken Legacy – Juneteenth Freedom Day“: der Freedom-Gürtel 2026, dessen Mitte die Flaggen der Welt um eine erhobene Faust zeigt. Er entstand für die ungeschlagene Tiara Brown gegen Hannah Rapp in Orlando (Florida), als Hommage an die Freiheit und das Ende der Sklaverei in den USA."
    }
  },
  "Frontline Battle": {
    "source": "https://wbcboxing.com/wp-content/uploads/2020/TysonJones-1.jpg",
    "photo": "/img/special-belts/frontline-battle.jpg",
    "story": {
      "en": "Made for the exhibition between Mike Tyson and Roy Jones Jr. in Los Angeles in the middle of the COVID-19 pandemic, dedicated to the doctors, nurses and other frontline workers. The WBC's judges scored it a draw and both legends took a belt home.",
      "cs": "Vyrobený pro exhibici Mika Tysona s Royem Jonesem ml. v Los Angeles uprostřed pandemie covidu-19, věnovaný lékařům, sestrám a dalším pracovníkům v první linii. Rozhodčí WBC ji vyhodnotili jako remízu a oba velikáni si odnesli pás.",
      "pl": "Wykonany na pokazową walkę Mike'a Tysona z Royem Jonesem juniorem w Los Angeles w środku pandemii COVID-19, zadedykowany lekarzom, pielęgniarkom i innym pracownikom pierwszej linii. Sędziowie WBC orzekli remis i obaj mistrzowie dostali pas.",
      "de": "Gemacht für den Schaukampf zwischen Mike Tyson und Roy Jones Jr. in Los Angeles mitten in der Corona-Pandemie, gewidmet Ärzten, Pflegekräften und allen an vorderster Front. Die WBC-Punktrichter werteten unentschieden, und beide Legenden nahmen einen Gürtel mit nach Hause."
    }
  }
};
