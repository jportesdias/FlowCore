const adminStorageKey = "flowcore-student-admin-prototype";
const crmLeadPaths = [
  "../crm/leads.json",
  "/crm/leads.json",
  "crm/leads.json"
];

const defaultCourses = [
  { id: "medidores-vazao", title: "Medidores de Vazão: Requisitos de Instalação & Troubleshooting", description: "Tecnologias, aplicações, montagem e troubleshooting de medidores de vazão.", cover_path: "assets/capa-medidores-v2.jpg" },
  { id: "provadores-compactos", title: "Provadores Compacto", description: "Operação, prova e interpretação com provadores compactos.", cover_path: "assets/capa-provadores-v4.jpg" },
  { id: "computadores-vazao", title: "Computadores de Vazão", description: "Configuração, operação e interpretação de computadores de vazão.", cover_path: "assets/capa-computadores-vazao-v2.jpg" },
  { id: "ia-dominio-tecnico", title: "IA para Domínio Técnico", description: "Uso prático de IA para estudo e documentação técnica.", cover_path: "assets/capa-ia-dominio-v2.jpg" }
];

const client = window.supabase?.createClient(FLOWCORE_SUPABASE_URL, FLOWCORE_SUPABASE_ANON_KEY, {
  auth: { storageKey: "flowcore-admin-session" }
});
const studentFunctionUrl = `${FLOWCORE_SUPABASE_URL}/functions/v1/clever-responder`;

let state = {
  selectedStudentId: "",
  studentSearch: "",
  studentFilter: "all",
  students: [],
  courses: defaultCourses,
  access: [],
  memberships: []
};
let crmLeads = [];
let pendingStudentImportRows = [];

const loginScreen = document.querySelector("#adminLogin");
const adminShell = document.querySelector("#adminShell");
const loginForm = document.querySelector("#adminLoginForm");
const mfaForm = document.querySelector("#adminMfaForm");
let mfaFactorId = "";
const studentForm = document.querySelector("#studentForm");
const studentSearch = document.querySelector("#studentSearch");
const logoutButton = document.querySelector("#adminLogoutButton");
const editStudentModal = document.querySelector("#editStudentModal");
const editStudentForm = document.querySelector("#editStudentForm");
const crmOpenButton = document.querySelector("#crmOpenButton");
const crmSearch = document.querySelector("#crmSearch");
const crmFileInput = document.querySelector("#crmFileInput");
const exportStudentsButton = document.querySelector("#exportStudentsButton");
const downloadStudentTemplateButton = document.querySelector("#downloadStudentTemplateButton");
const importStudentDemandButton = document.querySelector("#importStudentDemandButton");
const studentDemandFileInput = document.querySelector("#studentDemandFileInput");
const bulkImportModal = document.querySelector("#bulkImportModal");
const confirmBulkImportButton = document.querySelector("#confirmBulkImportButton");

// Apaga a cópia de alunos que versões anteriores deixavam no navegador.
localStorage.removeItem(adminStorageKey);

boot();

async function boot() {
  document.querySelector("#openAdminNotifications")?.addEventListener("click", () => showAdminScreen("notifications"));
  document.querySelector("#backToAdminStudents")?.addEventListener("click", () => showAdminScreen("students"));
  const notificationForm = document.querySelector("#adminNotificationForm");
  notificationForm?.addEventListener("submit", sendAdminNotification);
  notificationForm?.addEventListener("change", updateAdminNotificationFields);
  document.querySelector("#refreshAdminNotifications")?.addEventListener("click", loadAdminNotificationHistory);
  loginForm.addEventListener("submit", loginAdmin);
  mfaForm.addEventListener("submit", confirmMfaCode);
  document.querySelector("#adminMfaCancel").addEventListener("click", logoutAdmin);
  studentForm.addEventListener("submit", addStudent);
  if (crmOpenButton) crmOpenButton.addEventListener("click", focusCrmImport);
  if (crmSearch) {
    crmSearch.addEventListener("input", () => renderCrmResults(crmSearch.value));
  }
  if (crmFileInput) {
    crmFileInput.addEventListener("change", loadCrmFile);
  }
  if (exportStudentsButton) exportStudentsButton.addEventListener("click", exportStudentsSpreadsheet);
  if (downloadStudentTemplateButton) downloadStudentTemplateButton.addEventListener("click", downloadStudentImportTemplate);
  if (importStudentDemandButton && studentDemandFileInput) {
    importStudentDemandButton.addEventListener("click", () => studentDemandFileInput.click());
    studentDemandFileInput.addEventListener("change", readStudentDemandFile);
  }
  if (confirmBulkImportButton) confirmBulkImportButton.addEventListener("click", confirmStudentDemandImport);
  document.querySelectorAll("[data-close-bulk-import]").forEach(button => {
    button.addEventListener("click", closeBulkImportModal);
  });
  if (editStudentForm) editStudentForm.addEventListener("submit", saveEditedStudent);
  document.querySelectorAll("[data-close-edit-modal]").forEach(button => {
    button.addEventListener("click", closeEditStudentModal);
  });
  if (editStudentModal) {
    editStudentModal.addEventListener("click", event => {
      if (event.target === editStudentModal) closeEditStudentModal();
    });
  }
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && editStudentModal?.classList.contains("is-visible")) {
      closeEditStudentModal();
    }
  });
  if (studentSearch) {
    studentSearch.addEventListener("input", () => {
      state.studentSearch = studentSearch.value;
      state.studentPage = 1;
      renderStudents();
    });
  }
  document.querySelector("#studentSort").addEventListener("change", event => {
    state.studentSort = event.target.value;
    state.studentPage = 1;
    renderStudents();
  });
  document.querySelector("#studentPrevPage").addEventListener("click", () => {
    state.studentPage -= 1;
    renderStudents();
  });
  document.querySelector("#studentNextPage").addEventListener("click", () => {
    state.studentPage += 1;
    renderStudents();
  });
  document.querySelectorAll("[data-student-filter]").forEach(button => {
    button.addEventListener("click", () => {
      showAdminScreen("students");
      state.studentFilter = button.dataset.studentFilter || "all";
      state.studentPage = 1;
      renderStudents();
    });
  });
  const subscriptionStartInput = studentForm.querySelector('[name="subscription_start_date"]');
  if (subscriptionStartInput && !subscriptionStartInput.value) {
    subscriptionStartInput.value = new Date().toISOString().slice(0, 10);
  }
  setupPlanDateDefaults(studentForm);
  setupPlanDateDefaults(editStudentForm);
  logoutButton.addEventListener("click", logoutAdmin);

  if (!client) {
    showLogin("Biblioteca Supabase não carregou. Verifique a conexão e recarregue.", true);
    return;
  }

  const { data } = await client.auth.getSession();
  if (data.session) await openAdmin();
  else showLogin();
}

async function loginAdmin(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  setLoginStatus("Entrando...");

  const { error } = await client.auth.signInWithPassword({
    email: String(data.email || "").trim(),
    password: String(data.password || "")
  });

  if (error) {
    setLoginStatus(error.message || "Não foi possível entrar.", true);
    return;
  }

  await openAdmin();
}

async function logoutAdmin() {
  await client.auth.signOut();
  state = { selectedStudentId: "", studentSearch: "", studentFilter: "all", students: [], courses: defaultCourses, access: [], memberships: [] };
  showLogin();
}

async function openAdmin() {
  try {
    // O código do Authenticator vem antes de qualquer consulta ao banco.
    if (!(await hasSecondFactor())) {
      await showMfaStep();
      return;
    }
    await assertAdmin();
    loginScreen.classList.remove("is-visible");
    adminShell.style.display = "grid";
  } catch (error) {
    await client.auth.signOut();
    showLogin(error.message || "Usuário sem permissão administrativa.", true);
    return;
  }

  try {
    await loadRemoteState();
    if (defaultCourses.some(course => !state.courses.some(item => item.id === course.id))) {
      await ensureDefaultCourses();
      await loadRemoteState();
    }
    render();
    setStatus("Conectado ao Supabase. Liberações feitas aqui gravam no banco.");
    await Promise.all([loadCrmLeads(), loadAdminNotificationHistory()]);
  } catch (error) {
    setStatus(error.message || "Erro ao carregar dados administrativos.", true);
  }
}

async function hasSecondFactor() {
  const { data, error } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw new Error(error.message);
  return data.currentLevel === "aal2";
}

async function showMfaStep() {
  const { data: factors, error } = await client.auth.mfa.listFactors();
  if (error) throw new Error(error.message);

  let factor = factors.totp.find(item => item.status === "verified");
  let setup = null;

  if (!factor) {
    // Apaga cadastros começados e não confirmados antes de gerar um QR novo.
    for (const pending of factors.all.filter(item => item.factor_type === "totp" && item.status !== "verified")) {
      const removed = await client.auth.mfa.unenroll({ factorId: pending.id });
      if (removed.error) throw new Error(removed.error.message);
    }
    const enrolled = await client.auth.mfa.enroll({ factorType: "totp", friendlyName: "Estação Admin", issuer: "Admin The Standard" });
    if (enrolled.error) throw new Error(enrolled.error.message);
    factor = enrolled.data;
    setup = enrolled.data.totp;
  }

  mfaFactorId = factor.id;
  loginForm.reset();
  loginForm.hidden = true;
  mfaForm.hidden = false;
  document.querySelector("#adminMfaSetup").hidden = !setup;
  if (setup) {
    document.querySelector("#adminMfaQr").src = setup.qr_code;
    document.querySelector("#adminMfaSecret").textContent = setup.secret;
  }
  adminShell.style.display = "none";
  loginScreen.classList.add("is-visible");
  setLoginStatus("");
  mfaForm.elements.code.focus();
}

function resetMfaStep() {
  mfaFactorId = "";
  mfaForm.reset();
  mfaForm.hidden = true;
  loginForm.hidden = false;
  document.querySelector("#adminMfaQr").removeAttribute("src");
  document.querySelector("#adminMfaSecret").textContent = "";
}

async function confirmMfaCode(event) {
  event.preventDefault();
  const code = mfaForm.elements.code.value.trim();
  if (!/^[0-9]{6}$/.test(code)) {
    setLoginStatus("Digite os 6 números do Authenticator.", true);
    return;
  }

  setLoginStatus("Confirmando...");
  const { error } = await client.auth.mfa.challengeAndVerify({ factorId: mfaFactorId, code });
  if (error) {
    mfaForm.elements.code.value = "";
    setLoginStatus("Código não aceito. Confira o app Authenticator e tente de novo.", true);
    return;
  }

  resetMfaStep();
  setLoginStatus("Entrando...");
  await openAdmin();
}

async function assertAdmin() {
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError || !userData?.user) throw new Error("Sessão inválida. Entre novamente.");

  const { data, error } = await client
    .from("admin_users")
    .select("auth_user_id,email")
    .eq("auth_user_id", userData.user.id)
    .maybeSingle();

  if (error) throw new Error(adminErrorMessage(error));
  if (!data) throw new Error("Este usuário não está em admin_users.");
}

async function ensureDefaultCourses() {
  const rows = defaultCourses.map(course => ({
    id: course.id,
    title: course.title,
    description: course.description,
    cover_path: course.cover_path,
    status: "published"
  }));

  // Só cria cursos que ainda não existem: nunca sobrescreve capa/título já gravados no banco
  // (uma aba antiga do admin aberta voltava as capas antigas).
  const { error } = await client.from("courses").upsert(rows, { onConflict: "id", ignoreDuplicates: true });
  if (error) throw new Error(adminErrorMessage(error));
}

async function loadRemoteState() {
  const [studentsResult, coursesResult, accessResult, membershipsResult] = await Promise.all([
    fetchAllRows(() => client.from("students").select("id,name,email,subscription_start_date,subscription_active").order("created_at", { ascending: false }).order("id")),
    client.from("courses").select("id,title,description,cover_path,status").order("title", { ascending: true }),
    fetchAllRows(() => client.from("course_access").select("student_id,course_id,valid_until,source").order("student_id").order("course_id")),
    callStudentFunction({ action: "list_memberships" })
  ]);

  const firstError = studentsResult.error || coursesResult.error || accessResult.error;
  if (firstError) throw new Error(adminErrorMessage(firstError));

  state.students = studentsResult.data || [];
  state.courses = (coursesResult.data || []).map(course => ({
    id: course.id,
    title: course.title,
    description: course.description,
    cover_path: course.cover_path,
    status: course.status
  }));
  state.access = (accessResult.data || []).map(item => ({
    studentId: item.student_id,
    courseId: item.course_id,
    validUntil: item.valid_until,
    source: item.source
  }));
  state.memberships = (membershipsResult.memberships || []).map(item => ({
    id: item.id,
    studentId: item.student_id,
    planCode: item.plan_code,
    status: item.status,
    startsAt: item.starts_at,
    validUntil: item.valid_until,
    gateway: item.gateway,
    createdAt: item.created_at
  }));

  if (!state.selectedStudentId || !state.students.some(student => student.id === state.selectedStudentId)) {
    state.selectedStudentId = state.students[0]?.id || "";
  }

}

async function addStudent(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(form).entries());
  const email = String(data.email || "").trim().toLowerCase();
  const name = String(data.name || "").trim();
  const subscriptionStartDate = String(data.subscription_start_date || "");
  const planCode = String(data.plan_code || "");
  const membershipValidUntil = String(data.membership_valid_until || "");

  setStatus("Criando aluno...");
  if (submitButton) submitButton.disabled = true;

  try {
    const result = await createStudentRecord({
      name,
      email,
      subscription_start_date: subscriptionStartDate,
      plan_code: planCode,
      membership_valid_until: membershipValidUntil
    });

    state.selectedStudentId = result.student?.id || state.selectedStudentId;
    form.reset();
    const subscriptionStartInput = form.querySelector('[name="subscription_start_date"]');
    if (subscriptionStartInput) subscriptionStartInput.value = new Date().toISOString().slice(0, 10);
    const validUntilInput = form.querySelector('[name="membership_valid_until"]');
    if (validUntilInput) validUntilInput.value = "";
    await loadRemoteState();
    render();
    setStatus(planCode
      ? `Aluno criado com ${planName(planCode)} ativo.`
      : "Aluno criado sem plano.");
  } catch (error) {
    if (error.name === "AbortError") {
      setStatus("A criacao demorou mais de 20 segundos. Confira os logs da Edge Function no Supabase e tente novamente.", true);
      return;
    }

    setStatus(error.message || "Erro de comunicacao com a Edge Function.", true);
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
}

async function createStudentRecord(payload) {
  const { data: sessionData } = await client.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error("Sessao expirada. Entre novamente.");

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);

  const response = await fetch(studentFunctionUrl, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    signal: controller.signal
  }).finally(() => window.clearTimeout(timeout));

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "Nao foi possivel criar o aluno.");
  }

  return result;
}

async function loadCrmLeads() {
  const status = document.querySelector("#crmStatus");
  if (!status) return;

  for (const path of crmLeadPaths) {
    try {
      const response = await fetch(path, { cache: "no-store" });
      if (!response.ok) continue;

      const leads = await response.json();
      setCrmLeads(leads, `CRM carregado automaticamente de ${path}.`);
      return;
    } catch (error) {
      // Tenta o proximo caminho antes de mostrar erro ao admin.
    }
  }

  crmLeads = [];
  document.querySelector("#crmFileFallback")?.classList.add("is-visible");
  status.textContent = "Nao foi possivel carregar o CRM automaticamente. Selecione o arquivo crm/leads.json abaixo.";
}

function loadCrmFile(event) {
  const file = event.currentTarget.files?.[0];
  const status = document.querySelector("#crmStatus");
  if (!file || !status) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const leads = JSON.parse(String(reader.result || "[]"));
      setCrmLeads(leads, `CRM carregado do arquivo ${file.name}.`);
    } catch (error) {
      status.textContent = "Arquivo inválido. Selecione o crm/leads.json exportado pelo CRM.";
    }
  };
  reader.onerror = () => {
    status.textContent = "Nao foi possivel ler o arquivo selecionado.";
  };
  reader.readAsText(file, "utf-8");
}

function setCrmLeads(leads, message) {
  const status = document.querySelector("#crmStatus");
  const fallback = document.querySelector("#crmFileFallback");
  crmLeads = Array.isArray(leads) ? leads : [];
  if (fallback) fallback.classList.remove("is-visible");
  if (status) status.textContent = `${message} ${crmLeads.length} contato(s) disponivel(is).`;
  renderCrmResults(crmSearch?.value || "");
}

function renderCrmResults(term) {
  const results = document.querySelector("#crmResults");
  const status = document.querySelector("#crmStatus");
  if (!results || !status || !crmLeads.length) return;

  const query = normalizeSearch(term);
  const matches = crmLeads
    .filter(lead => {
      if (!query) return true;
      return normalizeSearch([
        lead.name,
        lead.email,
        lead.phone,
        lead.phoneRaw,
        lead.interest,
        lead.status,
        lead.stage,
        lead.priority,
        lead.origin
      ].join(" ")).includes(query);
    })
    .slice(0, 8);

  status.textContent = query
    ? `${matches.length} resultado(s) exibido(s) para a busca.`
    : `${crmLeads.length} contato(s) carregado(s) do CRM.`;

  results.innerHTML = matches.map(lead => `
    <article class="crm-result-card">
      <div>
        <strong>${escapeHtml(lead.name || "Contato sem nome")}</strong><br>
        <span>${escapeHtml(lead.email || "Sem e-mail")} ${lead.phone ? `· ${escapeHtml(lead.phone)}` : ""}</span>
      </div>
      <div class="crm-result-meta">
        ${escapeHtml(lead.status || lead.stage || "Status nao informado")} · ${escapeHtml(lead.priority || "Sem prioridade")}<br>
        Interesse: ${escapeHtml(lead.interest || "Nao informado")}
      </div>
      <button class="primary-button" type="button" data-import-lead="${escapeHtml(lead.id)}">Criar aluno</button>
    </article>
  `).join("");

  results.querySelectorAll("[data-import-lead]").forEach(button => {
    button.addEventListener("click", () => importCrmLead(button.dataset.importLead));
  });
}

async function importCrmLead(leadId) {
  const lead = crmLeads.find(item => item.id === leadId);
  const form = document.querySelector("#studentForm");
  if (!lead || !form) return;

  if (!lead.email) {
    form.elements.name.value = lead.name || "";
    form.elements.email.focus();
    setStatus("Contato do CRM sem e-mail. Complete o cadastro manualmente.", true);
    return;
  }

  const email = String(lead.email || "").trim().toLowerCase();
  const existing = state.students.find(student => String(student.email || "").toLowerCase() === email);

  if (existing) {
    state.selectedStudentId = existing.id;
    render();
    setStatus(`${existing.name} ja estava cadastrado. Aluno selecionado para liberar cursos.`);
    return;
  }

  setStatus("Criando aluno a partir do CRM...");
  try {
    const result = await createStudentRecord({
      name: lead.name || lead.email,
      email,
      subscription_start_date: new Date().toISOString().slice(0, 10),
      plan_code: "",
      membership_valid_until: "",
      crm_lead_id: lead.id,
      crm_interest: lead.interest || "",
      crm_status: lead.status || lead.stage || ""
    });

    state.selectedStudentId = result.student?.id || state.selectedStudentId;
    await loadRemoteState();
    render();
    setStatus(`${lead.name || lead.email} foi criado no Supabase. Agora libere os cursos a direita.`);
  } catch (error) {
    setStatus(error.message || "Nao foi possivel criar o aluno a partir do CRM.", true);
  }
}

function focusCrmImport() {
  const box = document.querySelector("#crmImportBox");
  const search = document.querySelector("#crmSearch");
  if (!box || !search) return;

  box.scrollIntoView({ behavior: "smooth", block: "start" });
  box.classList.add("is-highlighted");
  search.focus();
  window.setTimeout(() => box.classList.remove("is-highlighted"), 1800);
}

function render() {
  renderAdminNotificationStudents();
  renderStudents();
  renderAccess();
}

async function callStudentFunction(payload) {
  const { data: sessionData } = await client.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error("SessÃ£o expirada. Entre novamente.");

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);

  const response = await fetch(studentFunctionUrl, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload),
    signal: controller.signal
  }).finally(() => window.clearTimeout(timeout));

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || `OperaÃ§Ã£o nÃ£o concluÃ­da. Status ${response.status}.`);
  }

  return result;
}

const STUDENTS_PER_PAGE = 25;

function renderStudents() {
  const list = document.querySelector("#studentList");
  const pager = document.querySelector("#studentPager");
  const students = sortStudents(getFilteredStudents());

  renderStudentCounters();
  pager.hidden = students.length <= STUDENTS_PER_PAGE;

  if (!students.length) {
    list.innerHTML = state.students.length
      ? '<p class="muted">Nenhum aluno encontrado para essa busca.</p>'
      : '<p class="muted">Nenhum aluno cadastrado.</p>';
    return;
  }

  const pages = Math.ceil(students.length / STUDENTS_PER_PAGE);
  state.studentPage = Math.min(Math.max(state.studentPage || 1, 1), pages);
  const first = (state.studentPage - 1) * STUDENTS_PER_PAGE;
  const visible = students.slice(first, first + STUDENTS_PER_PAGE);

  list.innerHTML = `
    <div class="student-line student-head">
      ${sortHeader("Aluno", "name")}<span>E-mail</span><span>Plano</span>${sortHeader("Vence em", "expiry")}${sortHeader("Faltam", "expiry")}${sortHeader("Situação", "status")}
    </div>
    ${visible.map(renderStudentRow).join("")}
  `;

  document.querySelector("#studentPageInfo").textContent =
    `${first + 1}–${first + visible.length} de ${students.length} · página ${state.studentPage} de ${pages}`;
  document.querySelector("#studentPrevPage").disabled = state.studentPage === 1;
  document.querySelector("#studentNextPage").disabled = state.studentPage === pages;

  list.querySelectorAll("[data-sort]").forEach(button => {
    button.addEventListener("click", () => {
      state.studentSort = button.dataset.sort;
      state.studentPage = 1;
      document.querySelector("#studentSort").value = state.studentSort;
      renderStudents();
    });
  });

  list.querySelectorAll("[data-open-student]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.openStudent;
      state.openStudentId = state.openStudentId === id ? "" : id;
      if (state.openStudentId) state.selectedStudentId = id;
      render();
    });
  });

  list.querySelectorAll("[data-select-student]").forEach(button => {
    button.addEventListener("click", () => {
      state.selectedStudentId = button.dataset.selectStudent;
      render();
      document.querySelector("#accessTitle").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  list.querySelectorAll("[data-edit-student]").forEach(button => {
    button.addEventListener("click", () => editStudent(button.dataset.editStudent));
  });

  list.querySelectorAll("[data-delete-student]").forEach(button => {
    button.addEventListener("click", () => deleteStudent(button.dataset.deleteStudent));
  });
}

function renderStudentRow(student) {
  const membership = getManualMembership(student.id) || getActiveMembership(student.id);
  const status = getStudentStatus(membership);
  const open = state.openStudentId === student.id;

  return `
    <article class="student-item ${open ? "is-open" : ""}">
      <button class="student-line" type="button" aria-expanded="${open}" data-open-student="${student.id}">
        <strong>${escapeHtml(student.name)}</strong>
        <span class="student-email">${escapeHtml(student.email)}</span>
        <span>${membership ? escapeHtml(planName(membership.planCode)) : "—"}</span>
        <span>${membership?.validUntil ? formatDate(membership.validUntil) : "—"}</span>
        <span>${getRemainingLabel(membership)}</span>
        <span><b class="student-badge ${status.style}">${status.label}</b></span>
      </button>
      ${open ? `
        <div class="student-details">
          <span>ID: ${escapeHtml(student.id)}${membership ? ` · ${escapeHtml(gatewayName(membership.gateway))}` : ""}</span>
          <div class="student-actions">
            <button class="secondary-button" type="button" data-select-student="${student.id}">Liberar cursos</button>
            <button class="secondary-button" type="button" data-edit-student="${student.id}">Editar</button>
            <button class="danger-button" type="button" data-delete-student="${student.id}">Excluir</button>
          </div>
        </div>
      ` : ""}
    </article>
  `;
}

function getRemainingLabel(membership) {
  const days = membership?.validUntil ? getDaysFromToday(membership.validUntil) : null;
  if (days === null || days < 0) return "—";
  return `${days} dia${days === 1 ? "" : "s"}`;
}

function getStudentStatus(membership) {
  const days = membership?.validUntil ? getDaysFromToday(membership.validUntil) : null;
  if (days === null) return { label: "Sem plano", style: "is-none" };
  if (days < 0) return { label: "Vencido", style: "is-expired" };
  if (days === 0) return { label: "Vence hoje", style: "is-warning" };
  if (days <= 3) return { label: `Vence em ${days} dia${days === 1 ? "" : "s"}`, style: "is-warning" };
  return { label: "Ativo", style: "is-active" };
}

function sortStudents(students) {
  if (state.studentSort === "name") {
    return [...students].sort((a, b) => String(a.name).localeCompare(String(b.name), "pt-BR"));
  }
  if (state.studentSort === "expiry" || state.studentSort === "status") {
    const byStatus = state.studentSort === "status";
    const key = student => {
      const membership = getManualMembership(student.id) || getActiveMembership(student.id);
      const days = membership?.validUntil ? getDaysFromToday(membership.validUntil) : null;
      if (days === null) return [3, 0];
      if (days < 0) return [2, -days];
      return [byStatus && days <= 3 ? 1 : 0, days];
    };
    return students
      .map(student => ({ student, key: key(student) }))
      .sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] ||
        String(a.student.name).localeCompare(String(b.student.name), "pt-BR"))
      .map(item => item.student);
  }
  return students;
}

function sortHeader(label, sort) {
  const active = state.studentSort === sort;
  return `<button type="button" class="student-sort-head${active ? " is-active" : ""}" data-sort="${sort}">${label}${active ? " ↓" : ""}</button>`;
}

async function fetchAllRows(buildQuery) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await buildQuery().range(from, from + 999);
    if (error) return { data: null, error };
    rows.push(...data);
    if (data.length < 1000) return { data: rows, error: null };
  }
}

function getFilteredStudents() {
  const term = normalizeSearch(state.studentSearch);
  return state.students.filter(student => {
    const membership = getActiveMembership(student.id);
    const haystack = normalizeSearch(`${student.name} ${student.email} ${student.id} ${planName(membership?.planCode)}`);
    const matchesSearch = !term || haystack.includes(term);
    const matchesFilter = state.studentFilter === "active"
      ? Boolean(membership)
      : state.studentFilter === "expiring-3-days"
        ? isMembershipExpiringWithin(membership, 3)
        : true;

    return matchesSearch && matchesFilter;
  });
}

function renderStudentCounters() {
  const activeStudents = state.students.filter(student => Boolean(getActiveMembership(student.id)));
  const expiringStudents = state.students.filter(student => isMembershipExpiringWithin(getActiveMembership(student.id), 3));
  const filterLabels = {
    all: "todos os alunos",
    active: "alunos com acesso ativo",
    "expiring-3-days": "alunos com acesso vencendo em até 3 dias"
  };

  setText("#totalStudentsCount", state.students.length);
  setText("#activeStudentsCount", activeStudents.length);
  setText("#expiringStudentsCount", expiringStudents.length);
  setText("#studentFilterStatus", `Exibindo ${filterLabels[state.studentFilter] || filterLabels.all}.`);

  document.querySelectorAll("[data-student-filter]").forEach(button => {
    button.classList.toggle("is-active", button.dataset.studentFilter === state.studentFilter);
  });
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.textContent = String(value);
}

function isMembershipExpiringWithin(membership, days) {
  if (!membership?.validUntil) return false;

  const today = startOfLocalDay(new Date());
  const validUntil = parseLocalDate(membership.validUntil);
  if (!validUntil) return false;

  const differenceInDays = Math.round((validUntil.getTime() - today.getTime()) / 86400000);
  return differenceInDays >= 0 && differenceInDays <= days;
}

function parseLocalDate(value) {
  const match = String(value || "").slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function startOfLocalDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getActiveMembership(studentId) {
  const manual = getManualMembership(studentId);
  if (manual) return manual.validUntil && getDaysFromToday(manual.validUntil) >= 0 ? manual : null;
  return state.memberships.find(item => item.studentId === studentId &&
    ["active", "paid"].includes(item.status) && item.validUntil && getDaysFromToday(item.validUntil) >= 0) || null;
}

function getManualMembership(studentId) {
  return state.memberships.find(item =>
    item.studentId === studentId &&
    item.gateway === "manual" &&
    ["active", "paid"].includes(item.status)
  ) || null;
}

async function exportStudentsSpreadsheet() {
  if (!state.students.length) {
    setStatus("Nenhum aluno disponivel para exportacao.", true);
    return;
  }

  if (!window.ExcelJS) {
    setStatus("Nao foi possivel carregar o gerador da planilha. Recarregue a pagina e tente novamente.", true);
    return;
  }

  const defaultButtonLabel = exportStudentsButton?.textContent || "Exportar planilha";
  if (exportStudentsButton) {
    exportStudentsButton.disabled = true;
    exportStudentsButton.textContent = "Gerando planilha...";
  }

  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "FlowCore Academy";
    workbook.created = new Date();
    const worksheet = workbook.addWorksheet("Base de alunos", {
      views: [{ state: "frozen", ySplit: 4 }]
    });

    worksheet.columns = [
      { key: "name", width: 28 },
      { key: "email", width: 34 },
      { key: "plan", width: 19 },
      { key: "source", width: 18 },
      { key: "startsAt", width: 16 },
      { key: "validUntil", width: 16 },
      { key: "daysRemaining", width: 16 },
      { key: "status", width: 25 },
      { key: "courseCount", width: 18 },
      { key: "studentId", width: 39 }
    ];

    worksheet.mergeCells("A1:J1");
    worksheet.getCell("A1").value = "FlowCore Academy | Conferência da base de alunos";
    worksheet.getCell("A1").font = { bold: true, color: { argb: "FFFFFFFF" }, size: 16 };
    worksheet.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF061020" } };
    worksheet.getCell("A1").alignment = { vertical: "middle", horizontal: "left" };
    worksheet.getRow(1).height = 30;

    worksheet.mergeCells("A2:J2");
    worksheet.getCell("A2").value = `Gerado em ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date())} | ${state.students.length} aluno(s)`;
    worksheet.getCell("A2").font = { color: { argb: "FF64748B" }, italic: true };

    const headerValues = [
      "Nome", "E-mail", "Plano", "Origem do plano", "Inicio do plano",
      "Vencimento", "Dias restantes", "Situacao do acesso", "Cursos liberados", "ID do aluno"
    ];
    worksheet.getRow(4).values = headerValues;
    worksheet.getRow(4).height = 24;
    worksheet.getRow(4).eachCell(cell => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F3F68" } };
      cell.alignment = { vertical: "middle", horizontal: "left" };
      cell.border = { bottom: { style: "thin", color: { argb: "FFCBD5E1" } } };
    });

    state.students.forEach(student => {
      const membership = getMembershipForExport(student.id);
      const daysRemaining = membership?.validUntil ? getDaysFromToday(membership.validUntil) : null;
      const status = getMembershipExportStatus(membership, daysRemaining);
      const courseCount = new Set(
        state.access
          .filter(access => access.studentId === student.id)
          .map(access => access.courseId)
      ).size;
      const row = worksheet.addRow({
        name: student.name || "",
        email: student.email || "",
        plan: membership ? planName(membership.planCode) : "Sem plano",
        source: membership ? gatewayName(membership.gateway) : "-",
        startsAt: toSpreadsheetDate(membership?.startsAt || student.subscription_start_date),
        validUntil: toSpreadsheetDate(membership?.validUntil),
        daysRemaining: daysRemaining === null ? null : daysRemaining,
        status,
        courseCount,
        studentId: student.id
      });

      row.getCell(5).numFmt = "dd/mm/yyyy";
      row.getCell(6).numFmt = "dd/mm/yyyy";
      row.getCell(7).numFmt = "0";
      row.getCell(9).numFmt = "0";
      row.eachCell(cell => {
        cell.alignment = { vertical: "middle", horizontal: "left" };
        cell.border = { bottom: { style: "hair", color: { argb: "FFE2E8F0" } } };
      });

      const statusCell = row.getCell(8);
      if (status === "Ativo") {
        statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDCFCE7" } };
        statusCell.font = { bold: true, color: { argb: "FF166534" } };
      } else if (status.startsWith("Vence")) {
        statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFEDD5" } };
        statusCell.font = { bold: true, color: { argb: "FFC2410C" } };
      } else if (status.startsWith("Vencido") || status.includes("inativo")) {
        statusCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEE2E2" } };
        statusCell.font = { bold: true, color: { argb: "FF991B1B" } };
      }
    });

    worksheet.autoFilter = { from: "A4", to: `J${worksheet.rowCount}` };
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `base-alunos-flowcore-${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus(`Planilha formatada exportada com ${state.students.length} aluno(s).`);
  } catch (error) {
    setStatus(error.message || "Nao foi possivel gerar a planilha.", true);
  } finally {
    if (exportStudentsButton) {
      exportStudentsButton.disabled = false;
      exportStudentsButton.textContent = defaultButtonLabel;
    }
  }
}

async function downloadStudentImportTemplate() {
  if (!window.ExcelJS) {
    setStatus("Nao foi possivel carregar o gerador da planilha. Recarregue a pagina e tente novamente.", true);
    return;
  }

  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "FlowCore Academy";
    const worksheet = workbook.addWorksheet("Importar alunos", {
      views: [{ state: "frozen", ySplit: 4 }]
    });
    const courseColumns = state.courses.map(course => ({
      key: `course_${course.id}`,
      width: Math.min(42, Math.max(20, String(course.title || course.id).length + 4))
    }));
    worksheet.columns = [
      { key: "name", width: 30 },
      { key: "email", width: 36 },
      { key: "plan", width: 20 },
      { key: "startsAt", width: 20 },
      { key: "validUntil", width: 22 },
      ...courseColumns
    ];
    const lastColumn = 5 + state.courses.length;
    worksheet.mergeCells(1, 1, 1, lastColumn);
    worksheet.getCell("A1").value = "FlowCore Academy | Importação de demanda";
    worksheet.getCell("A1").font = { bold: true, color: { argb: "FFFFFFFF" }, size: 16 };
    worksheet.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF061020" } };
    worksheet.getCell("A1").alignment = { vertical: "middle" };
    worksheet.getRow(1).height = 30;
    worksheet.mergeCells(2, 1, 2, lastColumn);
    worksheet.getCell("A2").value = "Preencha uma linha por aluno e marque SIM ou NÃO em cada curso. Plano: manual, mensal ou anual. Validade obrigatória definida pelo Admin. Datas: dd/mm/aaaa. Limite de 100 alunos.";
    worksheet.getCell("A2").font = { color: { argb: "FF64748B" }, italic: true };

    worksheet.getRow(3).values = ["", "", "", "", "", ...state.courses.map(course => course.id)];
    worksheet.getRow(3).hidden = true;
    worksheet.getRow(4).values = [
      "Nome *", "E-mail *", "Plano *", "Inicio do plano *", "Vencimento *",
      ...state.courses.map(course => `Liberar: ${course.title} *`)
    ];
    worksheet.getRow(4).height = 24;
    worksheet.getRow(4).eachCell(cell => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F3F68" } };
      cell.alignment = { vertical: "middle" };
    });

    for (let rowNumber = 5; rowNumber <= 104; rowNumber += 1) {
      worksheet.getCell(`C${rowNumber}`).dataValidation = {
        type: "list",
        allowBlank: false,
        formulae: ['"manual,mensal,anual"']
      };
      worksheet.getCell(`D${rowNumber}`).numFmt = "dd/mm/yyyy";
      worksheet.getCell(`E${rowNumber}`).numFmt = "dd/mm/yyyy";
      state.courses.forEach((course, courseIndex) => {
        worksheet.getCell(rowNumber, 6 + courseIndex).dataValidation = {
          type: "list",
          allowBlank: false,
          formulae: ['"sim,não"']
        };
      });
    }

    worksheet.autoFilter = {
      from: { row: 4, column: 1 },
      to: { row: 104, column: lastColumn }
    };
    const instructions = workbook.addWorksheet("Instruções");
    instructions.columns = [{ width: 28 }, { width: 78 }];
    instructions.addRows([
      ["Campo", "Como preencher"],
      ["Nome", "Nome completo do aluno."],
      ["E-mail", "E-mail ainda não cadastrado na plataforma."],
      ["Plano", "Use somente mensal ou anual."],
      ["Início do plano", "Data obrigatória no formato dd/mm/aaaa."],
      ["Vencimento", "Opcional. Se ficar vazio, a plataforma calcula conforme o plano."],
      ["Cursos", "Em cada coluna de curso, escolha SIM para liberar ou NÃO para manter bloqueado. Todos os cursos precisam ser marcados."],
      ["Importante", "Alunos já cadastrados não serão sobrescritos. Corrija todos os erros antes de confirmar a importação."]
    ]);
    instructions.getRow(1).eachCell(cell => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F3F68" } };
    });
    instructions.getColumn(2).alignment = { wrapText: true, vertical: "top" };

    const buffer = await workbook.xlsx.writeBuffer();
    downloadWorkbookBuffer(buffer, "modelo-importacao-alunos-flowcore.xlsx");
    setStatus("Modelo de importacao baixado.");
  } catch (error) {
    setStatus(error.message || "Nao foi possivel gerar o modelo de importacao.", true);
  }
}

async function readStudentDemandFile(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  if (!window.ExcelJS) {
    setStatus("Nao foi possivel carregar o leitor da planilha. Recarregue a pagina e tente novamente.", true);
    return;
  }

  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    const worksheet = workbook.getWorksheet("Importar alunos") || workbook.worksheets[0];
    if (!worksheet) throw new Error("A planilha nao possui uma aba para importacao.");
    const courseColumns = [];
    for (let column = 6; column <= worksheet.columnCount; column += 1) {
      const courseId = spreadsheetCellText(worksheet.getRow(3).getCell(column).value);
      if (courseId) courseColumns.push({ column, courseId });
    }
    if (!courseColumns.length) {
      throw new Error("Este modelo não possui as colunas de cursos. Baixe um novo modelo e preencha novamente.");
    }

    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber < 5) return;
      const values = [1, 2, 3, 4, 5].map(column => row.getCell(column).value);
      const courseSelections = Object.fromEntries(courseColumns.map(({ column, courseId }) => [
        courseId,
        normalizeCourseSelection(spreadsheetCellText(row.getCell(column).value))
      ]));
      const allValues = [...values, ...Object.values(courseSelections)];
      if (allValues.every(value => value === null || value === undefined || String(value).trim() === "")) return;
      rows.push({
        rowNumber,
        name: spreadsheetCellText(values[0]),
        email: spreadsheetCellText(values[1]).toLowerCase(),
        planCode: spreadsheetCellText(values[2]).toLowerCase(),
        startsAt: spreadsheetDateToIso(values[3]),
        validUntil: spreadsheetDateToIso(values[4]),
        courseSelections
      });
    });

    const errors = validateStudentDemandRows(rows);
    showBulkImportPreview(rows, errors);
  } catch (error) {
    setStatus(error.message || "Nao foi possivel ler a planilha de demanda.", true);
  }
}

function validateStudentDemandRows(rows) {
  const errors = [];
  const emailsInFile = new Set();
  const existingEmails = new Set(state.students.map(student => String(student.email || "").toLowerCase()));

  if (!rows.length) errors.push("A planilha nao possui alunos preenchidos.");
  if (rows.length > 100) errors.push("O arquivo possui mais de 100 alunos. Divida a demanda em dois arquivos.");

  rows.forEach(row => {
    const prefix = `Linha ${row.rowNumber}`;
    if (!row.name) errors.push(`${prefix}: nome obrigatorio.`);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) errors.push(`${prefix}: e-mail invalido.`);
    if (!['manual', 'mensal', 'anual'].includes(row.planCode)) errors.push(`${prefix}: plano deve ser manual, mensal ou anual.`);
    if (!row.startsAt) errors.push(`${prefix}: data de inicio invalida ou ausente.`);
    if (!row.validUntil) errors.push(`${prefix}: validade definida pelo Admin obrigatoria.`);
    if (row.validUntil && row.startsAt && row.validUntil < row.startsAt) errors.push(`${prefix}: vencimento anterior ao inicio.`);
    if (emailsInFile.has(row.email)) errors.push(`${prefix}: e-mail repetido dentro da planilha.`);
    if (existingEmails.has(row.email)) errors.push(`${prefix}: e-mail ja cadastrado na plataforma.`);
    state.courses.forEach(course => {
      const selection = row.courseSelections?.[course.id];
      if (!['sim', 'nao'].includes(selection)) {
        errors.push(`${prefix}: marque SIM ou NÃO para o curso "${course.title}".`);
      }
    });
    emailsInFile.add(row.email);
  });

  return errors;
}

function showBulkImportPreview(rows, errors) {
  pendingStudentImportRows = errors.length ? [] : rows;
  const summary = document.querySelector("#bulkImportSummary");
  const preview = document.querySelector("#bulkImportPreview");
  const status = document.querySelector("#bulkImportStatus");
  if (!bulkImportModal || !summary || !preview || !status || !confirmBulkImportButton) return;

  summary.textContent = errors.length
    ? `Foram encontrados ${errors.length} erro(s). Nenhum aluno foi criado.`
    : `${rows.length} aluno(s) validado(s). Revise antes de confirmar.`;
  preview.innerHTML = errors.length
    ? `<ul class="bulk-import-errors">${errors.slice(0, 30).map(error => `<li>${escapeHtml(error)}</li>`).join("")}</ul>`
    : `<table><thead><tr><th>Linha</th><th>Nome</th><th>E-mail</th><th>Plano</th><th>Início</th><th>Vencimento</th><th>Cursos liberados</th></tr></thead><tbody>${rows.map(row => `
        <tr><td>${row.rowNumber}</td><td>${escapeHtml(row.name)}</td><td>${escapeHtml(row.email)}</td><td>${escapeHtml(planName(row.planCode))}</td><td>${escapeHtml(formatDate(row.startsAt))}</td><td>${escapeHtml(row.validUntil ? formatDate(row.validUntil) : "Não definido")}</td><td>${escapeHtml(getSelectedCourseNames(row).join(", ") || "Nenhum")}</td></tr>
      `).join("")}</tbody></table>`;
  status.textContent = errors.length ? "Corrija a planilha e importe novamente." : "A importacao ainda nao foi executada.";
  status.className = `admin-modal-status is-visible${errors.length ? " is-error" : ""}`;
  confirmBulkImportButton.disabled = Boolean(errors.length);
  confirmBulkImportButton.textContent = "Criar alunos";
  bulkImportModal.classList.add("is-visible");
  bulkImportModal.setAttribute("aria-hidden", "false");
}

async function confirmStudentDemandImport() {
  if (!pendingStudentImportRows.length || !confirmBulkImportButton) return;
  const rows = [...pendingStudentImportRows];
  const status = document.querySelector("#bulkImportStatus");
  const failures = [];
  let created = 0;
  confirmBulkImportButton.disabled = true;

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    confirmBulkImportButton.textContent = `Criando ${index + 1}/${rows.length}...`;
    if (status) status.textContent = `Processando ${row.name} (${row.email})...`;
    try {
      const result = await createStudentRecord({
        name: row.name,
        email: row.email,
        subscription_start_date: row.startsAt,
        plan_code: row.planCode,
        membership_valid_until: row.validUntil
      });
      const studentId = result.student?.id;
      if (!studentId) throw new Error("Aluno criado, mas o identificador não foi retornado para liberar os cursos.");
      await syncImportedStudentCourseAccess(studentId, row);
      created += 1;
    } catch (error) {
      failures.push(`Linha ${row.rowNumber} (${row.email}): ${error.message || "erro desconhecido"}`);
    }
  }

  await loadRemoteState();
  render();
  pendingStudentImportRows = [];
  confirmBulkImportButton.textContent = "Importacao concluida";
  if (status) {
    status.textContent = failures.length
      ? `${created} aluno(s) criado(s); ${failures.length} falha(s): ${failures.join(" | ")}`
      : `${created} aluno(s) criado(s) com sucesso.`;
    status.className = `admin-modal-status is-visible${failures.length ? " is-error" : ""}`;
  }
  setStatus(failures.length
    ? `Importacao parcial: ${created} criado(s) e ${failures.length} falha(s).`
    : `Demanda importada: ${created} aluno(s) criado(s).`, Boolean(failures.length));
}

function normalizeCourseSelection(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getSelectedCourseNames(row) {
  return state.courses
    .filter(course => row.courseSelections?.[course.id] === "sim")
    .map(course => course.title);
}

async function syncImportedStudentCourseAccess(studentId, row) {
  const { error: deleteError } = await client
    .from("course_access")
    .delete()
    .eq("student_id", studentId);
  if (deleteError) throw new Error(adminErrorMessage(deleteError));

  const selectedCourseIds = Object.entries(row.courseSelections || {})
    .filter(([, selection]) => selection === "sim")
    .map(([courseId]) => courseId);
  if (!selectedCourseIds.length) return;

  const { error: accessError } = await client.from("course_access").upsert(
    selectedCourseIds.map(courseId => ({
      student_id: studentId,
      course_id: courseId,
      source: "manual"
    })),
    { onConflict: "student_id,course_id" }
  );
  if (accessError) throw new Error(adminErrorMessage(accessError));
}

function closeBulkImportModal() {
  if (!bulkImportModal) return;
  bulkImportModal.classList.remove("is-visible");
  bulkImportModal.setAttribute("aria-hidden", "true");
  pendingStudentImportRows = [];
}

function spreadsheetCellText(value) {
  if (value && typeof value === "object" && "text" in value) return String(value.text || "").trim();
  if (value && typeof value === "object" && "result" in value) return String(value.result || "").trim();
  return String(value ?? "").trim();
}

function spreadsheetDateToIso(value) {
  if (!value) return "";
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  }
  if (typeof value === "number") {
    const date = new Date(Date.UTC(1899, 11, 30 + value));
    return date.toISOString().slice(0, 10);
  }
  const text = spreadsheetCellText(value);
  const isoMatch = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return text;
  const brMatch = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return brMatch ? `${brMatch[3]}-${brMatch[2]}-${brMatch[1]}` : "";
}

function downloadWorkbookBuffer(buffer, filename) {
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function getMembershipForExport(studentId) {
  const adminMembership = getManualMembership(studentId);
  if (adminMembership) return adminMembership;
  const activeMembership = getActiveMembership(studentId);
  if (activeMembership) return activeMembership;

  return state.memberships
    .filter(item => item.studentId === studentId)
    .sort((first, second) => {
      const firstDate = String(first.validUntil || first.createdAt || "");
      const secondDate = String(second.validUntil || second.createdAt || "");
      return secondDate.localeCompare(firstDate);
    })[0] || null;
}

function getDaysFromToday(value) {
  const date = parseLocalDate(value);
  if (!date) return null;
  return Math.round((date.getTime() - startOfLocalDay(new Date()).getTime()) / 86400000);
}

function getMembershipExportStatus(membership, daysRemaining) {
  if (!membership) return "Sem plano";
  if (!["active", "paid"].includes(membership.status)) return `Plano ${membership.status || "inativo"}`;
  if (daysRemaining === null) return "Ativo sem vencimento definido";
  if (daysRemaining < 0) return `Vencido ha ${Math.abs(daysRemaining)} dia(s)`;
  if (daysRemaining === 0) return "Vence hoje";
  if (daysRemaining <= 3) return `Vence em ${daysRemaining} dia(s)`;
  return "Ativo";
}

function toSpreadsheetDate(value) {
  return value ? parseLocalDate(String(value).slice(0, 10)) : null;
}

function planName(planCode) {
  if (planCode === "anual") return "Plano Anual";
  if (planCode === "mensal") return "Plano Mensal";
  if (planCode === "manual") return "Manual";
  return "Sem plano";
}

function gatewayName(gateway) {
  if (gateway === "pagarme") return "Pagar.me";
  if (gateway === "manual") return "Admin";
  return gateway || "Origem não informada";
}

function editStudent(studentId) {
  const student = state.students.find(item => item.id === studentId);
  if (!student || !editStudentForm || !editStudentModal) return;
  const manualMembership = getManualMembership(student.id);
  const effectiveMembership = getActiveMembership(student.id);

  editStudentForm.elements.student_id.value = student.id;
  editStudentForm.elements.name.value = student.name || "";
  editStudentForm.elements.email.value = student.email || "";
  editStudentForm.elements.plan_code.value = manualMembership?.planCode || effectiveMembership?.planCode || "manual";
  editStudentForm.elements.subscription_start_date.value =
    String(manualMembership?.startsAt || student.subscription_start_date || new Date().toISOString()).slice(0, 10);
  editStudentForm.elements.membership_valid_until.value = manualMembership?.validUntil || effectiveMembership?.validUntil || "";

  const membershipStatus = document.querySelector("#effectiveMembershipStatus");
  if (membershipStatus) {
    membershipStatus.textContent = effectiveMembership
      ? `Plano vigente: ${planName(effectiveMembership.planCode)} até ${formatDate(effectiveMembership.validUntil)} · origem ${gatewayName(effectiveMembership.gateway)}.`
      : "Este aluno não possui plano vigente.";
  }

  editStudentModal.classList.add("is-visible");
  editStudentModal.setAttribute("aria-hidden", "false");
  editStudentForm.elements.name.focus();
}

function closeEditStudentModal() {
  if (!editStudentModal) return;
  editStudentModal.classList.remove("is-visible");
  editStudentModal.setAttribute("aria-hidden", "true");
  if (editStudentForm) editStudentForm.reset();
  setEditStudentStatus();
}

function setEditStudentStatus(message = "", isError = false) {
  const status = document.querySelector("#editStudentStatus");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("is-visible", Boolean(message));
  status.classList.toggle("is-error", Boolean(message) && isError);
}

async function saveEditedStudent(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(form).entries());
  const defaultButtonLabel = submitButton?.dataset.defaultLabel || "Salvar alterações";

  try {
    setStatus("Atualizando aluno...");
    setEditStudentStatus("Salvando as alterações no Supabase...");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Salvando...";
    }

    const result = await callStudentFunction({
      action: "update",
      studentId: String(data.student_id || "").trim(),
      name: String(data.name || "").trim(),
      email: String(data.email || "").trim().toLowerCase(),
      subscription_start_date: String(data.subscription_start_date || ""),
      plan_code: String(data.plan_code || ""),
      membership_valid_until: String(data.membership_valid_until || "")
    });

    state.selectedStudentId = result.student?.id || String(data.student_id || "").trim();
    await loadRemoteState();
    render();
    closeEditStudentModal();
    setStatus("Aluno e plano atualizados.");
  } catch (error) {
    const message = error.message || "Nao foi possivel atualizar o aluno.";
    setStatus(message, true);
    setEditStudentStatus(message, true);
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = defaultButtonLabel;
    }
  }
}

async function deleteStudent(studentId) {
  const student = state.students.find(item => item.id === studentId);
  if (!student) return;

  const confirmed = window.confirm(`Excluir ${student.name}?\n\nIsso remove o aluno, os acessos e o login dele no Supabase Auth.`);
  if (!confirmed) return;

  try {
    setStatus("Excluindo aluno...");
    await callStudentFunction({ action: "delete", studentId });

    if (state.selectedStudentId === studentId) state.selectedStudentId = "";
    await loadRemoteState();
    render();
    setStatus("Aluno excluÃ­do.");
  } catch (error) {
    setStatus(error.message || "NÃ£o foi possÃ­vel excluir o aluno.", true);
  }
}

function renderAccess() {
  const student = state.students.find(item => item.id === state.selectedStudentId);
  const title = document.querySelector("#accessTitle");
  const grid = document.querySelector("#accessGrid");

  if (!student) {
    title.textContent = "Acessos do aluno";
    grid.innerHTML = '<p class="muted">Cadastre ou selecione um aluno para liberar cursos.</p>';
    return;
  }

  title.textContent = `Acessos de ${student.name}`;
  grid.innerHTML = state.courses.map(course => {
    const granted = state.access.find(item => item.studentId === student.id && item.courseId === course.id);
    return `
      <article class="access-card ${granted ? "is-granted" : ""}">
        <div>
          <strong>${escapeHtml(course.title)}</strong><br>
          <span>${escapeHtml(course.description)}</span><br>
          <span>${granted ? "Curso liberado" : "Sem acesso"}</span>
        </div>
        <button class="${granted ? "secondary-button" : "primary-button"}" type="button" data-toggle-course="${course.id}">
          ${granted ? "Remover acesso" : "Liberar curso"}
        </button>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-toggle-course]").forEach(button => {
    button.addEventListener("click", () => toggleAccess(student.id, button.dataset.toggleCourse));
  });
}

async function toggleAccess(studentId, courseId) {
  const existing = state.access.find(item => item.studentId === studentId && item.courseId === courseId);

  if (existing) {
    setStatus("Removendo acesso...");
    const { error } = await client.from("course_access").delete().eq("student_id", studentId).eq("course_id", courseId);
    if (error) {
      setStatus(adminErrorMessage(error), true);
      return;
    }
  } else {
    setStatus("Liberando acesso...");
    try {
      await callStudentFunction({ action: "extend_manual_access", studentId, courseId });
    } catch (error) {
      setStatus(error.message || "Não foi possível liberar o curso.", true);
      return;
    }
  }

  await loadRemoteState();
  render();
  setStatus(existing ? "Acesso removido." : "Curso liberado para o aluno.");
}

function showLogin(message = "", isError = false) {
  resetMfaStep();
  showAdminScreen("students", false);
  adminShell.style.display = "none";
  loginScreen.classList.add("is-visible");
  setLoginStatus(message, isError);
}

function setLoginStatus(message = "", isError = false) {
  const status = document.querySelector("#adminLoginStatus");
  status.style.display = message ? "block" : "none";
  status.textContent = message;
  status.classList.toggle("is-error", Boolean(isError));
}

function setStatus(message = "", isError = false) {
  const status = document.querySelector("#adminStatus");
  status.style.display = message ? "block" : "none";
  status.textContent = message;
  status.classList.toggle("is-error", Boolean(isError));
}

function adminErrorMessage(error) {
  if (!error) return "Erro desconhecido.";
  if (/row-level security|permission denied|violates row-level security/i.test(error.message || "")) {
    return "Sem permissão no Supabase. Rode o reparo de políticas admin e confirme que seu usuário está em admin_users.";
  }
  return error.message || "Erro ao acessar o Supabase.";
}

function setupPlanDateDefaults(form) {
  if (!form) return;
  const planInput = form.querySelector('[name="plan_code"]');
  const startInput = form.querySelector('[name="subscription_start_date"]');
  const validUntilInput = form.querySelector('[name="membership_valid_until"]');
  if (!planInput || !startInput || !validUntilInput) return;

  // A validade é escolhida pelo Admin; plano e início não a recalculam.
  const updateRequired = () => { validUntilInput.required = Boolean(planInput.value); };
  updateRequired();
  planInput.addEventListener("change", updateRequired);
}

function addDaysToDate(value, days) {
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  date.setUTCDate(date.getUTCDate() + Number(days || 0));
  return date.toISOString().slice(0, 10);
}

function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(value));
}

function normalizeSearch(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = String(value || "");
  return div.innerHTML;
}


// Notificações: chamadas autenticadas; a autorização é aplicada pelo RLS.
let adminNotificationSending = false;
function updateAdminNotificationFields() {
  const form = document.querySelector("#adminNotificationForm");
  if (!form) return;
  const individual = form.elements.recipient.value === "student";
  document.querySelector("#notificationStudentField").hidden = !individual;
  form.elements.student_id.required = individual;
  document.querySelector("#notificationPriorityHelp").hidden = form.elements.priority.value !== "prioritaria";
}

function renderAdminNotificationStudents() {
  const form = document.querySelector("#adminNotificationForm");
  if (!form) return;
  const select = form.elements.student_id;
  const selected = select.value;
  select.innerHTML = '<option value="">Selecione o aluno</option>';
  [...state.students].sort((a, b) => String(a.name).localeCompare(String(b.name), "pt-BR"))
    .forEach(student => select.add(new Option(`${student.name} (${student.email})`, student.id)));
  select.value = selected;
  updateAdminNotificationFields();
}

function validateAdminNotification(data) {
  const title = String(data.title || "").trim();
  if (!title) return "Escreva o título da notificação.";
  if (title.length < 2 || title.length > 120) return "O título deve ter de 2 a 120 caracteres.";
  if (!["all", "student"].includes(data.recipient)) return "Escolha um destinatário válido.";
  if (data.recipient === "student" && !state.students.some(s => s.id === data.student_id)) return "Escolha o aluno que vai receber a notificação.";
  if (!["normal", "prioritaria"].includes(data.priority)) return "Escolha um tipo válido.";
  return "";
}

async function sendAdminNotification(event) {
  event.preventDefault();
  if (adminNotificationSending) return;
  const form = event.currentTarget;
  const data = Object.fromEntries(new FormData(form).entries());
  const status = document.querySelector("#adminNotificationStatus");
  const validation = validateAdminNotification(data);
  if (validation) { status.textContent = validation; return; }
  adminNotificationSending = true;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  status.textContent = "Enviando notificação...";
  try {
    const { error } = await client.from("notifications").insert({
      student_id: data.recipient === "student" ? data.student_id : null,
      title: String(data.title).trim(), body: String(data.body || ""), priority: data.priority
    });
    if (error) throw error;
    form.reset();
    updateAdminNotificationFields();
    status.textContent = "Notificação enviada com sucesso.";
    await loadAdminNotificationHistory();
  } catch (error) {
    status.textContent = `Não foi possível enviar: ${adminErrorMessage(error)}`;
  } finally {
    adminNotificationSending = false;
    button.disabled = false;
  }
}

async function loadAdminNotificationHistory() {
  const history = document.querySelector("#adminNotificationHistory");
  if (!history) return;
  try {
    const { data, error } = await client.from("notifications")
      .select("id,student_id,title,priority,created_at")
      .order("created_at", { ascending: false }).limit(20);
    if (error) throw error;
    history.innerHTML = data?.length ? `<ul>${data.map(item => {
      const student = state.students.find(s => s.id === item.student_id);
      const recipient = item.student_id ? student?.name || "Aluno não disponível" : "Todos";
      const sentAt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.created_at));
      return `<li><strong>${escapeHtml(item.title)}</strong> · ${escapeHtml(recipient)} · ${escapeHtml(sentAt)}${item.priority === "prioritaria" ? " · Prioritária" : ""}</li>`;
    }).join("")}</ul>` : "Nenhuma notificação enviada.";
  } catch (error) {
    history.textContent = `Não foi possível carregar as notificações: ${adminErrorMessage(error)}`;
  }
}

function showAdminScreen(screen, focus = true) {
  const notifications = screen === "notifications";
  document.querySelector("#adminNotificationsScreen").hidden = !notifications;
  document.querySelector("#adminStudentsScreen").hidden = notifications;
  document.querySelector("#openAdminNotifications").hidden = notifications;
  document.querySelector("#adminPageTitle").textContent = notifications ? "Notificações" : "Alunos e acessos";
  document.querySelector("#adminPageDescription").textContent = notifications
    ? "Envie mensagens aos alunos e acompanhe as últimas enviadas."
    : "Cadastre o aluno, selecione o curso e libere o acesso sem tocar em SQL.";
  for (const id of ["exportStudentsButton", "downloadStudentTemplateButton", "importStudentDemandButton", "crmOpenButton"]) {
    const button = document.getElementById(id);
    if (button) button.hidden = notifications;
  }
  if (notifications) {
    renderAdminNotificationStudents();
    loadAdminNotificationHistory();
    if (focus) document.querySelector("#notificationHeading").focus();
  } else if (focus) document.querySelector("#openAdminNotifications").focus();
}
