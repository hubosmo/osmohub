import { MARCA } from "@/lib/brand";
import { CONTATO, type DocumentoLegal } from "./comum";

const nome = MARCA.nome;

export const TERMINOS: DocumentoLegal = {
  titulo: "Términos y condiciones",
  intro: `Estas condiciones regulan el uso de ${nome}. Al crear una cuenta o usar la plataforma, aceptas lo que sigue. Si no estás de acuerdo, no la uses.`,
  secoes: [
    {
      titulo: "1. Qué es el servicio",
      paragrafos: [
        `${nome} es una plataforma educativa en línea con artículos, videos, atlas de imágenes, tablas, cuestionarios y otros materiales de estudio.`,
        ...(MARCA.portada.aviso ? [MARCA.portada.aviso] : []),
        "El contenido tiene fines exclusivamente educativos. No sustituye la bibliografía ni las indicaciones de tu facultad, no es consejo médico y no garantiza la aprobación de ningún examen.",
      ],
    },
    {
      titulo: "2. Tu cuenta",
      itens: [
        "Debes dar datos verdaderos y mantenerlos actualizados.",
        "Debes tener 18 años o más, o contar con la autorización de tu madre, padre o tutor.",
        "La cuenta es personal e intransferible: la usa únicamente la persona registrada.",
        "La cuenta funciona en un solo dispositivo a la vez. Al entrar en otro, se cierra la sesión anterior.",
        "Eres responsable de cuidar tu contraseña y de lo que se haga con tu cuenta. Avísanos si crees que alguien la usó sin permiso.",
      ],
    },
    {
      titulo: "3. Lo que no está permitido",
      itens: [
        "Compartir, prestar, alquilar, ceder o vender tu cuenta, tu contraseña o tu acceso, incluso de forma gratuita.",
        "Vender, revender, alquilar o usar con fines comerciales cualquier contenido de la plataforma.",
        "Copiar, descargar, grabar, capturar la pantalla, fotografiar o reproducir videos, imágenes, textos, cuestionarios u otros materiales, salvo las descargas que la propia plataforma ofrece para tu uso personal.",
        "Publicar o distribuir el contenido por cualquier medio: grupos de mensajería, redes sociales, sitios de archivos, apuntes o fotocopias.",
        "Proyectar o usar el contenido en clases, cursos o grupos de estudio organizados por terceros.",
        "Usar robots, extensiones o programas para extraer contenido o acceder de forma automatizada.",
        "Usar el contenido para entrenar sistemas de inteligencia artificial.",
        "Intentar eludir las medidas de seguridad, probar o atacar la plataforma, o usar la cuenta de otra persona.",
      ],
    },
    {
      titulo: "4. Propiedad intelectual",
      paragrafos: [
        `Los textos, videos, imágenes, ilustraciones, cuestionarios, el diseño, la marca y el software de ${nome} pertenecen a ${nome} o a quienes le dieron autorización, y están protegidos por la ley (en Argentina, entre otras, la Ley 11.723).`,
        "Tu acceso es una licencia personal, limitada, no exclusiva y revocable para estudiar. No te transfiere ningún derecho sobre el contenido.",
      ],
    },
    {
      titulo: "5. Incumplimientos",
      paragrafos: [
        "Si detectamos un uso contrario a estas condiciones, podemos suspender o cancelar la cuenta, sin perjuicio de reclamar los daños y de iniciar las acciones legales que correspondan. Cuando sea posible, te avisaremos y podrás dar tu explicación.",
        "Para prevenir copias y accesos compartidos, podemos registrar datos de acceso y mostrar en videos o documentos una marca que identifique a la cuenta.",
      ],
    },
    {
      titulo: "6. Planes, pagos y cancelación",
      paragrafos: ["Algunas funciones o materias pueden ser pagas. Antes de pagar verás el precio, lo que incluye y la duración del plan."],
      itens: [
        "Los planes pueden ser mensuales o anuales, y por materia o por conjunto de materias.",
        "Los pagos se procesan a través de proveedores externos, como Mercado Pago. No guardamos los datos de tu tarjeta.",
        "El plan mensual se renueva mientras la suscripción esté activa. Si cancelas, conservas el acceso hasta el final del período ya pagado y no se te cobra de nuevo.",
        "Si cambian los precios, te avisaremos antes de la siguiente renovación.",
        "Cuando compras en línea, puedes arrepentirte dentro de los 10 días corridos desde la contratación, sin costo, según la normativa de defensa del consumidor.",
      ],
    },
    {
      titulo: "7. Disponibilidad y cambios en el contenido",
      paragrafos: [
        "Actualizamos, corregimos y reorganizamos el contenido de forma constante. No todos los temas tienen los mismos recursos.",
        "Puede haber interrupciones por mantenimiento, fallas técnicas o causas ajenas a nosotros. Haremos lo posible por resolverlas pronto.",
      ],
    },
    {
      titulo: "8. Responsabilidad",
      paragrafos: [
        "Cuidamos la calidad del material, pero puede contener errores. Si encuentras uno, avísanos. En la medida que la ley lo permita, no respondemos por decisiones tomadas solo a partir del contenido de la plataforma. Nada de estas condiciones limita los derechos que te reconoce la ley como consumidor.",
      ],
    },
    {
      titulo: "9. Baja de la cuenta",
      paragrafos: ["Puedes dejar de usar el servicio y pedir la eliminación de tu cuenta y tus datos cuando quieras, como explica la Política de privacidad."],
    },
    {
      titulo: "10. Cambios en estas condiciones",
      paragrafos: ["Podemos modificar estas condiciones. Si el cambio es importante, te avisaremos en la plataforma o por correo antes de que rija."],
    },
    {
      titulo: "11. Ley aplicable y contacto",
      paragrafos: [
        "Estas condiciones se rigen por las leyes de la República Argentina. Ante un conflicto, serán competentes los tribunales que correspondan según las normas de defensa del consumidor.",
        `Para consultas o reclamos, escríbenos por ${CONTATO}.`,
      ],
    },
  ],
};
