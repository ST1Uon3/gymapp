import {
  getMembers,
  createMember,
  deleteMember,
  findMemberByDocument,
} from "./api.js";
import { validateMember } from "./validators.js";

const statusEl = document.querySelector("#status-message");
const listEl = document.querySelector("#members-list");
const formEl = document.querySelector("#member-form");
const submitBtn = formEl?.querySelector('button[type="submit"]');

function setStatus(message) {
  if (statusEl) {
    statusEl.textContent = message;
  }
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
    item.className = "member-row";

    const info = document.createElement("span");
    info.textContent = `${member.name} - Doc: ${member.document} - Plan: ${member.plan}`;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.addEventListener("click", async () => {
      deleteBtn.disabled = true;
      try {
        await deleteMember(member.id);
        await loadMembers();
      } catch {
        setStatus("No pudimos conectar con el servidor");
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

  submitBtn.disabled = true;
  try {
    const existing = await findMemberByDocument(newMember.document);
    if (existing.length > 0) {
      setStatus("Ya existe un socio registrado con ese documento.");
      return;
    }
    await createMember(newMember);
    formEl.reset();
    await loadMembers();
  } catch {
    setStatus("No pudimos conectar con el servidor");
  } finally {
    submitBtn.disabled = false;
  }

  const validation = validateMember(newMember);
  if (!validation.ok) {
    setStatus(validation.mensaje);
    return;
  }
});

loadMembers();