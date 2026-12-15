window.DECK_STORIES = [
  {
    id: 'story-01',
    num: 1,
    level: 'A1',
    title: 'Nice to Meet You',
    esTitle: 'Mucho gusto',
    icon: '👋',
    scene: 'hello',
    desc: 'Josh y Katty conversan en una cafetería: saludos, presentaciones, café, países y despedida.',
    characters: ['Josh', 'Katty'],
    steps: [
      {
        type: 'line',
        id: 's01-01',
        speaker: 'Narrator',
        voice: 'narrator',
        en: 'Josh walks into a quiet coffee shop on Monday morning and sees an empty chair near Katty.',
        es: 'Josh entra a una cafetería tranquila el lunes por la mañana y ve una silla libre cerca de Katty.'
      },
      {
        type: 'line',
        id: 's01-02',
        speaker: 'Josh',
        voice: 'male1',
        en: 'Good morning! Excuse me, is this chair free?',
        es: '¡Buenos días! Disculpa, ¿está libre esta silla?'
      },
      {
        type: 'line',
        id: 's01-03',
        speaker: 'Katty',
        voice: 'female1',
        en: 'Yes, of course! Hi, how are you?',
        es: '¡Sí, claro! Hola, ¿cómo estás?',
        dictation: true,
        dictationHint: 'Empieza con "Yes, of course!" y termina preguntando cómo estás.'
      },
      {
        type: 'line',
        id: 's01-04',
        speaker: 'Josh',
        voice: 'male1',
        en: 'I am fine, thank you. And you? What is your name?',
        es: 'Estoy bien, gracias. ¿Y tú? ¿Cómo te llamas?',
        blank: {
          before: 'I am fine, thank you. And you?',
          answer: 'What is your name',
          alts: ["what's your name"],
          after: '?',
          hint: 'Pregunta clásica de 4 palabras para saber cómo se llama alguien.'
        }
      },
      {
        type: 'line',
        id: 's01-05',
        speaker: 'Katty',
        voice: 'female1',
        en: 'I am great, thanks! My name is Katty.',
        es: '¡Estoy muy bien, gracias! Me llamo Katty.'
      },
      {
        type: 'line',
        id: 's01-06',
        speaker: 'Josh',
        voice: 'male1',
        en: 'Nice to meet you, Katty! My name is Josh.',
        es: '¡Mucho gusto, Katty! Me llamo Josh.',
        blank: {
          before: '',
          answer: 'Nice to meet you',
          alts: [],
          after: ', Katty! My name is Josh.',
          hint: 'Expresión de 4 palabras para decir "Mucho gusto".'
        }
      },
      {
        type: 'line',
        id: 's01-07',
        speaker: 'Katty',
        voice: 'female1',
        en: 'Nice to meet you too, Josh. Where are you from?',
        es: 'Mucho gusto también, Josh. ¿De dónde eres?'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Qué le pregunta Katty a Josh justo después de decir "Nice to meet you too"?',
        options: [
          '¿Cuántos años tienes?',
          '¿Dónde trabajas hoy?',
          '¿De dónde eres?',
          '¿Qué quieres beber?'
        ],
        correctIndex: 2,
        explanation: '"Where are you from?" significa "¿De dónde eres?".'
      },
      {
        type: 'line',
        id: 's01-08',
        speaker: 'Josh',
        voice: 'male1',
        en: 'I am from Spain, and I study English every morning before work.',
        es: 'Soy de España y estudio inglés todas las mañanas antes del trabajo.'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Cuándo estudia inglés Josh según la conversación?',
        options: [
          'Solo los domingos por la noche',
          'Todas las mañanas antes de trabajar',
          'Después de cenar en la cafetería',
          'Únicamente los fines de semana'
        ],
        correctIndex: 1,
        explanation: '"...every morning before work" significa "todas las mañanas antes del trabajo".'
      },
      {
        type: 'line',
        id: 's01-09',
        speaker: 'Katty',
        voice: 'female1',
        en: 'That is awesome! I am from Venezuela, but I live here now.',
        es: '¡Eso es genial! Soy de Venezuela, pero vivo aquí ahora.',
        blank: {
          before: 'That is awesome!',
          answer: 'I am from Venezuela',
          alts: ["i'm from venezuela"],
          after: ', but I live here now.',
          hint: '4 palabras para decir de qué país es Katty.'
        }
      },
      {
        type: 'line',
        id: 's01-10',
        speaker: 'Josh',
        voice: 'male1',
        en: 'Really? Do you speak Spanish with your family at home?',
        es: '¿En serio? ¿Hablas español con tu familia en casa?',
        dictation: true,
        dictationHint: 'Empieza con "Really?" y pregunta si habla español con su familia en casa.'
      },
      {
        type: 'line',
        id: 's01-11',
        speaker: 'Katty',
        voice: 'female1',
        en: 'Yes, always! And I practice English at the university.',
        es: '¡Sí, siempre! Y practico inglés en la universidad.',
        blank: {
          before: 'Yes, always! And',
          answer: 'I practice English at the university',
          alts: [],
          after: '.',
          hint: 'Sujeto + "practico inglés en la universidad" (6 palabras).'
        }
      },
      {
        type: 'line',
        id: 's01-12',
        speaker: 'Narrator',
        voice: 'narrator',
        en: 'A waiter brings a large coffee for Katty and a cup of green tea for Josh.',
        es: 'Un mesero trae un café grande para Katty y una taza de té verde para Josh.'
      },
      {
        type: 'line',
        id: 's01-13',
        speaker: 'Josh',
        voice: 'male1',
        en: 'Your coffee smells really good! How much does it cost here?',
        es: '¡Tu café huele muy bien! ¿Cuánto cuesta aquí?',
        blank: {
          before: 'Your coffee smells really good!',
          answer: 'How much',
          alts: [],
          after: 'does it cost here?',
          hint: '2 palabras para preguntar cuánto cuesta algo.'
        }
      },
      {
        type: 'line',
        id: 's01-14',
        speaker: 'Katty',
        voice: 'female1',
        en: 'It is three dollars, and the bread is very fresh.',
        es: 'Cuesta tres dólares y el pan está muy fresco.'
      },
      {
        type: 'line',
        id: 's01-15',
        speaker: 'Josh',
        voice: 'male1',
        en: 'Oh, look at the clock! It is eight thirty already. I have to go.',
        es: '¡Oh, mira el reloj! Ya son las ocho y media. Tengo que irme.',
        dictation: true,
        dictationHint: 'Incluye "look at the clock", la hora "eight thirty" y "I have to go".'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Por qué tiene que irse Josh tan rápido?',
        options: [
          'Porque el café estaba demasiado frío',
          'Porque la cafetería va a cerrar ahora',
          'Porque olvidó su dinero en casa',
          'Porque ya son las 8:30 y tiene que salir'
        ],
        correctIndex: 3,
        explanation: 'Al ver el reloj ("It is eight thirty already"), Josh dice "I have to go" (tengo que irme).'
      },
      {
        type: 'line',
        id: 's01-16',
        speaker: 'Katty',
        voice: 'female1',
        en: 'No problem! Can we practice English together again tomorrow?',
        es: '¡No hay problema! ¿Podemos practicar inglés juntos otra vez mañana?'
      },
      {
        type: 'line',
        id: 's01-17',
        speaker: 'Josh',
        voice: 'male1',
        en: 'Yes, I would love that! See you tomorrow morning at eight.',
        es: '¡Sí, me encantaría! Nos vemos mañana por la mañana a las ocho.',
        blank: {
          before: 'Yes, I would love that!',
          answer: 'See you tomorrow morning',
          alts: [],
          after: 'at eight.',
          hint: 'Despedida de 4 palabras: "Nos vemos mañana por la mañana".'
        }
      },
      {
        type: 'line',
        id: 's01-18',
        speaker: 'Katty',
        voice: 'female1',
        en: 'Have a nice day, Josh! Good luck at work!',
        es: '¡Que tengas un buen día, Josh! ¡Buena suerte en el trabajo!'
      }
    ]
  },
  {
    id: 'story-02',
    num: 2,
    level: 'A1',
    title: 'Morning Rush at Home',
    esTitle: 'Mañana ajetreada en casa',
    icon: '☕',
    scene: 'coffee',
    desc: 'Kenny y Lucy preparan el desayuno, buscan objetos cotidianos y salen juntos al autobús.',
    characters: ['Kenny', 'Lucy'],
    steps: [
      {
        type: 'line',
        id: 's02-01',
        speaker: 'Narrator',
        voice: 'narrator',
        en: 'It is seven fifteen in the morning. Kenny walks into the kitchen looking tired.',
        es: 'Son las siete y cuarto de la mañana. Kenny entra a la cocina viéndose cansado.'
      },
      {
        type: 'line',
        id: 's02-02',
        speaker: 'Kenny',
        voice: 'male2',
        en: 'Good morning, Lucy! What time is it? My phone is still on the table.',
        es: '¡Buenos días, Lucy! ¿Qué hora es? Mi teléfono sigue en la mesa.'
      },
      {
        type: 'line',
        id: 's02-03',
        speaker: 'Lucy',
        voice: 'female2',
        en: 'It is seven fifteen. Hurry up! Breakfast is almost ready.',
        es: 'Son las siete y cuarto. ¡Date prisa! El desayuno ya casi está listo.',
        dictation: true,
        dictationHint: 'Incluye la hora ("seven fifteen"), "Hurry up!" y "Breakfast is almost ready".'
      },
      {
        type: 'line',
        id: 's02-04',
        speaker: 'Kenny',
        voice: 'male2',
        en: 'Thanks! Can you pass me a clean cup for my coffee?',
        es: '¡Gracias! ¿Me puedes pasar una taza limpia para mi café?',
        blank: {
          before: 'Thanks!',
          answer: 'Can you pass me',
          alts: ['could you pass me'],
          after: 'a clean cup for my coffee?',
          hint: 'Petición amable de 4 palabras: "¿Me puedes pasar...?".'
        }
      },
      {
        type: 'line',
        id: 's02-05',
        speaker: 'Lucy',
        voice: 'female2',
        en: 'Sure, here you go. There is warm bread and cheese on the plate.',
        es: 'Claro, aquí tienes. Hay pan tibio y queso en el plato.',
        blank: {
          before: 'Sure, here you go. There is',
          answer: 'warm bread and cheese',
          alts: [],
          after: 'on the plate.',
          hint: '"pan tibio y queso" (4 palabras).'
        }
      },
      {
        type: 'line',
        id: 's02-06',
        speaker: 'Kenny',
        voice: 'male2',
        en: 'Delicious! By the way, do you see my glasses anywhere?',
        es: '¡Delicioso! Por cierto, ¿ves mis lentes por algún lado?'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Qué está buscando Kenny mientras desayuna?',
        options: [
          'Las llaves del carro',
          'Su chaqueta verde',
          'Sus lentes / gafas',
          'Un cuaderno nuevo'
        ],
        correctIndex: 2,
        explanation: '"Do you see my glasses anywhere?" significa "¿Ves mis lentes por algún lado?".'
      },
      {
        type: 'line',
        id: 's02-07',
        speaker: 'Lucy',
        voice: 'female2',
        en: 'Yes, they are next to the window! Also, I need my black backpack.',
        es: '¡Sí, están junto a la ventana! Además, necesito mi mochila negra.',
        blank: {
          before: 'Yes, they are',
          answer: 'next to the window',
          alts: [],
          after: '! Also, I need my black backpack.',
          hint: 'Preposición de cercanía + "la ventana" (4 palabras).'
        }
      },
      {
        type: 'line',
        id: 's02-08',
        speaker: 'Kenny',
        voice: 'male2',
        en: 'Is it near the front door, or inside your bedroom?',
        es: '¿Está cerca de la puerta principal o dentro de tu habitación?'
      },
      {
        type: 'line',
        id: 's02-09',
        speaker: 'Lucy',
        voice: 'female2',
        en: 'It is not by the door. Let me check under the chair in the living room.',
        es: 'No está junto a la puerta. Déjame revisar debajo de la silla en la sala.',
        blank: {
          before: 'It is not by the door. Let me check',
          answer: 'under the chair',
          alts: [],
          after: 'in the living room.',
          hint: 'Preposición de lugar ("debajo de") + "la silla" (3 palabras).'
        }
      },
      {
        type: 'line',
        id: 's02-10',
        speaker: 'Kenny',
        voice: 'male2',
        en: 'Good idea! Look, our dog is sleeping right next to your backpack.',
        es: '¡Buena idea! Mira, nuestro perro está durmiendo justo al lado de tu mochila.'
      },
      {
        type: 'line',
        id: 's02-11',
        speaker: 'Lucy',
        voice: 'female2',
        en: 'Found it! And where is your blue umbrella? It looks cloudy outside.',
        es: '¡La encontré! ¿Y dónde está tu paraguas azul? Se ve nublado afuera.',
        dictation: true,
        dictationHint: 'Incluye "Found it!", "blue umbrella" y "cloudy outside".'
      },
      {
        type: 'line',
        id: 's02-12',
        speaker: 'Kenny',
        voice: 'male2',
        en: 'It is inside my bag! Thank you for helping me, Lucy.',
        es: '¡Está dentro de mi bolso! Gracias por ayudarme, Lucy.'
      },
      {
        type: 'line',
        id: 's02-13',
        speaker: 'Lucy',
        voice: 'female2',
        en: 'You are welcome! Did you brush your teeth and wash your hands?',
        es: '¡De nada! ¿Te cepillaste los dientes y te lavaste las manos?',
        blank: {
          before: 'You are welcome!',
          answer: 'Did you brush your teeth',
          alts: [],
          after: 'and wash your hands?',
          hint: 'Pregunta en pasado: "¿Te cepillaste los dientes...?" (5 palabras).'
        }
      },
      {
        type: 'line',
        id: 's02-14',
        speaker: 'Kenny',
        voice: 'male2',
        en: 'Yes, I did! I also packed two apples and a bottle of water.',
        es: '¡Sí! También empaqué dos manzanas y una botella de agua.'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Qué llevó Kenny en su bolso para el día?',
        options: [
          'Un sándwich de pollo y una taza de café',
          'Dos manzanas, una botella de agua y su paraguas azul',
          'Tres libros de historia y una computadora',
          'Solo su teléfono celular y sus llaves'
        ],
        correctIndex: 1,
        explanation: 'Kenny guardó su paraguas azul dentro del bolso y también empacó dos manzanas y agua.'
      },
      {
        type: 'line',
        id: 's02-15',
        speaker: 'Narrator',
        voice: 'narrator',
        en: 'Lucy opens the front door and feels a cool wind on her face.',
        es: 'Lucy abre la puerta principal y siente una brisa fresca en su rostro.'
      },
      {
        type: 'line',
        id: 's02-16',
        speaker: 'Lucy',
        voice: 'female2',
        en: 'Bring your jacket too! It is cold this morning, and the bus leaves at eight.',
        es: '¡Trae tu chaqueta también! Hace frío esta mañana y el autobús sale a las ocho.',
        dictation: true,
        dictationHint: 'Incluye "Bring your jacket too", "cold this morning" y "at eight".'
      },
      {
        type: 'line',
        id: 's02-17',
        speaker: 'Kenny',
        voice: 'male2',
        en: 'Wait a second! I have my jacket now. Let us walk fast!',
        es: '¡Espera un segundo! Ya tengo mi chaqueta. ¡Caminemos rápido!',
        blank: {
          before: 'Wait a second!',
          answer: 'I have my jacket',
          alts: ["i've got my jacket"],
          after: 'now. Let us walk fast!',
          hint: '"Tengo mi chaqueta" (4 palabras).'
        }
      },
      {
        type: 'line',
        id: 's02-18',
        speaker: 'Lucy',
        voice: 'female2',
        en: 'Perfect! We are right on time for the bus today.',
        es: '¡Perfecto! Hoy llegamos justo a tiempo para el autobús.'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Cómo logran llegar Kenny y Lucy al autobús?',
        options: [
          'Veinte minutos tarde',
          'Tuvieron que tomar un taxi',
          'Perdieron el autobús por la lluvia',
          'Justo a tiempo'
        ],
        correctIndex: 3,
        explanation: '"Right on time" significa "justo a tiempo".'
      }
    ]
  },
  {
    id: 'story-03',
    num: 3,
    level: 'A2',
    title: 'Weekend Plans',
    esTitle: 'Planes de fin de semana',
    icon: '☀️',
    scene: 'travel',
    desc: 'Karl, Vanessa y Cristina organizan un sábado entre compras, clima, restaurante y museo.',
    characters: ['Karl', 'Vanessa', 'Cristina'],
    steps: [
      {
        type: 'line',
        id: 's03-01',
        speaker: 'Narrator',
        voice: 'narrator',
        en: 'On Friday afternoon, Karl starts a group call with Vanessa and Cristina to plan Saturday.',
        es: 'El viernes por la tarde, Karl inicia una llamada grupal con Vanessa y Cristina para planear el sábado.'
      },
      {
        type: 'line',
        id: 's03-02',
        speaker: 'Karl',
        voice: 'male3',
        en: 'Hey everyone! What are you going to do tomorrow morning?',
        es: '¡Hola a todas! ¿Qué van a hacer mañana por la mañana?'
      },
      {
        type: 'line',
        id: 's03-03',
        speaker: 'Vanessa',
        voice: 'female3',
        en: 'I am going to visit the supermarket early, and then I am free all afternoon.',
        es: 'Voy a ir al supermercado temprano, y después estoy libre toda la tarde.',
        blank: {
          before: 'I',
          answer: 'am going to visit',
          alts: ["'m going to visit"],
          after: 'the supermarket early, and then I am free all afternoon.',
          hint: 'Futuro planeado con "going to" + verbo "visitar" (4 palabras).'
        }
      },
      {
        type: 'line',
        id: 's03-04',
        speaker: 'Cristina',
        voice: 'female1',
        en: 'If it is sunny tomorrow, we should have lunch at the new Italian restaurant.',
        es: 'Si está soleado mañana, deberíamos almorzar en el nuevo restaurante italiano.'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Qué propone hacer Cristina si hace sol mañana?',
        options: [
          'Desayunar temprano en el supermercado',
          'Almorzar en el nuevo restaurante italiano',
          'Visitar el museo por la mañana',
          'Caminar hasta el aeropuerto'
        ],
        correctIndex: 1,
        explanation: '"...we should have lunch at the new Italian restaurant."'
      },
      {
        type: 'line',
        id: 's03-05',
        speaker: 'Karl',
        voice: 'male3',
        en: 'That sounds delicious! Wait—what if it rains in the afternoon?',
        es: '¡Suena delicioso! Espera... ¿y si llueve por la tarde?',
        dictation: true,
        dictationHint: 'Incluye "That sounds delicious" y la pregunta con "what if it rains".'
      },
      {
        type: 'line',
        id: 's03-06',
        speaker: 'Vanessa',
        voice: 'female3',
        en: 'If it rains, we will go to the history museum near the park.',
        es: 'Si llueve, iremos al museo de historia cerca del parque.'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Qué plan alternativo propone Vanessa si llueve el sábado?',
        options: [
          'Quedarse en casa viendo una película',
          'Ir al estadio a ver un partido',
          'Cancelar la salida hasta el domingo',
          'Ir al museo de historia cerca del parque'
        ],
        correctIndex: 3,
        explanation: '"If it rains, we will go to the history museum near the park."'
      },
      {
        type: 'line',
        id: 's03-07',
        speaker: 'Cristina',
        voice: 'female1',
        en: 'Smart backup plan! Have you ever visited that museum before?',
        es: '¡Buen plan de respaldo! ¿Han visitado ese museo alguna vez antes?',
        dictation: true,
        dictationHint: 'Incluye "Smart backup plan!" y la pregunta en presente perfecto con "ever".'
      },
      {
        type: 'line',
        id: 's03-08',
        speaker: 'Karl',
        voice: 'male3',
        en: 'I have been there once, and the second floor is much bigger than people think.',
        es: 'He ido una vez, y el segundo piso es mucho más grande de lo que la gente cree.',
        blank: {
          before: 'I have been there once, and',
          answer: 'the second floor is',
          alts: [],
          after: 'much bigger than people think.',
          hint: '"el segundo piso es" (4 palabras).'
        }
      },
      {
        type: 'line',
        id: 's03-09',
        speaker: 'Vanessa',
        voice: 'female3',
        en: 'Nice! Also, my cousin told me the Italian restaurant is usually crowded after two.',
        es: '¡Genial! Además, mi primo me dijo que el restaurante italiano suele llenarse después de las dos.'
      },
      {
        type: 'line',
        id: 's03-10',
        speaker: 'Cristina',
        voice: 'female1',
        en: "Then let us meet at one o'clock! I do not want to wait in a long line.",
        es: '¡Entonces veámonos a la una en punto! No quiero esperar en una fila larga.',
        blank: {
          before: "Then let us meet at one o'clock!",
          answer: 'I do not want',
          alts: ["i don't want"],
          after: 'to wait in a long line.',
          hint: 'Negación en presente simple: "No quiero" (4 palabras).'
        }
      },
      {
        type: 'line',
        id: 's03-11',
        speaker: 'Karl',
        voice: 'male3',
        en: 'Should I call the restaurant tonight to book a table for three?',
        es: '¿Debería llamar al restaurante esta noche para reservar una mesa para tres?',
        blank: {
          before: 'Should I call the restaurant tonight',
          answer: 'to book a table',
          alts: [],
          after: 'for three?',
          hint: '"para reservar una mesa" (4 palabras).'
        }
      },
      {
        type: 'line',
        id: 's03-12',
        speaker: 'Vanessa',
        voice: 'female3',
        en: 'Yes, please! Ask for a quiet table near the garden if possible.',
        es: '¡Sí, por favor! Pide una mesa tranquila cerca del jardín si es posible.'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Por qué quieren reunirse a la una en punto en vez de más tarde?',
        options: [
          'Porque el museo cierra sus puertas a las dos y media',
          'Porque Vanessa trabaja en la tarde',
          'Porque el restaurante suele llenarse después de las dos',
          'Porque Karl tiene que viajar por la noche'
        ],
        correctIndex: 2,
        explanation: 'Vanessa advirtió que el restaurante se llena después de las dos ("crowded after two").'
      },
      {
        type: 'line',
        id: 's03-13',
        speaker: 'Narrator',
        voice: 'narrator',
        en: 'Karl checks the weather app on his phone while Cristina checks the bus route.',
        es: 'Karl revisa la app del clima en su teléfono mientras Cristina revisa la ruta del autobús.'
      },
      {
        type: 'line',
        id: 's03-14',
        speaker: 'Karl',
        voice: 'male3',
        en: 'Good news! The forecast says it will be warm and sunny all afternoon.',
        es: '¡Buenas noticias! El pronóstico dice que estará cálido y soleado toda la tarde.',
        dictation: true,
        dictationHint: 'Incluye "Good news!", "forecast" y "warm and sunny all afternoon".'
      },
      {
        type: 'line',
        id: 's03-15',
        speaker: 'Cristina',
        voice: 'female1',
        en: 'Awesome! How are we getting there? By bus or on foot?',
        es: '¡Genial! ¿Cómo llegamos allá? ¿En autobús o caminando?'
      },
      {
        type: 'line',
        id: 's03-16',
        speaker: 'Vanessa',
        voice: 'female3',
        en: 'I can drive my car and pick both of you up at twelve thirty.',
        es: 'Puedo manejar mi carro y recogerlas a ambos a las doce y media.',
        blank: {
          before: 'I can drive my car and',
          answer: 'pick both of you up',
          alts: [],
          after: 'at twelve thirty.',
          hint: 'Phrasal verb: "recogerlos a ambos" (5 palabras).'
        }
      },
      {
        type: 'line',
        id: 's03-17',
        speaker: 'Karl',
        voice: 'male3',
        en: 'Deal! I will send you my exact address tonight so nobody gets lost.',
        es: '¡Hecho! Les enviaré mi dirección exacta esta noche para que nadie se pierda.',
        blank: {
          before: 'Deal! I will send you',
          answer: 'my exact address',
          alts: [],
          after: 'tonight so nobody gets lost.',
          hint: 'Posesivo + adjetivo + sustantivo ("mi dirección exacta", 3 palabras).'
        }
      },
      {
        type: 'line',
        id: 's03-18',
        speaker: 'Cristina',
        voice: 'female1',
        en: 'See you tomorrow at twelve thirty! It is going to be a great Saturday.',
        es: '¡Nos vemos mañana a las doce y media! Va a ser un gran sábado.'
      }
    ]
  },
  {
    id: 'story-04',
    num: 4,
    level: 'A2',
    title: 'The Surprise Anniversary',
    esTitle: 'El aniversario sorpresa',
    icon: '💐',
    scene: 'celebration',
    desc: 'Keith y Marianne recuerdan cómo prepararon una celebración inolvidable bajo las estrellas.',
    characters: ['Keith', 'Marianne'],
    steps: [
      {
        type: 'line',
        id: 's04-01',
        speaker: 'Narrator',
        voice: 'narrator',
        en: 'Yesterday was Keith and Marianne’s wedding anniversary, and they celebrated under a full moon.',
        es: 'Ayer fue el aniversario de bodas de Keith y Marianne, y lo celebraron bajo una luna llena.'
      },
      {
        type: 'line',
        id: 's04-02',
        speaker: 'Marianne',
        voice: 'female2',
        en: 'Keith, last night was better than I expected! Did you cook dinner yourself?',
        es: 'Keith, ¡anoche fue mejor de lo que esperaba! ¿Cocinaste la cena tú mismo?'
      },
      {
        type: 'line',
        id: 's04-03',
        speaker: 'Keith',
        voice: 'male1',
        en: 'Yes, I did! I went to the market yesterday morning and bought fresh fish.',
        es: '¡Sí! Fui al mercado ayer por la mañana y compré pescado fresco.',
        dictation: true,
        dictationHint: 'Usa los pasados irregulares "went" y "bought" ("fresh fish").'
      },
      {
        type: 'line',
        id: 's04-04',
        speaker: 'Marianne',
        voice: 'female2',
        en: 'It tasted amazing! How did you hide everything before I came home?',
        es: '¡Sabía increíble! ¿Cómo escondiste todo antes de que yo llegara a casa?',
        blank: {
          before: 'It tasted amazing! How did you hide everything',
          answer: 'before I came home',
          alts: [],
          after: '?',
          hint: '"antes de que yo llegara a casa" (4 palabras).'
        }
      },
      {
        type: 'line',
        id: 's04-05',
        speaker: 'Keith',
        voice: 'male1',
        en: 'My brother helped me clean the kitchen while you were still at the office.',
        es: 'Mi hermano me ayudó a limpiar la cocina mientras tú seguías en la oficina.',
        blank: {
          before: 'My brother helped me clean the kitchen',
          answer: 'while you were',
          alts: [],
          after: 'still at the office.',
          hint: 'Conector temporal ("mientras") + "tú estabas" en pasado (3 palabras).'
        }
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Quién ayudó a Keith a preparar todo a tiempo?',
        options: [
          'Un chef profesional vino a cocinar',
          'Sus padres decoraron el comedor',
          'Su hermano le ayudó a limpiar la cocina',
          'Nadie, lo hizo completamente solo sin ayuda'
        ],
        correctIndex: 2,
        explanation: '"My brother helped me clean the kitchen while you were still at the office."'
      },
      {
        type: 'line',
        id: 's04-06',
        speaker: 'Marianne',
        voice: 'female2',
        en: 'That explains why everything looked so tidy! And the garden was full of lights.',
        es: '¡Eso explica por qué todo se veía tan ordenado! Y el jardín estaba lleno de luces.'
      },
      {
        type: 'line',
        id: 's04-07',
        speaker: 'Keith',
        voice: 'male1',
        en: 'There were so many stars in the sky, and I have never seen a brighter moon.',
        es: 'Había muchísimas estrellas en el cielo, y nunca había visto una luna más brillante.',
        blank: {
          before: '',
          answer: 'There were so many stars',
          alts: ['there were many stars'],
          after: 'in the sky, and I have never seen a brighter moon.',
          hint: '"Había muchísimas estrellas" en pasado plural (5 palabras).'
        }
      },
      {
        type: 'line',
        id: 's04-08',
        speaker: 'Marianne',
        voice: 'female2',
        en: 'Also, I loved the small card you wrote for me. I read it slowly twice!',
        es: 'Además, me encantó la pequeña tarjeta que escribiste para mí. ¡La leí despacio dos veces!',
        blank: {
          before: 'Also, I loved the small card you wrote for me.',
          answer: 'I read it slowly',
          alts: [],
          after: 'twice!',
          hint: '"La leí despacio" en pasado (4 palabras).'
        }
      },
      {
        type: 'line',
        id: 's04-09',
        speaker: 'Keith',
        voice: 'male1',
        en: 'I kept a photo of our wedding day inside the envelope too.',
        es: 'También guardé una foto del día de nuestra boda dentro del sobre.'
      },
      {
        type: 'line',
        id: 's04-10',
        speaker: 'Marianne',
        voice: 'female2',
        en: 'I saw it! Do you remember how nervous we felt during our first dance?',
        es: '¡La vi! ¿Recuerdas lo nerviosos que nos sentíamos durante nuestro primer baile?',
        dictation: true,
        dictationHint: 'Incluye "I saw it!", "remember" y "first dance".'
      },
      {
        type: 'line',
        id: 's04-11',
        speaker: 'Keith',
        voice: 'male1',
        en: 'Of course! We practiced that song every evening for three weeks.',
        es: '¡Por supuesto! Practicamos esa canción todas las tardes durante tres semanas.'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿Qué encontró Marianne dentro del sobre de la tarjeta?',
        options: [
          'Dos boletos de avión para mañana',
          'Una foto del día de su boda',
          'Un recibo del supermercado',
          'Las llaves de una casa nueva'
        ],
        correctIndex: 1,
        explanation: 'Keith dijo: "I kept a photo of our wedding day inside the envelope too."'
      },
      {
        type: 'line',
        id: 's04-12',
        speaker: 'Narrator',
        voice: 'narrator',
        en: 'Keith walks over to the speaker and plays their favorite slow song softly.',
        es: 'Keith camina hacia la bocina y pone suavemente su canción lenta favorita.'
      },
      {
        type: 'line',
        id: 's04-13',
        speaker: 'Keith',
        voice: 'male1',
        en: 'Wait, do you want to dance one more song before we go inside?',
        es: 'Espera, ¿quieres bailar una canción más antes de entrar?',
        blank: {
          before: 'Wait,',
          answer: 'do you want to dance',
          alts: [],
          after: 'one more song before we go inside?',
          hint: 'Pregunta en presente simple: "¿quieres bailar...?" (5 palabras).'
        }
      },
      {
        type: 'line',
        id: 's04-14',
        speaker: 'Marianne',
        voice: 'female2',
        en: 'Yes, I want to dance! Even though the night air is getting a little cold.',
        es: '¡Sí, quiero bailar! Aunque el aire de la noche se está poniendo un poco frío.'
      },
      {
        type: 'line',
        id: 's04-15',
        speaker: 'Keith',
        voice: 'male1',
        en: 'Here, take my warm coat. I do not want you to catch a cold.',
        es: 'Toma, ponte mi abrigo cálido. No quiero que te resfríes.',
        blank: {
          before: 'Here, take my warm coat.',
          answer: 'I do not want you',
          alts: ["i don't want you"],
          after: 'to catch a cold.',
          hint: '"No quiero que tú..." (5 palabras).'
        }
      },
      {
        type: 'line',
        id: 's04-16',
        speaker: 'Marianne',
        voice: 'female2',
        en: 'Thank you! Next year will be even better than this one.',
        es: '¡Gracias! El próximo año será incluso mejor que este.',
        dictation: true,
        dictationHint: 'Incluye "Thank you!", "Next year will be" y el comparativo "even better than this one".'
      },
      {
        type: 'line',
        id: 's04-17',
        speaker: 'Keith',
        voice: 'male1',
        en: 'I completely agree. Where should we travel for our next anniversary?',
        es: 'Estoy totalmente de acuerdo. ¿A dónde deberíamos viajar para nuestro próximo aniversario?'
      },
      {
        type: 'line',
        id: 's04-18',
        speaker: 'Marianne',
        voice: 'female2',
        en: 'Let us visit the mountains next autumn! Good night, Keith.',
        es: '¡Visitemos las montañas el próximo otoño! Buenas noches, Keith.'
      },
      {
        type: 'question',
        kind: 'choice',
        prompt: '¿A dónde planean viajar para su próximo aniversario?',
        options: [
          'A la playa este invierno',
          'A una isla en primavera',
          'A la ciudad el próximo mes',
          'A las montañas el próximo otoño'
        ],
        correctIndex: 3,
        explanation: '"Let us visit the mountains next autumn!" significa "¡Visitemos las montañas el próximo otoño!".'
      }
    ]
  }
];
