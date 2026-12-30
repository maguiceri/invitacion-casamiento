/* ============================================================
   DATOS DE LA INVITACIÓN: este es el único archivo que hay que editar.
   Todo lo que está acá es de EJEMPLO. Cambiá lo que está entre comillas.
   ============================================================ */
const BODA = {
  // Mientras sea true se ve el aviso "Datos de ejemplo". Al terminar, ponelo en false.
  esEjemplo: true,

  // pelo: 'largo' | 'corto' | 'rulos' | 'rodete' | 'pelado'
  // ropa y boda: 'vestido' | 'traje'     barba y anteojos: true | false
  novios: [
    { nombre: 'Lola',  pelo: 'largo', colorPelo: '#5a2418', piel: '#f4c6a5', ropa: 'vestido', colorRopa: '#ffcf3f', boda: 'vestido', barba: false, anteojos: false },
    { nombre: 'Bruno', pelo: 'corto', colorPelo: '#2a1a1c', piel: '#e2a67e', ropa: 'traje',   colorRopa: '#22a39a', boda: 'traje',   barba: true,  anteojos: false },
  ],

  // Quién hace la propuesta: 0 = la primera persona, 1 = la segunda
  pide: 1,

  // Año-mes-díaThora. El -03:00 es la hora de Argentina.
  fecha:          '2027-11-20T17:30:00-03:00',
  termina:        '2027-11-21T05:00:00-03:00',
  confirmarAntes: '2027-10-20T12:00:00-03:00',

  // WhatsApp que recibe las confirmaciones: solo números, con código de país.
  // Ejemplo de Argentina: '5491122334455'. Vacío: el invitado elige el contacto.
  whatsapp: '',

  historia: {
    caminos: [
      'Lola siempre llegaba tarde a todos lados.',
      'Bruno siempre llegaba demasiado temprano.',
      'Hasta que un día coincidieron en la misma esquina.',
    ],
    encuentro: 'Y el mundo se llenó de colores.',
    // icono: 'avion' | 'casa' | 'perro' | 'mate'
    // Para usar una foto real: agregá  foto: 'fotos/viaje.jpg'
    recuerdos: [
      { icono: 'mate',  titulo: 'La primera cita',  texto: 'Un mate en la plaza que duró siete horas.' },
      { icono: 'avion', titulo: 'El primer viaje',  texto: 'Perdimos el avión, pero no las ganas.' },
      { icono: 'casa',  titulo: 'La primera casa',  texto: 'Dos ambientes y cuarenta cajas.' },
      { icono: 'perro', titulo: 'Llegó Milanesa',   texto: 'Desde entonces duerme en el medio.' },
    ],
    pregunta: '¿Te querés casar conmigo?',
  },

  // El mapa sirve para 2 a 5 lugares. dibujo: 'capilla' | 'salon' | 'hotel'
  // busqueda: lo que escribirías en Google Maps para encontrarlo.
  lugares: [
    { dibujo: 'capilla', nombre: 'La ceremonia', lugar: 'Capilla del Bosque', hora: '17:30', direccion: 'Camino de los Tilos 120', nota: 'Llegá quince minutos antes: el arroz lo ponemos nosotros.', busqueda: 'Capilla del Bosque, Camino de los Tilos 120' },
    { dibujo: 'salon',   nombre: 'La fiesta',    lugar: 'Estancia La Luciérnaga', hora: '19:30', direccion: 'Ruta 9, km 62', nota: 'Hay estacionamiento adentro y jardín para el atardecer.', busqueda: 'Estancia La Luciérnaga, Ruta 9 km 62' },
    { dibujo: 'hotel',   nombre: 'Para dormir',  lugar: 'Hostería El Descanso', hora: 'Desde las 14', direccion: 'Avenida del Lago 45', nota: 'A diez minutos de la fiesta. Reservá con tiempo.', busqueda: 'Hostería El Descanso, Avenida del Lago 45' },
  ],

  vestimenta: 'Elegante, con zapatos para bailar',

  regalo: {
    texto: 'Lo que más queremos es que vengas. Si además querés regalarnos algo, nos ayudás con la luna de miel.',
    alias: 'EJEMPLO.LUNA.MIEL',
  },
};
