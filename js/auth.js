export const SESSION_KEY = "gym_session";
const MAX_SESSION_MS = 30 * 60 * 1000;
const LOGIN_PAGE = "./login.html";
const PANEL_PAGE = "./panel.html";

export function getSession() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    try {
        const parsed = JSON.parse(raw);
        if (!parsed?.user || !parsed?.loginAt) {
            localStorage.removeItem(SESSION_KEY);
            return null;
        }
        return parsed;
    } catch {
        localStorage.removeItem(SESSION_KEY);
        return null;
    }
}

export function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = LOGIN_PAGE;
}

export function requireAuth() {
    const session = getSession();
    if (!session) {
        window.location.href = LOGIN_PAGE;
        return null;
    }

    const loginTime = new Date(session.loginAt).getTime();
    if (Number.isNaN(loginTime) || Date.now() - loginTime > MAX_SESSION_MS) {
        logout();
        return null;
    }

    return session;
}

export function redirectIfLogged() {
    const session = getSession();
    if (!session) return;

    const loginTime = new Date(session.loginAt).getTime();
    if (Number.isNaN(loginTime) || Date.now() - loginTime > MAX_SESSION_MS) {
        localStorage.removeItem(SESSION_KEY);
        return;
    }

    window.location.href = PANEL_PAGE;
}
