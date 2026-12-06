# Modelos compartidos (ticket #19)

Fuente de verdad de los esquemas Mongoose de ApiCenar (`src/models`). AppCenar no accede a MongoDB: consume estos datos a través de la API.

Requiere `mongoose` en `package.json` (se agrega en el setup, ticket #15). Importar desde `src/models`:

```js
const { User, Order, ROLES, ORDER_STATUS } = require('./models');
```

## Convenciones

- Nombres de colecciones, campos y valores en inglés.
- Todos los modelos tienen `createdAt` y `updatedAt`.
- `toJSON` devuelve `id` en lugar de `_id`, sin `__v`, e incluye virtuales.
- Las relaciones se guardan como `ObjectId` con `ref`.

## Roles y estados

| Constante | Valores |
|---|---|
| `ROLES` | `Admin`, `Client`, `Delivery`, `Commerce` |
| `ORDER_STATUS` | `Pending`, `InProgress`, `Completed` (no existe `Canceled`) |

Los roles son un enum en `User.role`. El seed (#6) crea el admin por defecto con `isDefault: true`.

## Modelos

| Modelo | Campos principales | Índices / reglas |
|---|---|---|
| **Role** | name (`Admin`, `Client`, `Delivery`, `Commerce`), description | `name` único; el seed crea los 4 roles |
| **User** | firstName, lastName (requeridos salvo Commerce), userName, email, password, phone, nationalId, profileImage, role, isActive, isDefault, isAvailable | `userName` único sin distinguir mayúsculas; `email` único y en minúsculas |
| **Commerce** | user, name, description, logo, openingTime, closingTime (`HH:mm`), commerceType | un Commerce por User |
| **CommerceType** | name, description, icon | `name` único sin distinguir mayúsculas |
| **Category** | commerce, name, description | `name` único por comercio |
| **Product** | commerce, category, name, description, price (≥ 0), image, isActive | — |
| **Address** | client, label, street, sector, city, reference (todos requeridos) | — |
| **Favorite** | client, commerce | par `client + commerce` único |
| **Configuration** | key (mayúsculas), value (string), type (`number`, `string`, `boolean`), description | `key` único; el seed crea `ITBIS = 18` |
| **Order** | client, commerce, delivery, address, deliveryAddress, items, subtotal, itbisPercentage, itbisAmount, total, status, assignedAt, completedAt | un solo pedido `InProgress` por delivery (índice único parcial) |

## Decisiones

1. **Estado activo:** `User.isActive` es la única fuente para cualquier rol. Un comercio está activo si su usuario lo está.
2. **Disponibilidad del delivery:** `User.isAvailable` inicia en `true` solo para Delivery. Al asignar un pedido pasa a `false` y al completarlo vuelve a `true`. Además, MongoDB rechaza un segundo pedido `InProgress` para el mismo delivery, aunque dos asignaciones ocurran al mismo tiempo.
3. **Datos sensibles:** `password` y los tokens tienen `select: false` y nunca se serializan. Los tokens de activación y de recuperación se guardan como hash (SHA-256) con fecha de expiración; el valor original solo viaja en el correo. Al usarse se eliminan.
4. **Historial de pedidos:** `Order.items` guarda nombre, precio e imagen del producto al momento de la compra, y `deliveryAddress` guarda una copia de la dirección. Así el pedido no cambia si luego se edita o elimina el producto o la dirección. `productCount` es un virtual (suma de cantidades).
5. **Importes:** subtotal, ITBIS y total se calculan y se guardan al crear el pedido, con el ITBIS vigente en ese momento (`itbisPercentage`). Los detalles de cálculo y redondeo se acuerdan en #20.
6. **Borrado:**
   - CommerceType: borrado físico en cascada de sus comercios y todo lo asociado (usuarios Commerce, categorías, productos, pedidos y favoritos) y de sus imágenes. Los deliveries con un pedido en curso de esos comercios vuelven a quedar disponibles. El tipo se borra al final: si algo falla a mitad, la API responde 500 y repetir el DELETE completa el borrado (`DELETE /api/admin/commerce-types/{id}`, #18).
   - Product: se puede eliminar aunque tenga pedidos (punto 4). Su imagen solo se borra si ningún pedido la usa.
   - Category: al eliminarla se eliminan sus productos. Los pedidos no se afectan por el punto 4.
   - Address: se puede eliminar aunque tenga pedidos (punto 4).
7. **Direcciones:** se usa el formato del PDF de la API (`label`, `street`, `sector`, `city`, `reference`) en lugar de nombre y descripción.
8. **Cédula:** `nationalId` es opcional en el modelo porque el contrato de la API no lo pide, pero la pantalla de administradores de la app sí lo muestra.

Cualquier cambio posterior a estos modelos se coordina entre los tres y no debe romper los datos de QA.
