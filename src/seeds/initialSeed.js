
import {
    Role,
    User,
    Configuration,
    ROLES
} from "../models/index.model.js";

const ROLE_DESCRIPTIONS = {
    [ROLES.ADMIN]: "Administrador del sistema",
    [ROLES.CLIENT]: "Cliente que realiza pedidos",
    [ROLES.DELIVERY]: "Repartidor que entrega pedidos",
    [ROLES.COMMERCE]: "Comercio que recibe pedidos"
};

async function seedRoles() {
    await Promise.all(
        Object.values(ROLES).map(name =>
            Role.updateOne(
                { name },
                { $setOnInsert: { name, description: ROLE_DESCRIPTIONS[name] } },
                { upsert: true, runValidators: true }
            )
        )
    );

    console.log("Roles por defecto verificados.");
}

import {
    hashPassword,
    validatePassword
} from "../services/passwordService.js";

async function seedAdmin() {
    const existingAdmin = await User.findOne({
        role: ROLES.ADMIN,
        isDefault: true
    });

    if (existingAdmin) {
        console.log(
            "El administrador predeterminado ya existe."
        );

        return;
    }

    const password = process.env.SEED_ADMIN_PASSWORD;

    validatePassword(password, password);

    const userName =
        process.env.SEED_ADMIN_USERNAME || "admin";

    const email = (
        process.env.SEED_ADMIN_EMAIL ||
        "admin@example.test"
    ).trim().toLowerCase();

    const hashedPassword = await hashPassword(password);

    await User.create({
        firstName: "Administrador",
        lastName: "Principal",
        userName,
        email,
        password: hashedPassword,
        phone: process.env.SEED_ADMIN_PHONE || "8095550100",
        role: ROLES.ADMIN,
        isActive: true,
        isDefault: true
    });

    console.log(
        "Administrador predeterminado creado."
    );
}

async function seedConfiguration() {
    await Configuration.findOneAndUpdate(
        {
            key: "ITBIS"
        },
        {
            $setOnInsert: {
                key: "ITBIS",
                value: "18",
                type: "number",
                description: "Porcentaje de ITBIS aplicado a los pedidos."
            }
        },
        {
            upsert: true,
            returnDocument: "after",
            runValidators: true
        }
    );

    console.log(
        "Configuracion inicial verificada."
    );
}

async function runSeed() {
    await seedRoles();
    await seedAdmin();
    await seedConfiguration();

    console.log(
        "Configuracion inicial completada."
    );
}

export {
    seedRoles,
    seedAdmin,
    seedConfiguration,
    runSeed
};
