import {
  getMembers,
  createMember,
  deleteMember,
  findMemberByDocument,
} from "./api.js";
import { requireAuth, logout } from "./auth.js";
import { validateMember } from "./validators.js";

const session = requireAuth();

const tableBody = document.querySelector("#membersTableBody");
const countEl = document.querySelector("#membersCount");
const formEl = document.querySelector("#memberForm");
const submitBtn = formEl?.querySelector('button[type="submit"]');
const greetingEl = document.querySelector("#adminGreeting");
const logoutBtn = document.querySelector("#logoutBtn");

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

function showError(message) {
  Swal.fire({ icon: "error", title: "Error", text: message });
}

function showSuccess(message) {
  Swal.fire({ icon: "success", title: "¡Listo!", text: message });
}

function setCount(total) {
  if (countEl) {
    countEl.textContent = `${total} ${total === 1 ? "socio" : "socios"}`;
  }
}

// Muestra un mensaje de estado dentro de la tabla (cargando, vacío o error)
function renderMessageRow(message) {
  if (!tableBody) return;
  tableBody.innerHTML = "";

  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = 5;
  cell.className = "py-6 px-3 text-center text-slate-500";
  cell.textContent = message;
  row.appendChild(cell);
  tableBody.appendChild(row);
}

// "1995-03-10" -> "10/03/1995" (sin pasar por Date para evitar desfases de zona horaria)
function formatBirthDate(isoDate) {
  const [year, month, day] = String(isoDate || "").split("-");
  return year && month && day ? `${day}/${month}/${year}` : "—";
}

function createCell(text, className = "") {
  const cell = document.createElement("td");
  cell.className = `py-3 px-3 ${className}`.trim();
  cell.textContent = text;
  return cell;
}

function renderMembers(members) {
  setCount(members.length);

  if (members.length === 0) {
    renderMessageRow("No hay socios registrados");
    return;
  }

  tableBody.innerHTML = "";

  for (const member of members) {
    const row = document.createElement("tr");
    row.className = "animate__animated animate__fadeIn";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.className =
      "rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-rose-500/20 hover:border-rose-500/50 hover:text-rose-200 transition cursor-pointer disabled:opacity-50";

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

    const actionsCell = document.createElement("td");
    actionsCell.className = "py-3 px-3 text-right";
    actionsCell.appendChild(deleteBtn);

    row.append(
      createCell(member.name),
      createCell(member.document, "text-slate-400"),
      createCell(formatBirthDate(member.birthDate), "text-slate-400"),
      createCell(member.plan),
      actionsCell
    );
    tableBody.appendChild(row);
  }
}

async function loadMembers() {
  renderMessageRow("Cargando socios…");

  try {
    const members = await getMembers();
    renderMembers(members);
  } catch {
    setCount(0);
    renderMessageRow("No pudimos conectar con el servidor");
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

// Solo cargar socios si existe sesión válida (una única vez)
if (session) {
  loadMembers();
}
