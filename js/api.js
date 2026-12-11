import { API_URL, ADMINS_URL } from "./config.js";

export async function getMembers() {
  const res = await fetch(API_URL);
  if (!res.ok) {
    throw new Error(`Error al obtener socios (HTTP ${res.status})`);
  }
  return res.json();
}

export async function createMember(member) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(member),
  });
  if (!res.ok) {
    throw new Error(`Error al registrar socio (HTTP ${res.status})`);
  }
  return res.json();
}

export async function deleteMember(id) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Error al eliminar socio (HTTP ${res.status})`);
  }
  return res.json();
}

// json-server convierte "1001001" en número al leer la URL y lo compara con ===,
// por lo que ?document=1001001 nunca coincide con el texto "1001001".
// Por eso se traen los socios y se compara el documento como texto.
export async function findMemberByDocument(document) {
  const members = await getMembers();
  const wanted = String(document).trim();
  return members.filter((member) => String(member.document).trim() === wanted);
}

export async function findAdminByCredentials(user, password) {
  const query = `user=${encodeURIComponent(user)}&password=${encodeURIComponent(password)}`;
  const res = await fetch(`${ADMINS_URL}?${query}`);
  if (!res.ok) {
    throw new Error(`Error al validar credenciales (HTTP ${res.status})`);
  }
  const admins = await res.json();
  return admins[0] || null;
}
