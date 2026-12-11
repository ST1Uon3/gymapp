import {
  getMembers,
  createMember,
  deleteMember,
  findMemberByDocument,
} from "./api.js";
import { requireAuth, logout } from "./auth.js";
import { validateMember } from "./validators.js";


const statusEl = document.querySelector("#status-message");
const listEl = document.querySelector("#members-list");
const formEl = document.querySelector("#member-form");
const submitBtn = formEl?.querySelector('button[type="submit"]');
const session = requireAuth();
const greetingEl = document.querySelector("#admin-greeting");
const logoutBtn = document.querySelector("#logout-btn");

if (session && greetingEl) {
  greetingEl.textContent = `Hola, ${session.user}`;
}

logoutBtn?.addEventListener("click", async () => {
  const confirmation = await Swal.fire({
    icon: "question",
    title: "Cerrar sesión",
    text: "¿Seguro que deseas cerrar tu sesión?",
    showCancelButton: true,
    confirmButtonText: "Sí, cerrar sesión",
    cancelButtonText: "Cancelar",
  });

  if (confirmation.isConfirmed) {
    logout();
  }
});

// Solo cargar socios si existe sesión válida
if (session) {
  loadMembers();
}

function setStatus(message) {
  if (statusEl) {
    statusEl.textContent = message;
  }
}

function showError(message) {
  Swal.fire({
    icon: "error",
    title: "Error",
    text: message,
  });
}

function showSuccess(message) {
  Swal.fire({
    icon: "success",
    title: "¡Listo!",
    text: message,
  });
}

function renderMembers(members) {
  if (!listEl) return;
  listEl.innerHTML = "";

  if (members.length === 0) {
    setStatus("No hay socios registrados");
    return;
  }

  setStatus("");

  for (const member of members) {
    const item = document.createElement("div");
    item.className = "member-row animate__animated animate__fadeIn";

    const info = document.createElement("span");
    info.textContent = `${member.name} - Doc: ${member.document} - Plan: ${member.plan}`;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.addEventListener("click", async () => {
      const confirmation = await Swal.fire({
        icon: "warning",
        title: "Confirmar eliminación",
        text: `¿Seguro que deseas eliminar a ${member.name}?`,
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar",
      });

      if (!confirmation.isConfirmed) return;

      deleteBtn.disabled = true;
      try {
        await deleteMember(member.id);
        await loadMembers();
        showSuccess(`Socio ${member.name} eliminado correctamente.`);
      } catch {
        showError("No pudimos conectar con el servidor");
        deleteBtn.disabled = false;
      }
    });

    item.append(info, deleteBtn);
    listEl.appendChild(item);
  }
}

async function loadMembers() {
  setStatus("Cargando socios…");
  if (listEl) listEl.innerHTML = "";

  try {
    const members = await getMembers();
    renderMembers(members);
  } catch {
    setStatus("No pudimos conectar con el servidor");
    showError("No pudimos conectar con el servidor");
  }
}

formEl?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!submitBtn) return;

  const formData = new FormData(formEl);
  const newMember = {
    name: String(formData.get("name") || "").trim(),
    document: String(formData.get("document") || "").trim(),
    birthDate: String(formData.get("birthDate") || "").trim(),
    plan: String(formData.get("plan") || "").trim(),
  };

  const validation = validateMember(newMember);
  if (!validation.ok) {
    showError(validation.mensaje);
    return;
  }

  submitBtn.disabled = true;
  try {
    const existing = await findMemberByDocument(newMember.document);
    if (existing.length > 0) {
      showError("Ya existe un socio registrado con ese documento.");
      return;
    }

    await createMember(newMember);
    formEl.reset();
    await loadMembers();
    showSuccess("Socio inscrito con éxito.");
  } catch {
    showError("No pudimos conectar con el servidor");
  } finally {
    submitBtn.disabled = false;
  }
});

loadMembers();