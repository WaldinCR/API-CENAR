
import {
    User,
    CommerceType,
    Commerce,
    Category,
    Product,
    Address,
    Order,
    Configuration,
    ROLES,
    ORDER_STATUS
} from "../models/index.model.js";

import {
    hashPassword,
    validatePassword
} from "../services/passwordService.js";

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD;

const COMMERCE_DATA = [
    {
        userName: "comercio1",
        email: "comercio1@appcenar.test",
        phone: "8095550201",
        name: "Yaroa Express",
        description: "Yaroas y comida rapida para compartir.",
        type: "Comida rapida",
        typeDescription: "Comidas rapidas y platos preparados.",
        products: [
            { name: "Yaroa mixta", description: "Yaroa de pollo y res con queso y papas.", price: 350 },
            { name: "Papas cargadas", description: "Papas fritas con queso y salsa de la casa.", price: 220 }
        ]
    },
    {
        userName: "comercio2",
        email: "comercio2@appcenar.test",
        phone: "8095550202",
        name: "Burger House",
        description: "Hamburguesas y combos preparados al momento.",
        type: "Hamburguesas",
        typeDescription: "Hamburguesas y combos.",
        products: [
            { name: "Hamburguesa clasica", description: "Carne, queso, lechuga, tomate y salsa.", price: 290 },
            { name: "Combo burger", description: "Hamburguesa clasica con papas y bebida.", price: 420 }
        ]
    },
    {
        userName: "comercio3",
        email: "comercio3@appcenar.test",
        phone: "8095550203",
        name: "Pizzeria Central",
        description: "Pizzas artesanales para toda la familia.",
        type: "Pizzeria",
        typeDescription: "Pizzas y especialidades horneadas.",
        products: [
            { name: "Pizza pepperoni", description: "Pizza mediana con queso y pepperoni.", price: 550 },
            { name: "Pizza de queso", description: "Pizza mediana con mezcla de quesos.", price: 480 }
        ]
    },
    {
        userName: "comercio4",
        email: "comercio4@appcenar.test",
        phone: "8095550204",
        name: "Cafe Cibao",
        description: "Cafe, bebidas y opciones ligeras.",
        type: "Cafeteria",
        typeDescription: "Cafe, bebidas y alimentos ligeros.",
        products: [
            { name: "Cafe latte", description: "Cafe espresso con leche vaporizada.", price: 160 },
            { name: "Sandwich de pollo", description: "Sandwich de pollo con vegetales frescos.", price: 260 }
        ]
    }
];

const PEOPLE = [
    {
        userName: "delivery1",
        email: "delivery1@appcenar.test",
        firstName: "Pedro",
        lastName: "Repartidor",
        phone: "8095550301",
        role: ROLES.DELIVERY
    },
    {
        userName: "delivery2",
        email: "delivery2@appcenar.test",
        firstName: "Laura",
        lastName: "Repartidora",
        phone: "8095550302",
        role: ROLES.DELIVERY
    },
    {
        userName: "cliente1",
        email: "cliente1@appcenar.test",
        firstName: "Maria",
        lastName: "Cliente",
        phone: "8095550401",
        role: ROLES.CLIENT
    },
    {
        userName: "cliente2",
        email: "cliente2@appcenar.test",
        firstName: "Carlos",
        lastName: "Cliente",
        phone: "8095550402",
        role: ROLES.CLIENT
    }
];

function imageUrl(label) {
    return `https://placehold.co/600x400/png?text=${encodeURIComponent(label)}`;
}

async function ensureUser(data, passwordHash) {
    const existingByEmail = await User.findOne({
        email: data.email
    });

    const existingByUserName = await User.findOne({
        userName: data.userName
    }).collation({
        locale: "en",
        strength: 2
    });

    if (existingByEmail && existingByEmail.role !== data.role) {
        throw new Error(`El correo ${data.email} ya pertenece a otro rol.`);
    }

    if (
        existingByUserName &&
        (
            !existingByEmail ||
            !existingByUserName._id.equals(existingByEmail._id)
        )
    ) {
        throw new Error(`El usuario ${data.userName} ya esta ocupado.`);
    }

    return User.findOneAndUpdate(
        { email: data.email },
        {
            $set: {
                ...data,
                firstName: data.firstName || data.name || "Usuario",
                lastName: data.lastName || (
                    data.role === ROLES.COMMERCE
                        ? "Comercio"
                        : "Prueba"
                ),
                password: passwordHash,
                isActive: true,
                isDefault: false,
                ...(data.role === ROLES.DELIVERY
                    ? { isAvailable: true }
                    : {})
            },
            $unset: {
                activationTokenHash: 1,
                activationTokenExpiresAt: 1,
                resetPasswordTokenHash: 1,
                resetPasswordTokenExpiresAt: 1
            }
        },
        {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    );
}

async function ensureCommerceType(name, description) {
    return CommerceType.findOneAndUpdate(
        { name },
        {
            $set: {
                description,
                icon: imageUrl(name)
            }
        },
        {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    );
}

async function ensureCommerce(user, data, commerceType) {
    return Commerce.findOneAndUpdate(
        { user: user._id },
        {
            $set: {
                name: data.name,
                description: data.description,
                logo: imageUrl(data.name),
                openingTime: "09:00",
                closingTime: "22:00",
                commerceType: commerceType._id
            }
        },
        {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    );
}

async function ensureCategory(commerce, name) {
    return Category.findOneAndUpdate(
        {
            commerce: commerce._id,
            name
        },
        {
            $set: {
                description: `Categoria de productos de ${commerce.name}.`
            }
        },
        {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    );
}

async function ensureProduct(commerce, category, data) {
    return Product.findOneAndUpdate(
        {
            commerce: commerce._id,
            name: data.name
        },
        {
            $set: {
                category: category._id,
                description: data.description,
                price: data.price,
                image: imageUrl(data.name),
                isActive: true
            }
        },
        {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    );
}

async function ensureAddress(client) {
    return Address.findOneAndUpdate(
        {
            client: client._id,
            label: "Casa"
        },
        {
            $set: {
                street: "Calle Principal #10",
                sector: "Centro",
                city: "Santo Domingo",
                reference: "Casa de prueba para pedidos de demostracion."
            }
        },
        {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    );
}

async function ensureOrder(data) {
    return Order.findOneAndUpdate(
        { seedKey: data.seedKey },
        { $setOnInsert: data },
        {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    );
}

async function seedDemoData() {
    validatePassword(DEMO_PASSWORD, DEMO_PASSWORD);

    const passwordHash = await hashPassword(DEMO_PASSWORD);
    const commerceRecords = [];

    for (const data of COMMERCE_DATA) {
        const user = await ensureUser(
            {
                userName: data.userName,
                email: data.email,
                phone: data.phone,
                role: ROLES.COMMERCE
            },
            passwordHash
        );

        const commerceType = await ensureCommerceType(
            data.type,
            data.typeDescription
        );

        const commerce = await ensureCommerce(
            user,
            data,
            commerceType
        );

        const category = await ensureCategory(
            commerce,
            "Menu principal"
        );

        const products = [];

        for (const productData of data.products) {
            products.push(
                await ensureProduct(
                    commerce,
                    category,
                    productData
                )
            );
        }

        commerceRecords.push({
            user,
            commerce,
            products
        });
    }

    const peopleRecords = {};

    for (const data of PEOPLE) {
        const user = await ensureUser(data, passwordHash);
        peopleRecords[data.userName] = user;
    }

    const client1 = peopleRecords.cliente1;
    const client2 = peopleRecords.cliente2;
    const delivery1 = peopleRecords.delivery1;
    const delivery2 = peopleRecords.delivery2;

    const address1 = await ensureAddress(client1);
    const address2 = await ensureAddress(client2);

    const itbisConfiguration = await Configuration.findOne({
        key: "ITBIS"
    });

    const itbisPercentage = Number(
        itbisConfiguration?.value ?? 18
    );

    const orderDefinitions = [
        {
            seedKey: "demo-cliente1-pedido1",
            client: client1,
            address: address1,
            commerceIndex: 0,
            productIndex: 0,
            quantity: 1,
            status: ORDER_STATUS.PENDING
        },
        {
            seedKey: "demo-cliente1-pedido2",
            client: client1,
            address: address1,
            commerceIndex: 1,
            productIndex: 0,
            quantity: 1,
            status: ORDER_STATUS.PENDING
        },
        {
            seedKey: "demo-cliente1-pedido3",
            client: client1,
            address: address1,
            commerceIndex: 2,
            productIndex: 0,
            quantity: 1,
            status: ORDER_STATUS.IN_PROGRESS,
            delivery: delivery1
        },
        {
            seedKey: "demo-cliente2-pedido1",
            client: client2,
            address: address2,
            commerceIndex: 1,
            productIndex: 1,
            quantity: 1,
            status: ORDER_STATUS.PENDING
        },
        {
            seedKey: "demo-cliente2-pedido2",
            client: client2,
            address: address2,
            commerceIndex: 2,
            productIndex: 1,
            quantity: 1,
            status: ORDER_STATUS.IN_PROGRESS,
            delivery: delivery2
        },
        {
            seedKey: "demo-cliente2-pedido3",
            client: client2,
            address: address2,
            commerceIndex: 3,
            productIndex: 0,
            quantity: 2,
            status: ORDER_STATUS.PENDING
        }
    ];

    for (const definition of orderDefinitions) {
        const commerceRecord = commerceRecords[definition.commerceIndex];
        const product = commerceRecord.products[definition.productIndex];
        const subtotal = product.price * definition.quantity;

        const itbisAmount = Math.round(
            (
                subtotal * itbisPercentage / 100 +
                Number.EPSILON
            ) * 100
        ) / 100;

        const address = definition.address;

        const order = {
            seedKey: definition.seedKey,
            client: definition.client._id,
            commerce: commerceRecord.commerce._id,
            delivery: definition.delivery?._id ?? null,
            address: address._id,
            deliveryAddress: {
                label: address.label,
                street: address.street,
                sector: address.sector,
                city: address.city,
                reference: address.reference
            },
            items: [
                {
                    product: product._id,
                    name: product.name,
                    image: product.image,
                    price: product.price,
                    quantity: definition.quantity
                }
            ],
            subtotal,
            itbisPercentage,
            itbisAmount,
            total: subtotal + itbisAmount,
            status: definition.status,
            ...(definition.delivery
                ? { assignedAt: new Date() }
                : {})
        };

        await ensureOrder(order);
    }

    await User.updateMany(
        {
            _id: {
                $in: [delivery1._id, delivery2._id]
            }
        },
        {
            $set: {
                isAvailable: true
            }
        }
    );

    const busyDeliveries = await Order.distinct(
        "delivery",
        {
            delivery: {
                $in: [delivery1._id, delivery2._id]
            },
            status: ORDER_STATUS.IN_PROGRESS
        }
    );

    if (busyDeliveries.length) {
        await User.updateMany(
            {
                _id: {
                    $in: busyDeliveries
                }
            },
            {
                $set: {
                    isAvailable: false
                }
            }
        );
    }

    console.log("Cuentas y datos de demostracion verificados.");
    console.log("Administrador: admin");
    console.log("Comercios: comercio1, comercio2, comercio3, comercio4");
    console.log("Repartidores: delivery1, delivery2");
    console.log("Clientes: cliente1, cliente2");
    console.log("Pedidos de demostracion: 6");
}

export {
    seedDemoData
};
