/* Christmas Quiz Quest: languages (English, Spanish, Dutch, German).
   Every phone picks its own language. Game state is stored in English; each phone translates what it shows. */
(function(){
const NAMES = {en:'English', es:'Español', nl:'Nederlands', de:'Deutsch'};
const ORDER = ['en', 'es', 'nl', 'de'];
const ls = { get(k){ try { return localStorage.getItem(k); } catch { return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch {} } };
let lang = ls.get('rq-lang');
if (!NAMES[lang]) { const n = (navigator.language || 'en').slice(0, 2).toLowerCase(); lang = NAMES[n] ? n : 'en'; }

/* [english, spanish, dutch, german] */
const ROWS = [
["Send friends the invite link, or let them open this page and enter the code.", "Envía el enlace de invitación a tus amigos, o que abran esta página y escriban el código.", "Stuur vrienden de uitnodigingslink, of laat ze deze pagina openen en de code invoeren.", "Schick Freunden den Einladungslink, oder lass sie diese Seite öffnen und den Code eingeben."],
["Share invite link", "Compartir enlace de invitación", "Uitnodigingslink delen", "Einladungslink teilen"],
["Link copied", "Enlace copiado", "Link gekopieerd", "Link kopiert"],
["You are the host: keep this page open and your screen on during the game.", "Eres el anfitrión: mantén esta página abierta y la pantalla encendida durante la partida.", "Jij bent de host: houd deze pagina open en je scherm aan tijdens het spel.", "Du bist der Gastgeber: Lass diese Seite offen und den Bildschirm während des Spiels an."],
["Connection to the host lost. Reconnecting…", "Se perdió la conexión con el anfitrión. Reconectando…", "Verbinding met de host verbroken. Opnieuw verbinden…", "Verbindung zum Gastgeber verloren. Neuer Versuch…"],
["Waiting for the host's phone…", "Esperando al teléfono del anfitrión…", "Wachten op de telefoon van de host…", "Warten auf das Handy des Gastgebers…"],
["Could not connect. Try the same Wi-Fi on all phones.", "No se pudo conectar. Probad con la misma wifi en todos los teléfonos.", "Kon geen verbinding maken. Probeer op alle telefoons dezelfde wifi.", "Keine Verbindung. Versucht es mit demselben WLAN auf allen Handys."],
["Could not reach the matchmaking service. Trying again…", "No se pudo contactar con el servicio de conexión. Reintentando…", "Kon de verbindingsdienst niet bereiken. Nieuwe poging…", "Verbindungsdienst nicht erreichbar. Neuer Versuch…"],
["Could not reach the matchmaking service. Check your internet connection.", "No se pudo contactar con el servicio de conexión. Comprueba tu conexión a internet.", "Kon de verbindingsdienst niet bereiken. Controleer je internetverbinding.", "Verbindungsdienst nicht erreichbar. Prüfe deine Internetverbindung."],
["Online play is not available in this browser. You can still play on one phone below.", "El juego en línea no está disponible en este navegador. Aún puedes jugar en un solo teléfono.", "Online spelen werkt niet in deze browser. Je kunt nog wel op één telefoon spelen.", "Online-Spiel ist in diesem Browser nicht verfügbar. Ihr könnt aber auf einem Handy spielen."],
// ---- home
['A winter trivia race across a snowy fantasy realm for 3 to 6 heroes', 'Una carrera invernal de preguntas por un nevado reino de fantasía para 3 a 6 héroes', 'Een winterse quizrace door een besneeuwd fantasierijk voor 3 tot 6 helden', 'Ein winterliches Quiz-Rennen durch ein verschneites Fantasiereich für 3 bis 6 Helden'],
['Online play needs you to be signed in to Claude. You can still play on one phone below.', 'Para jugar en línea debes iniciar sesión en Claude. Aun así puedes jugar en un solo móvil abajo.', 'Online spelen kan alleen als je bent ingelogd bij Claude. Hieronder kun je nog steeds op één telefoon spelen.', 'Für Online-Spiele musst du bei Claude angemeldet sein. Unten kannst du trotzdem auf einem Handy spielen.'],
['Connecting…', 'Conectando…', 'Verbinden…', 'Verbinde…'],
['Create an online game', 'Crear una partida en línea', 'Online spel maken', 'Online-Spiel erstellen'],
['Join game', 'Unirse', 'Meedoen', 'Beitreten'],
['Pass and play on one phone', 'Pasar y jugar en un móvil', 'Doorgeven en spelen op één telefoon', 'Weitergeben und spielen auf einem Handy'],
['How to play', 'Cómo jugar', 'Zo speel je', 'Spielanleitung'],
['Each player opens this page on their own phone. One creates the game and shares the 4-letter code.', 'Cada jugador abre esta página en su móvil. Uno crea la partida y comparte el código de 4 letras.', 'Elke speler opent deze pagina op de eigen telefoon. Eén speler maakt het spel en deelt de code van 4 letters.', 'Jeder Spieler öffnet diese Seite auf seinem Handy. Einer erstellt das Spiel und teilt den 4-stelligen Buchstabencode.'],
['CODE', 'CÓDIGO', 'CODE', 'CODE'],
['Game code', 'Código de partida', 'Spelcode', 'Spielcode'],
['Menu', 'Menú', 'Menu', 'Menü'],
['Music on or off', 'Música activada o desactivada', 'Muziek aan of uit', 'Musik an oder aus'],
['Language', 'Idioma', 'Taal', 'Sprache'],
['Drag to look around · pinch to zoom · tap a square', 'Arrastra para mirar · pellizca para acercar · toca una casilla', 'Sleep om rond te kijken · knijp om te zoomen · tik op een vakje', 'Ziehen zum Umsehen · zum Zoomen zusammenziehen · Feld antippen'],
['Loading the realm…', 'Cargando el reino…', 'Het rijk laden…', 'Das Reich wird geladen…'],
['Opening the gates…', 'Abriendo las puertas…', 'De poorten openen…', 'Die Tore öffnen sich…'],
['Still connecting… check your connection.', 'Aún conectando… revisa tu conexión.', 'Nog aan het verbinden… controleer je verbinding.', 'Verbinde noch… prüfe deine Verbindung.'],
['Back to start', 'Volver al inicio', 'Terug naar start', 'Zurück zum Start'],
['Back', 'Atrás', 'Terug', 'Zurück'],
// ---- settings
['Length of the quest', 'Duración de la aventura', 'Lengte van de queeste', 'Länge des Abenteuers'],
['Short', 'Corta', 'Kort', 'Kurz'],
['Standard', 'Estándar', 'Standaard', 'Standard'],
['Epic', 'Épica', 'Episch', 'Episch'],
['Time to answer', 'Tiempo para responder', 'Tijd om te antwoorden', 'Zeit zum Antworten'],
['Quick', 'Rápido', 'Snel', 'Schnell'],
['Normal', 'Normal', 'Normaal', 'Normal'],
['Relaxed', 'Tranquilo', 'Rustig', 'Entspannt'],
// ---- create / join
['Create a game', 'Crear una partida', 'Een spel maken', 'Spiel erstellen'],
['Your name', 'Tu nombre', 'Jouw naam', 'Dein Name'],
['Name', 'Nombre', 'Naam', 'Name'],
['e.g. Aria', 'p. ej. Aria', 'bijv. Aria', 'z. B. Aria'],
['e.g. Sofia', 'p. ej. Sofía', 'bijv. Sofie', 'z. B. Sofia'],
['Create game', 'Crear partida', 'Spel maken', 'Spiel erstellen'],
['Join a game', 'Unirse a una partida', 'Meedoen met een spel', 'Einem Spiel beitreten'],
['Join', 'Unirse', 'Meedoen', 'Beitreten'],
// ---- lobby
['Leave', 'Salir', 'Verlaten', 'Verlassen'],
['Friends open this same page, tap Join game and enter the code.', 'Tus amigos abren esta misma página, tocan Unirse e introducen el código.', 'Vrienden openen deze pagina, tikken op Meedoen en voeren de code in.', 'Freunde öffnen diese Seite, tippen auf Beitreten und geben den Code ein.'],
['Copy code', 'Copiar código', 'Code kopiëren', 'Code kopieren'],
['Host', 'Anfitrión', 'Host', 'Gastgeber'],
['choosing a hero…', 'eligiendo héroe…', 'kiest een held…', 'wählt einen Helden…'],
['Waiting for players…', 'Esperando jugadores…', 'Wachten op spelers…', 'Warte auf Spieler…'],
['Choose your hero', 'Elige tu héroe', 'Kies je held', 'Wähle deinen Helden'],
['This party is full (6 heroes).', 'Este grupo está completo (6 héroes).', 'Dit gezelschap is vol (6 helden).', 'Diese Gruppe ist voll (6 Helden).'],
['Join this party', 'Unirse a este grupo', 'Doe mee met dit gezelschap', 'Dieser Gruppe beitreten'],
['Start the quest', 'Comenzar la aventura', 'Start de queeste', 'Abenteuer starten'],
['Everyone is ready.', 'Todos están listos.', 'Iedereen is klaar.', 'Alle sind bereit.'],
['Needs 3 to 6 players, each with a hero.', 'Se necesitan de 3 a 6 jugadores, cada uno con un héroe.', 'Er zijn 3 tot 6 spelers nodig, elk met een held.', 'Es braucht 3 bis 6 Spieler, jeder mit einem Helden.'],
['Waiting for the host to start the quest…', 'Esperando a que el anfitrión comience la aventura…', 'Wachten tot de host de queeste start…', 'Warte, bis der Gastgeber das Abenteuer startet…'],
['Tap a hero below to see them here', 'Toca un héroe abajo para verlo aquí', 'Tik hieronder op een held om hem hier te zien', 'Tippe unten auf einen Helden, um ihn hier zu sehen'],
// ---- pass and play
['Pass and play', 'Pasar y jugar', 'Doorgeven en spelen', 'Weitergeben und spielen'],
['Everyone shares this phone and passes it on after each turn.', 'Todos comparten este móvil y se lo pasan después de cada turno.', 'Iedereen deelt deze telefoon en geeft hem na elke beurt door.', 'Alle teilen sich dieses Handy und geben es nach jedem Zug weiter.'],
['Number of players', 'Número de jugadores', 'Aantal spelers', 'Anzahl der Spieler'],
['Choose heroes', 'Elegir héroes', 'Helden kiezen', 'Helden wählen'],
['Next player', 'Siguiente jugador', 'Volgende speler', 'Nächster Spieler'],
['Your language', 'Tu idioma', 'Jouw taal', 'Deine Sprache'],
// ---- game panel
['Roll', 'Tirar', 'Gooien', 'Würfeln'],
['Your turn', 'Tu turno', 'Jouw beurt', 'Du bist dran'],
['Crossroads! Which way?', '¡Encrucijada! ¿Qué camino?', 'Kruispunt! Welke kant op?', 'Kreuzung! Welcher Weg?'],
['Main road', 'Camino principal', 'Hoofdweg', 'Hauptstraße'],
['any difficulty', 'cualquier dificultad', 'elke moeilijkheid', 'jede Schwierigkeit'],
['Pick a number first', 'Elige primero un número', 'Kies eerst een getal', 'Wähle zuerst eine Zahl'],
['Pick a rival first', 'Elige primero a un rival', 'Kies eerst een rivaal', 'Wähle zuerst einen Rivalen'],
['Pick a realm, then a difficulty', 'Elige un reino y luego una dificultad', 'Kies een rijk en dan een moeilijkheid', 'Wähle ein Reich, dann eine Schwierigkeit'],
['Choose your difficulty', 'Elige tu dificultad', 'Kies je moeilijkheid', 'Wähle deine Schwierigkeit'],
['Easy', 'Fácil', 'Makkelijk', 'Leicht'],
['Medium', 'Media', 'Gemiddeld', 'Mittel'],
['Hard', 'Difícil', 'Moeilijk', 'Schwer'],
['point', 'punto', 'punt', 'Punkt'],
['points', 'puntos', 'punten', 'Punkte'],
['Shortcut square: only Hard questions here.', 'Casilla de atajo: aquí solo hay preguntas difíciles.', 'Sluiproute-vakje: hier alleen moeilijke vragen.', 'Abkürzungsfeld: hier gibt es nur schwere Fragen.'],
['The Tavern', 'La taberna', 'De herberg', 'Die Taverne'],
['The Frostspire Gate', 'La puerta de Frostspire', 'De poort van Frostspire', 'Das Tor von Frostspire'],
['One last question to enter the castle. Choose any realm.', 'Una última pregunta para entrar al castillo. Elige cualquier reino.', 'Nog één laatste vraag om het kasteel binnen te gaan. Kies een rijk.', 'Noch eine letzte Frage, um die Burg zu betreten. Wähle ein beliebiges Reich.'],
['A shimmering portal', 'Un portal reluciente', 'Een glinsterend portaal', 'Ein schimmerndes Portal'],
['Answer correctly to warp 3 squares ahead.', 'Responde bien para saltar 3 casillas adelante.', 'Antwoord goed om 3 vakjes vooruit te springen.', 'Antworte richtig und springe 3 Felder vor.'],
['Loading question…', 'Cargando pregunta…', 'Vraag laden…', 'Frage wird geladen…'],
["Time's up", 'Se acabó el tiempo', 'De tijd is om', 'Die Zeit ist um'],
['Wrong answer', 'Respuesta incorrecta', 'Fout antwoord', 'Falsche Antwort'],
['Treasure!', '¡Tesoro!', 'Schat!', 'Schatz!'],
['A chest full of gold: +1 point.', 'Un cofre lleno de oro: +1 punto.', 'Een kist vol goud: +1 punt.', 'Eine Truhe voller Gold: +1 Punkt.'],
['Storm!', '¡Tormenta!', 'Storm!', 'Sturm!'],
['Fortune card', 'Carta de fortuna', 'Fortuinkaart', 'Glückskarte'],
['Continue', 'Continuar', 'Doorgaan', 'Weiter'],
['Stone Wall!', '¡Muro de piedra!', 'Stenen muur!', 'Steinwall!'],
// ---- menu & misc
['Music: on', 'Música: sí', 'Muziek: aan', 'Musik: an'],
['Music: off', 'Música: no', 'Muziek: uit', 'Musik: aus'],
['Sounds: on', 'Sonidos: sí', 'Geluiden: aan', 'Töne: an'],
['Sounds: off', 'Sonidos: no', 'Geluiden: uit', 'Töne: aus'],
['Music and sounds on', 'Música y sonidos activados', 'Muziek en geluiden aan', 'Musik und Töne an'],
['Music and sounds off', 'Música y sonidos desactivados', 'Muziek en geluiden uit', 'Musik und Töne aus'],
['Copy game code', 'Copiar código de partida', 'Spelcode kopiëren', 'Spielcode kopieren'],
['Leave to start screen', 'Salir al inicio', 'Naar het startscherm', 'Zurück zum Startbildschirm'],
['Back to the game', 'Volver a la partida', 'Terug naar het spel', 'Zurück zum Spiel'],
['Switched phones? Take back your seat:', '¿Cambiaste de móvil? Recupera tu lugar:', 'Van telefoon gewisseld? Pak je plek terug:', 'Handy gewechselt? Hol dir deinen Platz zurück:'],
['Code copied', 'Código copiado', 'Code gekopieerd', 'Code kopiert'],
['Enter your name', 'Escribe tu nombre', 'Vul je naam in', 'Gib deinen Namen ein'],
['Enter the 4-letter code', 'Escribe el código de 4 letras', 'Vul de code van 4 letters in', 'Gib den 4-stelligen Buchstabencode ein'],
['That game no longer exists', 'Esa partida ya no existe', 'Dat spel bestaat niet meer', 'Dieses Spiel existiert nicht mehr'],
['Connection problem', 'Problema de conexión', 'Verbindingsprobleem', 'Verbindungsproblem'],
['Could not load questions', 'No se pudieron cargar las preguntas', 'Kon de vragen niet laden', 'Fragen konnten nicht geladen werden'],
['Play again', 'Jugar de nuevo', 'Opnieuw spelen', 'Nochmal spielen'],
['New game', 'Nueva partida', 'Nieuw spel', 'Neues Spiel'],
['Continue', 'Continuar', 'Doorgaan', 'Weiter'],
// ---- categories
['Sports', 'Deportes', 'Sport', 'Sport'],
['Entertainment', 'Entretenimiento', 'Entertainment', 'Unterhaltung'],
['History', 'Historia', 'Geschiedenis', 'Geschichte'],
['Culture', 'Cultura', 'Cultuur', 'Kultur'],
['Politics', 'Política', 'Politiek', 'Politik'],
['Economics', 'Economía', 'Economie', 'Wirtschaft'],
['Science & Tech', 'Ciencia y tecnología', 'Wetenschap & techniek', 'Wissenschaft & Technik'],
['Geography', 'Geografía', 'Aardrijkskunde', 'Geografie'],
// ---- special squares
['Treasure', 'Tesoro', 'Schat', 'Schatz'],
['Storm', 'Tormenta', 'Storm', 'Sturm'],
['Fortune', 'Fortuna', 'Fortuin', 'Glück'],
['Portal', 'Portal', 'Portaal', 'Portal'],
['Tavern', 'Taberna', 'Herberg', 'Taverne'],
['Start', 'Salida', 'Start', 'Start'],
['Frostspire Gate', 'Puerta de Frostspire', 'Poort van Frostspire', 'Tor von Frostspire'],
['Free gold: +1 point, no question.', 'Oro gratis: +1 punto, sin pregunta.', 'Gratis goud: +1 punt, geen vraag.', 'Gratis Gold: +1 Punkt, keine Frage.'],
['A storm blows you back 2 squares.', 'Una tormenta te empuja 2 casillas atrás.', 'Een storm blaast je 2 vakjes terug.', 'Ein Sturm bläst dich 2 Felder zurück.'],
['Draw a fortune card: good or bad luck.', 'Roba una carta de fortuna: buena o mala suerte.', 'Trek een fortuinkaart: geluk of pech.', 'Ziehe eine Glückskarte: Glück oder Pech.'],
['Answer correctly to warp 3 squares ahead.', 'Responde bien para saltar 3 casillas adelante.', 'Antwoord goed om 3 vakjes vooruit te springen.', 'Antworte richtig und springe 3 Felder vor.'],
['Pick any realm you like for your question.', 'Elige el reino que quieras para tu pregunta.', 'Kies zelf het rijk voor je vraag.', 'Wähle ein beliebiges Reich für deine Frage.'],
['Where every hero begins.', 'Donde empieza cada héroe.', 'Hier begint elke held.', 'Hier beginnt jeder Held.'],
['Answer one last question to enter the castle.', 'Responde una última pregunta para entrar al castillo.', 'Beantwoord nog één vraag om het kasteel binnen te gaan.', 'Beantworte eine letzte Frage, um die Burg zu betreten.'],
['Reindeer Trail', 'Sendero de los renos', 'Rendierpad', 'Rentierpfad'],
['Candy Cave Pass', 'Paso de la cueva de caramelo', 'Snoepgrotpas', 'Zuckerhöhlen-Pass'],
['Icy Bridge', 'Puente helado', 'IJsbrug', 'Eisbrücke'],
['HARD', 'DIFÍCIL', 'MOEILIJK', 'SCHWER'],
// ---- classes, powers
['Elf Ranger', 'Elfa exploradora', 'Elfenjager', 'Elfen-Waldläuferin'],
['Dwarf Guardian', 'Guardián enano', 'Dwergenwachter', 'Zwergen-Wächter'],
['Archmage', 'Archimago', 'Aartsmagiër', 'Erzmagier'],
['Paladin', 'Paladina', 'Paladin', 'Paladin'],
['Rogue', 'Pícaro', 'Schurk', 'Schurke'],
['Bard', 'Bardo', 'Bard', 'Barde'],
['Druid', 'Druida', 'Druïde', 'Druide'],
['Dragon Rider', 'Jinete de dragones', 'Drakenrijder', 'Drachenreiterin'],
['Cleric', 'Clérigo', 'Geestelijke', 'Kleriker'],
['Shadow Witch', 'Bruja de las sombras', 'Schaduwheks', 'Schattenhexe'],
['Gnome Tinkerer', 'Gnomo inventor', 'Gnoom-knutselaar', 'Gnom-Tüftler'],
['Knight', 'Caballero', 'Ridder', 'Ritter'],
['Eagle Eye', 'Ojo de águila', 'Arendsoog', 'Adlerauge'],
['Strike out two wrong answers.', 'Tacha dos respuestas incorrectas.', 'Streep twee foute antwoorden door.', 'Streiche zwei falsche Antworten durch.'],
['Stone Wall', 'Muro de piedra', 'Stenen muur', 'Steinwall'],
['After a wrong answer, keep your square.', 'Tras una respuesta incorrecta, conservas tu casilla.', 'Houd je vakje na een fout antwoord.', 'Nach einer falschen Antwort bleibst du auf deinem Feld.'],
['Arcane Reroll', 'Tirada arcana', 'Arcane herworp', 'Arkaner Neuwurf'],
['Roll the dice again.', 'Vuelve a tirar los dados.', 'Gooi de dobbelstenen opnieuw.', 'Würfle noch einmal.'],
['Divine Favor', 'Favor divino', 'Goddelijke gunst', 'Göttliche Gunst'],
['Double points on this question.', 'Puntos dobles en esta pregunta.', 'Dubbele punten voor deze vraag.', 'Doppelte Punkte für diese Frage.'],
['Pickpocket', 'Carterista', 'Zakkenroller', 'Taschendiebstahl'],
['Steal 1 point from the leader.', 'Roba 1 punto al líder.', 'Steel 1 punt van de leider.', 'Stiehl dem Führenden 1 Punkt.'],
['Change the Tune', 'Cambia la melodía', 'Andere melodie', 'Andere Melodie'],
['Switch to any realm you like.', 'Cambia al reino que quieras.', 'Wissel naar een rijk naar keuze.', 'Wechsle in ein Reich deiner Wahl.'],
['Wild Growth', 'Crecimiento salvaje', 'Wilde groei', 'Wildwuchs'],
['Add 2 to your next roll.', 'Suma 2 a tu próxima tirada.', 'Tel 2 op bij je volgende worp.', 'Addiere 2 zu deinem nächsten Wurf.'],
['Dragon Wings', 'Alas de dragón', 'Drakenvleugels', 'Drachenflügel'],
['Roll two dice this turn.', 'Tira dos dados este turno.', 'Gooi deze beurt twee dobbelstenen.', 'Würfle in diesem Zug zwei Würfel.'],
['Second Prayer', 'Segunda plegaria', 'Tweede gebed', 'Zweites Gebet'],
['After a wrong answer, try again.', 'Tras una respuesta incorrecta, inténtalo de nuevo.', 'Probeer het opnieuw na een fout antwoord.', 'Versuche es nach einer falschen Antwort erneut.'],
['Hex', 'Maleficio', 'Vloek', 'Fluch'],
['Send a rival back 2 squares.', 'Manda a un rival 2 casillas atrás.', 'Stuur een rivaal 2 vakjes terug.', 'Schicke einen Rivalen 2 Felder zurück.'],
['Clockwork Dice', 'Dados de relojería', 'Uurwerkdobbelstenen', 'Uhrwerk-Würfel'],
['Choose your roll, 1 to 6.', 'Elige tu tirada, de 1 a 6.', 'Kies je worp, van 1 tot 6.', 'Wähle deinen Wurf, 1 bis 6.'],
['Rally', 'Arenga', 'Hergroeperen', 'Sammeln'],
['Take another turn after this one.', 'Juega otro turno después de este.', 'Neem na deze beurt nog een beurt.', 'Mache nach diesem Zug noch einen Zug.'],
// ---- fortune cards
['A griffin swoops down and carries you 3 squares ahead.', 'Un grifo desciende y te lleva 3 casillas adelante.', 'Een griffioen duikt omlaag en brengt je 3 vakjes vooruit.', 'Ein Greif stürzt herab und trägt dich 3 Felder vor.'],
['Bandits on the road! You lose 1 point.', '¡Bandidos en el camino! Pierdes 1 punto.', 'Bandieten op de weg! Je verliest 1 punt.', 'Banditen auf der Straße! Du verlierst 1 Punkt.'],
["You stumble on a sleeping dragon's hoard: +2 points.", 'Tropiezas con el tesoro de un dragón dormido: +2 puntos.', 'Je stuit op de schat van een slapende draak: +2 punten.', 'Du stolperst über den Hort eines schlafenden Drachen: +2 Punkte.'],
['An enchanted fog leads you astray: back 3 squares.', 'Una niebla encantada te desorienta: 3 casillas atrás.', 'Een betoverde mist leidt je op een dwaalspoor: 3 vakjes terug.', 'Ein verzauberter Nebel führt dich in die Irre: 3 Felder zurück.'],
['A friendly yeti gives you a piggyback ride: 2 squares ahead.', 'Un yeti amistoso te lleva a cuestas: 2 casillas adelante.', 'Een vriendelijke yeti geeft je een ritje op zijn rug: 2 vakjes vooruit.', 'Ein freundlicher Yeti nimmt dich huckepack: 2 Felder vor.'],
['Tap anywhere to start the music', 'Toca en cualquier lugar para iniciar la música', 'Tik ergens om de muziek te starten', 'Tippe irgendwo, um die Musik zu starten'],
["This game can't be shared from other phones yet: the owner still has to switch on sharing for players.", 'Este juego aún no se puede compartir desde otros móviles: el propietario todavía tiene que activar el uso compartido para los jugadores.', 'Dit spel kan nog niet vanaf andere telefoons worden gedeeld: de eigenaar moet delen voor spelers nog inschakelen.', 'Dieses Spiel kann noch nicht von anderen Handys aus geteilt werden: Der Eigentümer muss das Teilen für Mitspieler noch aktivieren.'],
['A wandering wizard recharges your power: +1 charge.', 'Un mago errante recarga tu poder: +1 carga.', 'Een rondtrekkende tovenaar laadt je kracht op: +1 lading.', 'Ein wandernder Zauberer lädt deine Kraft auf: +1 Ladung.'],
['Fairies dance around you and bless your journey: +1 point.', 'Las hadas bailan a tu alrededor y bendicen tu viaje: +1 punto.', 'Feeën dansen om je heen en zegenen je reis: +1 punt.', 'Feen tanzen um dich und segnen deine Reise: +1 Punkt.'],
['A river troll takes 1 point as toll, then shows you a shortcut: 2 squares ahead.', 'Un trol del río te cobra 1 punto de peaje y te muestra un atajo: 2 casillas adelante.', 'Een rivier-trol neemt 1 punt als tol en toont je een sluiproute: 2 vakjes vooruit.', 'Ein Flusstroll verlangt 1 Punkt Zoll und zeigt dir eine Abkürzung: 2 Felder vor.'],
// ---- end screen
['· reached the castle', '· llegó al castillo', '· bereikte het kasteel', '· erreichte die Burg'],
['first', 'primero', 'als eerste', 'als Erster'],
['(with +2)', '(con +2)', '(met +2)', '(mit +2)'],
['and stopped at a crossroads', 'y se detuvo en una encrucijada', 'en stopte bij een kruispunt', 'und hielt an einer Kreuzung'],
['· final round', '· ronda final', '· laatste ronde', '· letzte Runde'],
['Everyone else gets one final turn.', 'Todos los demás tienen un último turno.', 'Alle anderen krijgen nog één laatste beurt.', 'Alle anderen haben noch einen letzten Zug.'],
['First', 'Primero', 'Eerste', 'Erster'], ['Second', 'Segundo', 'Tweede', 'Zweiter'], ['Third', 'Tercero', 'Derde', 'Dritter'], ['Also', 'También', 'Ook', 'Auch'],
// ---- rules (html)
['Race your hero along the road from Snowhollow Meadows to the Frostspire castle. The quest ends when the first hero reaches the castle and the round is finished. The hero with the <b>most points</b> wins, so being fast is not enough.',
 'Lleva a tu héroe por el camino desde las praderas de Snowhollow hasta el castillo de Frostspire. La aventura termina cuando el primer héroe llega al castillo y se acaba la ronda. Gana el héroe con <b>más puntos</b>, así que no basta con ser rápido.',
 'Race met je held over de weg van de Snowhollow-weiden naar het kasteel van Frostspire. De queeste eindigt wanneer de eerste held het kasteel bereikt en de ronde is afgelopen. De held met de <b>meeste punten</b> wint, dus snel zijn is niet genoeg.',
 'Führe deinen Helden über die Straße von den Snowhollow-Wiesen zur Burg Frostspire. Das Abenteuer endet, wenn der erste Held die Burg erreicht und die Runde beendet ist. Es gewinnt der Held mit den <b>meisten Punkten</b>, schnell sein allein reicht also nicht.'],
['Your turn', 'Tu turno', 'Jouw beurt', 'Du bist dran'],
['Roll the die and move forward.', 'Tira el dado y avanza.', 'Gooi de dobbelsteen en ga vooruit.', 'Würfle und gehe vorwärts.'],
['The colour of your square sets the realm of your question: {cats}.', 'El color de tu casilla marca el reino de tu pregunta: {cats}.', 'De kleur van je vakje bepaalt het rijk van je vraag: {cats}.', 'Die Farbe deines Feldes bestimmt das Reich deiner Frage: {cats}.'],
['Choose the difficulty: <b>Easy +1</b>, <b>Medium +2</b>, <b>Hard +3</b> points.', 'Elige la dificultad: <b>Fácil +1</b>, <b>Media +2</b>, <b>Difícil +3</b> puntos.', 'Kies de moeilijkheid: <b>Makkelijk +1</b>, <b>Gemiddeld +2</b>, <b>Moeilijk +3</b> punten.', 'Wähle die Schwierigkeit: <b>Leicht +1</b>, <b>Mittel +2</b>, <b>Schwer +3</b> Punkte.'],
['Answer before the timer runs out. Wrong or too slow, and you go back to where you started your turn.', 'Responde antes de que acabe el tiempo. Si fallas o tardas demasiado, vuelves a donde empezaste tu turno.', 'Antwoord voordat de tijd om is. Fout of te langzaam? Dan ga je terug naar waar je beurt begon.', 'Antworte, bevor die Zeit abläuft. Bei einer falschen oder zu späten Antwort gehst du dorthin zurück, wo dein Zug begann.'],
['Crossroads and shortcuts', 'Encrucijadas y atajos', 'Kruispunten en sluiproutes', 'Kreuzungen und Abkürzungen'],
['Some roads have a shortcut: a reindeer trail through the pines, a candy cave pass or a rope bridge over an icy river. Every hero stops at a crossroads. On your next turn you choose: stay on the main road, or take the shortcut. It saves several squares, but every square on it asks a <b>Hard</b> question only.',
 'Algunos caminos tienen un atajo: un sendero de renos entre los pinos, un paso por una cueva de caramelo o un puente de cuerda sobre un río helado. Todos los héroes se detienen en una encrucijada. En tu siguiente turno eliges: seguir por el camino principal o tomar el atajo. Ahorra varias casillas, pero cada casilla del atajo hace solo preguntas <b>difíciles</b>.',
 'Sommige wegen hebben een sluiproute: een rendierpad door de dennen, een snoepgrotpas of een touwbrug over een bevroren rivier. Elke held stopt bij een kruispunt. Bij je volgende beurt kies je: op de hoofdweg blijven of de sluiproute nemen. Dat scheelt een paar vakjes, maar elk vakje daarop stelt alleen <b>moeilijke</b> vragen.',
 'Manche Straßen haben eine Abkürzung: einen Rentierpfad durch die Kiefern, einen Zuckerhöhlen-Pass oder eine Seilbrücke über einen eisigen Fluss. Jeder Held hält an einer Kreuzung. In deinem nächsten Zug wählst du: auf der Hauptstraße bleiben oder die Abkürzung nehmen. Das spart mehrere Felder, aber jedes Feld darauf stellt nur <b>schwere</b> Fragen.'],
['Special squares', 'Casillas especiales', 'Speciale vakjes', 'Besondere Felder'],
['<b>Treasure:</b> +1 point, no question.', '<b>Tesoro:</b> +1 punto, sin pregunta.', '<b>Schat:</b> +1 punt, geen vraag.', '<b>Schatz:</b> +1 Punkt, keine Frage.'],
['<b>Storm:</b> blown back 2 squares.', '<b>Tormenta:</b> te empuja 2 casillas atrás.', '<b>Storm:</b> je wordt 2 vakjes teruggeblazen.', '<b>Sturm:</b> du wirst 2 Felder zurückgeweht.'],
['<b>Fortune:</b> draw a card of good or bad luck.', '<b>Fortuna:</b> roba una carta de buena o mala suerte.', '<b>Fortuin:</b> trek een kaart met geluk of pech.', '<b>Glück:</b> ziehe eine Karte mit Glück oder Pech.'],
['<b>Portal:</b> answer right and warp 3 squares ahead.', '<b>Portal:</b> responde bien y salta 3 casillas adelante.', '<b>Portaal:</b> antwoord goed en spring 3 vakjes vooruit.', '<b>Portal:</b> antworte richtig und springe 3 Felder vor.'],
['<b>Tavern:</b> choose any realm for your question.', '<b>Taberna:</b> elige cualquier reino para tu pregunta.', '<b>Herberg:</b> kies zelf het rijk voor je vraag.', '<b>Taverne:</b> wähle ein beliebiges Reich für deine Frage.'],
['Reaching the castle', 'Llegar al castillo', 'Het kasteel bereiken', 'Die Burg erreichen'],
['At the gate you answer one final question in any realm. Arrive first for <b>+5</b>, second <b>+3</b>, third <b>+1</b>. When the first hero arrives, everyone else gets one last turn to finish the round.',
 'En la puerta respondes una última pregunta de cualquier reino. Llegar primero da <b>+5</b>, segundo <b>+3</b>, tercero <b>+1</b>. Cuando llega el primer héroe, todos los demás tienen un último turno para terminar la ronda.',
 'Bij de poort beantwoord je nog één laatste vraag uit een rijk naar keuze. Als eerste aankomen levert <b>+5</b> op, als tweede <b>+3</b>, als derde <b>+1</b>. Wanneer de eerste held aankomt, krijgen alle anderen nog één laatste beurt om de ronde af te maken.',
 'Am Tor beantwortest du eine letzte Frage aus einem beliebigen Reich. Als Erster ankommen gibt <b>+5</b>, als Zweiter <b>+3</b>, als Dritter <b>+1</b>. Wenn der erste Held ankommt, haben alle anderen noch einen letzten Zug, um die Runde zu beenden.'],
['Hero powers', 'Poderes de los héroes', 'Heldenkrachten', 'Heldenkräfte'],
['Every hero has one special power, ready from the very start and usable once per game, whenever you choose. When you can use it, a gold dashed button appears.', 'Cada héroe tiene un poder especial, disponible desde el principio y que se usa una vez por partida, cuando tú elijas. Cuando puedes usarlo, aparece un botón dorado de línea discontinua.', 'Elke held heeft één speciale kracht, vanaf het begin beschikbaar en eenmaal per spel te gebruiken, wanneer jij wilt. Als je hem kunt gebruiken, verschijnt er een gouden stippellijnknop.', 'Jeder Held hat eine besondere Kraft, die von Anfang an bereitsteht und einmal pro Spiel eingesetzt werden kann, wann immer du willst. Wenn du sie einsetzen kannst, erscheint ein goldener gestrichelter Knopf.'],
['Every hero has a special power with {n} charges per game. When you can use it, a gold dashed button appears.', 'Cada héroe tiene un poder especial con {n} cargas por partida. Cuando puedes usarlo, aparece un botón dorado de línea discontinua.', 'Elke held heeft een speciale kracht met {n} ladingen per spel. Als je hem kunt gebruiken, verschijnt er een gouden stippellijnknop.', 'Jeder Held hat eine besondere Kraft mit {n} Ladungen pro Spiel. Wenn du sie einsetzen kannst, erscheint ein goldener gestrichelter Knopf.'],
['Got it', 'Entendido', 'Begrepen', 'Verstanden']
];

const DICT = {es:{}, nl:{}, de:{}}, IDX = {es:1, nl:2, de:3};
ROWS.forEach(r => { for (const l in IDX) if (r[IDX[l]] != null) DICT[l][r[0]] = r[IDX[l]]; });

/* hero catchphrases shown in 3D speech bubbles */
const LINES = [
['Swift as an arrow!', '¡Veloz como una flecha!', 'Snel als een pijl!', 'Schnell wie ein Pfeil!'], ['Elven wisdom!', '¡Sabiduría élfica!', 'Elfenwijsheid!', 'Elfenweisheit!'], ['Bullseye!', '¡En el blanco!', 'Midden in de roos!', 'Volltreffer!'],
['My aim was off...', 'Fallé el tiro...', 'Mijn richting was fout...', 'Mein Ziel war daneben...'], ['Even elves err.', 'Hasta los elfos se equivocan.', 'Zelfs elfen vergissen zich.', 'Auch Elfen irren.'], ['Not my century.', 'No es mi siglo.', 'Niet mijn eeuw.', 'Nicht mein Jahrhundert.'],
['By my beard, yes!', '¡Por mi barba, sí!', 'Bij mijn baard, ja!', 'Bei meinem Bart, ja!'], ['Solid as stone!', '¡Firme como la roca!', 'Zo stevig als steen!', 'Fest wie Stein!'], ['Ha! Struck gold!', '¡Ja! ¡Oro puro!', 'Ha! Goud gevonden!', 'Ha! Gold gefunden!'],
['Bah! Rubbish!', '¡Bah! ¡Menuda basura!', 'Bah! Onzin!', 'Bah! Unsinn!'], ['Grumble grumble...', 'Gruñe que gruñe...', 'Gemopper, gemopper...', 'Grummel, grummel...'], ['Me axe slipped!', '¡Se me resbaló el hacha!', 'Mijn bijl gleed uit!', 'Meine Axt ist abgerutscht!'],
['As foreseen!', '¡Tal como lo previ!', 'Zoals voorzien!', 'Wie vorhergesehen!'], ['Elementary magic.', 'Magia elemental.', 'Elementaire magie.', 'Elementare Magie.'], ['Knowledge is power!', '¡El saber es poder!', 'Kennis is macht!', 'Wissen ist Macht!'],
['A minor miscast...', 'Un pequeño hechizo fallido...', 'Een kleine misser...', 'Ein kleiner Zauberpatzer...'], ['My scrolls lied!', '¡Mis pergaminos mintieron!', 'Mijn schriften logen!', 'Meine Schriftrollen logen!'], ['Hmm, curious.', 'Hmm, curioso.', 'Hmm, merkwaardig.', 'Hmm, seltsam.'],
['For the light!', '¡Por la luz!', 'Voor het licht!', 'Für das Licht!'], ['Justice prevails!', '¡La justicia triunfa!', 'Gerechtigheid zegeviert!', 'Gerechtigkeit siegt!'], ['Righteous!', '¡Justo!', 'Rechtvaardig!', 'Gerecht!'],
['I must atone...', 'Debo expiar mi falta...', 'Ik moet boete doen...', 'Ich muss Buße tun...'], ['A test of faith.', 'Una prueba de fe.', 'Een beproeving van het geloof.', 'Eine Glaubensprüfung.'], ['Not today.', 'Hoy no.', 'Vandaag niet.', 'Nicht heute.'],
['Too easy.', 'Demasiado fácil.', 'Veel te makkelijk.', 'Zu leicht.'], ['Stole that one!', '¡Esa me la llevé!', 'Die heb ik gepikt!', 'Die hab ich geklaut!'], ['Smooth.', 'Fino.', 'Soepel.', 'Geschmeidig.'],
['Tch. Unlucky.', 'Tsk. Mala suerte.', 'Tss. Pech.', 'Tsk. Pech gehabt.'], ['Nobody saw that.', 'Nadie vio eso.', 'Niemand zag dat.', 'Das hat niemand gesehen.'], ['Next time...', 'La próxima vez...', 'Volgende keer...', 'Beim nächsten Mal...'],
['That deserves a song!', '¡Eso merece una canción!', 'Daar hoort een lied bij!', 'Dafür gibt es ein Lied!'], ['Bravo, me!', '¡Bravo por mí!', 'Bravo, ik!', 'Bravo, ich!'], ['Encore!', '¡Otra!', 'Bis!', 'Zugabe!'],
['A sour note...', 'Una nota amarga...', 'Een valse noot...', 'Ein falscher Ton...'], ['Off key!', '¡Desafinado!', 'Vals!', 'Verstimmt!'], ['Even legends stumble.', 'Hasta las leyendas tropiezan.', 'Zelfs legendes struikelen.', 'Auch Legenden straucheln.'],
['Nature knows!', '¡La naturaleza sabe!', 'De natuur weet het!', 'Die Natur weiß es!'], ['The roots agree!', '¡Las raíces lo confirman!', 'De wortels stemmen in!', 'Die Wurzeln stimmen zu!'], ['In bloom!', '¡Floreciendo!', 'In bloei!', 'In voller Blüte!'],
['The winds misled me.', 'Los vientos me engañaron.', 'De winden misleidden me.', 'Die Winde haben mich getäuscht.'], ['Wilted...', 'Marchito...', 'Verwelkt...', 'Verwelkt...'], ['Back to the soil.', 'De vuelta a la tierra.', 'Terug naar de aarde.', 'Zurück zur Erde.'],
['Sky high!', '¡Por las nubes!', 'Hemelhoog!', 'Himmelhoch!'], ['Soaring!', '¡Volando alto!', 'Zweven maar!', 'Im Höhenflug!'], ['Wings of glory!', '¡Alas de gloria!', 'Vleugels van glorie!', 'Flügel des Ruhms!'],
['Turbulence!', '¡Turbulencias!', 'Turbulentie!', 'Turbulenzen!'], ['Grounded...', 'En tierra...', 'Aan de grond...', 'Am Boden...'], ['Crash landing!', '¡Aterrizaje forzoso!', 'Noodlanding!', 'Bruchlandung!'],
['Blessed be!', '¡Bendito sea!', 'Gezegend zij het!', 'Gesegnet sei es!'], ['Heavens smile!', '¡El cielo sonríe!', 'De hemel lacht!', 'Der Himmel lächelt!'], ['Divine!', '¡Divino!', 'Goddelijk!', 'Göttlich!'],
['Forgive me...', 'Perdóname...', 'Vergeef me...', 'Vergib mir...'], ['A trial of patience.', 'Una prueba de paciencia.', 'Een beproeving van geduld.', 'Eine Geduldsprobe.'], ['Oh dear.', 'Ay, vaya.', 'O jee.', 'Oje.'],
['Hehehe, correct!', '¡Jejeje, correcto!', 'Hehehe, juist!', 'Hehehe, richtig!'], ['Brewed to perfection!', '¡Preparado a la perfección!', 'Perfect gebrouwen!', 'Perfekt gebraut!'], ['Wicked smart!', '¡Malvadamente lista!', 'Duivels slim!', 'Teuflisch schlau!'],
['Curses!', '¡Maldición!', 'Vervloekt!', 'Verflucht!'], ['My cauldron fizzled!', '¡Mi caldero se apagó!', 'Mijn ketel sputterde!', 'Mein Kessel ist verpufft!'], ['Hex it all!', '¡Al diablo con todo!', 'Hoe kan het ook!', 'Verhext noch mal!'],
['Calculated!', '¡Calculado!', 'Berekend!', 'Berechnet!'], ['Gears turning!', '¡Los engranajes giran!', 'De tandwielen draaien!', 'Die Zahnräder drehen sich!'], ['Eureka!', '¡Eureka!', 'Eureka!', 'Heureka!'],
['Sprocket slipped!', '¡Se me soltó un piñón!', 'Tandwiel slipte!', 'Das Zahnrad ist abgerutscht!'], ['Recalibrating...', 'Recalibrando...', 'Opnieuw afstellen...', 'Neu kalibrieren...'], ['Bolts!', '¡Tornillos!', 'Bouten!', 'Verflixt!'],
['Huzzah!', '¡Hurra!', 'Hoera!', 'Hurra!'], ['For the realm!', '¡Por el reino!', 'Voor het rijk!', 'Für das Reich!'], ['Victory!', '¡Victoria!', 'Overwinning!', 'Sieg!'],
['A scratch, nothing more.', 'Un rasguño, nada más.', 'Een schram, meer niet.', 'Nur ein Kratzer.'], ['I yield... this once.', 'Me rindo... esta vez.', 'Ik geef me over... deze keer.', 'Ich gebe auf... dieses Mal.'], ['Regroup!', '¡Reagrupémonos!', 'Hergroeperen!', 'Neu formieren!'],
["Time's up!", '¡Se acabó el tiempo!', 'De tijd is om!', 'Die Zeit ist um!'], ['Whoa, the wind!', '¡Uf, qué viento!', 'Wow, die wind!', 'Huch, der Wind!'], ['Lucky me!', '¡Qué suerte!', 'Boffen!', 'Glück gehabt!'], ['Oh no...', 'Oh, no...', 'O nee...', 'Oje...'],
['Whooosh!', '¡Fiuuum!', 'Woesj!', 'Wuusch!'], ['Hexed!', '¡Hechizado!', 'Behekst!', 'Verhext!'], ['Mine now!', '¡Ahora es mío!', 'Nu van mij!', 'Jetzt gehört es mir!'], ['Hey!', '¡Eh!', 'Hé!', 'Hey!'],
['The castle is mine!', '¡El castillo es mío!', 'Het kasteel is van mij!', 'Die Burg gehört mir!'],
["Traps", "Trampas", "Valstrikken", "Fallen"],
["Magic in the air", "Magia en el aire", "Magie in de lucht", "Magie in der Luft"],
["Everyone starts with 2 traps, and a correct <b>Hard</b> answer earns another. Before you roll, you may lay one on the road ahead of you, up to 12 squares away, even beyond the leaders: a <b>snare net</b> (the victim misses a turn), a <b>mud bog</b> (back 3 squares) or a <b>goblin thief</b> (steals 2 points). Rivals see that a trap is there but not which one. Whoever walks over it stops on that square and springs it, and you get +1 point. You are never caught by your own traps.", "Todos empiezan con 2 trampas, y una respuesta <b>difícil</b> correcta da otra. Antes de tirar puedes poner una en el camino por delante, hasta 12 casillas más allá, incluso por delante de los líderes: una <b>red trampa</b> (la víctima pierde un turno), un <b>pantano de barro</b> (3 casillas atrás) o un <b>duende ladrón</b> (roba 2 puntos). Los rivales ven que hay una trampa, pero no cuál. Quien pase por encima se detiene en esa casilla y la activa, y tú ganas +1 punto. Tus propias trampas nunca te atrapan.", "Iedereen begint met 2 valstrikken en een goed <b>moeilijk</b> antwoord levert er nog een op. Voor je gooit mag je er één leggen op de weg voor je, tot 12 vakjes ver, zelfs voorbij de koplopers: een <b>vangnet</b> (het slachtoffer slaat een beurt over), een <b>modderpoel</b> (3 vakjes terug) of een <b>kobold-dief</b> (steelt 2 punten). Rivalen zien dat er een val ligt, maar niet welke. Wie eroverheen loopt blijft op dat vakje staan en laat hem afgaan, en jij krijgt +1 punt. In je eigen valstrikken trap je nooit.", "Jeder startet mit 2 Fallen, und eine richtige <b>schwere</b> Antwort bringt eine weitere. Vor dem Würfeln darfst du eine auf der Straße vor dir legen, bis zu 12 Felder weit, sogar hinter den Führenden: ein <b>Fangnetz</b> (das Opfer setzt eine Runde aus), einen <b>Schlammsumpf</b> (3 Felder zurück) oder einen <b>Kobold-Dieb</b> (stiehlt 2 Punkte). Gegner sehen, dass dort eine Falle liegt, aber nicht welche. Wer darüberläuft, bleibt auf dem Feld stehen und löst sie aus, und du bekommst +1 Punkt. In deine eigenen Fallen tappst du nie."],
["Keep an eye on the sky: now and then a dragon flies past and breathes fire, and herds of reindeer, bunnies, foxes and unicorns run through the snowy fields.", "Mira al cielo: de vez en cuando pasa un dragón escupiendo fuego, y manadas de renos, conejos, zorros y unicornios corren por los campos nevados.", "Kijk ook eens omhoog: af en toe vliegt er een draak voorbij die vuur spuwt, en kuddes rendieren, konijnen, vossen en eenhoorns rennen door de besneeuwde velden.", "Schau auch in den Himmel: ab und zu fliegt ein Drache vorbei und speit Feuer, und Herden von Rentieren, Hasen, Füchsen und Einhörnern rennen über die verschneiten Felder."],
["Lay a trap ahead", "Poner una trampa más adelante", "Leg een valstrik vooruit", "Falle weiter vorn legen"],
["Closer", "Más cerca", "Dichterbij", "Näher"],
["Further", "Más lejos", "Verder", "Weiter"],
["square", "casilla", "vakje", "Feld"],
["squares ahead", "casillas por delante", "vakjes vooruit", "Felder voraus"],
["Trap sprung!", "¡Trampa activada!", "Val geactiveerd!", "Falle ausgelöst!"],
["Snare net", "Red trampa", "Vangnet", "Fangnetz"],
["Mud bog", "Pantano de barro", "Modderpoel", "Schlammsumpf"],
["Goblin thief", "Duende ladrón", "Kobold-dief", "Kobold-Dieb"],
["The victim is caught and misses their next turn.", "La víctima queda atrapada y pierde su próximo turno.", "Het slachtoffer zit vast en slaat de volgende beurt over.", "Das Opfer sitzt fest und setzt die nächste Runde aus."],
["The victim is thrown back 3 squares.", "La víctima retrocede 3 casillas.", "Het slachtoffer wordt 3 vakjes teruggeworpen.", "Das Opfer wird 3 Felder zurückgeworfen."],
["The victim loses 2 points to the goblin, and you get them.", "La víctima pierde 2 puntos a manos del duende, y tú los ganas.", "Het slachtoffer verliest 2 punten aan de kobold, en jij krijgt ze.", "Das Opfer verliert 2 Punkte an den Kobold, und du bekommst sie."],
["World events", "Sucesos del mundo", "Gebeurtenissen in de wereld", "Ereignisse in der Welt"],
["Every round something may happen: a <b>volcano</b> erupts, a <b>flood</b> swallows the road or an <b>avalanche</b> buries it. Heroes stop in front of the barrier and choose: <b>wait</b> until it clears (3 rounds), take the <b>long way around</b> (lose turns, arrive safely) or <b>dash through</b> by answering a Hard question (+3 points, but a wrong answer costs 1 point). A <b>blizzard</b> makes every roll 2 lower for a round, and when <b>Santa's sleigh</b> passes it drops gifts on the road: walk over them for +1 point each.", "Cada ronda puede pasar algo: un <b>volcán</b> entra en erupción, una <b>inundación</b> se traga el camino o un <b>alud</b> lo entierra. Los héroes se detienen ante la barrera y eligen: <b>esperar</b> a que se despeje (3 rondas), dar un <b>largo rodeo</b> (pierdes turnos, llegas seguro) o <b>cruzar a la carrera</b> respondiendo una pregunta difícil (+3 puntos, pero fallar cuesta 1 punto). Una <b>ventisca</b> reduce cada tirada en 2 durante una ronda, y cuando pasa el <b>trineo de Papá Noel</b> deja regalos en el camino: pasa por encima para ganar +1 punto cada uno.", "Elke ronde kan er iets gebeuren: een <b>vulkaan</b> barst uit, een <b>overstroming</b> verzwelgt de weg of een <b>lawine</b> begraaft hem. Helden stoppen voor de versperring en kiezen: <b>wachten</b> tot het weg is (3 rondes), de <b>lange weg</b> om nemen (je mist beurten, maar komt veilig aan) of er <b>doorheen sprinten</b> door een moeilijke vraag te beantwoorden (+3 punten, maar een fout antwoord kost 1 punt). Een <b>sneeuwstorm</b> maakt elke worp 2 lager voor een ronde, en als de <b>slee van de Kerstman</b> langskomt laat hij cadeaus op de weg vallen: loop erover voor +1 punt per cadeau.", "In jeder Runde kann etwas passieren: ein <b>Vulkan</b> bricht aus, eine <b>Flut</b> verschluckt die Straße oder eine <b>Lawine</b> begräbt sie. Helden halten vor der Sperre an und wählen: <b>warten</b>, bis sie weg ist (3 Runden), den <b>langen Umweg</b> nehmen (du verlierst Züge, kommst aber sicher an) oder <b>hindurchrennen</b>, indem du eine schwere Frage beantwortest (+3 Punkte, eine falsche Antwort kostet 1 Punkt). Ein <b>Schneesturm</b> senkt jeden Wurf eine Runde lang um 2, und wenn der <b>Schlitten des Weihnachtsmanns</b> vorbeikommt, wirft er Geschenke auf die Straße: Lauf darüber für je +1 Punkt."],
["Volcano", "Volcán", "Vulkaan", "Vulkan"],
["Flood", "Inundación", "Overstroming", "Flut"],
["Avalanche", "Alud", "Lawine", "Lawine"],
["Blizzard", "Ventisca", "Sneeuwstorm", "Schneesturm"],
["Gifts", "Regalos", "Cadeaus", "Geschenke"],
["volcano", "volcán", "vulkaan", "Vulkan"],
["flood", "inundación", "overstroming", "Flut"],
["avalanche", "alud", "lawine", "Lawine"],
["round", "ronda", "ronde", "Runde"],
["rounds", "rondas", "rondes", "Runden"],
["Climb around the crater", "Rodear el cráter", "Om de krater heen klimmen", "Um den Krater herumklettern"],
["Dig a tunnel", "Cavar un túnel", "Een tunnel graven", "Einen Tunnel graben"],
["Take the ferry", "Tomar el transbordador", "De veerboot nemen", "Die Fähre nehmen"],
["Dash across the lava", "Cruzar la lava corriendo", "Door de lava sprinten", "Durch die Lava rennen"],
["Swim across", "Cruzar a nado", "Overzwemmen", "Hinüberschwimmen"],
["Climb over the snow", "Trepar sobre la nieve", "Over de sneeuw klimmen", "Über den Schnee klettern"],
["Lose 2 turns, then arrive safely.", "Pierdes 2 turnos y llegas sano y salvo.", "Je mist 2 beurten en komt dan veilig aan.", "Du verlierst 2 Züge und kommst dann sicher an."],
["Pay 1 point and lose 1 turn.", "Pagas 1 punto y pierdes 1 turno.", "Betaal 1 punt en mis 1 beurt.", "Zahle 1 Punkt und verliere 1 Zug."],
["Wait here", "Esperar aquí", "Hier wachten", "Hier warten"],
["Answer a Hard question: +3 points and you cross. Wrong: lose 1 point and stay.", "Responde una pregunta difícil: +3 puntos y cruzas. Si fallas: pierdes 1 punto y te quedas.", "Beantwoord een moeilijke vraag: +3 punten en je steekt over. Fout: je verliest 1 punt en blijft staan.", "Beantworte eine schwere Frage: +3 Punkte und du kommst hinüber. Falsch: 1 Punkt weniger und du bleibst stehen."],
["Road blocked", "Camino bloqueado", "Weg versperd", "Straße gesperrt"],
["everyone rolls 2 less this round", "todos tiran 2 menos esta ronda", "iedereen gooit deze ronde 2 minder", "alle würfeln diese Runde 2 weniger"],
["Volcano erupts!", "¡El volcán entra en erupción!", "De vulkaan barst uit!", "Der Vulkan bricht aus!"],
["Lava blocks the road. Wait, take the long way around or dash through.", "La lava bloquea el camino. Espera, da un rodeo o cruza corriendo.", "Lava versperd de weg. Wacht, neem de lange weg of sprint erdoorheen.", "Lava versperrt die Straße. Warte, nimm den Umweg oder renn hindurch."],
["The river floods!", "¡El río se desborda!", "De rivier overstroomt!", "Der Fluss tritt über die Ufer!"],
["Raging water covers the road. Wait, take the ferry or swim for it.", "El agua furiosa cubre el camino. Espera, toma el transbordador o cruza a nado.", "Woest water bedekt de weg. Wacht, neem de veerboot of zwem erdoorheen.", "Reißendes Wasser bedeckt die Straße. Warte, nimm die Fähre oder schwimm hindurch."],
["Avalanche!", "¡Alud!", "Lawine!", "Lawine!"],
["Snow and rocks bury the road. Wait, dig around or climb over.", "Nieve y rocas entierran el camino. Espera, cava un rodeo o trepa por encima.", "Sneeuw en rotsen begraven de weg. Wacht, graaf eromheen of klim erover.", "Schnee und Felsen begraben die Straße. Warte, grab dich durch oder klettere darüber."],
["Blizzard!", "¡Ventisca!", "Sneeuwstorm!", "Schneesturm!"],
["Everyone rolls 2 less until the end of this round.", "Todos tiran 2 menos hasta el final de esta ronda.", "Iedereen gooit tot het einde van deze ronde 2 minder.", "Alle würfeln bis zum Ende dieser Runde 2 weniger."],
["Santa's sleigh passes by!", "¡Pasa el trineo de Papá Noel!", "De slee van de Kerstman komt langs!", "Der Schlitten des Weihnachtsmanns fliegt vorbei!"],
["Gifts fell on the road ahead: walk over them for +1 point each.", "Cayeron regalos en el camino: pasa por encima para ganar +1 punto cada uno.", "Er zijn cadeaus op de weg gevallen: loop erover voor +1 punt per cadeau.", "Geschenke sind auf die Straße gefallen: lauf darüber für je +1 Punkt."],
["The road is open again", "El camino vuelve a estar libre", "De weg is weer open", "Die Straße ist wieder frei"],
["The blockage has cleared.", "La obstrucción se ha despejado.", "De versperring is weg.", "Die Sperre ist verschwunden."],
["A present!", "¡Un regalo!", "Een cadeau!", "Ein Geschenk!"],
["Time to swim!", "¡A nadar!", "Tijd om te zwemmen!", "Zeit zum Schwimmen!"],
["Here we climb!", "¡A trepar!", "Daar gaan we klimmen!", "Jetzt wird geklettert!"],
["Run for it!", "¡Corre!", "Rennen maar!", "Los, renn!"],
["All aboard the ferry!", "¡Todos a bordo!", "Allen aan boord van de veerboot!", "Alle Mann an Bord der Fähre!"],
["The long way round...", "El camino largo...", "De lange weg om...", "Der lange Umweg..."],
["gift", "regalo", "cadeau", "Geschenk"],
["gifts", "regalos", "cadeaus", "Geschenke"],
["Frost Queen", "Reina de las Nieves", "Sneeuwkoningin", "Frostkönigin"],
["Viking", "Vikingo", "Viking", "Wikinger"],
["Alchemist", "Alquimista", "Alchemist", "Alchemist"],
["Saint Nick", "San Nicolás", "Sinterklaas-figuur", "Sankt Nikolaus"],
["Deep Freeze", "Congelación profunda", "Diepvries", "Tiefkühlung"],
["Trailblazer", "Abrecaminos", "Padvinder", "Wegbereiter"],
["Swap Potion", "Poción de intercambio", "Wisseldrank", "Tauschtrank"],
["Gift Bag", "Bolsa de regalos", "Cadeauzak", "Geschenksack"],
["A rival misses their next turn.", "Un rival pierde su próximo turno.", "Een rivaal mist zijn volgende beurt.", "Ein Gegner setzt seine nächste Runde aus."],
["Walk straight through blocked roads this turn.", "Atraviesa caminos bloqueados este turno.", "Loop deze beurt dwars door versperde wegen.", "Geh diese Runde mitten durch gesperrte Straßen."],
["Trade places with a rival.", "Intercambia tu lugar con un rival.", "Wissel van plaats met een rivaal.", "Tausche den Platz mit einem Gegner."],
["Gain 1 point and 1 trap.", "Gana 1 punto y 1 trampa.", "Krijg 1 punt en 1 valstrik.", "Erhalte 1 Punkt und 1 Falle."],
["Brrr... frozen!", "¡Brrr... congelado!", "Brrr... bevroren!", "Brrr... eingefroren!"],
["Whoa! Swapped!", "¡Uy! ¡Cambiados!", "Hoi! Gewisseld!", "Hoppla! Getauscht!"],
["Bottoms up!", "¡Salud!", "Proost!", "Prost!"],
["As cold as ice!", "¡Fría como el hielo!", "Ijskoud!", "Eiskalt!"],
["Flawless!", "¡Impecable!", "Vlekkeloos!", "Makellos!"],
["Frozen in time.", "Congelada en el tiempo.", "Bevroren in de tijd.", "Eingefroren in der Zeit."],
["My heart melts...", "Mi corazón se derrite...", "Mijn hart smelt...", "Mein Herz schmilzt..."],
["A crack in the ice.", "Una grieta en el hielo.", "Een barst in het ijs.", "Ein Riss im Eis."],
["Hmph.", "Bah.", "Hmpf.", "Hmpf."],
["Valhalla awaits!", "¡El Valhalla me espera!", "Walhalla wacht!", "Walhalla wartet!"],
["By Odin!", "¡Por Odín!", "Bij Odin!", "Bei Odin!"],
["Skål!", "¡Skål!", "Skål!", "Skål!"],
["Thor, why?!", "¡Thor, ¿por qué?!", "Thor, waarom?!", "Thor, warum?!"],
["A wound, no more!", "¡Solo un rasguño!", "Maar een schram!", "Nur ein Kratzer!"],
["Rrrgh!", "¡Grrr!", "Grrr!", "Grrr!"],
["Eureka, it bubbles!", "¡Eureka, burbujea!", "Eureka, het borrelt!", "Heureka, es blubbert!"],
["Formula confirmed!", "¡Fórmula confirmada!", "Formule bevestigd!", "Formel bestätigt!"],
["Pure gold!", "¡Oro puro!", "Puur goud!", "Pures Gold!"],
["Slight explosion...", "Una pequeña explosión...", "Kleine explosie...", "Kleine Explosion..."],
["Wrong flask!", "¡Frasco equivocado!", "Verkeerde fles!", "Falscher Kolben!"],
["Back to the lab.", "De vuelta al laboratorio.", "Terug naar het lab.", "Zurück ins Labor."],
["Ho ho ho!", "¡Jo jo jo!", "Ho ho ho!", "Ho ho ho!"],
["Merry and bright!", "¡Alegre y brillante!", "Vrolijk en stralend!", "Fröhlich und hell!"],
["On the nice list!", "¡En la lista de los buenos!", "Op de lieve lijst!", "Auf der Liste der Braven!"],
["Oh, bells!", "¡Cascabeles!", "O, bellen!", "Ach du liebe Glocke!"],
["Coal for me...", "Carbón para mí...", "Kolen voor mij...", "Kohle für mich..."],
["Ho ho no.", "Jo jo no.", "Ho ho nee.", "Ho ho nein."],
];
LINES.forEach(r => { for (const l in IDX) DICT[l][r[0]] = r[IDX[l]]; });
['Eagle Eye','Stone Wall','Arcane Reroll','Divine Favor','Pickpocket','Change the Tune','Wild Growth','Dragon Wings','Second Prayer','Hex','Clockwork Dice','Rally'].forEach(k => { for (const l in IDX) { DICT[l][k + '!'] = DICT[l][k] + '!'; DICT[l][k + ':'] = DICT[l][k] + ':'; } });

/* sentences with names and numbers in them: [regex, es, nl, de]; $1 is a captured piece, $t1 is that piece translated */
const N = '(.+?)';
const PATS = [
[/^(.+) froze (.+): one turn missed$/, "$1 congeló a $2: pierde un turno", "$1 bevroor $2: een beurt gemist", "$1 fror $2 ein: eine Runde ausgesetzt"],
[/^(.+) swapped places with (.+)$/, "$1 cambió de lugar con $2", "$1 wisselde van plaats met $2", "$1 tauschte den Platz mit $2"],
[/^(.+) opened the gift bag: \+1 point and \+1 trap$/, "$1 abrió la bolsa de regalos: +1 punto y +1 trampa", "$1 opende de cadeauzak: +1 punt en +1 valstrik", "$1 öffnete den Geschenksack: +1 Punkt und +1 Falle"],
[/^(.+) blocks the road ahead!$/, "$t1 bloquea el camino", "$t1 versperrt de weg vooruit!", "$t1 versperrt die Straße!"],
[/^End your turn and hope it clears soon \((\d+) (round|rounds) left\)\.$/, "Termina tu turno y espera que se despeje pronto (quedan $1 $t2).", "Beëindig je beurt en hoop dat het snel weg is (nog $1 $t2).", "Beende deinen Zug und hoffe, dass es bald frei wird (noch $1 $t2)."],
[/^blocks squares (\d+)–(\d+) · (\d+) (round|rounds) left$/, "bloquea las casillas $1–$2 · quedan $3 $t4", "versperd vakjes $1–$2 · nog $3 $t4", "sperrt die Felder $1–$2 · noch $3 $t4"],
[/^(\d+) on the road ahead: \+1 point each$/, "$1 en el camino: +1 punto cada uno", "$1 op de weg voor je: +1 punt per stuk", "$1 auf der Straße voraus: je +1 Punkt"],
[/^Gifts on the road: \+(\d+)$/, "Regalos en el camino: +$1", "Cadeaus op de weg: +$1", "Geschenke auf der Straße: +$1"],
[/^(.+) dashes through the (.+)$/, "$1 cruza corriendo el $t2", "$1 sprint door de $t2", "$1 rennt durch den $t2"],
[/^(.+) dashes at the (.+)$/, "$1 se lanza contra el $t2", "$1 stormt op de $t2 af", "$1 stürmt auf den $t2 zu"],
[/^(.+) takes the detour$/, "$1 toma el desvío", "$1 neemt de omweg", "$1 nimmt den Umweg"],
[/^(.+) took the detour around the (.+)$/, "$1 dio un rodeo alrededor del $t2", "$1 nam de omweg om de $t2", "$1 nahm den Umweg um den $t2"],
[/^(.+) is thrown back by the (.+) and loses 1 point\.$/, "$t2 hace retroceder a $1, que pierde 1 punto.", "$1 wordt teruggeworpen door de $t2 en verliest 1 punt.", "$1 wird vom $t2 zurückgeworfen und verliert 1 Punkt."],
[/^(.+) makes it across the (.+)!$/, "¡$1 logra cruzar el $t2!", "$1 komt over de $t2 heen!", "$1 schafft es über den $t2!"],
[/^(.+) arrives at square (\d+)$/, "$1 llega a la casilla $2", "$1 komt aan bij vakje $2", "$1 erreicht Feld $2"],
[/^Safely past the (.+)\.$/, "A salvo tras el $t1.", "Veilig voorbij de $t1.", "Sicher am $t1 vorbei."],
[/^(.+) cannot get past the barrier and stays put\.$/, "$1 no puede pasar la barrera y se queda donde está.", "$1 komt niet voorbij de versperring en blijft staan.", "$1 kommt nicht an der Sperre vorbei und bleibt stehen."],
[/^(.+) waits for the road to clear$/, "$1 espera a que se despeje el camino", "$1 wacht tot de weg vrij is", "$1 wartet, bis die Straße frei ist"],
[/^The (.+) has cleared$/, "El $t1 se ha despejado", "De $t1 is weg", "Der $t1 ist verschwunden"],
[/^(Volcano erupts!|The river floods!|Avalanche!) The road is blocked$/, "$t1 El camino está bloqueado", "$t1 De weg is versperd", "$t1 Die Straße ist gesperrt"],
[/^A blizzard sweeps the realm: rolls are 2 lower$/, "Una ventisca barre el reino: las tiradas son 2 menores", "Een sneeuwstorm raast door het rijk: worpen zijn 2 lager", "Ein Schneesturm fegt durchs Reich: Würfe sind um 2 niedriger"],
[/^Santa's sleigh dropped gifts on the road$/, "El trineo de Papá Noel dejó regalos en el camino", "De slee van de Kerstman liet cadeaus op de weg vallen", "Der Schlitten des Weihnachtsmanns hat Geschenke auf die Straße geworfen"],
[/^(.+) picked up (\d+) (gift|gifts): \+(\d+)$/, "$1 recogió $2 $t3: +$4", "$1 raapte $2 $t3 op: +$4", "$1 sammelte $2 $t3 ein: +$4"],
[/^The road ahead is blocked, (.+) cannot move$/, "El camino está bloqueado, $1 no puede avanzar", "De weg is versperd, $1 kan niet verder", "Die Straße ist gesperrt, $1 kommt nicht weiter"],
[/^(\d+) (square|squares) ahead$/, '$1 casillas por delante', '$1 vakjes vooruit', '$1 Felder voraus'],
[/^square (\d+)$/, 'casilla $1', 'vakje $1', 'Feld $1'],
[/^· (\d+) left · pick one, hidden from rivals$/, "· quedan $1 · elige una, oculta para los rivales", "· nog $1 · kies er één, verborgen voor rivalen", "· noch $1 · wähle eine, vor Gegnern verborgen"],
[/^(.+) laid a trap on the road$/, "$1 puso una trampa en el camino", "$1 legde een valstrik op de weg", "$1 legte eine Falle auf die Straße"],
[/^(.+) ran into (.+)'s snare net and will miss a turn$/, "$1 cayó en la red trampa de $2 y perderá un turno", "$1 liep in het vangnet van $2 en slaat een beurt over", "$1 lief in das Fangnetz von $2 und setzt eine Runde aus"],
[/^(.+) fell into (.+)'s mud bog: back 3 squares$/, "$1 cayó en el pantano de $2: 3 casillas atrás", "$1 viel in de modderpoel van $2: 3 vakjes terug", "$1 fiel in den Schlammsumpf von $2: 3 Felder zurück"],
[/^(.+) met (.+)'s goblin thief and lost (\d+) points$/, "$1 se topó con el duende ladrón de $2 y perdió $3 puntos", "$1 ontmoette de kobold-dief van $2 en verloor $3 punten", "$1 traf auf den Kobold-Dieb von $2 und verlor $3 Punkte"],
[/^(.+) is tangled in a net and misses a turn$/, "$1 está enredado en una red y pierde un turno", "$1 zit vast in een net en slaat een beurt over", "$1 hängt im Netz fest und setzt eine Runde aus"],
[/^(.+) is caught in (.+)'s snare net and will miss the next turn\. (.+) gets \+1 point\.$/, "$1 queda atrapado en la red trampa de $2 y perderá el próximo turno. $3 gana +1 punto.", "$1 zit vast in het vangnet van $2 en slaat de volgende beurt over. $3 krijgt +1 punt.", "$1 hängt in $2s Fangnetz fest und setzt die nächste Runde aus. $3 bekommt +1 Punkt."],
[/^(.+) sinks into (.+)'s mud bog and is dragged back 3 squares\. (.+) gets \+1 point\.$/, "$1 se hunde en el pantano de $2 y retrocede 3 casillas. $3 gana +1 punto.", "$1 zakt weg in de modderpoel van $2 en wordt 3 vakjes teruggesleurd. $3 krijgt +1 punt.", "$1 versinkt in $2s Schlammsumpf und wird 3 Felder zurückgezogen. $3 bekommt +1 Punkt."],
[/^(.+) meets (.+)'s goblin thief and loses (\d+) points\. (.+) gets \+(\d+) points\.$/, "$1 se encuentra con el duende ladrón de $2 y pierde $3 puntos. $4 gana +$5 puntos.", "$1 ontmoet de kobold-dief van $2 en verliest $3 punten. $4 krijgt +$5 punten.", "$1 trifft auf $2s Kobold-Dieb und verliert $3 Punkte. $4 bekommt +$5 Punkte."],
[/^Hard answer! You found a trap to lay on the road: (\d+) in your pack\.$/, "¡Respuesta difícil! Encontraste una trampa para poner en el camino: tienes $1 en la mochila.", "Moeilijk antwoord! Je vond een valstrik om op de weg te leggen: je hebt er $1 in je tas.", "Schwere Antwort! Du hast eine Falle zum Auslegen gefunden: $1 im Rucksack."],
[/^A trap laid by (.+) waits here\. Nobody knows what it does!$/, "Una trampa de $1 espera aquí. ¡Nadie sabe qué hace!", "Hier ligt een valstrik van $1. Niemand weet wat hij doet!", "Hier wartet eine Falle von $1. Niemand weiß, was sie tut!"],
[/^sq (\d+)\/(\d+) · (.*)$/, 'cas. $1/$2 · $3', 'vak $1/$2 · $3', 'Feld $1/$2 · $3'],
[/^at castle · (.*)$/, 'en el castillo · $1', 'bij het kasteel · $1', 'an der Burg · $1'],
[/^(\d+) squares, about (\d+) min$/, '$1 casillas, unos $2 min', '$1 vakjes, ongeveer $2 min', '$1 Felder, etwa $2 Min.'],
[/^(\d+) squares · (\d+) s to answer$/, '$1 casillas · $2 s para responder', '$1 vakjes · $2 s om te antwoorden', '$1 Felder · $2 s zum Antworten'],
[/^Return to game (.+)$/, 'Volver a la partida $1', 'Terug naar spel $1', 'Zurück zum Spiel $1'],
[/^Game (\w{4})$/, 'Partida $1', 'Spel $1', 'Spiel $1'],
[/^Party \((\d+)\/6\)$/, 'Grupo ($1/6)', 'Gezelschap ($1/6)', 'Gruppe ($1/6)'],
[/^(.+) \(you\)$/, '$1 (tú)', '$1 (jij)', '$1 (du)'],
[/^Player (\d+) of (\d+)$/, 'Jugador $1 de $2', 'Speler $1 van $2', 'Spieler $1 von $2'],
[/^Player (\d+)$/, 'Jugador $1', 'Speler $1', 'Spieler $1'],
[/^Code: (.+)$/, 'Código: $1', 'Code: $1', 'Code: $1'],
[/^No game with code (.+)$/, 'No hay ninguna partida con el código $1', 'Geen spel met code $1', 'Kein Spiel mit dem Code $1'],
[/^Couldn't save: (.+)$/, 'No se pudo guardar: $1', 'Opslaan mislukt: $1', 'Speichern fehlgeschlagen: $1'],
[/^You are (.+)$/, 'Eres $1', 'Jij bent $1', 'Du bist $1'],
[/^(.+)'s turn$/, 'Turno de $1', 'Beurt van $1', '$1 ist dran'],
[/^(.+) · round (\d+)( · final round)?$/, '$t1 · ronda $2$t3', '$t1 · ronde $2$t3', '$t1 · Runde $2$t3'],
[/^(.+) is rolling…$/, '$1 está tirando…', '$1 gooit…', '$1 würfelt…'],
[/^(.+) rolled (\d+)$/, '$1 sacó un $2', '$1 gooide $2', '$1 würfelte $2'],
[/^moved to square (\d+) · (.+)$/, 'avanzó a la casilla $1 · $t2', 'ging naar vakje $1 · $t2', 'zog auf Feld $1 · $t2'],
[/^saves (\d+) squares · Hard only$/, 'ahorra $1 casillas · solo difíciles', 'scheelt $1 vakjes · alleen moeilijk', 'spart $1 Felder · nur schwer'],
[/^(.+) stands at a crossroads\.$/, '$1 está en una encrucijada.', '$1 staat op een kruispunt.', '$1 steht an einer Kreuzung.'],
[/^Skip (.+)'s turn \(not responding\)$/, 'Saltar el turno de $1 (no responde)', 'Beurt van $1 overslaan (reageert niet)', 'Zug von $1 überspringen (reagiert nicht)'],
[/^A friendly innkeeper lets (.+) choose any realm\.$/, 'Un amable tabernero deja que $t1 elija cualquier reino.', 'Een vriendelijke herbergier laat $t1 een rijk kiezen.', 'Ein freundlicher Wirt lässt $t1 ein beliebiges Reich wählen.'],
[/^you$/, 'tú', 'jou', 'dich'],
[/^(.+) reached square (\d+)$/, '$1 llegó a la casilla $2', '$1 bereikte vakje $2', '$1 erreichte Feld $2'],
[/^(.+) is choosing a realm…$/, '$1 está eligiendo un reino…', '$1 kiest een rijk…', '$1 wählt ein Reich…'],
[/^(.+) is choosing a difficulty…$/, '$1 está eligiendo la dificultad…', '$1 kiest een moeilijkheid…', '$1 wählt die Schwierigkeit…'],
[/^(Easy|Medium|Hard) · \+(\d+)$/, '$t1 · +$2', '$t1 · +$2', '$t1 · +$2'],
[/^(.+) is answering\. Play along in your head!$/, '$1 está respondiendo. ¡Juega mentalmente!', '$1 is aan het antwoorden. Denk lekker mee!', '$1 antwortet gerade. Rate im Kopf mit!'],
[/^Correct! \+(\d+)$/, '¡Correcto! +$1', 'Goed! +$1', 'Richtig! +$1'],
[/^The portal warps (.+) 3 squares ahead!$/, '¡El portal lanza a $1 3 casillas adelante!', 'Het portaal stuurt $1 3 vakjes vooruit!', 'Das Portal schleudert $1 3 Felder vor!'],
[/^(.+) reached the castle!$/, '¡$1 llegó al castillo!', '$1 bereikte het kasteel!', '$1 hat die Burg erreicht!'],
[/^(First|Second|Third|Also) to arrive(: \+\d+ bonus points)?\.( Everyone else gets one final turn\.)?$/, '$t1 en llegar$t2.$t3', '$t1 aangekomen$t2.$t3', '$t1 angekommen$t2.$t3'],
[/^: \+(\d+) bonus points$/, ': +$1 puntos extra', ': +$1 bonuspunten', ': +$1 Bonuspunkte'],
[/^· square (\d+)$/, '· casilla $1', '· vakje $1', '· Feld $1'],
[/^Stone Wall! (.+) holds the square\.$/, '¡Muro de piedra! $1 conserva su casilla.', 'Stenen muur! $1 houdt het vakje vast.', 'Steinwall! $1 behält das Feld.'],
[/^(.+) goes back to square (\d+)\.$/, '$1 vuelve a la casilla $2.', '$1 gaat terug naar vakje $2.', '$1 geht zurück auf Feld $2.'],
[/^A howling storm blows (.+) back 2 squares\.$/, 'Una tormenta aullante empuja a $1 2 casillas atrás.', 'Een huilende storm blaast $1 2 vakjes terug.', 'Ein heulender Sturm bläst $1 2 Felder zurück.'],
[/^Pass the phone to (.+)$/, 'Pasa el móvil a $1', 'Geef de telefoon aan $1', 'Gib das Handy an $1 weiter'],
[/^Waiting for (.+) to continue…$/, 'Esperando a que $1 continúe…', 'Wachten tot $1 verdergaat…', 'Warte darauf, dass $1 weitermacht…'],
[/^(.+) wins!$/, '¡$1 gana!', '$1 wint!', '$1 gewinnt!'],
[/^(.+) the (.+) rules the realm with (\d+) points$/, '$1, $t2, gobierna el reino con $3 puntos', '$1 de $t2 heerst over het rijk met $3 punten', '$1, $t2, herrscht mit $3 Punkten über das Reich'],
[/^(\d+) right · (\d+) wrong( · reached the castle)?( first)?( · square \d+)?$/, '$1 bien · $2 mal$t3$t4$t5', '$1 goed · $2 fout$t3$t4$t5', '$1 richtig · $2 falsch$t3$t4$t5'],
[/^Crossroads: everyone stops here and may take the (.+)$/, 'Encrucijada: todos se detienen aquí y pueden tomar el $t1', 'Kruispunt: iedereen stopt hier en mag de $t1 nemen', 'Kreuzung: alle halten hier an und können den $t1 nehmen'],
[/^(.+): (.+), Hard questions only$/, '$t1: $t2, solo preguntas difíciles', '$t1: $t2, alleen moeilijke vragen', '$t1: $t2, nur schwere Fragen'],
[/^Square (\d+): (.+) question$/, 'Casilla $1: pregunta de $t2', 'Vakje $1: $t2-vraag', 'Feld $1: $t2-Frage'],
[/^Square (\d+): Portal \((.+)\)\. (.+)$/, 'Casilla $1: Portal ($t2). $t3', 'Vakje $1: Portaal ($t2). $t3', 'Feld $1: Portal ($t2). $t3'],
[/^(Treasure|Storm|Fortune|Tavern|Start|Frostspire Gate): (.+)$/, '$t1: $t2', '$t1: $t2', '$t1: $t2'],
[/^· (.+)$/, '· $t1', '· $t1', '· $t1'],
[/^(.+?) · (.+)$/, '$t1 · $t2', '$t1 · $t2', '$t1 · $t2'],
// ---- the game log (kept in English in the shared game state)
[/^The quest begins!$/, '¡Comienza la aventura!', 'De queeste begint!', 'Das Abenteuer beginnt!'],
[/^(.+) rolled (\d+)( \(with \+2\))?( and stopped at a crossroads)?$/, '$1 sacó $2$t3$t4', '$1 gooide $2$t3$t4', '$1 würfelte $2$t3$t4'],
[/^(.+) took the (.+)$/, '$1 tomó el $t2', '$1 nam de $t2', '$1 nahm den $t2'],
[/^(.+) found treasure: \+1$/, '$1 encontró un tesoro: +1', '$1 vond een schat: +1', '$1 fand einen Schatz: +1'],
[/^A storm blew (.+) back 2 squares$/, 'Una tormenta empujó a $1 2 casillas atrás', 'Een storm blies $1 2 vakjes terug', 'Ein Sturm wehte $1 2 Felder zurück'],
[/^(.+) drew a fortune card$/, '$1 robó una carta de fortuna', '$1 trok een fortuinkaart', '$1 zog eine Glückskarte'],
[/^(.+) answered correctly: \+(\d+)$/, '$1 respondió bien: +$2', '$1 antwoordde goed: +$2', '$1 antwortete richtig: +$2'],
[/^(.+) ran out of time and went back$/, 'A $1 se le acabó el tiempo y retrocedió', '$1 had geen tijd meer en ging terug', '$1 hatte keine Zeit mehr und ging zurück'],
[/^(.+) answered wrong and went back$/, '$1 respondió mal y retrocedió', '$1 antwoordde fout en ging terug', '$1 antwortete falsch und ging zurück'],
[/^(.+) reached the castle! Final round$/, '¡$1 llegó al castillo! Ronda final', '$1 bereikte het kasteel! Laatste ronde', '$1 hat die Burg erreicht! Letzte Runde'],
[/^(.+) reached the castle$/, '$1 llegó al castillo', '$1 bereikte het kasteel', '$1 hat die Burg erreicht'],
[/^(.+) rallies for another turn$/, '$1 arenga para otro turno', '$1 hergroepeert voor nog een beurt', '$1 sammelt sich für einen weiteren Zug'],
[/^(.+) used (.+)$/, '$1 usó $t2', '$1 gebruikte $t2', '$1 setzte $t2 ein'],
[/^(.+) picked 1 point from (.+)'s pocket$/, '$1 sacó 1 punto del bolsillo de $2', '$1 pikte 1 punt uit de zak van $2', '$1 zog 1 Punkt aus der Tasche von $2'],
[/^(.+) hexed (.+): back 2 squares$/, '$1 hechizó a $2: 2 casillas atrás', '$1 behekste $2: 2 vakjes terug', '$1 verhexte $2: 2 Felder zurück'],
[/^(.+)'s turn was skipped$/, 'Se saltó el turno de $1', 'De beurt van $1 is overgeslagen', 'Der Zug von $1 wurde übersprungen'],
[/^(.+) is rolling$/, '$1 está tirando', '$1 gooit', '$1 würfelt']
];

const tr0 = (s, l) => {
  if (l === 'en' || !s) return s;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2];
  if (!core || !/[A-Za-z]/.test(core)) return s;
  const d = DICT[l][core]; if (d != null) return m[1] + d + m[3];
  for (const p of PATS) {
    const g = p[0].exec(core); if (!g) continue;
    const t = p[IDX[l]];
    return m[1] + t.replace(/\$(t?)(\d)/g, (_, tt, i) => { const v = g[+i] == null ? '' : g[+i]; return tt ? tr0(v, l) : v; }) + m[3];
  }
  return s;
};
const tr = s => tr0(s, lang);
/* html pieces (rules): look up a whole html string, fill {vars} */
const T = (s, vars) => { let o = lang === 'en' ? s : (DICT[lang][s] != null ? DICT[lang][s] : s); if (vars) for (const k in vars) o = o.split('{' + k + '}').join(vars[k]); return o; };

/* ---- DOM translation (original English text is remembered so a switch can go back) ---- */
const TEXT = new WeakMap(), ATTR = new WeakMap(), ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
function doText(n){
  const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || (p.closest && p.closest('[data-notr]'))) return;
  const v = n.data, e = TEXT.get(n), src = e && v === e.r ? e.o : v, out = tr(src);
  if (out !== v) n.data = out;
  TEXT.set(n, {o:src, r:out});
}
function doAttrs(el){
  for (const a of ATTRS) {
    if (!el.hasAttribute || !el.hasAttribute(a)) continue;
    const v = el.getAttribute(a); let m = ATTR.get(el); if (!m) ATTR.set(el, m = {});
    const e = m[a], src = e && v === e.r ? e.o : v, out = tr(src);
    if (out !== v) el.setAttribute(a, out);
    m[a] = {o:src, r:out};
  }
}
function walk(root){
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1) return;
  if (/^(SCRIPT|STYLE)$/.test(root.nodeName) || root.hasAttribute('data-notr')) return;
  doAttrs(root);
  for (let c = root.firstChild; c; c = c.nextSibling) walk(c);
}
let busy = false;
const mo = new MutationObserver(list => {
  if (busy) return; busy = true;
  try {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
    }
  } finally { busy = false; }
  mo.takeRecords();
});
const subs = [];
const API = window.RQI18N = {
  NAMES, ORDER, T, tr,
  get lang(){ return lang; },
  onChange(f){ subs.push(f); },
  setLang(l, quiet){
    if (!NAMES[l] || l === lang) return;
    lang = l; ls.set('rq-lang', l); document.documentElement.lang = l;
    busy = true; try { walk(document.body); } finally { busy = false; } mo.takeRecords();
    loadQ(l).then(() => { if (!quiet) subs.forEach(f => f(l)); });
    if (!quiet) subs.forEach(f => f(l));
  },
  /* translated question: {q, a:[correct, w1, w2, w3]} or null */
  q(id){ const t = QT[lang]; const x = t && t[id]; return x ? {q:x[0], a:x.slice(1)} : null; },
  qReady: () => lang === 'en' || !!QT[lang],
  /* the little language picker */
  picker(id, cur){
    return `<div class="seg langs" id="${id}" data-notr style="grid-template-columns:repeat(4,minmax(0,1fr))">${ORDER.map(l => `<button data-l="${l}" aria-pressed="${(cur || lang) === l}" lang="${l}"><b>${NAMES[l]}</b></button>`).join('')}</div>`;
  },
  bindPicker(id, cb){ document.querySelectorAll('#' + id + ' button').forEach(b => b.onclick = () => { document.querySelectorAll('#' + id + ' button').forEach(x => x.setAttribute('aria-pressed', x === b)); cb(b.dataset.l); }); }
};
const QT = {};
function loadQ(l){
  if (l === 'en' || QT[l]) return Promise.resolve();
  return fetch('q.' + l + '.json').then(r => r.json()).then(a => { QT[l] = a; }).catch(e => console.warn('translations', e));
}
function boot(){
  document.documentElement.lang = lang;
  mo.observe(document.body, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:ATTRS});
  walk(document.body); loadQ(lang).then(() => subs.forEach(f => f(lang)));
}
if (document.body) boot(); else addEventListener('DOMContentLoaded', boot);
})();
