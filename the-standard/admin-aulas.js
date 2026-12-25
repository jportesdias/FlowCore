const client = window.supabase?.createClient(FLOWCORE_SUPABASE_URL, FLOWCORE_SUPABASE_ANON_KEY, {
  auth: { storageKey: "flowcore-admin-session" }
});

const BLOCK_SECONDS = 5;
const COMPLETE_AT = 0.9;
const PER_PAGE = 25;
let page = 1;
const data = { students: [], courses: [], lessons: [], access: [], progress: [], activity: [], durations: new Map() };

const statusBox = document.querySelector("#status");
const courseFilter = document.querySelector("#courseFilter");
const studentFilter = document.querySelector("#studentFilter");

boot();

async function boot() {
  try {
    if (!client) throw new Error("Biblioteca Supabase não carregou. Recarregue a página.");

    const { data: session } = await client.auth.getSession();
    const { data: level } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (!session.session || level?.currentLevel !== "aal2") return goToLogin();
    const { data: admin } = await client.from("admin_users").select("auth_user_id")
      .eq("auth_user_id", session.session.user.id).maybeSingle();
    if (!admin) return goToLogin();

    await load();
    fillFilters();
    const restart = () => { page = 1; render(); };
    courseFilter.addEventListener("change", restart);
    studentFilter.addEventListener("change", restart);
    document.querySelector("#clearFilters").addEventListener("click", () => {
      courseFilter.value = "";
      studentFilter.value = "";
      restart();
    });
    document.querySelector("#result").addEventListener("click", event => {
      const step = event.target.closest("[data-page]");
      if (step) {
        page += Number(step.dataset.page);
        render();
        return;
      }
      const row = event.target.closest("[data-student]");
      if (!row) return;
      studentFilter.value = row.dataset.student;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.querySelector("#content").hidden = false;
    statusBox.hidden = true;
    render();
    await measureDurations();
  } catch (error) {
    statusBox.hidden = false;
    statusBox.textContent = error.message || "Erro ao carregar os dados.";
  }
}

function goToLogin() {
  window.location.replace("admin-supabase.html");
}

async function fetchAll(table, columns, order) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    let query = client.from(table).select(columns).range(from, from + 999);
    order.forEach(column => { query = query.order(column); });
    const { data: page, error } = await query;
    if (error) throw new Error(error.message);
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

async function load() {
  const [students, courses, materials, access, progress, activity, durations] = await Promise.all([
    fetchAll("students", "id,name,email", ["name", "id"]),
    fetchAll("courses", "id,title", ["title", "id"]),
    fetchAll("materials", "id,course_id,type,title,sort_order,public_url", ["course_id", "sort_order", "id"]),
    fetchAll("course_access", "student_id,course_id,valid_until", ["student_id", "course_id"]),
    fetchAll("lesson_progress", "student_id,material_id,course_id,watched_seconds,segments,first_at,last_at", ["student_id", "material_id"]),
    fetchAll("student_activity", "student_id,day,course_id", ["student_id", "day", "course_id"]),
    fetchAll("lesson_durations", "material_id,seconds", ["material_id"])
  ]);

  data.students = students;
  data.lessons = materials.filter(item => item.type === "video" && item.public_url);
  data.courses = courses.filter(course => data.lessons.some(lesson => lesson.course_id === course.id));
  data.access = access;
  data.progress = progress;
  data.activity = activity;
  data.durations = new Map(durations.map(item => [item.material_id, item.seconds]));
}

function fillFilters() {
  courseFilter.innerHTML = `<option value="">Todos os cursos</option>` +
    data.courses.map(course => `<option value="${escapeHtml(course.id)}">${escapeHtml(course.title)}</option>`).join("");
  studentFilter.innerHTML = `<option value="">Todos os alunos</option>` +
    data.students.map(student => `<option value="${escapeHtml(student.id)}">${escapeHtml(student.name)}</option>`).join("");
}

function render() {
  renderTotal();
  renderHours();
  const courseId = courseFilter.value;
  const studentId = studentFilter.value;
  const result = document.querySelector("#result");

  if (studentId) result.innerHTML = studentView(studentId, courseId);
  else if (courseId) result.innerHTML = listView(`Alunos do curso`, courseId);
  else result.innerHTML = listView("Ranking: quem mais assistiu", "");
}

function renderTotal() {
  const measured = data.lessons.filter(lesson => data.durations.has(lesson.id));
  const total = measured.reduce((sum, lesson) => sum + data.durations.get(lesson.id), 0);
  const pending = data.lessons.length - measured.length;
  document.querySelector("#totalHours").textContent = measured.length ? formatTime(total) : "—";
  document.querySelector("#totalLessons").textContent =
    `${data.lessons.length} aula(s)${pending ? ` · ${pending} sem duração medida` : ""}`;
}

function renderHours() {
  const courses = data.courses.filter(course => !courseFilter.value || course.id === courseFilter.value);
  document.querySelector("#hours").innerHTML = courses.map(course => {
    const lessons = lessonsOf(course.id);
    const measured = lessons.filter(lesson => data.durations.has(lesson.id));
    const total = measured.reduce((sum, lesson) => sum + data.durations.get(lesson.id), 0);
    const pending = lessons.length - measured.length;
    return `
      <article class="hour-card">
        <span>${escapeHtml(course.title)}</span>
        <strong>${measured.length ? formatTime(total) : "—"}</strong>
        <small>${lessons.length} aula(s)${pending ? ` · ${pending} sem duração medida` : ""}</small>
      </article>
    `;
  }).join("");
}

function lessonsOf(courseId) {
  return data.lessons.filter(lesson => lesson.course_id === courseId);
}

function summarize(studentId, courseId) {
  const progress = data.progress.filter(item => item.student_id === studentId && (!courseId || item.course_id === courseId));
  const activity = data.activity.filter(item => item.student_id === studentId && (!courseId || item.course_id === courseId));
  const access = data.access.filter(item => item.student_id === studentId && (!courseId || item.course_id === courseId));
  const seconds = progress.reduce((sum, item) => sum + item.watched_seconds, 0);
  const completed = progress.filter(item => ratio(item) >= COMPLETE_AT).length;
  const dates = [
    ...progress.flatMap(item => [localDay(item.first_at), localDay(item.last_at)]),
    ...activity.map(item => item.day)
  ].sort();
  const today = localDay(new Date());
  const active = access.some(item => !item.valid_until || item.valid_until >= today);
  return { progress, access, seconds, completed, active, first: dates[0], last: dates[dates.length - 1] };
}

function ratio(item) {
  const duration = data.durations.get(item.material_id);
  return duration ? Math.min(1, (item.segments.length * BLOCK_SECONDS) / duration) : 0;
}

function courseRatio(summary, courseId) {
  const lessons = lessonsOf(courseId).filter(lesson => data.durations.has(lesson.id));
  const total = lessons.reduce((sum, lesson) => sum + data.durations.get(lesson.id), 0);
  if (!total) return 0;
  const watched = lessons.reduce((sum, lesson) => {
    const item = summary.progress.find(row => row.material_id === lesson.id);
    return sum + (item ? ratio(item) * data.durations.get(lesson.id) : 0);
  }, 0);
  return watched / total;
}

function listView(title, courseId) {
  const rows = data.students
    .map(student => ({ student, ...summarize(student.id, courseId) }))
    .filter(row => row.access.length || row.progress.length)
    .sort((a, b) => b.seconds - a.seconds || b.completed - a.completed || a.student.name.localeCompare(b.student.name, "pt-BR"));
  const top = rows[0]?.seconds || 0;
  const totalLessons = courseId ? lessonsOf(courseId).length : 0;

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  page = Math.min(Math.max(page, 1), pages);
  const first = (page - 1) * PER_PAGE;

  return `
    <section class="panel">
      <h2>${title}</h2>
      <div class="rows">
        ${rows.slice(first, first + PER_PAGE).map((row, index) => {
          const share = courseId ? courseRatio(row, courseId) : top ? row.seconds / top : 0;
          return `
            <button class="row" type="button" data-student="${escapeHtml(row.student.id)}">
              <span class="position">${first + index + 1}º</span>
              <span class="cell name">
                <strong>${escapeHtml(row.student.name)}</strong>
                <span class="badge ${row.active ? "" : "is-expired"}">${row.active ? "Ativo" : "Vencido"}</span>
                ${bar(share)}
                ${courseId ? `<span class="muted">${percent(share)} do curso</span>` : ""}
              </span>
              ${cell("Tempo assistido", formatTime(row.seconds))}
              ${cell("Aulas concluídas", courseId ? `${row.completed} de ${totalLessons}` : row.completed)}
              ${cell("Primeiro acesso", formatDay(row.first))}
              ${cell("Último acesso", formatDay(row.last))}
            </button>
          `;
        }).join("") || `<p class="muted">Nenhum aluno encontrado.</p>`}
      </div>
      ${pages > 1 ? `
        <div class="pager">
          <span class="muted">Página ${page} de ${pages} · ${rows.length} alunos</span>
          <button class="secondary-button" type="button" data-page="-1" ${page === 1 ? "disabled" : ""}>Anterior</button>
          <button class="secondary-button" type="button" data-page="1" ${page === pages ? "disabled" : ""}>Próxima</button>
        </div>
      ` : ""}
    </section>
  `;
}

function studentView(studentId, courseId) {
  const student = data.students.find(item => item.id === studentId);
  const all = summarize(studentId, "");
  const courses = data.courses.filter(course =>
    (!courseId || course.id === courseId) &&
    (all.access.some(item => item.course_id === course.id) || all.progress.some(item => item.course_id === course.id)));

  const header = `
    <section class="panel">
      <h2>${escapeHtml(student.name)}</h2>
      <p class="muted">${escapeHtml(student.email)} · Primeiro acesso: ${formatDay(all.first)} · Último acesso: ${formatDay(all.last)}</p>
    </section>
  `;

  return header + (courses.map(course => {
    const summary = summarize(studentId, course.id);
    const share = courseRatio(summary, course.id);
    return `
      <section class="panel">
        <div class="course-title">
          <h2>${escapeHtml(course.title)}</h2>
          <span class="badge ${summary.active ? "" : "is-expired"}">${summary.active ? "Ativo" : "Vencido"}</span>
        </div>
        ${bar(share)}
        <p class="muted">${percent(share)} do curso · ${formatTime(summary.seconds)} assistidos · Primeiro acesso: ${formatDay(summary.first)} · Último acesso: ${formatDay(summary.last)}</p>
        <div class="rows">
          ${lessonsOf(course.id).map(lesson => {
            const item = summary.progress.find(row => row.material_id === lesson.id);
            const duration = data.durations.get(lesson.id);
            const watched = item ? ratio(item) : 0;
            return `
              <div class="row lesson">
                <span class="cell name"><strong>${escapeHtml(lesson.title)}</strong>${bar(watched)}</span>
                ${cell("Duração", duration ? formatTime(duration) : "—")}
                ${cell("Tempo do aluno", formatTime(item?.watched_seconds || 0))}
                ${cell("Assistido", percent(watched))}
                ${cell("Última vez", formatDay(item && localDay(item.last_at)))}
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }).join("") || `<section class="panel"><p class="muted">Este aluno não tem curso com aulas.</p></section>`);
}

async function measureDurations() {
  for (const lesson of data.lessons.filter(item => !data.durations.has(item.id))) {
    const seconds = await readDuration(lesson.public_url);
    if (!seconds) continue;
    const { error } = await client.from("lesson_durations").upsert({ material_id: lesson.id, seconds });
    if (error) throw new Error(error.message);
    data.durations.set(lesson.id, seconds);
    render();
  }
}

function readDuration(url) {
  return new Promise(resolve => {
    let origin;
    try { origin = new URL(url).origin; } catch { return resolve(0); }
    if (!/^https:\/\/[a-z0-9-]+\.tv\.pandavideo\.com\.br$/i.test(origin)) return resolve(0);

    const frame = document.createElement("iframe");
    frame.width = 320;
    frame.height = 180;
    const finish = seconds => {
      clearTimeout(timer);
      window.removeEventListener("message", listen);
      frame.remove();
      resolve(seconds);
    };
    const listen = event => {
      if (event.source !== frame.contentWindow || event.origin !== origin) return;
      const duration = event.data?.message === "panda_allData" && Number(event.data.playerData?.duration);
      if (duration > 0) finish(Math.round(duration));
    };
    const timer = setTimeout(() => finish(0), 20000);
    window.addEventListener("message", listen);
    frame.src = url;
    document.querySelector("#meter").appendChild(frame);
  });
}

function cell(label, value) {
  return `<span class="cell"><small>${label}</small><span>${value}</span></span>`;
}

function bar(share) {
  return `<span class="bar"><i style="width:${Math.round(share * 100)}%"></i></span>`;
}

function percent(share) {
  return `${Math.round(share * 100)}%`;
}

function formatTime(seconds) {
  if (!seconds) return "0 min";
  if (seconds < 60) return "menos de 1 min";
  const minutes = Math.round(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h${String(minutes % 60).padStart(2, "0")}` : `${minutes} min`;
}

function localDay(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDay(day) {
  return day ? day.split("-").reverse().join("/") : "—";
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}
