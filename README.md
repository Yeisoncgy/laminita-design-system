# Dos sistemas de diseño para Catálogo Sheló y Cotiza Sheló

![Página de venta](imagenes/landing-computador.jpg)

| Carpeta | Para qué |
|---|---|
| `1-landing/` | La página de venta |
| `2-finanzas/` | El sistema financiero: ganancias, cotizador, cobros y movimientos |

Cada una trae la página hecha, su sistema de diseño (`sistema.html`) y las reglas que lee Claude (`SISTEMA.md`).

## Instalarlo con Claude Code

Abre tu proyecto en VS Code y pégale esto a Claude:

```text
Instala este sistema de diseño en mi proyecto: https://github.com/Yeisoncgy/laminita-design-system

1. Clónalo en una carpeta aparte llamada "diseno" dentro de este proyecto y quítale su carpeta .git. No cambies nada mío todavía.
2. Lee diseno/1-landing/SISTEMA.md y diseno/2-finanzas/SISTEMA.md.
3. Agrega a mi CLAUDE.md que la página de venta sigue el primero y la aplicación sigue el segundo.
4. Mira cómo está hecho mi proyecto y dime, en pocas líneas, por dónde empezarías a aplicarlo. Espera mi sí antes de cambiar mis pantallas.
```

## Verlo sin instalar nada

Botón verde **Code**, **Download ZIP**, descomprime y abre `index.html`. Las animaciones de la portada necesitan internet.

## Antes de publicar algo con esto

- Los productos, las fotos, las clientas y las cifras son inventados: cámbialos por los tuyos.
- Los planes y precios se copiaron de catalogo.shelo.mx el 24 de diciembre de 2026. Revísalos.

## Lo que usa

Obsidiana, de Subproceso, para el sistema financiero. Letras Schibsted Grotesk, Asap Sharp y JetBrains Mono, con licencia libre OFL incluida. [GSAP](https://gsap.com/standard-license) se carga desde internet con su propia licencia.

![Sistema financiero](imagenes/finanzas-computador.jpg)
