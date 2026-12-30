/* ============================================================
   DATOS DE LA INVITACIÓN: este es el único archivo que hay que editar.
   Todo lo que está acá es de EJEMPLO. Cambiá lo que está entre comillas.
   ============================================================ */
const BODA = {
  // Mientras sea true se ve el aviso "Datos de ejemplo". Al terminar, ponelo en false.
  esEjemplo: true,

  // pelo: 'largo' | 'corto' | 'rulos' | 'rodete' | 'pelado'
  // ropa: 'vestido' | 'traje'     barba: true | false
  novios: [
    { nombre: 'Lola',  pelo: 'largo', colorPelo: '#6b3a28', piel: '#f2cbb0', ropa: 'vestido', barba: false },
    { nombre: 'Bruno', pelo: 'corto', colorPelo: '#33211f', piel: '#dba582', ropa: 'traje',   barba: true },
  ],

  // El perrito que los acompaña. Si no va, poné: perro: null
  perro: { nombre: 'Milanesa', color: '#c98f58', pecho: '#fff4e6' },

  // Foto de los tres que se ve al confirmar. Vacío: se usa el dibujo.
  // Para poner una foto real, copiala en esta carpeta y escribí su nombre: 'foto.jpg'
  foto: '',

  // Frase de la tarjeta que sale del sobre
  frase: 'Queremos que seas parte del día en que decimos que sí. Tres veces.',

  // Las tres paradas, siempre en este orden: civil, iglesia y salón.
  // cuando: año-mes-díaThora. El -03:00 es la hora de Argentina.
  // busqueda: lo que escribirías en Google Maps para encontrarlo.
  // historia: la frase en cursiva que acompaña los datos de ese lugar.
  lugares: [
    { nombre: 'Civil',   lugar: 'Registro Civil Central', cuando: '2027-11-19T11:00:00-03:00', termina: '2027-11-19T12:00:00-03:00',
      direccion: 'Calle de los Jacarandás 250', busqueda: 'Registro Civil, Calle de los Jacarandás 250',
      nota: 'Llegá diez minutos antes y traé tu DNI si sos testigo.',
      historia: 'Se conocieron un martes, en la fila de una panadería.' },
    { nombre: 'Iglesia', lugar: 'Capilla del Bosque', cuando: '2027-11-20T17:30:00-03:00', termina: '2027-11-20T18:30:00-03:00',
      direccion: 'Camino de los Tilos 120', busqueda: 'Capilla del Bosque, Camino de los Tilos 120',
      nota: 'Los pétalos los ponemos nosotros. Vos traé pañuelos.',
      historia: 'Siete años, tres mudanzas y un perro llamado Milanesa después...' },
    { nombre: 'Salón',   lugar: 'Estancia La Luciérnaga', cuando: '2027-11-20T20:30:00-03:00', termina: '2027-11-21T05:00:00-03:00',
      direccion: 'Ruta 9, km 62', busqueda: 'Estancia La Luciérnaga, Ruta 9 km 62',
      nota: 'Hay estacionamiento adentro. La pista abre después del postre.',
      historia: 'Y ahora falta lo mejor: festejarlo con vos.' },
  ],

  confirmarAntes: '2027-10-20T12:00:00-03:00',

  // WhatsApp que recibe las confirmaciones: solo números, con código de país.
  // Ejemplo de Argentina: '5491122334455'. Vacío: el invitado elige el contacto.
  whatsapp: '',

  vestimenta: 'Elegante, con zapatos para bailar',

  regalo: {
    texto: 'Tu presencia es el regalo. Si además querés ayudarnos con la luna de miel, este es nuestro alias:',
    alias: 'EJEMPLO.LUNA.MIEL',
  },
};
