import { MARCA } from "@/lib/brand";
import { CONTATO, type DocumentoLegal } from "./comum";

const nome = MARCA.nome;

export const PRIVACIDAD: DocumentoLegal = {
  titulo: "Política de privacidad",
  intro: `Aquí explicamos qué datos personales trata ${nome}, para qué, con quién se comparten y cómo puedes consultarlos, corregirlos o eliminarlos. El responsable del tratamiento es el equipo de ${nome}.`,
  secoes: [
    {
      titulo: "1. Datos que recopilamos",
      itens: [
        "Datos de la cuenta: nombre y correo electrónico. La contraseña se guarda cifrada y no podemos verla. Si subes una foto de perfil, la guardamos hasta que la quites o elimines la cuenta.",
        "Si entras con Google: tu nombre, correo y foto de perfil, que Google nos entrega con tu autorización. No recibimos tu contraseña de Google.",
        "Datos de estudio: artículos leídos, videos vistos y en qué punto quedaste, respuestas y resultados de cuestionarios, tu plan de estudios, las fechas que cargues en tu calendario y el último tema visitado.",
        "Datos técnicos: dirección IP, tipo de navegador y dispositivo, fecha y hora de acceso y registros de errores.",
        "Si contratas un plan: datos de la compra (plan, importe, fecha y estado del pago). Los datos de la tarjeta los trata el proveedor de pago, no nosotros.",
        "Lo que nos escribas cuando nos contactas.",
        ...(process.env.PRUEBA_GRATIS === "1" ? ["Si usas la prueba gratuita: el tiempo de uso, un identificador guardado en tu dispositivo y una huella cifrada de tu correo y de tu dirección de red. La huella se conserva aunque elimines la cuenta, solo para que la prueba no se repita."] : []),
      ],
      fecho: "No pedimos datos sensibles, como los de salud, religión u opiniones políticas.",
    },
    {
      titulo: "2. Para qué los usamos",
      itens: [
        "Crear tu cuenta, permitirte entrar y prestarte el servicio.",
        "Guardar tu avance y mostrarte tu progreso.",
        "Enviarte correos necesarios: confirmación de cuenta, cambio de contraseña y avisos sobre el servicio.",
        "Proteger la plataforma: impedir accesos automatizados, cuentas compartidas y copias no autorizadas.",
        "Gestionar pagos y cumplir obligaciones legales.",
        "Mejorar el contenido y el funcionamiento.",
      ],
      fecho: "No vendemos tus datos ni los usamos para publicidad de terceros.",
    },
    {
      titulo: "3. Con quién los compartimos",
      paragrafos: ["Usamos proveedores que tratan datos por nuestra cuenta, solo para prestar su servicio:"],
      itens: [
        "Supabase: base de datos, inicio de sesión y archivos.",
        "Vercel: alojamiento del sitio.",
        "Bunny.net: entrega de los videos. Algunos videos pueden venir de YouTube o Vimeo.",
        "Cloudflare: verificación de que quien usa los formularios es una persona.",
        "Google: inicio de sesión, si eliges usarlo.",
        "Resend: envío de correos.",
        "Proveedores de pago, como Mercado Pago, cuando contratas un plan.",
      ],
      fecho: "También podemos entregar datos cuando una autoridad competente lo exija según la ley.",
    },
    {
      titulo: "4. Transferencia a otros países",
      paragrafos: [
        "Varios de estos proveedores procesan los datos fuera de Argentina, entre otros lugares en Estados Unidos y la Unión Europea. Al crear tu cuenta, aceptas esa transferencia, necesaria para prestar el servicio.",
      ],
    },
    {
      titulo: "5. Cookies y almacenamiento en tu dispositivo",
      paragrafos: [
        "Usamos cookies necesarias para mantener tu sesión y proteger tu cuenta, y el almacenamiento del navegador para recordar preferencias como el tema claro u oscuro. No usamos cookies publicitarias.",
        "Los servicios de video y de verificación pueden usar sus propias tecnologías para funcionar. Si bloqueas las cookies necesarias, no podrás iniciar sesión.",
      ],
    },
    {
      titulo: "6. Cuánto tiempo los guardamos",
      paragrafos: [
        "Conservamos tus datos mientras tengas la cuenta. Si la eliminas, borramos tus datos personales y de estudio. Algunos registros pueden conservarse por un tiempo limitado en copias de seguridad o registros técnicos, o por el plazo que exija la ley, por ejemplo los comprobantes de pago.",
      ],
    },
    {
      titulo: "7. Tus derechos y cómo eliminar tus datos",
      paragrafos: ["Puedes pedirnos en cualquier momento:"],
      itens: [
        "Saber qué datos tuyos tenemos y recibir una copia.",
        "Corregir o actualizar datos.",
        "Eliminar tu cuenta y todos tus datos personales y de estudio.",
        "Oponerte a un uso que no sea necesario para el servicio.",
      ],
      fecho: `Puedes eliminar tu cuenta tú mismo en «Mi cuenta»: se borra en el momento. Para los demás pedidos, escríbenos por ${CONTATO}, indicando el correo de tu cuenta. Podemos pedirte que confirmes tu identidad. Respondemos los pedidos de acceso dentro de los 10 días corridos, y los de corrección o eliminación dentro de los 5 días hábiles.`,
    },
    {
      titulo: "8. Seguridad",
      paragrafos: [
        "Aplicamos medidas como conexión cifrada, contraseñas cifradas, un solo dispositivo por cuenta, límites de intentos y acceso restringido a los datos. Ningún sistema es infalible: si ocurre un incidente que afecte tus datos, te informaremos.",
      ],
    },
    {
      titulo: "9. Menores de edad",
      paragrafos: ["Las personas menores de 18 años necesitan la autorización de su madre, padre o tutor para crear una cuenta, y esa persona puede pedir la eliminación de los datos."],
    },
    {
      titulo: "10. Autoridad de control",
      paragrafos: [
        "El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto, conforme lo establecido en el artículo 14, inciso 3 de la Ley 25.326.",
        "La Agencia de Acceso a la Información Pública, en su carácter de órgano de control de la Ley 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.",
      ],
    },
    {
      titulo: "11. Cambios en esta política",
      paragrafos: ["Si cambiamos esta política de forma importante, o sumamos funciones que usen datos nuevos, te avisaremos en la plataforma o por correo."],
    },
  ],
};
