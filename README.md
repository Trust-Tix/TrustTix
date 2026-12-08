# TrustTix

*Read this in [English](README.en.md).*

Boletos de eventos que no se pueden falsificar ni revender abusivamente. Cada boleto queda a nombre de su dueño en un contrato de Stellar: el pago y el boleto van en la misma transacción, cada boleto entra una sola vez y la reventa tiene un precio tope. Las reglas de dinero están en [docs/reglas-de-negocio.md](docs/reglas-de-negocio.md) y los casos para probar la app en [docs/casos-de-prueba.md](docs/casos-de-prueba.md).

## Pruébalo (demo)

| Dónde | Red | Para qué |
| --- | --- | --- |
| **https://mainnet.trusttix.xyz** | Mainnet, XLM real | La app con dinero real: se paga con tu propia billetera (Freighter, xBull, LOBSTR). Detalles en [docs/mainnet.md](docs/mainnet.md). |
| **https://app.trusttix.xyz** | Testnet, sin dinero real | Para probar todo gratis: entras con Google y la app te crea una billetera con XLM de prueba. |
| https://organizer.trusttix.xyz | Testnet | Portal de organizadores: crear eventos, ver ventas y autorizar personal. |
| https://staff.trusttix.xyz | Testnet | Portal del personal de acceso: escáner de QR en la puerta. |
| https://app.trusttix.xyz/verificar | Testnet | Verificar un boleto antes de comprarlo en reventa, sin cuenta. |

## Qué resuelve

En México los boletos falsos, la doble venta y la reventa al triple son comunes, y quien compra no tiene cómo comprobar nada antes de pagar. TrustTix pone cada boleto en un registro público de Stellar:

- **No hay boletos falsos ni duplicados:** cada boleto tiene un solo dueño y cualquiera puede verificarlo.
- **Reventa justa:** el organizador fija un precio tope (110 % por defecto) y la reventa se hace dentro de la app, con pago y cambio de dueño en la misma transacción.
- **Cada boleto entra una sola vez:** el personal autorizado lo registra en la puerta y un segundo intento se rechaza.
- **Si el evento se cancela, se reembolsa:** el organizador devuelve el precio original a cada dueño.

## Cómo se usa

**Si compras:**

1. Abre la tienda, elige un evento y toca **Comprar boleto**. En Testnet entras con Google; en Mainnet conectas tu billetera.
2. Paga. El boleto queda a tu nombre en la red y aparece en **Mis boletos** con su QR.
3. En la entrada, muestra el QR. Si ya no puedes ir, en **Tu boleto** tocas **Revender** (hasta el tope) o **Transferir** para regalarlo.
4. Antes de comprarle a alguien por fuera, revisa el número del boleto en **Verificar**.

**Si organizas:** en el portal de organizadores creas el evento (nombre, recinto, fecha, capacidad y precio), ves lo vendido y autorizas al personal de la puerta escaneando su código.

**En la puerta:** el personal abre el escáner, que se queda encendido y registra un boleto tras otro.

## Qué corre en Stellar

| Contrato | Red | Qué hace |
| --- | --- | --- |
| [`CBEPJEJD…SPXSJ5`](https://stellar.expert/explorer/public/contract/CBEPJEJDV2C7HV3PO7V7Z4P5XIADQCXFES2Q2P6DGDVB3LKS2QSPXSJ5) ([`contracts/trusttix-mainnet`](contracts/trusttix-mainnet)) | Mainnet | Compra con comisión, reventa con tope, transferencias, entradas, cancelación y reembolso, y `actualizar`. |
| [`CCYLLQ6P…IEVG`](https://stellar.expert/explorer/testnet/contract/CCYLLQ6P3XFHIT5QXA2CSE4C4KRGYXFK2ZW4F32N4FNYOU3JCOY2IEVG) ([`contracts/trusttix`](contracts/trusttix)) | Testnet | La versión completa (v3), la que usa app.trusttix.xyz: lo de Mainnet más regalía, entrada de grupos (`registrar_entradas`), ofertas, apartados, preventa, cortesías, devoluciones y más. Aquí se prueban las funciones nuevas antes de llevarlas a Mainnet. |
| [`CDKVPZI5…KKRD4`](https://stellar.expert/explorer/testnet/contract/CDKVPZI5HC25H6ILACGF24PNTTNYMUDQBSAJGMSUKEQEFUYVSAAKKRD4) | Testnet | La versión 2, que usó la app hasta diciembre de 2026. Sus eventos y boletos siguen consultables en la red. |
| [`CBPG52EY…XABB`](https://stellar.expert/explorer/testnet/contract/CBPG52EYMUDN53TUPZ4K5RLJU4GGDAZTT6MA7JQQOGU7MYMQJE6PXABB) ([`contracts/boveda`](contracts/boveda)) | Testnet | Bóveda de códigos promocionales, que se canjea en app.trusttix.xyz/canjear. |

La app firma con la billetera de cada persona y habla con los contratos por RPC; las portadas y descripciones de los eventos viven en Supabase. El primer boleto comprado con XLM real desde mainnet.trusttix.xyz: [eacd5791…](https://stellar.expert/explorer/public/tx/eacd5791a3b3226a20c5fc544ba8fa61dcaddde6c450ebe27b50a1dc21337877).

## Requisitos

**Para el front:**

- [Node.js](https://nodejs.org/) 20.19 o superior (incluye npm).
- Git.
- Una billetera de Stellar es opcional: la app crea una billetera TrustTix de Testnet para cada cuenta (ver [Billeteras](#billeteras)). Si prefieres una propia, sirven Varial (antes Freighter), xBull, Albedo, LOBSTR y otras, configuradas en **Testnet**.

**Para el contrato (opcional; ya está desplegado en Testnet):**

- [Rust](https://www.rust-lang.org/tools/install) 1.84 o superior y el target `wasm32v1-none`.
- [Stellar CLI](https://developers.stellar.org/docs/build/smart-contracts/getting-started/setup).
- En Windows, las herramientas de compilación de C++ de Visual Studio (Build Tools).

## Instalación

```bash
git clone https://github.com/Trust-Tix/TrustTix.git
cd TrustTix/frontend
npm install
```

Para el contrato:

```bash
rustup target add wasm32v1-none
```

## Cómo correrlo

**Front:**

```bash
cd frontend
npm run dev
```

Antes de la primera vez, copia `frontend/.env.example` como `frontend/.env.local` y pon el ID de cliente de Google en `VITE_GOOGLE_CLIENT_ID` (ver [Inicio de sesión con Google](#inicio-de-sesión-con-google)).

Abre <http://localhost:5173/?portal=app>, mira los eventos, inicia sesión con Google y conecta una billetera para comprar. El front ya apunta al contrato v3 desplegado en Testnet (`CCYLLQ6P3XFHIT5QXA2CSE4C4KRGYXFK2ZW4F32N4FNYOU3JCOY2IEVG`), con comisiones, reventa con tope y regalía, cancelación y reembolso, y entrada de grupos.

**Portales:** la misma app se publica en cuatro direcciones.

| Portal | En producción | En local |
| --- | --- | --- |
| Landing: quiénes somos y qué ofrecemos | trusttix.xyz | <http://localhost:5173> |
| Compradores: ver eventos y lugares sin cuenta; comprar y guardar boletos con cuenta | app.trusttix.xyz | <http://localhost:5173/?portal=app> |
| Organizadores: crear eventos y asignar personal | organizer.trusttix.xyz | <http://localhost:5173/?portal=organizer> |
| Personal de acceso: escanear boletos en fila | staff.trusttix.xyz | <http://localhost:5173/?portal=staff> |

En local el portal elegido se recuerda mientras la pestaña siga abierta; para cambiarlo, abre otra dirección con `?portal=`. Los enlaces viejos siguen funcionando: admin.trusttix.xyz lleva a organizer, y las rutas de la app en trusttix.xyz (por ejemplo `/eventos/2`) llevan a app.

El personal abre su portal, conecta su billetera y muestra su código QR; el organizador lo escanea desde el panel del evento y firma para autorizarlo en el contrato. En la puerta, la cámara del escáner se queda abierta y lee un boleto tras otro.

**Pruebas del contrato:**

```bash
cd contracts
cargo test
```

**Compilar el contrato:**

```bash
cd contracts
stellar contract build
```

**Desplegar una instancia propia en Testnet (opcional, PowerShell):**

```powershell
.\contracts\scripts\desplegar-testnet.ps1 -Fuente mi-cuenta
.\contracts\scripts\sembrar.ps1
```

El primero compila, despliega e inicializa el contrato (token XLM, cuenta administradora y comisiones de 3 % y 2 %) y guarda su ID en `contracts/scripts/contrato-id.txt`. El segundo crea los eventos de ejemplo en ese contrato, con compras, transferencias, entradas (una de un grupo con `registrar_entradas`), boletos en reventa, una regalía y una compra en reventa, y guarda los enlaces en `contracts/scripts/transacciones.md`. Para usar esa instancia en el front, agrega `VITE_CONTRATO_ID=<id del contrato>` a `frontend/.env.local` y vuelve a correr `npm run dev`.

## Inicio de sesión con Google

1. En [Google Cloud Console](https://console.cloud.google.com/), crea un proyecto y abre **Google Auth Platform**.
2. En **Branding**, llena el nombre de la app y el correo de soporte. En **Audience**, elige **External** y publica la app.
3. En **Clients**, crea un cliente de tipo **Web application** y agrega estos orígenes de JavaScript autorizados:
   `http://localhost`, `http://localhost:5173`, `https://trust-tix.vercel.app`, `https://trusttix.xyz`, `https://www.trusttix.xyz`, `https://app.trusttix.xyz`, `https://organizer.trusttix.xyz` y `https://staff.trusttix.xyz`.
4. Copia el ID de cliente en `VITE_GOOGLE_CLIENT_ID` (en `frontend/.env.local` y en las variables de entorno de Vercel).

La cuenta de Google solo identifica la sesión; los permisos dentro de TrustTix los da la firma de la billetera.

## Billeteras

El módulo de billeteras ([frontend/src/stellar/billetera.js](frontend/src/stellar/billetera.js)) da dos formas de firmar, y el resto de la app firma con la misma función sin saber cuál está activa:

| Tipo | Cómo funciona |
| --- | --- |
| **Billetera TrustTix** (recomendada) | Se crea al instante para la cuenta de Google y se activa con Friendbot, que le deposita XLM de prueba. Firma en el navegador, así que funciona en el celular sin instalar nada. Queda guardada en la cuenta, así que es la misma en cualquier dispositivo o subdominio. Se puede respaldar o importar con su clave secreta. |
| **Otra billetera** | El selector de [Stellar Wallets Kit](https://github.com/Creit-Tech/Stellar-Wallets-Kit): Varial (antes Freighter), xBull, Albedo, LOBSTR, Hana, Rabet y más. Debe estar en Testnet. |

**Comisiones patrocinadas.** La función de Vercel [frontend/api/patrocinar.js](frontend/api/patrocinar.js) envuelve cada llamada al contrato en un *fee bump* firmado por una cuenta de TrustTix: la persona paga solo el boleto y TrustTix cubre la comisión de red. Solo patrocina llamadas al contrato TrustTix, con un tope de 1 XLM. Se activa con la variable de entorno `TRUSTTIX_PATROCINADOR_SECRETA` (la clave secreta de la cuenta que paga, marcada como *Sensitive* en Vercel). Sin ella, o en local, la app envía la transacción directo y la comisión sale de la billetera.

La página **Billetera** (`/billetera`, en los tres portales) muestra el saldo, recibe con QR, envía XLM (si la cuenta destino no existe, la crea) y lista los movimientos, incluidas las compras de boletos. Las operaciones de cuenta están en [frontend/src/stellar/cuenta.js](frontend/src/stellar/cuenta.js) y usan Horizon de Testnet.

> La billetera TrustTix guarda su llave en la tabla `billeteras` de Supabase, que solo su dueño puede leer, y en el navegador. Si no hay sesión de Supabase, vive solo en el navegador. Es suficiente para Testnet, pero no para dinero real: quien administra el proyecto de Supabase podría leer las llaves. En Mainnet se reemplazaría por una billetera con passkeys o custodia.

## Base de datos (Supabase)

El contrato guarda lo que define un boleto. La portada, la categoría, la dirección, las coordenadas y la descripción de cada evento viven en Supabase: una tabla `eventos` y un bucket público `eventos` para las imágenes.

1. Crea un proyecto en [Supabase](https://supabase.com/dashboard).
2. En **SQL Editor**, corre en orden los archivos de [supabase/migrations](supabase/migrations): `20261103000000_eventos.sql` crea la tabla de eventos, sus reglas de acceso y el bucket; `20261108000000_billeteras.sql` crea la tabla donde cada cuenta guarda su billetera TrustTix; `20261108010000_total_billeteras.sql` crea la función que cuenta las billeteras para la landing.
3. En **Authentication > Sign In / Providers > Google**, activa Google y pega el mismo ID de cliente de `VITE_GOOGLE_CLIENT_ID` en **Client IDs**. Así la sesión de Google también abre la de Supabase.
4. En **Project Settings > API**, copia la URL y la llave pública en `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (en `frontend/.env.local` y en Vercel).
5. Carga el catálogo de ejemplo. Toma la llave `service_role` de la misma pantalla y úsala solo en la terminal:

   ```powershell
   cd frontend
   $env:SUPABASE_SERVICE_ROLE_KEY = "<service_role key>"
   npm run sembrar
   ```

   Sube las imágenes de [supabase/semilla/imagenes](supabase/semilla/imagenes) y los datos de [supabase/semilla/catalogo.json](supabase/semilla/catalogo.json). Cada entrada se liga al evento del contrato que tiene el mismo nombre, así que primero hay que correr `sembrar.ps1`. Se puede volver a correr; actualiza lo que ya existe.

Cualquiera puede leer los datos. Para registrar los de un evento nuevo hace falta sesión de Google, y solo quien los registró puede cambiarlos. Las portadas nuevas deben medir al menos 1600 px de ancho; la app las guarda en WebP a un máximo de 2400 px.

## Ubicación

La app pide la ubicación solo cuando la persona pulsa **Usar mi ubicación**. Con ella ordena los eventos por distancia y muestra el mapa del recinto. Las direcciones se convierten en coordenadas con [Nominatim](https://nominatim.org/) de OpenStreetMap, sin llave y con un límite de una consulta por segundo.
