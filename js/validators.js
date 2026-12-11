export function validateRequiredFields({ name, document, birthDate, plan }) {
    if (
        !name?.trim() ||
        !document?.trim() ||
        !birthDate?.trim() ||
        !plan?.trim()
    ) {
        return { ok: false, mensaje: "Todos los campos son obligatorios." };
    }
    return { ok: true, mensaje: "" };
}

export function validateDocument(document) {
    const cleanDoc = String(document || "").trim();
    if (!/^\d{6,10}$/.test(cleanDoc)) {
        return {
            ok: false,
            mensaje:
                "El documento debe contener solo números y tener entre 6 y 10 dígitos.",
        };
    }
    return { ok: true, mensaje: "" };
}

export function validateBirthDate(birthDate) {
    const [year, month, day] = String(birthDate || "")
        .split("-")
        .map(Number);
    if (!year || !month || !day) {
        return { ok: false, mensaje: "La fecha de nacimiento no es válida." };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const birth = new Date(year, month - 1, day);
    birth.setHours(0, 0, 0, 0);

    if (birth > today) {
        return {
            ok: false,
            mensaje: "La fecha de nacimiento no puede ser futura.",
        };
    }

    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
        age--;
    }

    if (age < 18) {
        return {
            ok: false,
            mensaje: "Debe inscribirse con un acudiente en la recepción.",
        };
    }

    return { ok: true, mensaje: "" };
}

export function validateMember(member) {
    const checks = [
        validateRequiredFields(member),
        validateDocument(member.document),
        validateBirthDate(member.birthDate),
    ];

    for (const result of checks) {
        if (!result.ok) {
            return result;
        }
    }

    return { ok: true, mensaje: "" };
}
