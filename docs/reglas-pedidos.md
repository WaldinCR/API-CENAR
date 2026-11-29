# Reglas del flujo de pedidos (ticket #20)

Acuerdo entre la API (Orders, Daniel) y la app (flujo cliente, comercio y delivery, Waldin). **La API es la fuente de verdad:** calcula, valida y cambia estados. La app solo muestra lo que la API devuelve. Los campos usados están en [modelos.md](modelos.md).

## 1. Estados

```
Pending ──(comercio asigna delivery)──▶ InProgress ──(delivery completa)──▶ Completed
```

No hay otras transiciones: no se cancela, no se retrocede y no se reasigna.

## 2. Creación del pedido (`POST /api/orders`, rol Client)

| Validación | Error |
|---|---|
| `items` con al menos un elemento | 400 |
| `quantity` entero mayor que 0 | 400 |
| `productId` repetido dentro de `items` | 400 |
| Todos los productos existen y están activos | 404 |
| Todos los productos son del mismo comercio | 400 |
| El comercio está activo | 404 |
| `addressId` existe y pertenece al cliente autenticado | 404 |

El precio se toma de la base de datos, nunca del body.

## 3. Cálculo de importes

```
subtotal    = Σ (price × quantity)
itbisAmount = redondear(subtotal × itbisPercentage / 100)
total       = redondear(subtotal + itbisAmount)
redondear(x) = Math.round((x + Number.EPSILON) * 100) / 100
```

- `itbisPercentage` es el valor de la configuración `ITBIS` en el momento de crear el pedido. El valor inicial es 18.
- Los importes se guardan en el pedido y no cambian después, aunque se modifique el ITBIS o el precio del producto.
- Si la configuración `ITBIS` no existe o no es un número válido, la API responde 500 y no crea el pedido. El seed garantiza que exista.

| subtotal | ITBIS % | itbisAmount | total |
|---|---|---|---|
| 100.00 | 18 | 18.00 | 118.00 |
| 850.00 | 18 | 153.00 | 1003.00 |
| 99.99 | 18 | 18.00 | 117.99 |
| 333.33 | 18 | 60.00 | 393.33 |

**En la app:** el carrito muestra un subtotal y un total de referencia con el ITBIS vigente. Para eso, la respuesta del catálogo del comercio (`GET /api/commerce/{id}/catalog`) incluye `itbisPercentage`, porque `/api/configurations` es solo para Admin. Al confirmar, la app muestra los importes que devuelve la API.

## 4. Delivery disponible

Un delivery está **disponible** si cumple las tres condiciones: `role = Delivery`, `isActive = true` e `isAvailable = true`.

- Tiene como máximo un pedido `InProgress`. MongoDB lo garantiza con un índice único parcial.
- Se elige el disponible con `createdAt` más antiguo, para que la selección sea siempre la misma.

## 5. Asignar delivery (`PATCH /api/orders/{id}/assign-delivery`, rol Commerce)

1. Buscar el pedido con `_id` y `commerce` del usuario autenticado. Si no existe o es de otro comercio → 404.
2. Si `status ≠ Pending` → 400.
3. Reservar el delivery en una sola operación: `findOneAndUpdate({ role: 'Delivery', isActive: true, isAvailable: true }, { isAvailable: false }, { sort: { createdAt: 1 } })`. Si no hay ninguno → **409** con el mensaje "No hay delivery disponible en este momento, intente más tarde".
4. Actualizar el pedido de forma condicional: `findOneAndUpdate({ _id, status: 'Pending' }, { status: 'InProgress', delivery, assignedAt: now })`.
5. Si el paso 4 no actualiza nada (otro proceso lo asignó antes) o falla, devolver el delivery a `isAvailable: true` y responder 400. Si MongoDB responde con error `11000` (el delivery ya tiene un pedido activo), liberar la reserva y repetir desde el paso 3.

Con esto, dos clics simultáneos no asignan dos deliveries ni dejan a un delivery ocupado sin pedido.

## 6. Completar pedido (`PATCH /api/orders/{id}/complete`, rol Delivery)

1. `findOneAndUpdate({ _id, delivery: usuario, status: 'InProgress' }, { status: 'Completed', completedAt: now })`.
2. Si no actualiza nada: 404 si el pedido no existe o no es suyo; 400 si existe pero no está `InProgress`.
3. Poner al delivery en `isAvailable: true`.

Si el paso 3 falla, se responde 500. Al reintentar, el pedido ya está `Completed`: antes de responder 400, la API vuelve a poner `isAvailable: true` si ese delivery no tiene otro pedido `InProgress`. Así un fallo nunca deja al delivery ocupado para siempre.

## 7. Quién ve la dirección de entrega

| Rol | Pending | InProgress | Completed |
|---|---|---|---|
| Client (dueño) | Sí | Sí | Sí |
| Commerce (dueño) | No | No | No |
| Delivery asignado | — | **Sí** | **No** (la API omite `deliveryAddress`) |

## 8. Otros casos

- **Delivery inactivado con un pedido en curso:** no puede iniciar sesión, así que el pedido queda `InProgress`. Al reactivarlo puede completarlo. No se reasigna.
- **Pedido de otro usuario:** siempre 404, nunca 403, para no revelar que existe.
- **Detalle del pedido para el comercio:** incluye `canAssignDelivery: true` solo cuando `status = Pending`. La app muestra el botón de asignar solo en ese caso.
- **Listados:** comercio y delivery ordenan por `createdAt` descendente por defecto.

## 9. Pruebas de aceptación (las tres partes)

1. Pedido de 2 × 425 con ITBIS 18 → subtotal 850, ITBIS 153, total 1003, estado Pending.
2. Pedido con productos de dos comercios → 400.
3. Pedido con la dirección de otro cliente → 404.
4. Asignar delivery sin ninguno disponible → 409 y el pedido sigue en Pending.
5. Asignar delivery → InProgress, y el delivery deja de estar disponible.
6. El delivery ve la dirección mientras el pedido está InProgress.
7. Completar → Completed; el delivery vuelve a estar disponible y ya no ve la dirección.
8. Completar un pedido ya completado → 400.
9. Cambiar el ITBIS a 16 → los pedidos anteriores conservan 18.
