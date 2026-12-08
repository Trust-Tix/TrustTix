# Reglas de negocio de TrustTix

Este documento explica, sin código, cómo se cobra y se reparte el dinero en TrustTix: la compra de un boleto, la reventa, las comisiones y qué pasa si se cancela un evento. Está escrito para organizadores e inversionistas.

Estas reglas no dependen de la buena voluntad de nadie: las hace cumplir el contrato de TrustTix en la red Stellar. Si una operación rompe una regla, la red la rechaza completa y no se mueve dinero.

**Estado:** son las reglas del contrato versión 3, publicado en Stellar Testnet (red de prueba, sin dinero real): `CCYLLQ6P3XFHIT5QXA2CSE4C4KRGYXFK2ZW4F32N4FNYOU3JCOY2IEVG`. La app de app.trusttix.xyz lo usa. En Mainnet corre una versión reducida con dinero real (ver [mainnet.md](mainnet.md)): tiene las comisiones, la reventa con tope, la cancelación y el reembolso de este documento, pero no la regalía, la entrada de grupos ni el reembolso por lote.

## Resumen

| Regla | Valor |
| --- | --- |
| Comisión de TrustTix en cada compra | 3 % del precio |
| Comisión de TrustTix en cada reventa | 2 % del precio de reventa |
| Regalía del organizador en cada reventa | La que él fije, de 0 % a 10 % (0 % si no fija ninguna) |
| Comisión máxima permitida | 10 %, para compra y para reventa |
| Precio máximo de reventa | 110 % del precio original, salvo que el organizador fije otro entre 100 % y 150 % |
| Comisión en boletos gratis | Ninguna |
| Lugares que se pueden vender | Nunca más que la capacidad del evento |
| Evento cancelado | No vende, no revende y el organizador devuelve el precio original de cada boleto |

## 1. Compra de un boleto

- **El comprador paga el precio publicado y nada más.** La comisión no se suma al precio: sale de él.
- Del precio, el **97 % va al organizador** y el **3 % a TrustTix**, en el mismo momento de la compra. El organizador no espera liquidaciones.
- **Ejemplo:** un boleto de 100 XLM. El comprador paga 100 XLM; el organizador recibe 97 XLM y TrustTix 3 XLM.
- El cobro, el pago al organizador, la comisión y la emisión del boleto ocurren en **una sola transacción**. Si algo falla, no se cobra nada y no se emite el boleto.
- Los **boletos gratis** no pagan comisión.
- La **capacidad** del evento queda fija al crearlo. Cuando se vende el último lugar, la red rechaza cualquier otra compra: no hay sobreventa.
- Si al calcular la comisión quedan fracciones, se redondea a favor del organizador.

Aparte está la comisión de la red Stellar por cada operación, que es una fracción de centavo. La app de TrustTix puede pagarla por el usuario.

## 2. Reventa

### Publicar un boleto en reventa

- Solo el **dueño actual** puede poner su boleto en reventa.
- El precio **no puede pasar del tope del evento**, que empieza en el **110 % del precio original**. Un boleto de 100 XLM se puede revender en 110 XLM como máximo. La red rechaza cualquier precio más alto.
- Se publica desde **Tu boleto** en la app, y los boletos a la venta aparecen en la página del evento.

### El organizador fija el tope

- Cada organizador puede cambiar el tope de **su** evento, entre el **100 %** (nadie gana con la reventa) y el **150 %** del precio original. Nadie más puede cambiarlo.
- El tope nuevo aplica también a los boletos que ya estaban a la venta: si el organizador lo baja, una oferta más cara **ya no se puede comprar** hasta que su dueño baje el precio.
- Cada cambio queda registrado públicamente en la red.
- El dueño puede **cambiar el precio** volviéndolo a publicar, o **retirar** su boleto de la reventa cuando quiera.
- Un boleto que ya se usó para entrar **no se puede revender**.

### Comprar un boleto en reventa

- El comprador paga el precio de reventa publicado.
- De ese precio, el **2 % va a TrustTix**, la **regalía** al organizador (si la fijó) y **el resto al vendedor**.
- **Ejemplo sin regalía:** un boleto revendido en 110 XLM. El vendedor recibe 107.80 XLM y TrustTix 2.20 XLM.
- El pago, la comisión, la regalía y el **cambio de dueño** ocurren en una sola transacción. El vendedor no puede quedarse con el dinero y con el boleto.
- Nadie puede comprar su propio boleto.

### Regalía para el organizador

- Cada organizador puede fijar qué parte de cada reventa de **su** evento recibe él, de **0 % a 10 %**. Si no fija ninguna, es 0 %.
- La regalía **sale del precio de reventa**, no se suma: quien compra paga lo mismo.
- **Ejemplo con 5 % de regalía:** un boleto revendido en 90 XLM. El vendedor recibe 83.70 XLM, TrustTix 1.80 XLM y el organizador 4.50 XLM.
- No se puede fijar en un evento cancelado, y cada cambio queda registrado públicamente en la red.

### Cuándo un boleto sale de la reventa

Un boleto deja de estar a la venta, sin que nadie tenga que hacer nada más, cuando:

1. Se vende en la reventa.
2. Su dueño lo **transfiere** a otra persona: la oferta era del dueño anterior.
3. Se **registra la entrada** al evento: un boleto usado ya no vale para entrar.
4. Su dueño la **cancela**.

## 3. Boletos usados y transferencias

- Cada boleto **entra una sola vez**. Solo el organizador o el personal que él autorizó puede registrar la entrada.
- El personal puede registrar la entrada de **un grupo de hasta 10 boletos con una sola firma**. Si alguno ya entró o es de un evento donde ese personal no está autorizado, no entra ninguno.
- Un boleto usado **no se puede transferir ni revender**.
- Transferir un boleto (regalarlo) **no paga comisión**.

## 4. Cancelación y reembolso

- Solo el **organizador** puede cancelar su evento, y una sola vez.
- Desde que se cancela, el evento **no vende boletos, no revende y no registra entradas**. Las ofertas de reventa que existían dejan de poder comprarse, y la tienda deja de mostrar el evento.
- El organizador **devuelve el precio original** de cada boleto a su **dueño actual**: quien lo tenga en ese momento, aunque lo haya recibido de regalo o comprado en reventa.
- El reembolso lo paga el organizador de su cuenta, por el **100 % del precio**. La comisión de TrustTix de la venta original no se devuelve, así que el organizador cubre esa diferencia.
- Cada boleto se reembolsa **una sola vez**. Un boleto reembolsado ya no sirve para entrar, transferir ni revender.
- El organizador puede reembolsar **hasta 10 boletos por transacción**, o cancelar y reembolsar en la misma transacción. Se saltan los boletos ya reembolsados y los que ya entraron.
- Un boleto que **ya entró** al evento no se reembolsa. Los boletos gratis se marcan como reembolsados sin mover dinero.
- Cada cancelación y cada reembolso quedan registrados públicamente en la red.

## 5. Quién puede cambiar las comisiones

- Solo la **cuenta administradora de TrustTix** puede cambiar las comisiones, y nunca arriba del **10 %**, ni siquiera por error.
- Cada cambio queda **registrado públicamente** en la red, con los valores nuevos.
- Una venta paga la comisión vigente en el momento en que ocurre. Cambiar la comisión no afecta las ventas anteriores.

## 6. Todo se puede verificar

Cualquier persona, sin cuenta, puede consultar en la red:

- Los datos de un evento: capacidad, boletos vendidos, precio y tope de reventa.
- Quién es el dueño de un boleto y si ya se usó.
- Si un boleto está en reventa y a qué precio.
- Si un evento está cancelado y si un boleto ya fue reembolsado.
- Las comisiones vigentes.

Así, antes de comprar en reventa, el comprador puede comprobar que el boleto existe, que no se ha usado, que no se reembolsó y quién lo vende.

## 7. Lo que viene

En desarrollo, todavía **no** está en el contrato ni en la app. Cuando llegue, este documento se actualizará:

- **Botones de tope, regalía y cancelación en el panel del organizador:** hoy las funciones existen en el contrato y se usan desde la CLI de Stellar.
