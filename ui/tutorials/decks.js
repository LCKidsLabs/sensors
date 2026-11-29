'use strict';

/**
 * @fileoverview Tutorial decks for the tutorial panel (core/arc-tutorials.js).
 * Every string is given in en, es, fr and ru; a missing language falls back to
 * English. Image paths are relative to ui/. Images carry no text that needs
 * translating, so one set serves every language. See ARROWCIRCUITS.md
 * ("Tutorials") for how to add a deck.
 *
 * Step fields: image, text {lang: string}, alt {lang: string}, and optionally
 * action: 'loadFinished' (teachers only, needs deck.finished) or 'installHcsr04'.
 */
window.arcTutorialData = {
  ui: {
    en: {
      button: 'Tutorials',
      pickerTitle: 'Tutorials',
      pickerIntro: 'Pick a tutorial. It opens in a small card next to your blocks.',
      pagePickerIntro: 'Pick a tutorial to follow step by step.',
      stepsNav: 'Tutorial steps',
      steps: '%1 steps',
      stepOf: 'Step %1 of %2',
      prev: 'Previous step',
      next: 'Next step',
      close: 'Close the tutorial',
      closePicker: 'Close',
      minimise: 'Shrink the tutorial',
      expand: 'Show the tutorial',
      all: 'All tutorials',
      popout: 'Open in a new window',
      print: 'Print',
      enlarge: 'Show the picture bigger',
      closeZoom: 'Close the picture',
      language: 'Language',
      loadFinished: 'Load the finished program',
      loadFinishedNote: 'For teachers: opens it as a new project. The open project stays as it is.',
      loaded: 'The finished program is open as a new project. Your own project is still in your project list.',
      loadFailed: 'The finished program could not be loaded. Check your connection and try again.',
      installHcsr04: 'Install the HC-SR04 library',
      installNote: 'Connect your Pico W first.'
    },
    es: {
      button: 'Tutoriales',
      pickerTitle: 'Tutoriales',
      pickerIntro: 'Elige un tutorial. Se abre en una tarjeta pequeña al lado de tus bloques.',
      pagePickerIntro: 'Elige un tutorial para seguirlo paso a paso.',
      stepsNav: 'Pasos del tutorial',
      steps: '%1 pasos',
      stepOf: 'Paso %1 de %2',
      prev: 'Paso anterior',
      next: 'Paso siguiente',
      close: 'Cerrar el tutorial',
      closePicker: 'Cerrar',
      minimise: 'Encoger el tutorial',
      expand: 'Mostrar el tutorial',
      all: 'Todos los tutoriales',
      popout: 'Abrir en una ventana nueva',
      print: 'Imprimir',
      enlarge: 'Ver la imagen más grande',
      closeZoom: 'Cerrar la imagen',
      language: 'Idioma',
      loadFinished: 'Cargar el programa terminado',
      loadFinishedNote: 'Para docentes: se abre como un proyecto nuevo. El proyecto abierto no cambia.',
      loaded: 'El programa terminado está abierto como un proyecto nuevo. Tu proyecto sigue en tu lista de proyectos.',
      loadFailed: 'No se pudo cargar el programa terminado. Revisa tu conexión e inténtalo de nuevo.',
      installHcsr04: 'Instalar la biblioteca HC-SR04',
      installNote: 'Primero conecta tu Pico W.'
    },
    fr: {
      button: 'Tutoriels',
      pickerTitle: 'Tutoriels',
      pickerIntro: 'Choisis un tutoriel. Il s’ouvre dans une petite carte à côté de tes blocs.',
      pagePickerIntro: 'Choisis un tutoriel à suivre pas à pas.',
      stepsNav: 'Étapes du tutoriel',
      steps: '%1 étapes',
      stepOf: 'Étape %1 sur %2',
      prev: 'Étape précédente',
      next: 'Étape suivante',
      close: 'Fermer le tutoriel',
      closePicker: 'Fermer',
      minimise: 'Réduire le tutoriel',
      expand: 'Afficher le tutoriel',
      all: 'Tous les tutoriels',
      popout: 'Ouvrir dans une nouvelle fenêtre',
      print: 'Imprimer',
      enlarge: 'Agrandir l’image',
      closeZoom: 'Fermer l’image',
      language: 'Langue',
      loadFinished: 'Charger le programme terminé',
      loadFinishedNote: 'Pour les enseignants : il s’ouvre comme un nouveau projet. Le projet ouvert ne change pas.',
      loaded: 'Le programme terminé est ouvert comme un nouveau projet. Ton projet est toujours dans ta liste de projets.',
      loadFailed: 'Impossible de charger le programme terminé. Vérifie ta connexion et réessaie.',
      installHcsr04: 'Installer la bibliothèque HC-SR04',
      installNote: 'Connecte d’abord ta Pico W.'
    },
    ru: {
      button: 'Уроки',
      pickerTitle: 'Уроки',
      pickerIntro: 'Выбери урок. Он откроется в маленькой карточке рядом с блоками.',
      pagePickerIntro: 'Выбери урок и проходи его шаг за шагом.',
      stepsNav: 'Шаги урока',
      steps: 'Шагов: %1',
      stepOf: 'Шаг %1 из %2',
      prev: 'Предыдущий шаг',
      next: 'Следующий шаг',
      close: 'Закрыть урок',
      closePicker: 'Закрыть',
      minimise: 'Свернуть урок',
      expand: 'Показать урок',
      all: 'Все уроки',
      popout: 'Открыть в новом окне',
      print: 'Печать',
      enlarge: 'Увеличить картинку',
      closeZoom: 'Закрыть картинку',
      language: 'Язык',
      loadFinished: 'Загрузить готовую программу',
      loadFinishedNote: 'Для учителей: откроется как новый проект. Открытый проект не изменится.',
      loaded: 'Готовая программа открыта как новый проект. Твой проект остался в списке проектов.',
      loadFailed: 'Не удалось загрузить готовую программу. Проверь подключение и попробуй ещё раз.',
      installHcsr04: 'Установить библиотеку HC-SR04',
      installNote: 'Сначала подключи Pico W.'
    }
  },

  decks: [
    {
      id: 'getStarted',
      thumb: 'tutorials/getStarted/thumb.webp',
      name: {
        en: 'Get started with Arrow Sensors',
        es: 'Primeros pasos con Arrow Sensors',
        fr: 'Bien démarrer avec Arrow Sensors',
        ru: 'Начало работы с Arrow Sensors'
      },
      summary: {
        en: 'Blink the LED on a Raspberry Pi Pico W.',
        es: 'Haz parpadear el LED de una Raspberry Pi Pico W.',
        fr: 'Fais clignoter la LED d’une Raspberry Pi Pico W.',
        ru: 'Помигай светодиодом на Raspberry Pi Pico W.'
      },
      steps: [
        {
          image: 'tutorials/getStarted/01-board.webp',
          text: {
            en: 'First, pick your board. Open the board list at the top and choose Raspberry Pi Pico W.',
            es: 'Primero elige tu placa. Abre la lista de placas de arriba y elige Raspberry Pi Pico W.',
            fr: 'D’abord, choisis ta carte. Ouvre la liste des cartes en haut et choisis Raspberry Pi Pico W.',
            ru: 'Сначала выбери плату. Открой список плат вверху и выбери Raspberry Pi Pico W.'
          },
          alt: {
            en: 'The board list at the top of the editor, set to Raspberry Pi Pico W.',
            es: 'La lista de placas arriba del editor, con Raspberry Pi Pico W elegida.',
            fr: 'La liste des cartes en haut de l’éditeur, réglée sur Raspberry Pi Pico W.',
            ru: 'Список плат вверху редактора, выбрана Raspberry Pi Pico W.'
          }
        },
        {
          image: 'tutorials/getStarted/02-toolbox.webp',
          text: {
            en: 'The blocks live in the toolbox on the left. Click a group, like Loops, to see its blocks.',
            es: 'Los bloques están en la caja de herramientas de la izquierda. Haz clic en un grupo, como Secuencias, para ver sus bloques.',
            fr: 'Les blocs sont dans la boîte à outils à gauche. Clique sur un groupe, comme Boucles, pour voir ses blocs.',
            ru: 'Блоки лежат в панели инструментов слева. Нажми на группу, например Loops, чтобы увидеть её блоки.'
          },
          alt: {
            en: 'The Loops group is open in the toolbox and shows loop blocks.',
            es: 'El grupo Secuencias está abierto y muestra bloques de bucle.',
            fr: 'Le groupe Boucles est ouvert et montre des blocs de boucle.',
            ru: 'Открыта группа Loops с блоками циклов.'
          }
        },
        {
          image: 'tutorials/getStarted/03-loop.webp',
          text: {
            en: 'Drag the “repeat while” block onto the white workspace. Then open Logic and plug a “true” block into it. Now everything inside the loop runs again and again.',
            es: 'Arrastra el bloque “repetir mientras” al área blanca. Luego abre Lógica y conecta un bloque “verdadero”. Ahora todo lo que pongas dentro se repite una y otra vez.',
            fr: 'Fais glisser le bloc « répéter tant que » sur l’espace blanc. Puis ouvre Logique et branche-y un bloc « vrai ». Tout ce qui est dans la boucle se répète encore et encore.',
            ru: 'Перетащи блок «repeat while» на белое поле. Затем открой Logic и вставь в него блок «true». Теперь всё внутри цикла повторяется снова и снова.'
          },
          alt: {
            en: 'A repeat while true block on the workspace.',
            es: 'Un bloque repetir mientras verdadero en el área de trabajo.',
            fr: 'Un bloc répéter tant que vrai sur l’espace de travail.',
            ru: 'Блок «repeat while true» на рабочем поле.'
          }
        },
        {
          image: 'tutorials/getStarted/04-led.webp',
          text: {
            en: 'Open Machine › In/Out Pins. Put two “set output pin” blocks inside the loop. Choose LED as the pin: set the first to true (on) and the second to false (off).',
            es: 'Abre Machine › In/Out Pins. Pon dos bloques “set output pin” dentro del bucle. Elige LED como pin: el primero en true (encendido) y el segundo en false (apagado).',
            fr: 'Ouvre Machine › In/Out Pins. Mets deux blocs « set output pin » dans la boucle. Choisis LED comme broche : le premier à true (allumé), le second à false (éteint).',
            ru: 'Открой Machine › In/Out Pins. Положи в цикл два блока «set output pin». Выбери вывод LED: первый поставь в true (включить), второй в false (выключить).'
          },
          alt: {
            en: 'Two set output pin LED blocks inside the loop, one true and one false.',
            es: 'Dos bloques set output pin LED dentro del bucle, uno true y otro false.',
            fr: 'Deux blocs set output pin LED dans la boucle, l’un à true et l’autre à false.',
            ru: 'Два блока set output pin LED в цикле: один true, другой false.'
          }
        },
        {
          image: 'tutorials/getStarted/05-blink.webp',
          text: {
            en: 'The LED changes too fast to see. From Timing, add a “delay 0.5 seconds” block after each “set output pin”. That is your blink program!',
            es: 'El LED cambia demasiado rápido para verlo. Desde Timing, añade un bloque “delay 0.5 seconds” después de cada “set output pin”. ¡Ese es tu programa de parpadeo!',
            fr: 'La LED change trop vite pour qu’on la voie. Depuis Timing, ajoute un bloc « delay 0.5 seconds » après chaque « set output pin ». Voilà ton programme de clignotement !',
            ru: 'Светодиод переключается слишком быстро. Из группы Timing добавь блок «delay 0.5 seconds» после каждого «set output pin». Вот и программа мигания!'
          },
          alt: {
            en: 'The finished blink program: LED on, wait, LED off, wait, inside a loop.',
            es: 'El programa de parpadeo terminado: LED encendido, esperar, LED apagado, esperar, dentro de un bucle.',
            fr: 'Le programme de clignotement terminé : LED allumée, attendre, LED éteinte, attendre, dans une boucle.',
            ru: 'Готовая программа мигания: включить LED, ждать, выключить LED, ждать — внутри цикла.'
          }
        },
        {
          image: 'tutorials/getStarted/06-connect.webp',
          text: {
            en: 'Plug your Pico W into the computer with a USB cable. Click the channel button and choose Serial (USB), then click the connect button and pick your board in the list that opens.',
            es: 'Conecta tu Pico W al ordenador con un cable USB. Haz clic en el botón de canal y elige Serial (USB); luego haz clic en el botón de conectar y elige tu placa en la lista.',
            fr: 'Branche ta Pico W à l’ordinateur avec un câble USB. Clique sur le bouton de canal et choisis Serial (USB), puis clique sur le bouton de connexion et choisis ta carte dans la liste.',
            ru: 'Подключи Pico W к компьютеру USB-кабелем. Нажми кнопку канала и выбери Serial (USB), затем нажми кнопку подключения и выбери свою плату в списке.'
          },
          alt: {
            en: 'The channel and connect buttons at the top of the editor are circled.',
            es: 'Los botones de canal y de conectar, arriba del editor, están marcados.',
            fr: 'Les boutons de canal et de connexion en haut de l’éditeur sont entourés.',
            ru: 'Кнопки канала и подключения вверху редактора обведены.'
          }
        },
        {
          image: 'tutorials/getStarted/07-run.webp',
          text: {
            en: 'Click Run (the ▶ button). The LED on your Pico W blinks! The Console tab shows what the board says, like error messages if something is wrong.',
            es: 'Haz clic en Ejecutar (el botón ▶). ¡El LED de tu Pico W parpadea! La pestaña Console muestra lo que dice la placa, por ejemplo mensajes de error.',
            fr: 'Clique sur Exécuter (le bouton ▶). La LED de ta Pico W clignote ! L’onglet Console montre ce que dit la carte, comme les messages d’erreur.',
            ru: 'Нажми «Запуск» (кнопка ▶). Светодиод на Pico W мигает! Во вкладке Console видно, что пишет плата, например сообщения об ошибках.'
          },
          alt: {
            en: 'The Console tab, with the Run button circled.',
            es: 'La pestaña Console, con el botón Ejecutar marcado.',
            fr: 'L’onglet Console, avec le bouton Exécuter entouré.',
            ru: 'Вкладка Console, кнопка запуска обведена.'
          }
        },
        {
          image: 'tutorials/getStarted/08-saved.webp',
          text: {
            en: 'You never need to press Save: your project saves itself to your Arrow Circuits account. Open the account button (top right) to see all your projects.',
            es: 'No hace falta guardar: tu proyecto se guarda solo en tu cuenta de Arrow Circuits. Abre el botón de cuenta (arriba a la derecha) para ver todos tus proyectos.',
            fr: 'Pas besoin d’enregistrer : ton projet s’enregistre tout seul dans ton compte Arrow Circuits. Ouvre le bouton du compte (en haut à droite) pour voir tous tes projets.',
            ru: 'Сохранять вручную не нужно: проект сам сохраняется в твоей учётной записи Arrow Circuits. Нажми кнопку учётной записи (вверху справа), чтобы увидеть все проекты.'
          },
          alt: {
            en: 'The account panel with the project list.',
            es: 'El panel de la cuenta con la lista de proyectos.',
            fr: 'Le panneau du compte avec la liste des projets.',
            ru: 'Панель учётной записи со списком проектов.'
          }
        }
      ]
    },

    {
      id: 'trafficLight',
      thumb: 'tutorials/trafficLight/thumb.webp',
      finished: 'tutorials/trafficLight/TrafficLight.bipes.xml',
      name: {
        en: 'Traffic Light with a Distance Sensor',
        es: 'Semáforo con sensor de distancia',
        fr: 'Feu tricolore avec capteur de distance',
        ru: 'Светофор с датчиком расстояния'
      },
      summary: {
        en: 'Red, yellow or green, depending on how close your hand is.',
        es: 'Rojo, amarillo o verde, según lo cerca que esté tu mano.',
        fr: 'Rouge, jaune ou vert, selon la distance de ta main.',
        ru: 'Красный, жёлтый или зелёный — смотря как близко рука.'
      },
      steps: [
        {
          image: 'tutorials/trafficLight/01-finished.webp',
          text: {
            en: 'Let’s build a traffic light that knows how far away things are. Hand close: red. A bit further: yellow. Far away: green.',
            es: 'Vamos a construir un semáforo que sabe a qué distancia están las cosas. Mano cerca: rojo. Un poco más lejos: amarillo. Lejos: verde.',
            fr: 'Construisons un feu tricolore qui sait à quelle distance sont les objets. Main proche : rouge. Un peu plus loin : jaune. Loin : vert.',
            ru: 'Соберём светофор, который знает, далеко ли предметы. Рука близко — красный. Чуть дальше — жёлтый. Далеко — зелёный.'
          },
          alt: {
            en: 'The finished traffic light on a breadboard, with the distance sensor, three LEDs and a USB cable.',
            es: 'El semáforo terminado en una protoboard, con el sensor de distancia, tres LED y un cable USB.',
            fr: 'Le feu tricolore terminé sur une plaque d’essai, avec le capteur de distance, trois LED et un câble USB.',
            ru: 'Готовый светофор на макетной плате: датчик расстояния, три светодиода и USB-кабель.'
          }
        },
        {
          image: 'tutorials/trafficLight/02-parts.webp',
          text: {
            en: 'You need: a Raspberry Pi Pico W, a breadboard, an RCWL-1601 distance sensor, a red, a yellow and a green LED, three 330 Ω resistors, jumper wires and a USB cable. The RCWL-1601 works like an HC-SR04, so it uses the HCSR04 blocks.',
            es: 'Necesitas: una Raspberry Pi Pico W, una protoboard, un sensor de distancia RCWL-1601, un LED rojo, uno amarillo y uno verde, tres resistencias de 330 Ω, cables y un cable USB. El RCWL-1601 funciona como un HC-SR04, así que usa los bloques HCSR04.',
            fr: 'Il te faut : une Raspberry Pi Pico W, une plaque d’essai, un capteur de distance RCWL-1601, une LED rouge, une jaune et une verte, trois résistances de 330 Ω, des fils et un câble USB. Le RCWL-1601 fonctionne comme un HC-SR04 : il utilise donc les blocs HCSR04.',
            ru: 'Понадобятся: Raspberry Pi Pico W, макетная плата, датчик расстояния RCWL-1601, красный, жёлтый и зелёный светодиоды, три резистора на 330 Ом, провода и USB-кабель. RCWL-1601 работает как HC-SR04, поэтому для него подходят блоки HCSR04.'
          },
          alt: {
            en: 'The parts: breadboard, Pico W, distance sensor, three LEDs and three resistors.',
            es: 'Las piezas: protoboard, Pico W, sensor de distancia, tres LED y tres resistencias.',
            fr: 'Les pièces : plaque d’essai, Pico W, capteur de distance, trois LED et trois résistances.',
            ru: 'Детали: макетная плата, Pico W, датчик расстояния, три светодиода и три резистора.'
          }
        },
        {
          image: 'tutorials/trafficLight/03-breadboard.webp',
          text: {
            en: 'A quick breadboard tour: the five holes in each short column are joined inside. The long power bars along the edges are joined along their length, but they break in the middle.',
            es: 'Un repaso rápido de la protoboard: los cinco agujeros de cada columna corta están unidos por dentro. Las barras largas de los bordes están unidas a lo largo, pero se cortan en el centro.',
            fr: 'Petit tour de la plaque d’essai : les cinq trous de chaque petite colonne sont reliés à l’intérieur. Les longues barres d’alimentation sur les bords sont reliées sur leur longueur, mais coupées au milieu.',
            ru: 'Коротко о макетной плате: пять отверстий в каждом коротком столбике соединены внутри. Длинные шины питания по краям соединены по всей длине, но разорваны посередине.'
          },
          alt: {
            en: 'A breadboard diagram showing the power bars, the columns and the gap in the middle of the power bars.',
            es: 'Un esquema de la protoboard con las barras de alimentación, las columnas y el corte en el centro.',
            fr: 'Un schéma de la plaque d’essai : les barres d’alimentation, les colonnes et la coupure au milieu.',
            ru: 'Схема макетной платы: шины питания, столбики и разрыв шин посередине.'
          }
        },
        {
          image: 'tutorials/trafficLight/04-wires.webp',
          text: {
            en: 'Put the wires in first, exactly as in the picture: the red and black power wires on the left, the two short wires that join the power bars in the middle, the long red wire, and the orange, yellow and green wires along the bottom.',
            es: 'Pon primero los cables, igual que en la imagen: los cables rojo y negro de alimentación a la izquierda, los dos cables cortos que unen las barras en el centro, el cable rojo largo y los cables naranja, amarillo y verde abajo.',
            fr: 'Place d’abord les fils, exactement comme sur l’image : les fils rouge et noir d’alimentation à gauche, les deux petits fils qui relient les barres au milieu, le long fil rouge, et les fils orange, jaune et vert en bas.',
            ru: 'Сначала вставь провода точно как на картинке: красный и чёрный провода питания слева, два коротких провода, соединяющих шины посередине, длинный красный провод и оранжевый, жёлтый и зелёный провода внизу.'
          },
          alt: {
            en: 'Wiring diagram of the breadboard with only the wires in place.',
            es: 'Esquema de la protoboard con solo los cables colocados.',
            fr: 'Schéma de la plaque d’essai avec seulement les fils en place.',
            ru: 'Схема макетной платы: вставлены только провода.'
          }
        },
        {
          image: 'tutorials/trafficLight/05-pico-leds.webp',
          text: {
            en: 'Push in the Pico W with its USB plug on the left. Add the three LEDs and the resistors. Each LED’s short leg goes in the power bar with the blue line; the long leg goes in the column with its resistor.',
            es: 'Coloca la Pico W con el conector USB a la izquierda. Añade los tres LED y las resistencias. La pata corta de cada LED va en la barra con la línea azul; la pata larga va en la columna de su resistencia.',
            fr: 'Enfonce la Pico W avec sa prise USB à gauche. Ajoute les trois LED et les résistances. La patte courte de chaque LED va dans la barre avec la ligne bleue ; la patte longue va dans la colonne de sa résistance.',
            ru: 'Вставь Pico W разъёмом USB влево. Добавь три светодиода и резисторы. Короткая ножка каждого светодиода идёт в шину с синей линией, длинная — в столбик со своим резистором.'
          },
          alt: {
            en: 'Wiring diagram with the Pico W, the red, yellow and green LEDs and their resistors added.',
            es: 'Esquema con la Pico W, los LED rojo, amarillo y verde y sus resistencias.',
            fr: 'Schéma avec la Pico W, les LED rouge, jaune et verte et leurs résistances.',
            ru: 'Схема с Pico W, красным, жёлтым и зелёным светодиодами и резисторами.'
          }
        },
        {
          image: 'tutorials/trafficLight/06-sensor.webp',
          text: {
            en: 'Push the distance sensor into the top row, just above the Pico W, as in the photo. Its TRIG pin shares a column with GP16 and its ECHO pin with GP17.',
            es: 'Coloca el sensor de distancia en la fila de arriba, justo encima de la Pico W, como en la foto. Su pin TRIG comparte columna con GP16 y su pin ECHO con GP17.',
            fr: 'Enfonce le capteur de distance dans la rangée du haut, juste au-dessus de la Pico W, comme sur la photo. Sa broche TRIG partage une colonne avec GP16 et sa broche ECHO avec GP17.',
            ru: 'Вставь датчик расстояния в верхний ряд, прямо над Pico W, как на фото. Его вывод TRIG стоит в одном столбике с GP16, а ECHO — с GP17.'
          },
          alt: {
            en: 'Photo of the distance sensor plugged in above the Pico W.',
            es: 'Foto del sensor de distancia colocado encima de la Pico W.',
            fr: 'Photo du capteur de distance branché au-dessus de la Pico W.',
            ru: 'Фото: датчик расстояния вставлен над Pico W.'
          }
        },
        {
          image: 'tutorials/trafficLight/07-usb.webp',
          text: {
            en: 'Plug the USB cable into the Pico W and into your computer.',
            es: 'Conecta el cable USB a la Pico W y a tu ordenador.',
            fr: 'Branche le câble USB sur la Pico W et sur ton ordinateur.',
            ru: 'Подключи USB-кабель к Pico W и к компьютеру.'
          },
          alt: {
            en: 'Photo of the USB cable plugged into the Pico W on the breadboard.',
            es: 'Foto del cable USB conectado a la Pico W en la protoboard.',
            fr: 'Photo du câble USB branché sur la Pico W.',
            ru: 'Фото: USB-кабель подключён к Pico W на макетной плате.'
          }
        },
        {
          image: 'tutorials/trafficLight/08-board.webp',
          text: {
            en: 'In the editor, choose Raspberry Pi Pico W in the board list. In the Project Info block, type Traffic Light as the description: that is your project’s name.',
            es: 'En el editor, elige Raspberry Pi Pico W en la lista de placas. En el bloque Project Info, escribe Traffic Light (Semáforo) como descripción: es el nombre de tu proyecto.',
            fr: 'Dans l’éditeur, choisis Raspberry Pi Pico W dans la liste des cartes. Dans le bloc Project Info, écris Traffic Light (Feu tricolore) comme description : c’est le nom de ton projet.',
            ru: 'В редакторе выбери Raspberry Pi Pico W в списке плат. В блоке Project Info впиши описание Traffic Light (Светофор) — это название проекта.'
          },
          alt: {
            en: 'The board list set to Raspberry Pi Pico W and a Project Info block named Traffic Light.',
            es: 'La lista de placas en Raspberry Pi Pico W y un bloque Project Info llamado Traffic Light.',
            fr: 'La liste des cartes sur Raspberry Pi Pico W et un bloc Project Info nommé Traffic Light.',
            ru: 'В списке плат выбрана Raspberry Pi Pico W, блок Project Info называется Traffic Light.'
          }
        },
        {
          image: 'tutorials/getStarted/06-connect.webp',
          text: {
            en: 'Connect the Pico W: click the channel button and choose Serial (USB), then click the connect button and pick your board in the list.',
            es: 'Conecta la Pico W: haz clic en el botón de canal y elige Serial (USB); luego haz clic en el botón de conectar y elige tu placa en la lista.',
            fr: 'Connecte la Pico W : clique sur le bouton de canal et choisis Serial (USB), puis clique sur le bouton de connexion et choisis ta carte dans la liste.',
            ru: 'Подключи Pico W: нажми кнопку канала и выбери Serial (USB), затем нажми кнопку подключения и выбери плату в списке.'
          },
          alt: {
            en: 'The channel and connect buttons at the top of the editor are circled.',
            es: 'Los botones de canal y de conectar, arriba del editor, están marcados.',
            fr: 'Les boutons de canal et de connexion en haut de l’éditeur sont entourés.',
            ru: 'Кнопки канала и подключения вверху редактора обведены.'
          }
        },
        {
          image: 'tutorials/trafficLight/10-library.webp',
          action: 'installHcsr04',
          text: {
            en: 'The distance sensor needs a helper library on the board. With the Pico W connected, click Install HCSR04 library, here or in Sensors › Ultrasound. Each board needs it only once.',
            es: 'El sensor de distancia necesita una biblioteca en la placa. Con la Pico W conectada, haz clic en Install HCSR04 library, aquí o en Sensors › Ultrasound. Cada placa la necesita solo una vez.',
            fr: 'Le capteur de distance a besoin d’une bibliothèque sur la carte. Avec la Pico W connectée, clique sur Install HCSR04 library, ici ou dans Sensors › Ultrasound. Une seule fois par carte suffit.',
            ru: 'Датчику расстояния нужна библиотека на плате. Когда Pico W подключена, нажми Install HCSR04 library здесь или в Sensors › Ultrasound. Для каждой платы это нужно один раз.'
          },
          alt: {
            en: 'The Sensors › Ultrasound group with the Install HCSR04 library button circled.',
            es: 'El grupo Sensors › Ultrasound con el botón Install HCSR04 library marcado.',
            fr: 'Le groupe Sensors › Ultrasound avec le bouton Install HCSR04 library entouré.',
            ru: 'Группа Sensors › Ultrasound, кнопка Install HCSR04 library обведена.'
          }
        },
        {
          image: 'tutorials/trafficLight/11-variable.webp',
          text: {
            en: 'Open Variables, click Create variable… and call it distance. It will hold how far away your hand is, in millimetres.',
            es: 'Abre Variables, haz clic en Crear variable… y llámala distance. Guardará a qué distancia está tu mano, en milímetros.',
            fr: 'Ouvre Variables, clique sur Créer une variable… et appelle-la distance. Elle contiendra la distance de ta main, en millimètres.',
            ru: 'Открой Variables, нажми «Create variable…» и назови её distance. В ней будет расстояние до руки в миллиметрах.'
          },
          alt: {
            en: 'The Variables group with the new distance variable.',
            es: 'El grupo Variables con la nueva variable distance.',
            fr: 'Le groupe Variables avec la nouvelle variable distance.',
            ru: 'Группа Variables с новой переменной distance.'
          }
        },
        {
          image: 'tutorials/trafficLight/12-start-sensor.webp',
          text: {
            en: 'From Sensors › Ultrasound, drag “Start HCSR04 Ultrasound Sensor” onto the workspace. Set the echo pin to GPIO17 and the trigger pin to GPIO16.',
            es: 'Desde Sensors › Ultrasound, arrastra “Start HCSR04 Ultrasound Sensor” al área de trabajo. Pon el pin echo en GPIO17 y el pin trigger en GPIO16.',
            fr: 'Depuis Sensors › Ultrasound, fais glisser « Start HCSR04 Ultrasound Sensor » sur l’espace de travail. Règle la broche echo sur GPIO17 et la broche trigger sur GPIO16.',
            ru: 'Из Sensors › Ultrasound перетащи «Start HCSR04 Ultrasound Sensor» на поле. Поставь вывод echo на GPIO17, а trigger — на GPIO16.'
          },
          alt: {
            en: 'The Start HCSR04 Ultrasound Sensor block with echo pin GPIO17 and trigger pin GPIO16.',
            es: 'El bloque Start HCSR04 Ultrasound Sensor con echo en GPIO17 y trigger en GPIO16.',
            fr: 'Le bloc Start HCSR04 Ultrasound Sensor avec echo sur GPIO17 et trigger sur GPIO16.',
            ru: 'Блок Start HCSR04 Ultrasound Sensor: echo — GPIO17, trigger — GPIO16.'
          }
        },
        {
          image: 'tutorials/trafficLight/13-clear-lights.webp',
          text: {
            en: 'Open Functions and drag out a “to do something” block. Rename it clearLights. Inside, put three “set output pin” blocks (Machine › In/Out Pins) for GPIO14, GPIO13 and GPIO12, all set to false. This turns every light off.',
            es: 'Abre Funciones y saca un bloque “para hacer algo”. Cámbiale el nombre a clearLights. Dentro, pon tres bloques “set output pin” (Machine › In/Out Pins) para GPIO14, GPIO13 y GPIO12, todos en false. Así se apagan todas las luces.',
            fr: 'Ouvre Fonctions et sors un bloc « pour faire quelque chose ». Renomme-le clearLights. Dedans, mets trois blocs « set output pin » (Machine › In/Out Pins) pour GPIO14, GPIO13 et GPIO12, tous à false. Cela éteint toutes les lumières.',
            ru: 'Открой Functions и вытащи блок «to do something». Переименуй его в clearLights. Положи внутрь три блока «set output pin» (Machine › In/Out Pins) для GPIO14, GPIO13 и GPIO12, все в false. Так выключаются все огни.'
          },
          alt: {
            en: 'The clearLights function with three set output pin blocks, all false.',
            es: 'La función clearLights con tres bloques set output pin, todos en false.',
            fr: 'La fonction clearLights avec trois blocs set output pin, tous à false.',
            ru: 'Функция clearLights с тремя блоками set output pin, все false.'
          }
        },
        {
          image: 'tutorials/trafficLight/14-update-red.webp',
          text: {
            en: 'Make a second function called updateLights. Add an “if” block from Logic and test “distance < 50”. Inside it, turn the red light (GPIO14) on and the other two off.',
            es: 'Crea una segunda función llamada updateLights. Añade un bloque “si” de Lógica y comprueba “distance < 50”. Dentro, enciende la luz roja (GPIO14) y apaga las otras dos.',
            fr: 'Crée une deuxième fonction appelée updateLights. Ajoute un bloc « si » de Logique et teste « distance < 50 ». Dedans, allume la lumière rouge (GPIO14) et éteins les deux autres.',
            ru: 'Сделай вторую функцию updateLights. Добавь блок «if» из Logic с условием «distance < 50». Внутри включи красный (GPIO14), а два других выключи.'
          },
          alt: {
            en: 'The updateLights function: if distance is less than 50, red on, yellow and green off.',
            es: 'La función updateLights: si distance es menor que 50, rojo encendido, amarillo y verde apagados.',
            fr: 'La fonction updateLights : si distance est inférieure à 50, rouge allumé, jaune et vert éteints.',
            ru: 'Функция updateLights: если distance меньше 50 — красный включён, жёлтый и зелёный выключены.'
          }
        },
        {
          image: 'tutorials/trafficLight/15-else-if.webp',
          text: {
            en: 'Click the blue gear on the “if” block. In the little box that opens, drag “else if” and then “else” under “if”. Now your “if” has three parts.',
            es: 'Haz clic en el engranaje azul del bloque “si”. En el cuadro que se abre, arrastra “sino si” y luego “sino” debajo de “si”. Ahora tu “si” tiene tres partes.',
            fr: 'Clique sur l’engrenage bleu du bloc « si ». Dans la petite fenêtre, fais glisser « sinon si » puis « sinon » sous « si ». Ton « si » a maintenant trois parties.',
            ru: 'Нажми синюю шестерёнку на блоке «if». В открывшемся окошке перетащи «else if», а потом «else» под «if». Теперь у «if» три части.'
          },
          alt: {
            en: 'The if block with its gear open, showing if, else if and else.',
            es: 'El bloque si con el engranaje abierto: si, sino si y sino.',
            fr: 'Le bloc si avec l’engrenage ouvert : si, sinon si et sinon.',
            ru: 'Блок «if» с открытой шестерёнкой: if, else if, else.'
          }
        },
        {
          image: 'tutorials/trafficLight/16-update-all.webp',
          text: {
            en: 'In “else if”, test “distance < 100” and turn only the yellow light (GPIO13) on. In “else”, turn only the green light (GPIO12) on.',
            es: 'En “sino si”, comprueba “distance < 100” y enciende solo la luz amarilla (GPIO13). En “sino”, enciende solo la luz verde (GPIO12).',
            fr: 'Dans « sinon si », teste « distance < 100 » et allume seulement la lumière jaune (GPIO13). Dans « sinon », allume seulement la lumière verte (GPIO12).',
            ru: 'В «else if» проверь «distance < 100» и включи только жёлтый (GPIO13). В «else» включи только зелёный (GPIO12).'
          },
          alt: {
            en: 'The finished updateLights function with red, yellow and green parts.',
            es: 'La función updateLights terminada con las partes roja, amarilla y verde.',
            fr: 'La fonction updateLights terminée avec les parties rouge, jaune et verte.',
            ru: 'Готовая функция updateLights с красной, жёлтой и зелёной частями.'
          }
        },
        {
          image: 'tutorials/trafficLight/17-main-loop.webp',
          text: {
            en: 'Now the main program. From Functions, put “clearLights” under the sensor block. Then add “repeat 100 times” from Loops.',
            es: 'Ahora el programa principal. Desde Funciones, pon “clearLights” debajo del bloque del sensor. Luego añade “repetir 100 veces” de Secuencias.',
            fr: 'Passons au programme principal. Depuis Fonctions, mets « clearLights » sous le bloc du capteur. Puis ajoute « répéter 100 fois » de Boucles.',
            ru: 'Теперь основная программа. Из Functions поставь «clearLights» под блок датчика. Затем добавь «repeat 100 times» из Loops.'
          },
          alt: {
            en: 'The sensor block, then clearLights, then an empty repeat 100 times loop.',
            es: 'El bloque del sensor, luego clearLights y un bucle repetir 100 veces vacío.',
            fr: 'Le bloc du capteur, puis clearLights, puis une boucle répéter 100 fois vide.',
            ru: 'Блок датчика, затем clearLights и пустой цикл «repeat 100 times».'
          }
        },
        {
          image: 'tutorials/trafficLight/18-read-distance.webp',
          text: {
            en: 'Inside the loop, put “set distance to” from Variables, and plug “Get distance (Ultrasound sensor)” into it.',
            es: 'Dentro del bucle, pon “establecer distance a” de Variables y conecta en él “Get distance (Ultrasound sensor)”.',
            fr: 'Dans la boucle, mets « définir distance à » de Variables et branche-y « Get distance (Ultrasound sensor) ».',
            ru: 'Внутрь цикла положи «set distance to» из Variables и вставь в него «Get distance (Ultrasound sensor)».'
          },
          alt: {
            en: 'Inside the loop: set distance to Get distance.',
            es: 'Dentro del bucle: establecer distance a Get distance.',
            fr: 'Dans la boucle : définir distance à Get distance.',
            ru: 'В цикле: set distance to Get distance.'
          }
        },
        {
          image: 'tutorials/trafficLight/19-update-wait.webp',
          text: {
            en: 'Under it, call “updateLights” (Functions) and add “delay 0.2 seconds” (Timing). The sensor is now read five times every second.',
            es: 'Debajo, llama a “updateLights” (Funciones) y añade “delay 0.2 seconds” (Timing). Ahora el sensor se lee cinco veces por segundo.',
            fr: 'En dessous, appelle « updateLights » (Fonctions) et ajoute « delay 0.2 seconds » (Timing). Le capteur est maintenant lu cinq fois par seconde.',
            ru: 'Под ним вызови «updateLights» (Functions) и добавь «delay 0.2 seconds» (Timing). Теперь датчик читается пять раз в секунду.'
          },
          alt: {
            en: 'The loop now reads the distance, calls updateLights and waits 0.2 seconds.',
            es: 'El bucle lee la distancia, llama a updateLights y espera 0.2 segundos.',
            fr: 'La boucle lit la distance, appelle updateLights et attend 0.2 seconde.',
            ru: 'Цикл читает расстояние, вызывает updateLights и ждёт 0.2 секунды.'
          }
        },
        {
          image: 'tutorials/trafficLight/20-finished-code.webp',
          action: 'loadFinished',
          text: {
            en: 'Last, put “clearLights” after the loop, so the lights go off at the end. Your program is finished! Check it against the picture.',
            es: 'Por último, pon “clearLights” después del bucle, para que las luces se apaguen al final. ¡Tu programa está terminado! Compáralo con la imagen.',
            fr: 'Enfin, mets « clearLights » après la boucle, pour que les lumières s’éteignent à la fin. Ton programme est terminé ! Compare-le avec l’image.',
            ru: 'Напоследок поставь «clearLights» после цикла, чтобы в конце огни погасли. Программа готова! Сверь её с картинкой.'
          },
          alt: {
            en: 'The whole traffic light program in blocks.',
            es: 'Todo el programa del semáforo en bloques.',
            fr: 'Tout le programme du feu tricolore en blocs.',
            ru: 'Вся программа светофора из блоков.'
          }
        },
        {
          image: 'tutorials/trafficLight/21-run.webp',
          text: {
            en: 'Click Run (▶) and move your hand toward the sensor: red when it is closer than 50 mm (5 cm), yellow up to 100 mm, green when it is further away. The program runs for about 20 seconds: 100 times 0.2 seconds.',
            es: 'Haz clic en Ejecutar (▶) y acerca la mano al sensor: rojo a menos de 50 mm (5 cm), amarillo hasta 100 mm y verde más lejos. El programa dura unos 20 segundos: 100 veces 0.2 segundos.',
            fr: 'Clique sur Exécuter (▶) et approche ta main du capteur : rouge à moins de 50 mm (5 cm), jaune jusqu’à 100 mm, vert plus loin. Le programme dure environ 20 secondes : 100 fois 0.2 seconde.',
            ru: 'Нажми «Запуск» (▶) и поднеси руку к датчику: красный — ближе 50 мм (5 см), жёлтый — до 100 мм, зелёный — дальше. Программа работает около 20 секунд: 100 раз по 0.2 секунды.'
          },
          alt: {
            en: 'The Run button at the top of the editor is circled.',
            es: 'El botón Ejecutar arriba del editor está marcado.',
            fr: 'Le bouton Exécuter en haut de l’éditeur est entouré.',
            ru: 'Кнопка запуска вверху редактора обведена.'
          }
        },
        {
          image: 'tutorials/trafficLight/22-try-it.webp',
          action: 'loadFinished',
          text: {
            en: 'Try it out! Make the loop run longer, or change 50 and 100 to other numbers. Which light comes on when your hand is exactly 50 mm away? Why?',
            es: '¡Experimenta! Haz que el bucle dure más o cambia 50 y 100 por otros números. ¿Qué luz se enciende si tu mano está justo a 50 mm? ¿Por qué?',
            fr: 'À toi de jouer ! Fais durer la boucle plus longtemps, ou change 50 et 100. Quelle lumière s’allume quand ta main est à 50 mm pile ? Pourquoi ?',
            ru: 'Поэкспериментируй! Сделай цикл длиннее или поменяй 50 и 100 на другие числа. Какой огонь горит, если рука ровно в 50 мм? Почему?'
          },
          alt: {
            en: 'Close-up photo of the red, yellow and green LEDs on the breadboard.',
            es: 'Foto de cerca de los LED rojo, amarillo y verde en la protoboard.',
            fr: 'Photo en gros plan des LED rouge, jaune et verte sur la plaque d’essai.',
            ru: 'Крупный план: красный, жёлтый и зелёный светодиоды на макетной плате.'
          }
        }
      ]
    }
  ]
};
