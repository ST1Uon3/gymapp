import { redirectIfLogged } from "./auth.js";
import { findAdminByCredentials } from "./api.js";

const SESSION_KEY = "gym_session";
const loginForm = document.querySelector("#login-form");
const submitBtn = loginForm?.querySelector('button[type="submit"]');

loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!submitBtn) return;

    const formData = new FormData(loginForm);
    const user = String(formData.get("user") || "").trim();
    const password = String(formData.get("password") || "");

    if (!user || !password) {
        Swal.fire({
            icon: "error",
            title: "Datos incompletos",
            text: "Ingresa tu usuario y contraseña.",
        });
        return;
    }

    submitBtn.disabled = true;
    try {
        const admin = await findAdminByCredentials(user, password);
        if (!admin) {
            Swal.fire({
                icon: "error",
                title: "Acceso denegado",
                text: "Usuario o contraseña incorrectos.",
            });
            return;
        }

        const session = {
            id: admin.id,
            user: admin.user,
            loginAt: new Date().toISOString(),
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));

        window.location.href = "./panel.html";
    } catch {
        Swal.fire({
            icon: "error",
            title: "Error de conexión",
            text: "No pudimos conectar con el servidor.",
        });
    } finally {
        submitBtn.disabled = false;
    }
});

redirectIfLogged();
