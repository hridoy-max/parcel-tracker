// ====== PAGE ELEMENTS ======
const choicePage = document.getElementById('choicePage');
const signupPage = document.getElementById('signupPage');
const loginPage = document.getElementById('loginPage');
const publicPage = document.getElementById('publicPage');
const adminPage = document.getElementById('adminPage');

const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const signupMsg = document.getElementById('signupMsg');
const errorMsg = document.getElementById('error-msg');

const trackForm = document.getElementById('trackForm');
const resultDiv = document.getElementById('result');

const addForm = document.getElementById('addForm');
const updateForm = document.getElementById('updateForm');
const deleteForm = document.getElementById('deleteForm');

const addMsg = document.getElementById('addMsg');
const updateMsg = document.getElementById('updateMsg');
const deleteMsg = document.getElementById('deleteMsg');

const logoutAdmin = document.getElementById('logoutAdmin');
const logoutPublic = document.getElementById('logoutPublic');

const btnAdd = document.getElementById('btnAdd');
const btnUpdate = document.getElementById('btnUpdate');
const btnDelete = document.getElementById('btnDelete');

const addSection = document.getElementById('addSection');
const updateSection = document.getElementById('updateSection');
const deleteSection = document.getElementById('deleteSection');

let selectedRole = "";

// ====== CHOICE PAGE ======
document.getElementById("customerBtn").addEventListener("click", () => {
  selectedRole = "customer";
  choicePage.style.display = "none";
  loginPage.style.display = "block";
  errorMsg.textContent = "";
});

document.getElementById("adminBtn").addEventListener("click", () => {
  selectedRole = "admin";
  choicePage.style.display = "none";
  loginPage.style.display = "block";
  errorMsg.textContent = "";
});

document.getElementById("signupBtn").addEventListener("click", () => {
  choicePage.style.display = "none";
  signupPage.style.display = "block";
});

document.getElementById("backToChoice").addEventListener("click", () => {
  signupPage.style.display = "none";
  choicePage.style.display = "block";
});

// ====== SIGNUP FUNCTION ======
if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(signupForm).entries());

    try {
      const res = await fetch('http://localhost:3000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      signupMsg.style.display = "block";
      signupMsg.textContent = data.message;

      if (res.ok) {
        signupMsg.style.background = "#d4edda";
        signupMsg.style.color = "#155724";
        signupForm.reset();

        setTimeout(() => {
          signupPage.style.display = "none";
          loginPage.style.display = "block";
          signupMsg.style.display = "none"; 
        }, 2000);

      } else {
        signupMsg.style.background = "#f8d7da";
        signupMsg.style.color = "#721c24";
      }

    } catch (err) {
      signupMsg.style.display = "block";
      signupMsg.textContent = "❌ Network error";
    }
  });
}

// ====== LOGIN FUNCTION ======
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !password) {
      showError("⚠️ Please enter username & password");
      return;
    }

    try {
      const res = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role: selectedRole })
      });

      const data = await res.json();

      if (data.success) {
        loginPage.style.display = "none";
        errorMsg.style.display = "none";

        if (data.role === "admin") {
          adminPage.style.display = "block";
          hideAllAdminSections();
        } else if (data.role === "customer") {
          publicPage.style.display = "block";
        }
      } else {
        showError(data.message || "❌ Invalid login!");
      }
    } catch (err) {
      showError("❌ Server error. Try later.");
    }
  });
}

// ====== ADMIN SECTION TOGGLE ======
function hideAllAdminSections() {
  addSection.style.display = "none";
  updateSection.style.display = "none";
  deleteSection.style.display = "none";
}

btnAdd.addEventListener("click", () => {
  hideAllAdminSections();
  addSection.style.display = "block";
});

btnUpdate.addEventListener("click", () => {
  hideAllAdminSections();
  updateSection.style.display = "block";
});

btnDelete.addEventListener("click", () => {
  hideAllAdminSections();
  deleteSection.style.display = "block";
});

// ====== PUBLIC TRACK PARCEL ======
if (trackForm) {
  trackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const tracking_no = document.getElementById("tracking_no").value.trim();

    if (!tracking_no) {
      resultDiv.style.display = 'block';
      resultDiv.textContent = "⚠️ Please enter a tracking number";
      return;
    }

    try {
      const res = await fetch(`http://localhost:3000/track/${tracking_no}`);
      if (res.ok) {
        const data = await res.json();
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `
          <b>Tracking No:</b> ${data.tracking_no} <br>
          <b>Sender:</b> ${data.sender} <br>
          <b>Receiver:</b> ${data.receiver} <br>
          <b>Status:</b> ${data.status} <br>
          <b>Delivery Date:</b> ${data.delivery_date} <br>
          <b>Delivery Man:</b> ${data.delivery_man || "N/A"} <br>
          <b>Phone:</b> ${data.delivery_phone || "N/A"}
        `;
      } else {
        resultDiv.style.display = 'block';
        resultDiv.textContent = "❌ No parcel found!";
      }
    } catch (err) {
      resultDiv.style.display = 'block';
      resultDiv.textContent = "❌ Network error";
    }
  });
}

// ====== ADMIN FORM SUBMITS ======
async function handleAdminForm(form, msgDiv, url, method="POST") {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(form).entries());

    for (let key in formData) {
      if (!formData[key]) {
        return showMsg('⚠️ Please fill all fields', 'error', msgDiv);
      }
    }

    try {
      const res = await fetch(`http://localhost:3000/${url}`, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      if (res.ok) {
        showMsg(`✅ ${data.message}`, 'success', msgDiv);
        form.reset();
      } else {
        showMsg(`❌ Failed: ${data.message}`, 'error', msgDiv);
      }
    } catch (err) {
      showMsg('❌ Network error', 'error', msgDiv);
    }
  });
}

if (addForm) handleAdminForm(addForm, addMsg, "add");
if (updateForm) handleAdminForm(updateForm, updateMsg, "update", "PUT");
if (deleteForm) handleAdminForm(deleteForm, deleteMsg, "delete", "DELETE");

// ====== SHOW MESSAGE ======
function showMsg(text, type='success', div) {
  div.style.display = 'block';
  div.textContent = text;
  div.style.background = type === 'success' ? '#d4edda' : '#f8d7da';
  div.style.color = type === 'success' ? '#155724' : '#721c24';
  clearTimeout(div._hideTimer);
  div._hideTimer = setTimeout(() => div.style.display = 'none', 3000);
}

function showError(text) {
  errorMsg.style.display = "block";
  errorMsg.textContent = text;
}

// ====== LOGOUT ======
logoutAdmin.addEventListener('click', () => {
  adminPage.style.display = "none";
  choicePage.style.display = "block";
});

logoutPublic.addEventListener('click', () => {
  publicPage.style.display = "none";
  choicePage.style.display = "block";
});
