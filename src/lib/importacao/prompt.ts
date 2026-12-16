// Prompt que o admin copia e cola numa IA. O formato pedido é o que `ler.ts` entende: mudar os dois juntos
// (as regras estão explicadas em docs/guia-conteudo.md).

export function montarPrompt(tema: { titulo: string; materia: string }, textoBase: string): string {
  return `Vas a crear el contenido de un tema para una plataforma de estudio de estudiantes de primer año de Medicina.

Tema: ${tema.titulo}
Materia: ${tema.materia}

REGLAS
- Escribe en español latinoamericano, tratando de "tú" o de forma impersonal, sin voseo.
- Usa solamente la información del TEXTO BASE. No agregues datos, fechas, ejemplos ni clasificaciones que no estén ahí.
- Frases cortas, un concepto por párrafo. Quita saludos, despedidas y muletillas.
- Nombres científicos en cursiva. No uses rayas largas.
- Si algo del texto base parece erróneo o desactualizado, no lo copies: avísame después del bloque de código.

FORMATO
Entrega todo dentro de un único bloque de código markdown, respetando exactamente estos títulos:

\`\`\`markdown
## Información básica

### Descripción corta
(120 a 200 caracteres, empieza con "Estudio de" o "Cómo")

### Objetivo
Al finalizar la clase, se espera que puedas:

1. (3 a 5 objetivos, cada uno empieza con un verbo en infinitivo)

## Video

### Título
(hasta 60 caracteres)

### Descripción
(2 o 3 párrafos cortos, "En esta clase vamos a...", conceptos en **negrita**)

### Leyenda
**Puntos clave**

- (4 a 6 puntos para repasar)

## Artículo

### (subtítulo de cada sección)
(párrafos de 2 a 4 líneas y listas; términos técnicos en **negrita** la primera vez)

## Tablas

### (título de la tabla; de 1 a 3 tablas, solo si hay comparación, clasificación o secuencia)
Tipo: resumen

| Categoría | Contenido | (columna extra opcional) |
|---|---|---|
| ... | ... | ... |

## Cuestionario

Descripción: Comprueba si puedes (2 o 3 habilidades del objetivo).

**1.** (pregunta de opción múltiple)
Grupo: (tema de la pregunta)
- [x] (respuesta correcta)
- [ ] (distractor)
- [ ] (distractor)
- [ ] (distractor)
> Explicación: (una o dos frases)

**2.** (afirmación de verdadero o falso)
Grupo: (tema de la pregunta)
- [ ] Verdadero
- [x] Falso
> Explicación: (una o dos frases)

## Glosario

| Término | Definición |
|---|---|
| (término técnico que aparezca en el artículo) | (una o dos frases que se entiendan fuera del artículo) |
\`\`\`

REGLAS DEL CUESTIONARIO
- De 10 a 15 preguntas: cerca de dos tercios de opción múltiple y un tercio de verdadero o falso.
- Una sola respuesta correcta, marcada con [x]. Cambia su posición de una pregunta a otra.
- Usa de 3 a 6 nombres de grupo en total, cada uno con 2 preguntas o más.
- Evita "todas las anteriores", "ninguna" y enunciados negativos.

TEXTO BASE
${textoBase.trim()}
`;
}
