const STORAGE_KEY = "skybridge-airport-db-v2";
const SESSION_KEY = "skybridge-airport-session-v2";
const THEME_KEY = "skybridge-airport-theme-v1";
const RESET_PASSWORD_HASH = "3fdba53697558f8d2fdc9a84951d764fed7ae4e366dcc05d7faba9b95d5ea95a";
const pageType = document.body.dataset.page || "auth";

const demoAccounts = {
  user: { identifier: "traveler1", password: "takeoff123", role: "user" },
  staff: { identifier: "staffdesk", password: "runway456", role: "staff" },
  admin: { identifier: "superadmin", password: "tower789", role: "admin" }
};

const AIRLINE_OPTIONS = [
  "Philippine Airlines",
  "Cebu Pacific",
  "AirAsia Philippines",
  "Cebgo",
  "Sunlight Air",
  "Royal Air Philippines",
  "Emirates",
  "Qatar Airways",
  "Singapore Airlines",
  "Scoot",
  "Cathay Pacific",
  "Hong Kong Airlines",
  "Japan Airlines",
  "All Nippon Airways",
  "Korean Air",
  "Asiana Airlines",
  "China Airlines",
  "EVA Air",
  "Thai Airways",
  "Malaysia Airlines",
  "Vietnam Airlines",
  "Turkish Airlines",
  "Etihad Airways",
  "Saudia",
  "United Airlines",
  "Delta Air Lines"
];

const AIRPORT_OPTIONS = [
  "Manila, Philippines (MNL) - Ninoy Aquino International Airport",
  "Clark, Pampanga, Philippines (CRK) - Clark International Airport",
  "Cebu City, Philippines (CEB) - Mactan-Cebu International Airport",
  "Davao City, Philippines (DVO) - Francisco Bangoy International Airport",
  "Iloilo City, Philippines (ILO) - Iloilo International Airport",
  "Bacolod, Philippines (BCD) - Bacolod-Silay International Airport",
  "Cagayan de Oro, Philippines (CGY) - Laguindingan Airport",
  "Puerto Princesa, Philippines (PPS) - Puerto Princesa International Airport",
  "Kalibo, Philippines (KLO) - Kalibo International Airport",
  "Caticlan, Philippines (MPH) - Godofredo P. Ramos Airport",
  "Bohol, Philippines (TAG) - Bohol-Panglao International Airport",
  "Tacloban, Philippines (TAC) - Daniel Z. Romualdez Airport",
  "Zamboanga City, Philippines (ZAM) - Zamboanga International Airport",
  "General Santos, Philippines (GES) - General Santos International Airport",
  "Dumaguete, Philippines (DGT) - Sibulan Airport",
  "Butuan, Philippines (BXU) - Bancasi Airport",
  "Dipolog, Philippines (DPL) - Dipolog Airport",
  "Pagadian, Philippines (PAG) - Pagadian Airport",
  "Cotabato, Philippines (CBO) - Awang Airport",
  "Naga, Philippines (WNP) - Naga Airport",
  "Legazpi, Philippines (LGP) - Bicol International Airport",
  "Laoag, Philippines (LAO) - Laoag International Airport",
  "Roxas City, Philippines (RXS) - Roxas Airport",
  "San Jose, Mindoro, Philippines (SJI) - San Jose Airport",
  "Siargao, Philippines (IAO) - Sayak Airport",
  "Camiguin, Philippines (CGM) - Camiguin Airport",
  "El Nido, Philippines (ENI) - El Nido Airport",
  "Coron, Philippines (USU) - Francisco B. Reyes Airport",
  "Busuanga, Philippines (USU) - Busuanga Airport",
  "Subic Bay, Philippines (SFS) - Subic Bay International Airport",
  "Hong Kong (HKG) - Hong Kong International Airport",
  "Singapore (SIN) - Singapore Changi Airport",
  "Bangkok, Thailand (BKK) - Suvarnabhumi Airport",
  "Tokyo, Japan (NRT) - Narita International Airport",
  "Tokyo, Japan (HND) - Haneda Airport",
  "Osaka, Japan (KIX) - Kansai International Airport",
  "Seoul, South Korea (ICN) - Incheon International Airport",
  "Taipei, Taiwan (TPE) - Taoyuan International Airport",
  "Kuala Lumpur, Malaysia (KUL) - Kuala Lumpur International Airport",
  "Jakarta, Indonesia (CGK) - Soekarno-Hatta International Airport",
  "Dubai, UAE (DXB) - Dubai International Airport",
  "Doha, Qatar (DOH) - Hamad International Airport",
  "Jeddah, Saudi Arabia (JED) - King Abdulaziz International Airport",
  "Sydney, Australia (SYD) - Sydney Airport",
  "Los Angeles, USA (LAX) - Los Angeles International Airport",
  "San Francisco, USA (SFO) - San Francisco International Airport",
  "Vancouver, Canada (YVR) - Vancouver International Airport",
  "London, United Kingdom (LHR) - Heathrow Airport"
];

const authView = document.getElementById("authView");
const dashboardView = document.getElementById("dashboardView");
const dashboardRoot = document.getElementById("dashboardRoot");
const noticePreview = document.getElementById("noticePreview");
const toast = document.getElementById("toast");

const dashboardEyebrow = document.getElementById("dashboardEyebrow");
const dashboardTitle = document.getElementById("dashboardTitle");
const currentUserName = document.getElementById("currentUserName");
const currentUserRole = document.getElementById("currentUserRole");
const themeToggle = document.getElementById("themeToggle");
const resetSystemButton = document.getElementById("resetSystemButton");

let state = {
  db: loadDatabase(),
  session: loadSession(),
  calendarMonth: getMonthKey(new Date()),
  selectedAccountId: null
};

let toastTimer;

initialize();

function initialize() {
  applySavedTheme();
  bindEvents();
  if (noticePreview) {
    renderNoticePreview();
  }
  renderApp();
}

function bindEvents() {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const logoutButton = document.getElementById("logoutButton");

  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }

  if (registerForm) {
    registerForm.addEventListener("submit", handleRegister);
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", logout);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  if (resetSystemButton) {
    resetSystemButton.addEventListener("click", handleProtectedReset);
  }

  document.addEventListener("click", (event) => {
    const demoRole = event.target.dataset.demoRole;
    if (demoRole) {
      fillDemoCredentials(demoRole);
      return;
    }

    const cancelId = event.target.dataset.cancelAppointment;
    if (cancelId) {
      cancelAppointment(cancelId);
      return;
    }

    const assignId = event.target.dataset.assignAppointment;
    if (assignId) {
      assignAppointmentToCurrentStaff(assignId);
      return;
    }

    const deleteAppointmentId = event.target.dataset.deleteAppointment;
    if (deleteAppointmentId) {
      deleteAppointment(deleteAppointmentId);
      return;
    }

    const deleteNoticeId = event.target.dataset.deleteNotice;
    if (deleteNoticeId) {
      deleteAnnouncement(deleteNoticeId);
      return;
    }

    const editAccountId = event.target.dataset.editAccount;
    if (editAccountId) {
      startEditingAccount(editAccountId);
      return;
    }

    if (event.target.dataset.cancelAccountEdit) {
      stopEditingAccount();
      return;
    }

    const calendarNav = event.target.dataset.calendarNav;
    if (calendarNav) {
      changeCalendarMonth(calendarNav);
    }
  });

  document.addEventListener("submit", (event) => {
    if (event.target.matches("#appointmentForm")) {
      event.preventDefault();
      createAppointment(new FormData(event.target));
    }

    if (event.target.matches(".staff-update-form")) {
      event.preventDefault();
      updateAppointmentByStaff(event.target);
    }

    if (event.target.matches("#createAccountForm")) {
      event.preventDefault();
      createAccount(new FormData(event.target));
    }

    if (event.target.matches("#announcementForm")) {
      event.preventDefault();
      createAnnouncement(new FormData(event.target));
    }
  });
}

function seedDatabase() {
  return {
    users: [
      {
        id: "user-1",
        fullName: "Alyssa Cruz",
        username: "traveler1",
        email: "alyssa@skybridge.demo",
        password: "takeoff123",
        role: "user"
      },
      {
        id: "staff-1",
        fullName: "Marco Delos Reyes",
        username: "staffdesk",
        email: "marco@skybridge.demo",
        password: "runway456",
        role: "staff"
      },
      {
        id: "admin-1",
        fullName: "Elena Navarro",
        username: "superadmin",
        email: "elena@skybridge.demo",
        password: "tower789",
        role: "admin"
      }
    ],
    appointments: [
      {
        id: "appt-1",
        userId: "user-1",
        passengerName: "Alyssa Cruz",
        service: "Special Assistance Desk",
        tripType: "Departure",
        airline: "Philippine Airlines",
        flightNumber: "PR 103",
        departureAirport: "MNL",
        arrivalAirport: "CEB",
        bookingReference: "PAL7K2",
        terminal: "Terminal 2",
        date: getRelativeDate(2),
        time: "09:30",
        notes: "Wheelchair support requested before security screening.",
        staffNotes: "Escort confirmed for the north entrance checkpoint.",
        status: "Confirmed",
        assignedStaffId: "staff-1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: "appt-2",
        userId: "user-1",
        passengerName: "Alyssa Cruz",
        service: "Lost and Found Consultation",
        tripType: "Arrival",
        airline: "Cebu Pacific",
        flightNumber: "5J 622",
        departureAirport: "DVO",
        arrivalAirport: "MNL",
        bookingReference: "CEB3L9",
        terminal: "Terminal 1",
        date: getRelativeDate(1),
        time: "13:15",
        notes: "Missing cabin baggage from an evening arrival.",
        staffNotes: "",
        status: "Pending",
        assignedStaffId: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    announcements: [
      {
        id: "notice-1",
        title: "Check-in Buffer Reminder",
        message: "Passengers with morning appointments should arrive at least 30 minutes before their reserved time.",
        createdBy: "admin-1",
        createdAt: new Date().toISOString()
      },
      {
        id: "notice-2",
        title: "Terminal 3 Service Counter",
        message: "The ticketing support desk in Terminal 3 is temporarily operating at Bay B until 5:00 PM.",
        createdBy: "admin-1",
        createdAt: new Date().toISOString()
      }
    ]
  };
}

function loadDatabase() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    const seededRaw = seedDatabase();
    const seeded = {
      ...seededRaw,
      appointments: seededRaw.appointments.map(normalizeAppointment)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    const parsed = JSON.parse(stored);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments.map(normalizeAppointment) : [],
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : []
    };
  } catch (error) {
    const seededRaw = seedDatabase();
    const seeded = {
      ...seededRaw,
      appointments: seededRaw.appointments.map(normalizeAppointment)
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function saveDatabase() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.db));
  renderNoticePreview();
}

function loadSession() {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) {
    return null;
  }

  try {
    return JSON.parse(stored);
  } catch (error) {
    return null;
  }
}

function saveSession() {
  if (state.session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(state.session));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function renderApp() {
  const user = getCurrentUser();

  if (pageType === "auth") {
    if (user) {
      redirectToRolePage(user.role);
    }
    return;
  }

  if (pageType === "profile") {
    return;
  }

  if (!user) {
    state.session = null;
    saveSession();
    redirectToPage("index.html");
    return;
  }

  if (pageType !== user.role) {
    redirectToRolePage(user.role);
    return;
  }

  if (dashboardEyebrow) {
    dashboardEyebrow.textContent = `${labelForRole(user.role)} Workspace`;
  }
  if (dashboardTitle) {
    dashboardTitle.textContent = titleForRole(user.role);
  }
  if (currentUserName) {
    currentUserName.textContent = user.fullName;
  }
  if (currentUserRole) {
    currentUserRole.textContent = labelForRole(user.role);
    currentUserRole.className = `role-badge role-${user.role}`;
  }

  if (!dashboardRoot) {
    return;
  }

  if (user.role === "user") {
    dashboardRoot.innerHTML = renderPassengerPortal(user);
  } else if (user.role === "staff") {
    dashboardRoot.innerHTML = renderStaffPortal(user);
  } else {
    dashboardRoot.innerHTML = renderAdminPortal(user);
  }
}

function renderNoticePreview() {
  if (!noticePreview) {
    return;
  }

  const items = [...state.db.announcements]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  if (!items.length) {
    noticePreview.innerHTML = `<div class="empty-state">No airport notices yet. Admins can publish updates after logging in.</div>`;
    return;
  }

  noticePreview.innerHTML = items
    .map(
      (item) => `
        <div class="notice-item">
          <strong>${escapeHtml(item.title)}</strong>
          <p>${escapeHtml(item.message)}</p>
          <span class="notice-meta">${formatTimestamp(item.createdAt)}</span>
        </div>
      `
    )
    .join("");
}

function renderPassengerPortal(user) {
  const appointments = getAppointmentsForUser(user.id);
  const upcoming = appointments.filter((appt) => appt.status !== "Cancelled" && appt.status !== "Completed").length;
  const confirmed = appointments.filter((appt) => appt.status === "Confirmed").length;
  const completed = appointments.filter((appt) => appt.status === "Completed").length;
  const notices = getLatestAnnouncements();
  const nextFlight = appointments.find((appt) => appt.status !== "Cancelled" && appt.status !== "Completed");

  return `
    <div class="content-grid">
      <section class="passenger-hero-grid">
        <article class="journey-hero">
          <p class="section-kicker">Passenger Hub</p>
          <h3>Plan your airport visit with flight-ready appointment details.</h3>
          <p class="helper-text">
            Book assistance around your flight, track service updates, and keep all your airport support requests in one place.
          </p>

          <div class="journey-stats">
            <div class="summary-card">
              <span>My Requests</span>
              <strong>${appointments.length}</strong>
            </div>
            <div class="summary-card">
              <span>Active Trips</span>
              <strong>${upcoming}</strong>
            </div>
            <div class="summary-card">
              <span>Confirmed</span>
              <strong>${confirmed}</strong>
            </div>
            <div class="summary-card">
              <span>Completed</span>
              <strong>${completed}</strong>
            </div>
          </div>

          <div class="journey-badges">
            <span class="pill-inline">Flight-linked service requests</span>
            <span class="pill-inline">Airport support timeline</span>
            <span class="pill-inline">Live operations updates</span>
          </div>
        </article>

        <article class="journey-sidecard">
          <div class="panel-head">
            <div>
              <h3>Next Flight Support</h3>
              <p class="helper-text">A quick look at your upcoming appointment.</p>
            </div>
          </div>
          ${nextFlight ? renderPassengerNextFlight(nextFlight) : `<div class="empty-state">No active flight support requests yet. Create one below to get started.</div>`}
        </article>
      </section>

      <section class="two-col">
        <article class="panel-card passenger-booking-card">
          <div class="panel-head">
            <div>
              <h3>Book a Flight Appointment</h3>
              <p class="helper-text">Add your flight details so the airport team can prepare the right support before you arrive.</p>
            </div>
          </div>

          <form id="appointmentForm" class="form-card">
            <label class="field">
              <span>Service Type</span>
              <select name="service" required>
                <option value="">Select an airport service</option>
                <option>Special Assistance Desk</option>
                <option>Lost and Found Consultation</option>
                <option>Airline Ticketing Support</option>
                <option>Immigration Document Help</option>
                <option>Medical Assistance Desk</option>
                <option>VIP Lounge Coordination</option>
              </select>
            </label>

            <div class="inline-form-grid">
              <label class="field">
                <span>Trip Type</span>
                <select name="tripType" required>
                  <option value="">Select trip type</option>
                  <option>Departure</option>
                  <option>Arrival</option>
                  <option>Transit</option>
                </select>
              </label>
              <label class="field">
                <span>Terminal</span>
                <select name="terminal" required>
                  <option value="">Choose a terminal</option>
                  <option>Terminal 1</option>
                  <option>Terminal 2</option>
                  <option>Terminal 3</option>
                  <option>Terminal 4</option>
                </select>
              </label>
            </div>

            <div class="inline-form-grid">
              <label class="field">
                <span>Date</span>
                <input name="date" type="date" min="${todayValue()}" required>
              </label>
              <label class="field">
                <span>Time</span>
                <input name="time" type="time" required>
              </label>
            </div>

            <div class="inline-form-grid">
              <label class="field">
                <span>Airline</span>
                <select name="airline" required>
                  <option value="">Select airline</option>
                  ${renderOptionList(AIRLINE_OPTIONS)}
                </select>
              </label>
              <label class="field">
                <span>Flight Number</span>
                <input name="flightNumber" type="text" placeholder="Example: PR 103" required>
              </label>
            </div>

            <div class="inline-form-grid">
              <label class="field">
                <span>From</span>
                <select name="departureAirport" required>
                  <option value="">Select origin airport</option>
                  ${renderOptionList(AIRPORT_OPTIONS)}
                </select>
              </label>
              <label class="field">
                <span>To</span>
                <select name="arrivalAirport" required>
                  <option value="">Select destination airport</option>
                  ${renderOptionList(AIRPORT_OPTIONS)}
                </select>
              </label>
            </div>

            <div class="inline-form-grid">
              <label class="field">
                <span>Booking Reference</span>
                <input name="bookingReference" type="text" placeholder="Optional booking code">
              </label>
              <label class="field">
                <span>Passenger</span>
                <input type="text" value="${escapeHtml(user.fullName)}" disabled>
              </label>
            </div>

            <label class="field">
              <span>Request Notes</span>
              <textarea name="notes" placeholder="Add extra details for the airport staff handling your request." required></textarea>
            </label>

            <button type="submit" class="primary-btn">Submit Flight Appointment</button>
          </form>
        </article>

        <article class="panel-card travel-guide-card">
          <div class="panel-head">
            <div>
              <h3>Flight Support Guide</h3>
              <p class="helper-text">Useful reminders before you head to the airport.</p>
            </div>
          </div>
          <div class="guide-stack">
            <div class="guide-item">
              <strong>Share your exact flight details</strong>
              <p>Include airline, flight number, and route so airport staff can coordinate assistance with the right terminal team.</p>
            </div>
            <div class="guide-item">
              <strong>Book support early</strong>
              <p>Try to reserve airport appointments at least a few hours before departure or after arrival for smoother service handling.</p>
            </div>
            <div class="guide-item">
              <strong>Watch airport notices</strong>
              <p>Check service changes, counter relocations, and terminal reminders that may affect your trip.</p>
            </div>
          </div>
          <div class="notice-list">
            ${notices}
          </div>
        </article>
      </section>

      <section class="panel-card">
        <div class="panel-head">
          <div>
            <h3>Appointment Calendar</h3>
            <p class="helper-text">View all of your booked appointments by date in a monthly calendar.</p>
          </div>
        </div>
        ${renderAppointmentCalendar(appointments, {
          emptyMessage: "No passenger appointments scheduled for this month yet."
        })}
      </section>

      <section class="panel-card">
        <div class="panel-head">
          <div>
            <h3>My Appointments</h3>
            <p class="helper-text">Track your status, assigned staff, and appointment details here.</p>
          </div>
        </div>
        <div class="appointment-list">
          ${renderPassengerAppointments(appointments)}
        </div>
      </section>
    </div>
  `;
}

function renderPassengerAppointments(appointments) {
  if (!appointments.length) {
    return `<div class="empty-state">You do not have any appointments yet. Create one using the form above.</div>`;
  }

  return appointments
    .map((appt) => {
      const assignedStaff = appt.assignedStaffId ? findUser(appt.assignedStaffId) : null;
      const canCancel = appt.status === "Pending" || appt.status === "Confirmed";

      return `
        <article class="appointment-card passenger-appointment-card">
          <div class="appointment-header">
            <div>
              <h4>${escapeHtml(appt.service)}</h4>
              <p class="soft-copy">${formatAppointmentMoment(appt.date, appt.time)}</p>
            </div>
            <span class="status-badge ${statusClass(appt.status)}">${escapeHtml(appt.status)}</span>
          </div>

          <div class="flight-banner">
            <div>
              <strong>${escapeHtml(appt.airline)} ${escapeHtml(appt.flightNumber)}</strong>
              <p class="soft-copy">${escapeHtml(appt.tripType)} flight support</p>
            </div>
            <span class="pill-inline">${escapeHtml(formatRoute(appt))}</span>
          </div>

          <div class="meta-grid flight-meta-grid">
            <div class="meta-chip">Terminal: ${escapeHtml(appt.terminal)}</div>
            <div class="meta-chip">Trip Type: ${escapeHtml(appt.tripType)}</div>
            <div class="meta-chip">Route: ${escapeHtml(formatRoute(appt))}</div>
            <div class="meta-chip">Assigned Staff: ${assignedStaff ? escapeHtml(assignedStaff.fullName) : "Not assigned yet"}</div>
          </div>

          ${appt.bookingReference ? `<div class="detail-inline">Booking Ref: ${escapeHtml(appt.bookingReference)}</div>` : ""}
          <p class="soft-copy">${escapeHtml(appt.notes)}</p>
          ${appt.staffNotes ? `<p class="soft-copy"><strong>Staff Note:</strong> ${escapeHtml(appt.staffNotes)}</p>` : ""}

          <div class="appointment-footer">
            <span class="pill-inline">Updated ${formatTimestamp(appt.updatedAt)}</span>
            ${canCancel ? `<button type="button" class="danger-btn" data-cancel-appointment="${appt.id}">Cancel Request</button>` : ""}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderPassengerNextFlight(appointment) {
  return `
    <div class="next-flight-card">
      <div class="flight-banner">
        <div>
          <strong>${escapeHtml(appointment.airline)} ${escapeHtml(appointment.flightNumber)}</strong>
          <p class="soft-copy">${escapeHtml(appointment.tripType)} support request</p>
        </div>
        <span class="status-badge ${statusClass(appointment.status)}">${escapeHtml(appointment.status)}</span>
      </div>
      <div class="meta-grid flight-meta-grid">
        <div class="meta-chip">Route: ${escapeHtml(formatRoute(appointment))}</div>
        <div class="meta-chip">Terminal: ${escapeHtml(appointment.terminal)}</div>
        <div class="meta-chip">Service: ${escapeHtml(appointment.service)}</div>
        <div class="meta-chip">Schedule: ${escapeHtml(formatAppointmentMoment(appointment.date, appointment.time))}</div>
      </div>
      ${appointment.bookingReference ? `<div class="detail-inline">Booking Ref: ${escapeHtml(appointment.bookingReference)}</div>` : ""}
    </div>
  `;
}

function renderStaffPortal(user) {
  const appointments = [...state.db.appointments].sort(sortAppointments);
  const queueSize = appointments.filter((appt) => appt.status === "Pending").length;
  const assignedToMe = appointments.filter((appt) => appt.assignedStaffId === user.id).length;
  const todayAppointments = appointments.filter((appt) => appt.date === todayValue()).length;
  const inProgress = appointments.filter((appt) => appt.status === "In Progress").length;

  return `
    <div class="content-grid">
      <section class="metrics-grid">
        <article class="stat-card">
          <span>Pending Queue</span>
          <strong>${queueSize}</strong>
        </article>
        <article class="stat-card">
          <span>Assigned to Me</span>
          <strong>${assignedToMe}</strong>
        </article>
        <article class="stat-card">
          <span>Today's Appointments</span>
          <strong>${todayAppointments}</strong>
        </article>
        <article class="stat-card">
          <span>In Progress</span>
          <strong>${inProgress}</strong>
        </article>
      </section>

      <section class="panel-card">
        <div class="panel-head">
          <div>
            <h3>Appointment Calendar</h3>
            <p class="helper-text">See all airport appointments by day and monitor the active schedule.</p>
          </div>
        </div>
        ${renderAppointmentCalendar(appointments, {
          emptyMessage: "No airport appointments are scheduled for this month yet.",
          showPassenger: true
        })}
      </section>

      <section class="two-col">
        <article class="panel-card">
          <div class="panel-head">
            <div>
              <h3>Service Queue</h3>
              <p class="helper-text">Staff can claim requests, update status, and leave service notes.</p>
            </div>
          </div>
          <div class="appointment-list">
            ${renderStaffAppointments(appointments, user)}
          </div>
        </article>

        <article class="table-card">
          <div class="panel-head">
            <div>
              <h3>Queue Snapshot</h3>
              <p class="helper-text">A quick operations view of today’s passenger demand.</p>
            </div>
          </div>
          ${renderQueueTable(appointments)}
        </article>
      </section>
    </div>
  `;
}

function renderStaffAppointments(appointments, user) {
  if (!appointments.length) {
    return `<div class="empty-state">There are no appointments in the system yet.</div>`;
  }

  return appointments
    .map((appt) => {
      const passenger = findUser(appt.userId);
      const assignedStaff = appt.assignedStaffId ? findUser(appt.assignedStaffId) : null;
      const actionLabel = assignedStaff ? `Assigned to ${escapeHtml(assignedStaff.fullName)}` : "Unassigned";
      const canClaim = !appt.assignedStaffId || appt.assignedStaffId === user.id;

      return `
        <article class="appointment-card">
          <div class="appointment-header">
            <div>
              <h4>${escapeHtml(appt.service)}</h4>
              <p class="soft-copy">${escapeHtml(passenger ? passenger.fullName : appt.passengerName)} | ${formatAppointmentMoment(appt.date, appt.time)}</p>
            </div>
            <span class="status-badge ${statusClass(appt.status)}">${escapeHtml(appt.status)}</span>
          </div>

          <div class="meta-grid flight-meta-grid">
            <div class="meta-chip">Terminal: ${escapeHtml(appt.terminal)}</div>
            <div class="meta-chip">Flight: ${escapeHtml(appt.airline)} ${escapeHtml(appt.flightNumber)}</div>
            <div class="meta-chip">Route: ${escapeHtml(formatRoute(appt))}</div>
            <div class="meta-chip">${actionLabel}</div>
          </div>

          ${appt.bookingReference ? `<div class="detail-inline">Booking Ref: ${escapeHtml(appt.bookingReference)}</div>` : ""}
          <p class="soft-copy">${escapeHtml(appt.notes)}</p>

          <form class="staff-update-form form-card compact" data-appointment-id="${appt.id}">
            <div class="inline-form-grid">
              <label class="field">
                <span>Status</span>
                <select name="status" ${canClaim ? "" : "disabled"}>
                  ${renderStatusOptions(appt.status)}
                </select>
              </label>
              <label class="field">
                <span>Assigned Staff</span>
                <input type="text" value="${assignedStaff ? escapeHtml(assignedStaff.fullName) : "Not assigned"}" disabled>
              </label>
            </div>

            <label class="field">
              <span>Staff Notes</span>
              <textarea name="staffNotes" placeholder="Leave an update for the passenger and the operations team." ${canClaim ? "" : "disabled"}>${escapeHtml(appt.staffNotes || "")}</textarea>
            </label>

            <div class="split-actions">
              ${!assignedStaff ? `<button type="button" class="ghost-btn" data-assign-appointment="${appt.id}">Assign to Me</button>` : ""}
              ${canClaim ? `<button type="submit" class="primary-btn">Save Update</button>` : `<span class="pill-inline">Another staff member is handling this request.</span>`}
              <button type="button" class="danger-btn" data-delete-appointment="${appt.id}">Delete Appointment</button>
            </div>
          </form>
        </article>
      `;
    })
    .join("");
}

function renderQueueTable(appointments) {
  const rows = appointments.slice(0, 8);
  if (!rows.length) {
    return `<div class="empty-state">Queue details will appear here once appointments are created.</div>`;
  }

  return `
    <table>
      <thead>
        <tr>
          <th>Passenger</th>
          <th>Service</th>
          <th>Time</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map((appt) => {
            const passenger = findUser(appt.userId);
            return `
              <tr>
                <td>${escapeHtml(passenger ? passenger.fullName : appt.passengerName)}</td>
                <td>${escapeHtml(appt.service)}<br><span class="table-subtext">${escapeHtml(appt.flightNumber)}</span></td>
                <td>${formatShortDate(appt.date)} ${appt.time}</td>
                <td><span class="pill-inline">${escapeHtml(appt.status)}</span></td>
              </tr>
            `;
          })
          .join("")}
      </tbody>
    </table>
  `;
}

function renderAdminPortal(user) {
  const userCount = state.db.users.filter((item) => item.role === "user").length;
  const staffCount = state.db.users.filter((item) => item.role === "staff").length;
  const adminCount = state.db.users.filter((item) => item.role === "admin").length;
  const activeAppointments = state.db.appointments.filter((item) => item.status !== "Cancelled" && item.status !== "Completed").length;
  const selectedAccount = getSelectedAccount();
  const isEditingAccount = Boolean(selectedAccount);

  return `
    <div class="content-grid">
      <section class="metrics-grid">
        <article class="stat-card">
          <span>Passengers</span>
          <strong>${userCount}</strong>
        </article>
        <article class="stat-card">
          <span>Staff Accounts</span>
          <strong>${staffCount}</strong>
        </article>
        <article class="stat-card">
          <span>Admins</span>
          <strong>${adminCount}</strong>
        </article>
        <article class="stat-card">
          <span>Active Appointments</span>
          <strong>${activeAppointments}</strong>
        </article>
      </section>

      <section class="three-col">
        <article class="panel-card">
          <div class="panel-head">
            <div>
              <h3>${isEditingAccount ? "Edit Account Information" : "Create an Account"}</h3>
              <p class="helper-text">
                ${isEditingAccount
                  ? "Update personal information for the selected passenger, staff member, or admin."
                  : "Admins can register new passengers, staff members, or additional admins."}
              </p>
            </div>
          </div>

          <form id="createAccountForm" class="form-card compact">
            <label class="field">
              <span>Full name</span>
              <input name="fullName" type="text" placeholder="Enter full name" value="${selectedAccount ? escapeHtml(selectedAccount.fullName) : ""}" required>
            </label>
            <label class="field">
              <span>Username</span>
              <input name="username" type="text" placeholder="Create username" value="${selectedAccount ? escapeHtml(selectedAccount.username) : ""}" required>
            </label>
            <label class="field">
              <span>Email</span>
              <input name="email" type="email" placeholder="Enter email" value="${selectedAccount ? escapeHtml(selectedAccount.email) : ""}" required>
            </label>
            <div class="inline-form-grid">
              <label class="field">
                <span>Password</span>
                <input name="password" type="password" placeholder="Create password" value="${selectedAccount ? escapeHtml(selectedAccount.password) : ""}" required>
              </label>
              <label class="field">
                <span>Role</span>
                <select name="role" required>
                  <option value="user" ${selectedAccount && selectedAccount.role === "user" ? "selected" : ""}>Passenger</option>
                  <option value="staff" ${selectedAccount && selectedAccount.role === "staff" ? "selected" : ""}>Staff</option>
                  <option value="admin" ${selectedAccount && selectedAccount.role === "admin" ? "selected" : ""}>Admin</option>
                </select>
              </label>
            </div>
            <div class="split-actions">
              <button type="submit" class="primary-btn">${isEditingAccount ? "Save Changes" : "Create Account"}</button>
              ${isEditingAccount ? `<button type="button" class="ghost-btn" data-cancel-account-edit="true">Cancel Edit</button>` : ""}
            </div>
          </form>
        </article>

        <article class="panel-card">
          <div class="panel-head">
            <div>
              <h3>Publish Airport Notice</h3>
              <p class="helper-text">Broadcast service changes or reminders to all portal users.</p>
            </div>
          </div>

          <form id="announcementForm" class="form-card compact">
            <label class="field">
              <span>Notice title</span>
              <input name="title" type="text" placeholder="Enter a short notice title" required>
            </label>
            <label class="field">
              <span>Notice message</span>
              <textarea name="message" placeholder="Write the announcement here." required></textarea>
            </label>
            <button type="submit" class="secondary-btn">Publish Notice</button>
          </form>
        </article>

        <article class="timeline-card">
          <div class="panel-head">
            <div>
              <h3>Latest Notices</h3>
              <p class="helper-text">Admins can remove outdated service announcements.</p>
            </div>
          </div>
          <div class="notice-list">
            ${renderAdminNotices()}
          </div>
        </article>
      </section>

      <section class="panel-card">
        <div class="panel-head">
          <div>
            <h3>System Appointment Calendar</h3>
            <p class="helper-text">Review all appointments across the platform in one monthly view.</p>
          </div>
        </div>
        ${renderAppointmentCalendar(state.db.appointments, {
          emptyMessage: "No appointments are scheduled for this month yet.",
          showPassenger: true
        })}
      </section>

      <section class="two-col">
        <article class="table-card">
          <div class="panel-head">
            <div>
              <h3>Account Directory</h3>
              <p class="helper-text">A system-wide list of registered passengers, staff, and admins.</p>
            </div>
          </div>
          <div class="account-list">
            ${renderAccounts()}
          </div>
        </article>

        <article class="table-card">
          <div class="panel-head">
            <div>
              <h3>Appointment Overview</h3>
              <p class="helper-text">Admins can monitor the latest appointment activity across terminals.</p>
            </div>
          </div>
          ${renderAdminAppointmentTable()}
        </article>
      </section>
    </div>
  `;
}

function renderAdminNotices() {
  const notices = [...state.db.announcements].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (!notices.length) {
    return `<div class="empty-state">No announcements have been published yet.</div>`;
  }

  return notices
    .slice(0, 5)
    .map(
      (notice) => `
        <div class="notice-item">
          <strong>${escapeHtml(notice.title)}</strong>
          <p>${escapeHtml(notice.message)}</p>
          <div class="appointment-footer">
            <span class="notice-meta">${formatTimestamp(notice.createdAt)}</span>
            <button type="button" class="danger-btn" data-delete-notice="${notice.id}">Delete</button>
          </div>
        </div>
      `
    )
    .join("");
}

function renderAccounts() {
  return [...state.db.users]
    .sort((a, b) => a.role.localeCompare(b.role) || a.fullName.localeCompare(b.fullName))
    .map(
      (account) => `
        <div class="account-card">
          <div class="list-row">
            <strong>${escapeHtml(account.fullName)}</strong>
            <span class="role-badge role-${account.role}">${labelForRole(account.role)}</span>
          </div>
          <p>${escapeHtml(account.username)} | ${escapeHtml(account.email)}</p>
          <div class="account-actions">
            <button type="button" class="small-btn" data-edit-account="${account.id}">Edit Info</button>
          </div>
        </div>
      `
    )
    .join("");
}

function renderAdminAppointmentTable() {
  if (!state.db.appointments.length) {
    return `<div class="empty-state">No appointment data available yet.</div>`;
  }

  const rows = [...state.db.appointments]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 8);

  return `
    <table>
      <thead>
        <tr>
          <th>Passenger</th>
          <th>Terminal</th>
          <th>Service</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        ${rows
          .map((appt) => `
            <tr>
              <td>${escapeHtml(appt.passengerName)}</td>
              <td>${escapeHtml(appt.terminal)}</td>
              <td>${escapeHtml(appt.service)}<br><span class="table-subtext">${escapeHtml(appt.airline)} ${escapeHtml(appt.flightNumber)}</span></td>
              <td><span class="pill-inline">${escapeHtml(appt.status)}</span></td>
              <td><button type="button" class="danger-btn table-action-btn" data-delete-appointment="${appt.id}">Delete</button></td>
            </tr>
          `)
          .join("")}
      </tbody>
    </table>
  `;
}

function renderAppointmentCalendar(appointments, options = {}) {
  const baseDate = getCalendarMonthDate();
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);
  const days = [];

  for (let index = 0; index < 42; index += 1) {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + index);
    days.push(day);
  }

  const hasVisibleAppointments = appointments.some((appt) => {
    const appointmentDate = new Date(`${appt.date}T00:00:00`);
    return appointmentDate.getFullYear() === year && appointmentDate.getMonth() === month;
  });

  const daysMarkup = days
    .map((day) => {
      const dayKey = formatDateInput(day);
      const dayAppointments = appointments
        .filter((appt) => appt.date === dayKey)
        .sort(sortAppointments);
      const isOutsideMonth = day.getMonth() !== month;
      const isToday = dayKey === todayValue();

      return `
        <article class="calendar-day ${isOutsideMonth ? "outside-month" : ""} ${isToday ? "today-cell" : ""}">
          <div class="calendar-day-head">
            <span class="calendar-day-number">${day.getDate()}</span>
            ${isToday ? `<span class="calendar-today-pill">Today</span>` : ""}
          </div>
          <div class="calendar-day-body">
            ${dayAppointments.length
              ? renderCalendarDayAppointments(dayAppointments, options)
              : `<p class="calendar-empty">${isOutsideMonth ? "" : "No appointments"}</p>`}
          </div>
        </article>
      `;
    })
    .join("");

  return `
    <div class="calendar-shell">
      <div class="calendar-toolbar">
        <div>
          <h4 class="calendar-title">${formatMonthYear(baseDate)}</h4>
          <p class="helper-text">Use the arrows to move between months.</p>
        </div>
        <div class="calendar-actions">
          <button type="button" class="ghost-btn calendar-nav-btn" data-calendar-nav="prev">Previous</button>
          <button type="button" class="ghost-btn calendar-nav-btn" data-calendar-nav="next">Next</button>
        </div>
      </div>
      <div class="calendar-scroll">
        <div class="calendar-weekdays">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>
        <div class="calendar-grid">
          ${daysMarkup}
        </div>
      </div>
      ${hasVisibleAppointments ? "" : `<div class="empty-state">${escapeHtml(options.emptyMessage || "No appointments available yet.")}</div>`}
    </div>
  `;
}

function renderCalendarDayAppointments(appointments, options = {}) {
  return appointments
    .map((appt) => {
      const passenger = options.showPassenger ? escapeHtml(appt.passengerName) : "";
      const flightLabel = appt.flightNumber ? ` (${escapeHtml(appt.flightNumber)})` : "";
      const label = options.showPassenger
        ? `${passenger} - ${escapeHtml(appt.service)}${flightLabel}`
        : `${escapeHtml(appt.service)}${flightLabel}`;

      return `
        <div class="calendar-item ${statusClass(appt.status)}">
          <strong>${formatTime(appt.time)}</strong>
          <span>${label}</span>
        </div>
      `;
    })
    .join("");
}

function handleLogin(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const identifier = String(formData.get("identifier")).trim().toLowerCase();
  const password = String(formData.get("password"));
  const role = String(formData.get("role"));

  const user = state.db.users.find((item) => {
    const matchesIdentifier =
      item.username.toLowerCase() === identifier || item.email.toLowerCase() === identifier;
    return matchesIdentifier && item.password === password && item.role === role;
  });

  if (!user) {
    showToast("Login failed. Check your account, password, and selected portal.");
    return;
  }

  state.session = { userId: user.id };
  saveSession();
  event.target.reset();
  redirectToRolePage(user.role);
}

function handleRegister(event) {
  event.preventDefault();
  const formData = new FormData(event.target);

  const fullName = String(formData.get("fullName")).trim();
  const username = String(formData.get("username")).trim();
  const email = String(formData.get("email")).trim().toLowerCase();
  const password = String(formData.get("password"));

  if (!fullName || !username || !email || !password) {
    showToast("Please complete all registration fields.");
    return;
  }

  const accountExists = state.db.users.some(
    (user) => user.username.toLowerCase() === username.toLowerCase() || user.email.toLowerCase() === email
  );

  if (accountExists) {
    showToast("That username or email is already being used.");
    return;
  }

  state.db.users.push({
    id: createId("user"),
    fullName,
    username,
    email,
    password,
    role: "user"
  });

  saveDatabase();
  event.target.reset();

  document.getElementById("loginIdentifier").value = username;
  document.getElementById("loginPassword").value = password;
  document.getElementById("loginRole").value = "user";

  showToast("Passenger account created. You can log in now.");
}

function createAppointment(formData) {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== "user") {
    return;
  }

  const appointment = {
    id: createId("appt"),
    userId: currentUser.id,
    passengerName: currentUser.fullName,
    service: String(formData.get("service")).trim(),
    tripType: String(formData.get("tripType")).trim(),
    airline: String(formData.get("airline")).trim(),
    flightNumber: String(formData.get("flightNumber")).trim().toUpperCase(),
    departureAirport: String(formData.get("departureAirport")).trim(),
    arrivalAirport: String(formData.get("arrivalAirport")).trim(),
    bookingReference: String(formData.get("bookingReference")).trim().toUpperCase(),
    terminal: String(formData.get("terminal")).trim(),
    date: String(formData.get("date")).trim(),
    time: String(formData.get("time")).trim(),
    notes: String(formData.get("notes")).trim(),
    staffNotes: "",
    status: "Pending",
    assignedStaffId: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (
    !appointment.service ||
    !appointment.tripType ||
    !appointment.airline ||
    !appointment.flightNumber ||
    !appointment.departureAirport ||
    !appointment.arrivalAirport ||
    !appointment.terminal ||
    !appointment.date ||
    !appointment.time ||
    !appointment.notes
  ) {
    showToast("Please complete the appointment form.");
    return;
  }

  state.db.appointments.unshift(appointment);
  saveDatabase();
  renderApp();
  showToast("Appointment request submitted successfully.");
}

function cancelAppointment(appointmentId) {
  const currentUser = getCurrentUser();
  const appointment = state.db.appointments.find((item) => item.id === appointmentId);

  if (!currentUser || !appointment || appointment.userId !== currentUser.id) {
    showToast("You cannot cancel that appointment.");
    return;
  }

  appointment.status = "Cancelled";
  appointment.updatedAt = new Date().toISOString();
  saveDatabase();
  renderApp();
  showToast("Appointment cancelled.");
}

function assignAppointmentToCurrentStaff(appointmentId) {
  const currentUser = getCurrentUser();
  const appointment = state.db.appointments.find((item) => item.id === appointmentId);

  if (!currentUser || currentUser.role !== "staff" || !appointment) {
    return;
  }

  appointment.assignedStaffId = currentUser.id;
  appointment.updatedAt = new Date().toISOString();
  saveDatabase();
  renderApp();
  showToast("Appointment assigned to your queue.");
}

function updateAppointmentByStaff(form) {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== "staff") {
    return;
  }

  const appointmentId = form.dataset.appointmentId;
  const appointment = state.db.appointments.find((item) => item.id === appointmentId);
  if (!appointment) {
    return;
  }

  if (appointment.assignedStaffId && appointment.assignedStaffId !== currentUser.id) {
    showToast("This appointment is currently assigned to another staff member.");
    return;
  }

  const formData = new FormData(form);
  appointment.assignedStaffId = currentUser.id;
  appointment.status = String(formData.get("status"));
  appointment.staffNotes = String(formData.get("staffNotes")).trim();
  appointment.updatedAt = new Date().toISOString();
  saveDatabase();
  renderApp();
  showToast("Appointment updated.");
}

function createAccount(formData) {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    return;
  }

  const fullName = String(formData.get("fullName")).trim();
  const username = String(formData.get("username")).trim();
  const email = String(formData.get("email")).trim().toLowerCase();
  const password = String(formData.get("password"));
  const role = String(formData.get("role"));
  const selectedAccount = getSelectedAccount();

  const accountExists = state.db.users.some((user) => {
    if (selectedAccount && user.id === selectedAccount.id) {
      return false;
    }
    return user.username.toLowerCase() === username.toLowerCase() || user.email.toLowerCase() === email;
  });

  if (accountExists) {
    showToast("That username or email already exists.");
    return;
  }

  if (selectedAccount) {
    selectedAccount.fullName = fullName;
    selectedAccount.username = username;
    selectedAccount.email = email;
    selectedAccount.password = password;
    selectedAccount.role = role;
    updateAppointmentPassengerName(selectedAccount.id, fullName);
    state.selectedAccountId = null;
    saveDatabase();
    renderApp();
    showToast("Account information updated.");
    return;
  }

  state.db.users.push({
    id: createId(role),
    fullName,
    username,
    email,
    password,
    role
  });

  saveDatabase();
  renderApp();
  showToast(`${labelForRole(role)} account created.`);
}

function createAnnouncement(formData) {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    return;
  }

  const title = String(formData.get("title")).trim();
  const message = String(formData.get("message")).trim();

  if (!title || !message) {
    showToast("Please provide a notice title and message.");
    return;
  }

  state.db.announcements.unshift({
    id: createId("notice"),
    title,
    message,
    createdBy: currentUser.id,
    createdAt: new Date().toISOString()
  });

  saveDatabase();
  renderApp();
  showToast("Airport notice published.");
}

function deleteAnnouncement(noticeId) {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    return;
  }

  state.db.announcements = state.db.announcements.filter((notice) => notice.id !== noticeId);
  saveDatabase();
  renderApp();
  showToast("Notice deleted.");
}

function deleteAppointment(appointmentId) {
  const currentUser = getCurrentUser();
  if (!currentUser || (currentUser.role !== "staff" && currentUser.role !== "admin")) {
    return;
  }

  const appointment = state.db.appointments.find((item) => item.id === appointmentId);
  if (!appointment) {
    showToast("Appointment not found.");
    return;
  }

  state.db.appointments = state.db.appointments.filter((item) => item.id !== appointmentId);
  saveDatabase();
  renderApp();
  showToast("Appointment deleted.");
}

async function handleProtectedReset() {
  const enteredPassword = window.prompt("Enter the reset password to restore the default system data.");
  if (enteredPassword === null) {
    return;
  }

  const isValid = await verifyResetPassword(enteredPassword.trim());
  if (!isValid) {
    showToast("Reset password is incorrect.");
    return;
  }

  resetSystemData();
}

function resetSystemData() {
  const seededRaw = seedDatabase();
  state.db = {
    ...seededRaw,
    appointments: seededRaw.appointments.map(normalizeAppointment)
  };
  state.session = null;
  state.selectedAccountId = null;
  state.calendarMonth = getMonthKey(new Date());
  saveDatabase();
  saveSession();
  renderApp();
  showToast("System data reset to the default accounts.");
}

function logout() {
  state.session = null;
  saveSession();
  redirectToPage("index.html");
}

function normalizeAppointment(appointment) {
  return {
    ...appointment,
    tripType: appointment.tripType || "Departure",
    airline: appointment.airline || "TBD Airline",
    flightNumber: appointment.flightNumber || "TBD",
    departureAirport: appointment.departureAirport || "MNL",
    arrivalAirport: appointment.arrivalAirport || "TBD",
    bookingReference: appointment.bookingReference || ""
  };
}

function getCurrentUser() {
  if (!state.session) {
    return null;
  }
  return state.db.users.find((item) => item.id === state.session.userId) || null;
}

function redirectToRolePage(role) {
  redirectToPage(pageForRole(role));
}

function pageForRole(role) {
  if (role === "user") {
    return "passenger.html";
  }
  if (role === "staff") {
    return "staff.html";
  }
  return "admin.html";
}

function redirectToPage(page) {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  if (currentPage === page) {
    return;
  }
  window.location.href = page;
}

function getSelectedAccount() {
  if (!state.selectedAccountId) {
    return null;
  }
  return state.db.users.find((item) => item.id === state.selectedAccountId) || null;
}

function startEditingAccount(accountId) {
  const currentUser = getCurrentUser();
  if (!currentUser || currentUser.role !== "admin") {
    return;
  }

  state.selectedAccountId = accountId;
  renderApp();
}

function stopEditingAccount() {
  state.selectedAccountId = null;
  renderApp();
}

function updateAppointmentPassengerName(userId, fullName) {
  state.db.appointments.forEach((appointment) => {
    if (appointment.userId === userId) {
      appointment.passengerName = fullName;
      appointment.updatedAt = new Date().toISOString();
    }
  });
}

function getAppointmentsForUser(userId) {
  return [...state.db.appointments]
    .filter((item) => item.userId === userId)
    .sort(sortAppointments);
}

function getLatestAnnouncements() {
  const items = [...state.db.announcements]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  if (!items.length) {
    return `<div class="empty-state">No notices at the moment.</div>`;
  }

  return items
    .map(
      (item) => `
        <div class="notice-item">
          <strong>${escapeHtml(item.title)}</strong>
          <p>${escapeHtml(item.message)}</p>
          <span class="notice-meta">${formatTimestamp(item.createdAt)}</span>
        </div>
      `
    )
    .join("");
}

function applySavedTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  document.body.classList.toggle("dark-mode", savedTheme === "dark");
  updateThemeToggleLabel(savedTheme);
}

function toggleTheme() {
  const nextTheme = document.body.classList.contains("dark-mode") ? "light" : "dark";
  document.body.classList.toggle("dark-mode", nextTheme === "dark");
  localStorage.setItem(THEME_KEY, nextTheme);
  updateThemeToggleLabel(nextTheme);
}

function updateThemeToggleLabel(theme) {
  themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
}

async function verifyResetPassword(password) {
  if (!password) {
    return false;
  }

  if (!window.crypto || !window.crypto.subtle) {
    return false;
  }

  const encoded = new TextEncoder().encode(password);
  const digest = await window.crypto.subtle.digest("SHA-256", encoded);
  const hash = Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return hash === RESET_PASSWORD_HASH;
}

function renderOptionList(options) {
  return options
    .map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`)
    .join("");
}

function fillDemoCredentials(role) {
  const account = demoAccounts[role];
  document.getElementById("loginIdentifier").value = account.identifier;
  document.getElementById("loginPassword").value = account.password;
  document.getElementById("loginRole").value = account.role;
  showToast(`${labelForRole(role)} demo credentials loaded.`);
}

function changeCalendarMonth(direction) {
  const currentMonth = getCalendarMonthDate();
  const nextMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + (direction === "next" ? 1 : -1), 1);
  state.calendarMonth = getMonthKey(nextMonth);
  renderApp();
}

function renderStatusOptions(selectedStatus) {
  const statuses = ["Pending", "Confirmed", "In Progress", "Completed", "Cancelled"];
  return statuses
    .map((status) => `<option value="${status}" ${status === selectedStatus ? "selected" : ""}>${status}</option>`)
    .join("");
}

function findUser(userId) {
  return state.db.users.find((item) => item.id === userId) || null;
}

function labelForRole(role) {
  return role === "user" ? "Passenger" : role === "staff" ? "Staff" : "Admin";
}

function titleForRole(role) {
  if (role === "user") {
    return "Passenger Service Portal";
  }
  if (role === "staff") {
    return "Airport Staff Operations";
  }
  return "System Administration";
}

function statusClass(status) {
  return `status-${status.toLowerCase().replace(/\s+/g, "")}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("visible");
  }, 2600);
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
}

function todayValue() {
  return formatDateInput(new Date());
}

function getCalendarMonthDate() {
  const [year, month] = (state.calendarMonth || getMonthKey(new Date())).split("-").map(Number);
  return new Date(year, month - 1, 1);
}

function getMonthKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function getRelativeDate(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return formatDateInput(date);
}

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatAppointmentMoment(date, time) {
  return `${formatShortDate(date)} at ${formatTime(time)}`;
}

function formatRoute(appointment) {
  return `${appointment.departureAirport} to ${appointment.arrivalAirport}`;
}

function formatShortDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function formatMonthYear(date) {
  return date.toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric"
  });
}

function formatTime(time) {
  const [hours = "0", minutes = "0"] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return date.toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit"
  });
}

function formatTimestamp(value) {
  return new Date(value).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function sortAppointments(a, b) {
  return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
