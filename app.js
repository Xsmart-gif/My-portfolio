/**
 * Palm Merit Global - Multi-Page Application Engine
 * Manages user authentication, wallet operations, plan subscriptions, and dashboard panels.
 */

// Initialize Simulated Database
if (!localStorage.getItem("pmg_users")) {
  localStorage.setItem("pmg_users", JSON.stringify([]));
}

// Active Plans Catalog
const PLANS_CATALOG = {
  CREST: {
    name: "CREST",
    icon: "👑",
    desc: "A premium weekly contribution plan for individuals aiming at capital expansion and large-scale cooperative funding.",
    weekly: 10000,
    penalty: 500
  },
  SILVER: {
    name: "SILVER",
    icon: "🥈",
    desc: "Our standard contribution plan tailored for intermediate savers looking for secure financial buffer building.",
    weekly: 5000,
    penalty: 250
  },
  GOLDEN_BASKET: {
    name: "GOLDEN BASKET",
    icon: "🧺",
    desc: "Specifically structured for food security. Weekly savings are accumulated and returned as food staples and household supplies.",
    weekly: 3000,
    penalty: 150
  },
  ISUSU: {
    name: "ISUSU",
    icon: "🔄",
    desc: "A flexible daily savings contribution designed for traders and small business owners who prefer quick daily deposits.",
    weekly: 1000, // Daily amount
    penalty: 50
  }
};

// Global App State
const state = {
  activeUser: null
};

// Helper: Format Currency
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0
  }).format(amount);
}

// Helper: Get Mock Database Users
function getUsers() {
  return JSON.parse(localStorage.getItem("pmg_users"));
}

// Helper: Save Mock Database Users
function saveUsers(users) {
  localStorage.setItem("pmg_users", JSON.stringify(users));
}

// Helper: Sync current user from database
function syncActiveUser() {
  const sessionData = sessionStorage.getItem("pmg_session");
  if (sessionData) {
    state.activeUser = JSON.parse(sessionData);
    const users = getUsers();
    const updatedUser = users.find(u => u.email === state.activeUser.email);
    if (updatedUser) {
      state.activeUser = updatedUser;
      sessionStorage.setItem("pmg_session", JSON.stringify(updatedUser));
    }
  }
}

// Sync active session on load
syncActiveUser();

// Start Initialization
window.addEventListener("DOMContentLoaded", () => {
  syncActiveUser();
  updateNavbarUI();
  setupGlobalEvents();
  
  // Page specific initializer
  const path = window.location.pathname.toLowerCase();
  
  if (path.endsWith("login.html")) {
    initLogin();
  } else if (path.endsWith("register.html")) {
    initRegister();
  } else if (path.endsWith("dashboard.html")) {
    initDashboard();
  }
});

// Setup global header navigation triggers
function setupGlobalEvents() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const navMenu = document.getElementById("nav-menu");
  
  if (menuBtn && navMenu) {
    menuBtn.addEventListener("click", () => {
      menuBtn.classList.toggle("active");
      navMenu.classList.toggle("active");
    });
  }

  // Logout button trigger
  const btnLogout = document.getElementById("btn-logout");
  if (btnLogout) {
    btnLogout.addEventListener("click", () => {
      logoutUser();
    });
  }
}

// Navbar UI sync across landing pages
function updateNavbarUI() {
  const guestButtons = document.getElementById("guest-buttons");
  const authButtons = document.getElementById("auth-buttons");
  
  if (state.activeUser) {
    if (guestButtons) guestButtons.style.display = "none";
    if (authButtons) authButtons.style.display = "flex";
  } else {
    if (guestButtons) guestButtons.style.display = "flex";
    if (authButtons) authButtons.style.display = "none";
  }
}

// Action: User Logout
function logoutUser() {
  state.activeUser = null;
  sessionStorage.removeItem("pmg_session");
  updateNavbarUI();
  window.location.href = "index.html";
}

/* ==========================================================================
   PAGE INITIALIZERS
   ========================================================================== */

// 1. LOGIN INITIALIZER
function initLogin() {
  if (state.activeUser) {
    window.location.href = "dashboard.html";
    return;
  }

  const pwField = document.getElementById("password-field");
  const pwToggle = document.getElementById("login-pw-toggle");
  if (pwToggle && pwField) {
    pwToggle.addEventListener("click", () => {
      const type = pwField.type === "password" ? "text" : "password";
      pwField.type = type;
      pwToggle.textContent = type === "password" ? "👁️" : "👁️‍🗨️";
    });
  }

  const form = document.getElementById("login-form");
  const alertBox = document.getElementById("login-alert");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("email-field").value.trim();
      const password = document.getElementById("password-field").value;
      
      const users = getUsers();
      const user = users.find(u => (u.email === email || u.phone === email) && u.password === password);
      
      if (user) {
        state.activeUser = user;
        sessionStorage.setItem("pmg_session", JSON.stringify(user));
        window.location.href = "dashboard.html";
      } else {
        alertBox.textContent = "Invalid credentials. Please verify your phone/email and password.";
        alertBox.style.display = "block";
      }
    });
  }
}

// 2. REGISTER INITIALIZER
function initRegister() {
  if (state.activeUser) {
    window.location.href = "dashboard.html";
    return;
  }

  const container = document.getElementById("register-mount-point");
  if (!container) return;

  let step = 1;
  const formData = {
    surname: "",
    firstName: "",
    middleName: "",
    dob: "",
    phone: "",
    address: "",
    nearestBusStop: "",
    nokName: "",
    nokRelationship: "",
    nokPhone: "",
    email: "",
    password: "",
    confirmPassword: "",
    referredByCode: ""
  };

  function updateFormContent() {
    let content = "";
    if (step === 1) {
      content = `
        <div class="form-section fade-in">
          <h3 style="margin-bottom: 15px; color: var(--color-primary-dark);">Personal Information</h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Surname *</label>
              <input type="text" id="reg-surname" value="${formData.surname}" placeholder="Adebayo" required />
            </div>
            <div class="form-group">
              <label>First Name *</label>
              <input type="text" id="reg-firstName" value="${formData.firstName}" placeholder="John" required />
            </div>
            <div class="form-group">
              <label>Middle Name</label>
              <input type="text" id="reg-middleName" value="${formData.middleName}" placeholder="Optional" />
            </div>
            <div class="form-group">
              <label>Date of Birth *</label>
              <input type="date" id="reg-dob" value="${formData.dob}" required />
            </div>
            <div class="form-group full-width">
              <label>Phone Number *</label>
              <input type="tel" id="reg-phone" value="${formData.phone}" placeholder="08012345678" required />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-block mt-4" style="margin-top: 20px;">Next: Address Details</button>
        </div>
      `;
    } else if (step === 2) {
      content = `
        <div class="form-section fade-in">
          <h3 style="margin-bottom: 15px; color: var(--color-primary-dark);">Address & Next of Kin</h3>
          <div class="form-group full-width" style="margin-bottom: 15px;">
            <label>Residential Address *</label>
            <textarea id="reg-address" rows="2" placeholder="Full residential street address" required>${formData.address}</textarea>
          </div>
          <div class="form-group full-width" style="margin-bottom: 15px;">
            <label>Nearest Bus Stop *</label>
            <input type="text" id="reg-busstop" value="${formData.nearestBusStop}" placeholder="e.g. Ojota Bus Stop" required />
          </div>
          
          <h4 style="margin: 15px 0 10px; color: var(--color-primary-dark);">Next of Kin Details</h4>
          <div class="form-grid">
            <div class="form-group">
              <label>NOK Full Name *</label>
              <input type="text" id="reg-nokname" value="${formData.nokName}" placeholder="e.g. Adebayo Blessing" required />
            </div>
            <div class="form-group">
              <label>Relationship *</label>
              <input type="text" id="reg-nokrel" value="${formData.nokRelationship}" placeholder="e.g. Spouse" required />
            </div>
            <div class="form-group full-width">
              <label>NOK Phone Number *</label>
              <input type="tel" id="reg-nokphone" value="${formData.nokPhone}" placeholder="08087654321" required />
            </div>
          </div>
          <div class="form-actions" style="margin-top: 20px;">
            <button type="button" class="btn btn-outline" id="btn-back-step">Back</button>
            <button type="submit" class="btn btn-primary">Next: Account Security</button>
          </div>
        </div>
      `;
    } else if (step === 3) {
      content = `
        <div class="form-section fade-in">
          <h3 style="margin-bottom: 15px; color: var(--color-primary-dark);">Account Security</h3>
          <div class="form-group full-width" style="margin-bottom: 15px;">
            <label>Email Address (Optional)</label>
            <input type="email" id="reg-email" value="${formData.email}" placeholder="name@example.com" />
          </div>
          <div class="form-group full-width" style="margin-bottom: 15px;">
            <label>Password *</label>
            <input type="password" id="reg-password" placeholder="At least 6 characters" required />
          </div>
          <div class="form-group full-width" style="margin-bottom: 15px;">
            <label>Confirm Password *</label>
            <input type="password" id="reg-confirm" placeholder="Repeat password" required />
          </div>
          <div class="form-group full-width" style="margin-bottom: 15px;">
            <label>Referral Code (Optional)</label>
            <input type="text" id="reg-refcode" value="${formData.referredByCode}" placeholder="Enter sponsor's code" />
          </div>
          
          <div class="auth-alert warning" style="margin-top: 15px;">
            <small>By clicking Complete Registration, you confirm that you have read and accepted our Terms & Conditions. Registration fees are non-refundable.</small>
          </div>
          <div class="form-actions" style="margin-top: 20px;">
            <button type="button" class="btn btn-outline" id="btn-back-step">Back</button>
            <button type="submit" class="btn btn-accent">Complete Registration</button>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="container">
        <div class="auth-card register-card fade-in">
          <div class="auth-header text-center">
            <img src="logo.png" alt="Palm Merit Logo" style="width: 90px;" onerror="this.src='https://palmmeritglobal.com/logo.png'" />
            <h2>Create Account</h2>
            <p>Join the cooperative and start your journey</p>
          </div>
          
          <div class="progress-indicator">
            <div class="progress-step ${step >= 1 ? 'active' : ''}">1</div>
            <div class="progress-line ${step >= 2 ? 'active' : ''}"></div>
            <div class="progress-step ${step >= 2 ? 'active' : ''}">2</div>
            <div class="progress-line ${step >= 3 ? 'active' : ''}"></div>
            <div class="progress-step ${step >= 3 ? 'active' : ''}">3</div>
          </div>
          
          <div class="auth-alert danger" id="reg-alert" style="display: none;"></div>
          
          <form class="auth-form" id="register-form">
            ${content}
          </form>
          
          <div class="auth-footer">
            <p>Already have an account? <a href="login.html">Sign In</a></p>
          </div>
        </div>
      </div>
    `;

    // Bind events
    const form = document.getElementById("register-form");
    const alertBox = document.getElementById("reg-alert");
    
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        saveStepData();
        
        if (step < 3) {
          step++;
          updateFormContent();
        } else {
          // Complete SignUp
          const email = formData.email.trim();
          const phone = formData.phone.trim();
          const pass = document.getElementById("reg-password").value;
          const conf = document.getElementById("reg-confirm").value;
          
          if (pass.length < 6) {
            alertBox.textContent = "Password must be at least 6 characters long.";
            alertBox.style.display = "block";
            return;
          }
          if (pass !== conf) {
            alertBox.textContent = "Passwords do not match.";
            alertBox.style.display = "block";
            return;
          }
          
          const users = getUsers();
          const exists = users.some(u => u.phone === phone || (email && u.email === email));
          if (exists) {
            alertBox.textContent = "User with this phone number or email already exists.";
            alertBox.style.display = "block";
            return;
          }
          
          const refCode = "PM" + Math.floor(1000 + Math.random() * 9000);
          
          const newUser = {
            surname: formData.surname,
            firstName: formData.firstName,
            middleName: formData.middleName,
            dob: formData.dob,
            phone: phone,
            address: formData.address,
            nearestBusStop: formData.nearestBusStop,
            nokName: formData.nokName,
            nokRelationship: formData.nokRelationship,
            nokPhone: formData.nokPhone,
            email: email,
            password: pass,
            refCode: refCode,
            referredBy: formData.referredByCode || null,
            walletBalance: 0,
            earnings: 0,
            subscribedPlans: [],
            transactions: [],
            defaults: []
          };
          
          users.push(newUser);
          saveUsers(users);
          
          state.activeUser = newUser;
          sessionStorage.setItem("pmg_session", JSON.stringify(newUser));
          window.location.href = "dashboard.html";
        }
      });
    }

    const backBtn = document.getElementById("btn-back-step");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        saveStepData();
        step--;
        updateFormContent();
      });
    }
  }

  function saveStepData() {
    if (step === 1) {
      formData.surname = document.getElementById("reg-surname").value.trim();
      formData.firstName = document.getElementById("reg-firstName").value.trim();
      formData.middleName = document.getElementById("reg-middleName").value.trim();
      formData.dob = document.getElementById("reg-dob").value;
      formData.phone = document.getElementById("reg-phone").value.trim();
    } else if (step === 2) {
      formData.address = document.getElementById("reg-address").value.trim();
      formData.nearestBusStop = document.getElementById("reg-busstop").value.trim();
      formData.nokName = document.getElementById("reg-nokname").value.trim();
      formData.nokRelationship = document.getElementById("reg-nokrel").value.trim();
      formData.nokPhone = document.getElementById("reg-nokphone").value.trim();
    } else if (step === 3) {
      formData.email = document.getElementById("reg-email").value.trim();
      formData.referredByCode = document.getElementById("reg-refcode").value.trim();
    }
  }

  updateFormContent();
}

// 3. DASHBOARD PORTAL INITIALIZER
function initDashboard() {
  if (!state.activeUser) {
    window.location.href = "login.html";
    return;
  }

  // Setup sub-router trigger
  window.addEventListener("hashchange", handleDashboardRouting);
  handleDashboardRouting();
}

// Dashboard Inner Router
function handleDashboardRouting() {
  syncActiveUser();
  const mount = document.getElementById("dashboard-mount-point");
  if (!mount) return;

  const user = state.activeUser;
  const initials = (user.firstName.charAt(0) + user.surname.charAt(0)).toUpperCase();
  
  let hash = window.location.hash.slice(1) || "overview";
  
  // Dashboard navigation shell
  mount.innerHTML = `
    <!-- Dashboard Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="logo">Palm Merit Global</div>
      </div>
      <div class="sidebar-user">
        <div class="sidebar-avatar">${initials}</div>
        <div class="sidebar-user-info">
          <div class="user-name">${user.firstName} ${user.surname}</div>
          <div class="user-role">Member Profile</div>
        </div>
      </div>
      <ul class="sidebar-menu">
        <li data-tab="overview" class="${hash === 'overview' ? 'active' : ''}">🏠 Dashboard</li>
        <li data-tab="wallet" class="${hash === 'wallet' ? 'active' : ''}">🏦 Wallet & Cards</li>
        <li data-tab="packages" class="${hash === 'packages' ? 'active' : ''}">📦 Browse Programs</li>
        <li data-tab="defaults" class="${hash === 'defaults' ? 'active' : ''}">⚠️ Defaults & Penalties</li>
        <li data-tab="referrals" class="${hash === 'referrals' ? 'active' : ''}">👥 Referral Hub</li>
        <li class="sidebar-logout" onclick="logoutUser()">🚪 Logout</li>
      </ul>
    </aside>
    
    <!-- Main content frame -->
    <main class="dashboard-main">
      <header class="dashboard-header">
        <h2 id="dashboard-tab-title">Loading...</h2>
        <div>
          <span style="font-weight: 700; color: var(--color-primary-dark); font-size: 0.9rem; background: white; padding: 6px 12px; border-radius: 20px; box-shadow: var(--shadow-sm);">
            ID: ${user.refCode}
          </span>
        </div>
      </header>
      <div id="dashboard-tab-view"></div>
    </main>
  `;

  // Hook sidebar clicks
  document.querySelectorAll(".sidebar-menu li").forEach(item => {
    item.addEventListener("click", () => {
      const tab = item.getAttribute("data-tab");
      if (tab) {
        window.location.hash = tab;
      }
    });
  });

  // Render correct sub-view
  const view = document.getElementById("dashboard-tab-view");
  const title = document.getElementById("dashboard-tab-title");
  
  if (hash === "overview") {
    title.textContent = "Overview Dashboard";
    renderOverview(view);
  } else if (hash === "wallet") {
    title.textContent = "Wallet & Contributions";
    renderWallet(view);
  } else if (hash === "packages") {
    title.textContent = "Browse Savings Programs";
    renderPackages(view);
  } else if (hash === "defaults") {
    title.textContent = "Defaults & Penalties";
    renderDefaults(view);
  } else if (hash === "referrals") {
    title.textContent = "Referrals Hub";
    renderReferrals(view);
  } else {
    // Fallback
    window.location.hash = "overview";
  }
}

/* ==========================================================================
   DASHBOARD SUB-VIEW RENDERERS
   ========================================================================== */

function renderOverview(view) {
  const user = state.activeUser;
  const totalBalance = user.walletBalance;
  const activePrograms = user.subscribedPlans.length;
  const totalDefaults = user.defaults.filter(d => !d.resolved).reduce((acc, curr) => acc + curr.amount, 0);

  let programsHtml = "";
  if (user.subscribedPlans.length === 0) {
    programsHtml = `
      <div style="text-align: center; padding: 30px; color: var(--color-text-muted);">
        <p>You haven't subscribed to any savings programs yet.</p>
        <button class="btn btn-primary btn-sm" onclick="window.location.hash='packages'" style="margin-top: 15px;">Browse Programs</button>
      </div>
    `;
  } else {
    user.subscribedPlans.forEach(plan => {
      const details = PLANS_CATALOG[plan.planName] || { icon: "📋" };
      const pct = Math.min(100, Math.floor((plan.balance / (plan.weeklyPay * 24)) * 100)) || 10;
      
      programsHtml += `
        <div class="package-progress-card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <h4>${details.icon} ${plan.planName} Plan</h4>
              <p>${plan.accountsCount} active account(s) • ${formatCurrency(plan.balance)} saved</p>
            </div>
            <span style="font-weight:700; font-size:0.9rem; color:var(--color-primary);">${pct}% Matured</span>
          </div>
          <div class="progress-bar-container">
            <div class="progress-bar-fill" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
    });
  }

  view.innerHTML = `
    <div class="welcome-card">
      <div class="welcome-avatar">👋</div>
      <div class="welcome-text">
        <h2>Welcome back, ${user.firstName}!</h2>
        <p>Your cooperative account is secure. Monitor your savings and ensure all contribution penalties are settled.</p>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card wallet">
        <span class="stat-icon">🏦</span>
        <h3>Wallet Balance</h3>
        <div class="stat-value">${formatCurrency(totalBalance)}</div>
      </div>
      <div class="stat-card balance">
        <span class="stat-icon">📈</span>
        <h3>Active Programs</h3>
        <div class="stat-value">${activePrograms}</div>
      </div>
      <div class="stat-card earning">
        <span class="stat-icon">⚠️</span>
        <h3>Total Penalties</h3>
        <div class="stat-value" style="color: ${totalDefaults > 0 ? 'var(--color-danger)' : 'var(--color-primary-dark)'};">
          ${formatCurrency(totalDefaults)}
        </div>
      </div>
    </div>

    <div class="dashboard-section">
      <h3>Active Contributions Progress</h3>
      ${programsHtml}
    </div>
  `;
}

function renderWallet(view) {
  const user = state.activeUser;
  
  let txRowsHtml = "";
  if (user.transactions.length === 0) {
    txRowsHtml = `
      <tr>
        <td colspan="4" style="text-align: center; color: var(--color-text-muted); padding: 30px;">
          No transactions registered yet.
        </td>
      </tr>
    `;
  } else {
    const sortedTx = [...user.transactions].reverse();
    sortedTx.forEach(tx => {
      const badgeClass = tx.type === "credit" ? "badge-success" : "badge-danger";
      txRowsHtml += `
        <tr>
          <td>${new Date(tx.date).toLocaleDateString()}</td>
          <td>${tx.desc}</td>
          <td><span class="badge ${badgeClass}">${tx.type}</span></td>
          <td style="font-weight: 700; color: ${tx.type === 'credit' ? 'green' : 'red'};">
            ${tx.type === 'credit' ? '+' : '-'}${formatCurrency(tx.amount)}
          </td>
        </tr>
      `;
    });
  }

  view.innerHTML = `
    <div class="virtual-account-card">
      <div class="virtual-account-info">
        <h3>🏦 Lotus Bank Virtual Allocation</h3>
        <p>This is your personalized funding bank details. Any payments sent to this account are auto-deposited to your wallet.</p>
        <div style="margin-top: 15px; font-size: 0.9rem;">
          <div><strong>Bank Name:</strong> Lotus Bank Nigeria</div>
          <div><strong>Account Number:</strong> 101${user.phone.slice(-7)}</div>
          <div><strong>Account Name:</strong> PMG - ${user.surname} ${user.firstName}</div>
        </div>
      </div>
      <div class="virtual-account-balance">
        <span class="label">Wallet Balance</span>
        <span class="amount">${formatCurrency(user.walletBalance)}</span>
      </div>
    </div>

    <div class="dashboard-section" style="max-width: 600px; margin-bottom: 30px;">
      <h3>💳 Instant Wallet Funding</h3>
      <p style="font-size: 0.85rem; color: var(--color-text-muted); margin-bottom: 15px;">
        Fund your savings wallet instantly via mock credit card authorization.
      </p>
      <form id="wallet-fund-form" style="display:flex; gap:10px;">
        <input type="number" id="fund-amount" placeholder="Enter amount (NGN)" min="500" required style="flex-grow:1; padding: 10px; border: 1px solid #ccc; border-radius:6px;" />
        <button type="submit" class="btn btn-primary">Fund Wallet</button>
      </form>
    </div>

    <div class="dashboard-section">
      <h3>📜 Wallet Transaction History</h3>
      <div class="table-responsive">
        <table class="transaction-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Type</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${txRowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Bind Funding Event
  const fundForm = document.getElementById("wallet-fund-form");
  if (fundForm) {
    fundForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const amount = parseInt(document.getElementById("fund-amount").value);
      if (amount && amount > 0) {
        const users = getUsers();
        const activeUserIdx = users.findIndex(u => u.email === user.email);
        
        if (activeUserIdx !== -1) {
          users[activeUserIdx].walletBalance += amount;
          users[activeUserIdx].transactions.push({
            id: "TX" + Math.floor(100000 + Math.random() * 900000),
            type: "credit",
            amount: amount,
            date: new Date().toISOString(),
            desc: "Lotus Bank Virtual deposit"
          });
          
          saveUsers(users);
          alert(`Successfully funded wallet with ${formatCurrency(amount)}`);
          renderWallet(view);
        }
      }
    });
  }
}

function renderPackages(view) {
  const user = state.activeUser;
  
  let cardsHtml = "";
  Object.keys(PLANS_CATALOG).forEach(key => {
    const plan = PLANS_CATALOG[key];
    const isSubscribed = user.subscribedPlans.some(p => p.planName === plan.name);
    
    cardsHtml += `
      <div class="plan-card ${isSubscribed ? 'selected' : ''}">
        <div class="plan-card-header">
          <div class="plan-icon-name">
            <span class="plan-icon">${plan.icon}</span>
            <h3>${plan.name}</h3>
          </div>
          ${isSubscribed ? '<span class="plan-subscribers">Subscribed</span>' : ''}
        </div>
        <p class="plan-desc">${plan.desc}</p>
        <div class="plan-stats-grid">
          <div class="plan-stat">
            <h4>${formatCurrency(plan.weekly)}</h4>
            <span>${plan.name === 'ISUSU' ? 'Daily Pay' : 'Weekly Pay'}</span>
          </div>
          <div class="plan-stat">
            <h4>${formatCurrency(plan.penalty)}</h4>
            <span>Missed Penalty</span>
          </div>
        </div>
        
        <form class="subscribe-group" data-plan="${plan.name}">
          <div class="form-group" style="margin-bottom: 12px;">
            <label style="font-size:0.75rem;">Number of Slots/Accounts</label>
            <input type="number" class="sub-slots" value="1" min="1" max="10" style="padding:6px; border:1px solid #ccc; border-radius:4px;" />
          </div>
          <button type="submit" class="get-started-btn">
            ${isSubscribed ? 'Subscribe Additional Account' : 'Initialize Subscription'}
          </button>
        </form>
      </div>
    `;
  });

  view.innerHTML = `
    <div style="margin-bottom: 25px;">
      <p style="color: var(--color-text-muted);">Initialize savings accounts within our cooperative clusters. Fund your wallet beforehand to secure daily/weekly payouts.</p>
    </div>
    <div class="plans-grid">
      ${cardsHtml}
    </div>
  `;

  // Bind forms
  document.querySelectorAll(".subscribe-group").forEach(form => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const planName = form.getAttribute("data-plan");
      const slotsInput = form.querySelector(".sub-slots");
      const slots = parseInt(slotsInput.value) || 1;
      
      const planInfo = PLANS_CATALOG[planName];
      const initialCharge = planInfo.weekly * slots;
      
      if (user.walletBalance < initialCharge) {
        alert(`Insufficient wallet balance. You require ${formatCurrency(initialCharge)} to complete this registration.`);
        return;
      }
      
      const confirmSub = confirm(`You are initiating a subscription to ${planName} Plan for ${slots} account(s). Initial payment charge is ${formatCurrency(initialCharge)}. Proceed?`);
      if (confirmSub) {
        const users = getUsers();
        const idx = users.findIndex(u => u.email === user.email);
        
        if (idx !== -1) {
          users[idx].walletBalance -= initialCharge;
          
          users[idx].transactions.push({
            id: "TX" + Math.floor(100000 + Math.random() * 900000),
            type: "debit",
            amount: initialCharge,
            date: new Date().toISOString(),
            desc: `Subscription initial fee: ${planName} Plan (${slots} account(s))`
          });
          
          const existingPlanIdx = users[idx].subscribedPlans.findIndex(p => p.planName === planName);
          if (existingPlanIdx !== -1) {
            users[idx].subscribedPlans[existingPlanIdx].accountsCount += slots;
            users[idx].subscribedPlans[existingPlanIdx].balance += initialCharge;
          } else {
            users[idx].subscribedPlans.push({
              planName: planName,
              accountsCount: slots,
              balance: initialCharge,
              weeklyPay: planInfo.weekly,
              nextPayDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
            });
          }
          
          // Generate mock unresolved defaults for realism
          if (planName === "CREST" || planName === "SILVER") {
            users[idx].defaults.push({
              id: "DF" + Math.floor(100000 + Math.random() * 900000),
              planName: planName,
              missedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
              resolved: false,
              amount: planInfo.penalty
            });
          }
          
          saveUsers(users);
          alert(`Successfully subscribed to ${planName} Plan!`);
          renderPackages(view);
        }
      }
    });
  });
}

function renderDefaults(view) {
  const user = state.activeUser;
  const unresolvedDefaults = user.defaults.filter(d => !d.resolved);
  const totalDefaultAmount = unresolvedDefaults.reduce((acc, curr) => acc + curr.amount, 0);
  
  let defaultsListHtml = "";
  if (unresolvedDefaults.length === 0) {
    defaultsListHtml = `
      <div style="text-align: center; padding: 40px; color: var(--color-text-muted);">
        <p>🎉 Excellent! You have no outstanding defaults or contribution penalties.</p>
      </div>
    `;
  } else {
    unresolvedDefaults.forEach(def => {
      defaultsListHtml += `
        <div class="defaults-plan-card">
          <div class="defaults-plan-header">
            <div class="defaults-plan-left">
              <span class="defaults-plan-icon">⚠️</span>
              <div>
                <h4 class="defaults-plan-name">${def.planName} Plan Penalty</h4>
                <span class="defaults-plan-meta">Missed on: ${new Date(def.missedDate).toLocaleDateString()}</span>
              </div>
            </div>
            <div style="display:flex; align-items:center; gap: 15px;">
              <span class="defaults-badge danger">Outstanding Penalty</span>
              <button class="btn btn-sm btn-primary btn-pay-penalty" data-id="${def.id}" data-amount="${def.amount}">
                Pay ${formatCurrency(def.amount)}
              </button>
            </div>
          </div>
        </div>
      `;
    });
  }

  view.innerHTML = `
    <div class="defaults-stats-grid">
      <div class="defaults-stat-card" style="border-left: 4px solid var(--color-danger);">
        <div class="defaults-stat-icon" style="background:#fee2e2; color:var(--color-danger);">⚠️</div>
        <div class="defaults-stat-info">
          <span class="defaults-stat-label">Outstanding Defaults</span>
          <span class="defaults-stat-value" style="color:var(--color-danger);">${formatCurrency(totalDefaultAmount)}</span>
        </div>
      </div>
      <div class="defaults-stat-card" style="border-left: 4px solid var(--color-primary);">
        <div class="defaults-stat-icon" style="background:rgba(128, 0, 32, 0.05); color:var(--color-primary);">🔄</div>
        <div class="defaults-stat-info">
          <span class="defaults-stat-label">Total Missed Instances</span>
          <span class="defaults-stat-value">${unresolvedDefaults.length} instances</span>
        </div>
      </div>
    </div>

    ${totalDefaultAmount > 0 ? `
      <div style="background-color: #fff8e1; border: 1px solid #ffe082; padding: 15px 20px; border-radius: 8px; margin-bottom: 25px; color: #856404; font-size: 0.9rem;">
        <strong>Important:</strong> Defaulting on contributions suspends future cooperative payouts. Please resolve pending penalties immediately from your wallet balance.
      </div>
    ` : ""}

    <div class="dashboard-section">
      <h3>Active Penalty Queue</h3>
      ${defaultsListHtml}
    </div>
  `;

  // Bind Penalty Payments
  document.querySelectorAll(".btn-pay-penalty").forEach(btn => {
    btn.addEventListener("click", () => {
      const penaltyId = btn.getAttribute("data-id");
      const penaltyAmt = parseInt(btn.getAttribute("data-amount"));
      
      if (user.walletBalance < penaltyAmt) {
        alert("Your wallet balance is insufficient to settle this penalty. Please fund your wallet first.");
        return;
      }
      
      const confirmPay = confirm(`Settle penalty fee of ${formatCurrency(penaltyAmt)}? This amount will be deducted from your wallet.`);
      if (confirmPay) {
        const users = getUsers();
        const userIdx = users.findIndex(u => u.email === user.email);
        
        if (userIdx !== -1) {
          users[userIdx].walletBalance -= penaltyAmt;
          
          const defIdx = users[userIdx].defaults.findIndex(d => d.id === penaltyId);
          if (defIdx !== -1) {
            users[userIdx].defaults[defIdx].resolved = true;
          }
          
          users[userIdx].transactions.push({
            id: "TX" + Math.floor(100000 + Math.random() * 900000),
            type: "debit",
            amount: penaltyAmt,
            date: new Date().toISOString(),
            desc: "Penalty resolution payment"
          });
          
          saveUsers(users);
          alert("Penalty successfully cleared!");
          renderDefaults(view);
        }
      }
    });
  });
}

function renderReferrals(view) {
  const user = state.activeUser;
  const users = getUsers();
  const referredUsers = users.filter(u => u.referredBy === user.refCode);
  
  let downlineRows = "";
  if (referredUsers.length === 0) {
    downlineRows = `
      <tr>
        <td colspan="4" style="text-align: center; color: var(--color-text-muted); padding: 30px;">
          No referrals registered under your code yet.
        </td>
      </tr>
    `;
  } else {
    referredUsers.forEach((ref, idx) => {
      const activePlansText = ref.subscribedPlans.map(p => p.planName).join(", ") || "None";
      downlineRows += `
        <tr>
          <td>${idx + 1}</td>
          <td>${ref.firstName} ${ref.surname}</td>
          <td>${ref.phone}</td>
          <td><span class="badge ${ref.subscribedPlans.length > 0 ? 'badge-success' : 'badge-warning'}">${activePlansText}</span></td>
        </tr>
      `;
    });
  }

  view.innerHTML = `
    <div class="referral-welcome-banner">
      <h2>Spread the Word, Boost Cooperative Payouts</h2>
      <p>Share your sponsor link below and receive automatic referral bonuses of up to 5% on downline contributions.</p>
    </div>

    <div class="referral-hub-layout">
      <div class="hub-sidebar">
        <div class="ref-card">
          <h3>Your Referral Code</h3>
          <div class="referral-input-group" style="margin-bottom: 10px;">
            <input type="text" id="ref-link-field" value="${user.refCode}" readonly />
            <button id="btn-copy-ref">Copy</button>
          </div>
          <p style="font-size: 0.75rem; color: var(--color-text-muted);">Share this unique membership code with prospective cooperators during registration.</p>
        </div>

        <div class="ref-card">
          <h3>Sponsor Statistics</h3>
          <div class="metrics-cards-grid" style="grid-template-columns: 1fr;">
            <div class="metric-box">
              <div class="metric-icon-wrap">👥</div>
              <div class="metric-info">
                <h4>Total Referrals</h4>
                <div class="metric-val">${referredUsers.length}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="dashboard-section" style="flex-grow:1;">
        <h3>Your Referral Downlines</h3>
        <div class="table-responsive">
          <table class="transaction-table">
            <thead>
              <tr>
                <th>S/N</th>
                <th>Cooperator Name</th>
                <th>Phone Number</th>
                <th>Active Plans</th>
              </tr>
            </thead>
            <tbody>
              ${downlineRows}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // Copy ref button handler
  const copyBtn = document.getElementById("btn-copy-ref");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const codeField = document.getElementById("ref-link-field");
      codeField.select();
      document.execCommand("copy");
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 2000);
    });
  }
}
