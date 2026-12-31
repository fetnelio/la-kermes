// Banco de los juegos de palabras. Para sumar contenido alcanza con agregar renglones.
K.datos = {
  // Tablero: por tema, de más fácil a más difícil. [pista, correcta, otra, otra, otra]
  tablero: {
    'Comidas': [
      ['Se hace con leche y azúcar, y rellena los alfajores', 'Dulce de leche', 'Mayonesa', 'Membrillo', 'Chimichurri'],
      ['Verdura principal del guacamole', 'Palta', 'Pepino', 'Espinaca', 'Zapallito'],
      ['País de origen del sushi', 'Japón', 'Perú', 'Francia', 'Egipto'],
      ['Legumbre con la que se hace el hummus', 'Garbanzo', 'Lenteja', 'Poroto', 'Arveja'],
      ['Especia que sale de los estigmas de una flor', 'Azafrán', 'Canela', 'Pimienta', 'Comino']],
    'Animales': [
      ['El animal terrestre más alto', 'Jirafa', 'Elefante', 'Camello', 'Avestruz'],
      ['Mamífero que vuela de verdad', 'Murciélago', 'Pingüino', 'Ardilla', 'Delfín'],
      ['Cantidad de patas de una araña', 'Ocho', 'Seis', 'Diez', 'Doce'],
      ['Tiene tres corazones y sangre azul', 'Pulpo', 'Tiburón', 'Tortuga', 'Medusa'],
      ['Mamífero que pone huevos', 'Ornitorrinco', 'Canguro', 'Carpincho', 'Koala']],
    'Geografía': [
      ['Capital de Francia', 'París', 'Roma', 'Lyon', 'Bruselas'],
      ['País con forma de bota', 'Italia', 'Grecia', 'Portugal', 'Croacia'],
      ['El océano más grande', 'Pacífico', 'Atlántico', 'Índico', 'Ártico'],
      ['Capital de Australia', 'Canberra', 'Sídney', 'Melbourne', 'Perth'],
      ['La montaña más alta de América', 'Aconcagua', 'Chimborazo', 'Fitz Roy', 'Denali']],
    'Cuerpo humano': [
      ['Bombea la sangre', 'Corazón', 'Hígado', 'Pulmón', 'Riñón'],
      ['El órgano más extenso', 'Piel', 'Cerebro', 'Estómago', 'Hígado'],
      ['El hueso más largo', 'Fémur', 'Húmero', 'Tibia', 'Radio'],
      ['Cantidad de huesos de una persona adulta', '206', '106', '306', '412'],
      ['Hormona que baja el azúcar en sangre', 'Insulina', 'Adrenalina', 'Melatonina', 'Cortisol']],
    'Deportes': [
      ['Jugadores por equipo en una cancha de fútbol 11', 'Once', 'Diez', 'Doce', 'Nueve'],
      ['Se juega con raqueta sobre polvo de ladrillo', 'Tenis', 'Golf', 'Hockey', 'Béisbol'],
      ['Cada cuántos años son los Juegos Olímpicos de verano', 'Cuatro', 'Dos', 'Tres', 'Cinco'],
      ['País que ganó el primer Mundial de fútbol, en 1930', 'Uruguay', 'Argentina', 'Brasil', 'Italia'],
      ['Kilómetros de un maratón, sin contar los metros', '42', '35', '40', '50']],
    'Pantalla': [
      ['Ogro verde que vive en un pantano', 'Shrek', 'Hulk', 'Grinch', 'Yoda'],
      ['Vive en una piña debajo del mar', 'Bob Esponja', 'Nemo', 'Popeye', 'Ariel'],
      ['Escuela de magia de Harry Potter', 'Hogwarts', 'Narnia', 'Mordor', 'Gotham'],
      ['Dirigió «Tiburón» y «E. T.»', 'Steven Spielberg', 'George Lucas', 'Tim Burton', 'James Cameron'],
      ['Película argentina que ganó el Óscar en 2010', 'El secreto de sus ojos', 'Relatos salvajes', 'Nueve reinas', 'El hijo de la novia']],
    'Lengua': [
      ['Lo contrario de «efímero»', 'Duradero', 'Breve', 'Frágil', 'Liviano'],
      ['Palabra que se lee igual al derecho y al revés', 'Palíndromo', 'Sinónimo', 'Acróstico', 'Refrán'],
      ['Cómo se acentúa «murciélago»', 'Esdrújula', 'Aguda', 'Grave', 'No lleva acento'],
      ['Letra que no suena en «hueso»', 'La hache', 'La u', 'La ese', 'La e'],
      ['Palabra que imita un sonido, como «miau»', 'Onomatopeya', 'Metáfora', 'Adverbio', 'Antónimo']],
    'Ciencia': [
      ['Planeta famoso por sus anillos', 'Saturno', 'Marte', 'Venus', 'Mercurio'],
      ['Fórmula del agua', 'H2O', 'CO2', 'O2', 'NaCl'],
      ['El planeta más cercano al Sol', 'Mercurio', 'Venus', 'Tierra', 'Marte'],
      ['Gas más abundante en el aire', 'Nitrógeno', 'Oxígeno', 'Hidrógeno', 'Helio'],
      ['Elemento cuyo símbolo es Au', 'Oro', 'Plata', 'Aluminio', 'Cobre']],
    'Historia': [
      ['Barcos con los que Colón llegó a América en 1492', 'Tres', 'Dos', 'Cuatro', 'Siete'],
      ['Civilización que construyó Machu Picchu', 'Inca', 'Maya', 'Azteca', 'Mapuche'],
      ['Cruzó los Andes con su ejército en 1817', 'San Martín', 'Belgrano', 'Rosas', 'Sarmiento'],
      ['Año en que cayó el Muro de Berlín', '1989', '1979', '1999', '1969'],
      ['Primera persona en viajar al espacio', 'Yuri Gagarin', 'Neil Armstrong', 'Buzz Aldrin', 'John Glenn']],
    'Argentina': [
      ['Infusión que se comparte con bombilla', 'Mate', 'Café', 'Té', 'Cedrón'],
      ['Provincia donde está el glaciar Perito Moreno', 'Santa Cruz', 'Chubut', 'Mendoza', 'Neuquén'],
      ['Creador de Mafalda', 'Quino', 'Fontanarrosa', 'Caloi', 'Maitena'],
      ['Creador de la bandera', 'Belgrano', 'San Martín', 'Moreno', 'Güemes'],
      ['Autor de «Rayuela»', 'Julio Cortázar', 'Jorge Luis Borges', 'Ernesto Sabato', 'Adolfo Bioy Casares']]
  },
  // Letra por Letra: [palabra, pista]
  letras: [
    ['paraguas', 'Se abre cuando llueve'], ['bicicleta', 'Dos ruedas y pedales'], ['heladera', 'Guarda el frío en la cocina'], ['mariposa', 'Antes fue oruga'],
    ['dinosaurio', 'Se extinguió hace 66 millones de años'], ['empanada', 'Tiene repulgue'], ['semáforo', 'Rojo, amarillo, verde'], ['guitarra', 'Seis cuerdas'],
    ['calesita', 'Da vueltas y tiene sortija'], ['telescopio', 'Para mirar la Luna de cerca'], ['carpincho', 'Roedor gigante y tranquilo'], ['almohada', 'Apoyás la cabeza'],
    ['tormenta', 'Rayos y truenos'], ['biblioteca', 'Casa de los libros'], ['chocolate', 'Sale del cacao'], ['astronauta', 'Trabaja sin gravedad'],
    ['pochoclo', 'Se come en el cine'], ['rompecabezas', 'Se arma pieza por pieza'], ['murciélago', 'Tiene las cinco vocales y vuela'], ['colectivo', 'Se para en la parada'],
    ['ascensor', 'Sube y baja sin escalones'], ['serpiente', 'Se arrastra y muda la piel'], ['trampolín', 'Saltás más alto'], ['espantapájaros', 'Cuida el maizal'],
    ['cumpleaños', 'Una vez por año, con torta'], ['fantasma', 'Atraviesa las paredes'], ['zanahoria', 'Naranja y crece bajo tierra'], ['medialuna', 'Desayuno con forma de astro'],
    ['pingüino', 'Va de etiqueta todo el año'], ['brújula', 'Siempre señala el norte'], ['volcán', 'Montaña con mal genio'], ['payaso', 'Nariz roja'],
    ['escalera', 'Peldaño por peldaño'], ['lagartija', 'Si pierde la cola, le crece otra'], ['submarino', 'Barco que se hunde a propósito'], ['caracol', 'Lleva la casa a cuestas'],
    ['milanesa', 'Rebozada y con papas fritas'], ['trompeta', 'De bronce, y se sopla'], ['hormiguero', 'Miles viven ahí abajo'], ['termómetro', 'Dice si tenés fiebre']],
  // Tutti Frutti: respuestas de los bots. Nombre, animal, comida, lugar
  tutti: {
    A: [['Ana', 'Alberto', 'Andrea'], ['Araña', 'Abeja', 'Avestruz'], ['Arroz', 'Alfajor', 'Asado'], ['Alemania', 'Azul', 'Australia']],
    B: [['Bruno', 'Beatriz', 'Bautista'], ['Ballena', 'Burro', 'Búho'], ['Banana', 'Batata', 'Bizcocho'], ['Brasil', 'Bolivia', 'Bariloche']],
    C: [['Carla', 'Camilo', 'Cecilia'], ['Caballo', 'Cebra', 'Cocodrilo'], ['Canelones', 'Choripán', 'Cereza'], ['Chile', 'Córdoba', 'Canadá']],
    E: [['Elena', 'Emilio', 'Ernesto'], ['Elefante', 'Erizo', 'Escarabajo'], ['Empanada', 'Ensalada', 'Espinaca'], ['Ecuador', 'España', 'Egipto']],
    G: [['Gabriela', 'Gustavo', 'Gonzalo'], ['Gato', 'Gorila', 'Gallina'], ['Guiso', 'Galletita', 'Garbanzo'], ['Grecia', 'Guatemala', 'Gualeguay']],
    L: [['Laura', 'Lucas', 'Leandro'], ['León', 'Loro', 'Lobo'], ['Lentejas', 'Locro', 'Limón'], ['Luján', 'Londres', 'Lima']],
    M: [['Marta', 'Martín', 'Mónica'], ['Mono', 'Mosca', 'Mariposa'], ['Milanesa', 'Manzana', 'Melón'], ['Mendoza', 'México', 'Madrid']],
    P: [['Pablo', 'Paula', 'Pedro'], ['Perro', 'Pato', 'Pulpo'], ['Pizza', 'Pera', 'Puchero'], ['Perú', 'París', 'Paraná']],
    S: [['Sofía', 'Santiago', 'Silvia'], ['Sapo', 'Serpiente', 'Suricata'], ['Sopa', 'Sandía', 'Salame'], ['Salta', 'Suecia', 'Suiza']],
    T: [['Tomás', 'Teresa', 'Tamara'], ['Tigre', 'Tortuga', 'Tiburón'], ['Tarta', 'Tomate', 'Tallarines'], ['Tucumán', 'Tandil', 'Tokio']]
  },
  // El Chamuyo: [palabra rara, definición verdadera, tres chamuyos para los bots]
  chamuyo: [
    ['Burdégano', 'Hijo de un caballo y una burra', 'Sombrero de paja que usan los segadores', 'Guiso espeso hecho con pan viejo', 'Persona que ronca muy fuerte'],
    ['Nefelibata', 'Persona soñadora que anda por las nubes', 'Danza griega que se baila en ronda', 'Miedo a las tormentas de noche', 'Bata larga de los antiguos médicos'],
    ['Petricor', 'Olor que deja la lluvia en la tierra seca', 'Piedra que se usa para afilar cuchillos', 'Coro de iglesia sin instrumentos', 'Dolor de espalda por dormir mal'],
    ['Cachipolla', 'Insecto que vive apenas un día', 'Golpe suave en la nuca', 'Gallina que no pone huevos', 'Peinado con dos rodetes'],
    ['Vagido', 'Llanto de un recién nacido', 'Camino abandonado entre dos pueblos', 'Mareo que da al levantarse rápido', 'Persona que nunca llega a horario'],
    ['Cuchipanda', 'Comida alegre entre varias personas', 'Cuchara de madera con agujeros', 'Oso de peluche hecho de retazos', 'Grupo de ladrones de gallinas'],
    ['Baldragas', 'Hombre flojo y sin energía', 'Pantalones anchos de marinero', 'Baldosas rotas de una vereda', 'Redes para pescar en el río'],
    ['Mondaraja', 'Cáscara que se saca al pelar una papa', 'Naranja chica y muy ácida', 'Pelea a los gritos entre vecinos', 'Tijera para podar rosales'],
    ['Zangolotino', 'Muchacho que quiere pasar por niño', 'Vino barato mezclado con soda', 'Mosquito grande de los pantanos', 'Vals que se toca muy rápido'],
    ['Agibílibus', 'Habilidad para arreglárselas en la vida', 'Transporte público de la antigua Roma', 'Dolor en las rodillas al subir escaleras', 'Rezo corto antes de comer'],
    ['Bahorrina', 'Mezcla asquerosa de agua y suciedad', 'Harina gruesa para hacer tortas', 'Marinero que se marea en el barco', 'Puerto chico con pocas lanchas'],
    ['Noctívago', 'Que anda dando vueltas de noche', 'Que se olvida siempre de las llaves', 'Lámpara de aceite con tapa', 'Flor que se abre con el frío'],
    ['Limerencia', 'Enamoramiento obsesivo por alguien', 'Poema de cinco versos con humor', 'Costumbre de limar las uñas de noche', 'Olor a limón de algunas maderas'],
    ['Gaznápiro', 'Persona torpe y simplona', 'Volcán que larga gas en lugar de lava', 'Bebida que raspa la garganta', 'Pañuelo para taparse la nariz'],
    ['Acecinar', 'Salar carne y secarla al humo', 'Espiar a alguien desde una esquina', 'Ponerle aceite a una bisagra', 'Cortar el pasto al ras'],
    ['Adoxografía', 'Escribir con elegancia sobre un tema trivial', 'Mapa dibujado sin nombres', 'Foto sacada sin permiso', 'Estudio de las creencias antiguas']]
};
