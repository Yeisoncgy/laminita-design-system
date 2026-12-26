# Laminita: reglas para construir con este sistema

Página de venta de Catálogo Sheló. La lee una distribuidora de 40 a 50 años, casi siempre en el celular.

## Lo que no cambia
- `sistema.css` trae los colores, la letra, las medidas y las piezas. Se usan sus variables y sus clases; no se escriben colores ni tamaños nuevos.
- Celeste plano en la portada y el cierre. Bruma o blanco para leer. Noche en una sola sección. Sin degradados.
- Rosa solo en lo que se toca, y un solo botón rosa a la vista.
- Schibsted Grotesk para todo. Cuerpo de 18 en adelante, notas de 16 como mínimo, botones de 60 de alto.
- Laminita: foto de 4 por 5, producto entero con su sombra, nombre y precio. La foto llena el recuadro.
- Se compara con la ficha de líneas. Nunca tres tarjetas de precio iguales: un solo precio grande que cambia.

## Textos
- Frases cortas, de tú, con sus palabras: laminitas, clienta, pedido, link, surtir.
- Se enseña cómo funciona antes de prometer. Sin «potencia», «al siguiente nivel» ni signos de admiración.
- Los testimonios van solo si son reales, con nombre y permiso.

## Movimiento
- Un solo momento grande: las laminitas se juntan en el teléfono al bajar (GSAP y ScrollTrigger).
- Lo demás responde a un toque. Se animan `transform` y `opacity`. Con `prefers-reduced-motion`, todo quieto y visible.

## Antes de entregar
Mirar a 1440 × 900, 1366 × 650 y 390 × 844. Que nada se corte, que el botón rosa se vea sin bajar y que el pedido se pueda armar con el dedo.
