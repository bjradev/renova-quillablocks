# Renova

**De la capacitación al financiamiento: donaciones protegidas y verificables sobre Stellar.**

Proyecto para el reto **Renova · Bloque Solidario** de QuillaBlocks y Reciclando Sonrisas (19 y 20 de diciembre de 2026). Lo construimos en dos días: es una propuesta funcional, no un producto en producción. Todo corre en la **testnet de Stellar**, y algunos contenidos de formación son de muestra.

## Demo

- App: [https://renova-quillablocks.vercel.app/](https://renova-quillablocks.vercel.app/)
- Código: [https://github.com/bjradev/renova-quillablocks](https://github.com/bjradev/renova-quillablocks)

El frontend está en Vercel. El backend corre en el plan gratuito de Render ([https://renova-quillablocks.onrender.com](https://renova-quillablocks.onrender.com)). Si pasa 15 minutos sin tráfico, Render lo apaga; la siguiente petición tarda alrededor de 1 minuto en levantarlo.

## El problema

Las organizaciones comunitarias del Atlántico tienen liderazgo, reconocimiento y conocen su territorio, pero les falta dinero, estructura administrativa, visibilidad digital y formación para formular proyectos. Reciclando Sonrisas no puede canalizar donaciones a quien todavía no sabe administrarlas y, como entidad vigilada, debe demostrar que cada peso se ejecutó.

## El recorrido en Renova

1. **Fortalecimiento.** La organización se registra, hace una evaluación de manejo de fondos y completa las lecciones de marketing digital, formulación de proyectos y contabilidad. Tiene plantillas descargables para cada tema.
2. **Sello Renova.** Con el fortalecimiento completo y la identidad del responsable verificada, pide el sello. El equipo de Renova lo otorga o lo devuelve con observaciones.
3. **Campaña.** La organización carga su proyecto en un formulario guiado: meta, presupuesto con soportes y entregables, cada uno con su pago. Renova la revisa y, al aprobarla, firma el **fondo protegido** (escrow) en Stellar.
4. **Donación protegida.** Cualquier persona dona en pesos con su correo, que crea la billetera, o con su billetera de Stellar. El dinero queda en el escrow como USDC, y la propia Renova también puede donar a nombre propio.
5. **Liberación por entregable.** La organización sube la evidencia y registra su huella en el contrato. Renova la revisa y firma la aprobación y el pago, que va directo del escrow a la billetera de la organización.
6. **Transparencia.** Cada campaña y cada organización tienen una página pública con cuánto entró, cuánto se liberó, con qué evidencia y el enlace de cada transacción en el explorador. El donante pide su certificado de donación.

## Qué pasa en la blockchain

Usamos **Trustless Work** (escrow multi-release sobre Soroban) con **Pollar** para las billeteras.

| Paso | Quién firma | En la red |
|---|---|---|
| Aprobar la campaña | Renova | Despliega el contrato con un hito por entregable |
| Donar | El donante | Deposita USDC en el contrato |
| Enviar evidencia | La organización | Guarda solo el hash SHA-256 de los archivos |
| Aprobar y pagar | Renova | Aprueba el hito y libera su monto a la organización |

**Ningún dato personal va a la blockchain**: ni nombres, ni documentos, ni fotos. Los archivos quedan privados en Renova y en la red solo queda su huella. La verificación de los donantes (prevención de lavado de activos) la asume la fundación como paso previo.

Ejemplo real en testnet, la campaña "Siembra de arboles":
[contrato](https://stellar.expert/explorer/testnet/contract/CCX6WX755RB7OHDMB4JX6TGQ7PXA36LVTCMLJDJF5QHTI2XJ63J75RHV) ·
[pago liberado](https://stellar.expert/explorer/testnet/tx/fc37a27af91e86e500f7e72b496423fadbfb12e1bb312bcb988f4bdabed480d5)

## Más allá del reto

- **De la evidencia a Instagram.** Las mismas fotos que liberan el pago se publican en Instagram desde Renova, como foto o carrusel, en una pantalla de tres pasos pensada para personas poco familiarizadas con las redes. Pide confirmar que no aparecen niños sin autorización de sus acudientes, y si Instagram falla ofrece descargar las fotos y copiar el texto. Hoy publica en una cuenta de prueba.
- **Perfil público de confianza** de cada organización: sello, identidad verificada, historial de campañas y cuántos pagos muestran su evidencia.
- **Panel del equipo de Renova**: resumen con cifras y embudo del programa, colas de sellos, campañas y evidencias, historial de cada organización, retiro del sello y suspensión temporal.
- **Aportes de Renova** a campañas, visibles al público con su comprobante.
- **Certificados de donación** con los datos del titular, que nunca salen de Renova.
- **Puntos** por lo recaudado, canjeables en una tienda de aliados.

## Qué es de muestra

Por el tiempo del reto, estas partes son ilustrativas:

- Las lecciones de fortalecimiento reproducen un mismo video de muestra.
- Las plantillas se generan con sus campos, sin contenido propio de la fundación.
- Los aliados y productos de la tienda de puntos son ficticios.
- La tasa es fija: 1 USDC = $4.000 COP.
- Instagram usa una sola cuenta de prueba; la conexión de cada organización queda para la siguiente fase.
- El certificado es de testnet y no sirve para trámites tributarios.
- Trustless Work cobra una comisión de 0,3 % al liberar cada pago, que la app todavía no muestra.

## Tecnología

- Monorepo con pnpm: `apps/frontend` (Next.js 16, React 19, Tailwind 4, BoardUI) y `apps/backend` (NestJS).
- Supabase: Postgres con la lógica de negocio en funciones SQL (`supabase/migrations`) y almacenamiento privado de archivos. Solo el backend accede a la base.
- Stellar testnet: Trustless Work para el escrow, Pollar para el inicio de sesión y las billeteras, y Varial (antes Freighter) como billetera externa.
- Instagram Graph API para publicar.

## Cómo correrlo

Requisitos: Node 22 o superior, pnpm y un proyecto de Supabase.

```bash
pnpm install
# Aplica las migraciones de supabase/migrations en tu proyecto
cp apps/backend/.env.example apps/backend/.env    # Supabase, Pollar, Trustless Work e Instagram (opcional)
cp apps/frontend/.env.example apps/frontend/.env.local
pnpm dev    # frontend en :3000, backend en :3001
```

Las claves secretas solo van en `apps/backend/.env`, que no se sube al repositorio.

## Siguientes pasos

- Sello Renova como credencial verificable en la red.
- Conexión de Instagram por organización.
- Ficha del proyecto descargable, lista para otras convocatorias.
- Contenido real de las lecciones con Reciclando Sonrisas.
- IA que ayude a revisar la evidencia y a formular la campaña.

---

Hecho por Bryant Reyes para el reto Bloque Solidario de QuillaBlocks y Reciclando Sonrisas.
