// بيانات الألوان للـ Avatar
var colors = [
  ["#7c3aed", "#4f46e5"],
  ["#2563eb", "#0ea5e9"],
  ["#059669", "#10b981"],
  ["#d97706", "#f59e0b"],
  ["#dc2626", "#f43f5e"],
  ["#0891b2", "#06b6d4"],
];

function getColor(name) {
  var i = name.charCodeAt(0) % colors.length;
  return colors[i];
}

function getInitials(name) {
  var parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getGroupLabel(group) {
  if (group === "family") return '<span class="pill pill-family">Family</span>';
  if (group === "friends")
    return '<span class="pill pill-friends">Friends</span>';
  if (group === "work") return '<span class="pill pill-work">Work</span>';
  if (group === "school") return '<span class="pill pill-school">School</span>';
  if (group === "other") return '<span class="pill pill-other">Other</span>';
  return "";
}

// LocalStorage
function loadContacts() {
  var data = localStorage.getItem("contacthub");
  if (data) return JSON.parse(data);
  return [];
}

function saveContacts(list) {
  localStorage.setItem("contacthub", JSON.stringify(list));
}

var contacts = loadContacts();
var editId = null;

// اول ما الصفحة تفتح
window.onload = function () {
  renderAll();

  document.getElementById("addContactBtn").onclick = openAdd;
  document.getElementById("closeModalBtn").onclick = closeModal;
  document.getElementById("cancelModalBtn").onclick = closeModal;
  document.getElementById("modalBg").onclick = closeModal;
  document.getElementById("contactForm").onsubmit = saveContact;

  document.getElementById("searchInput").oninput = function () {
    renderGrid(this.value);
  };

  document.getElementById("avatarInput").onchange = function () {
    var file = this.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (e) {
      document.getElementById("avatarPath").value = e.target.result;
      var box = document.getElementById("avatarPreview");
      box.innerHTML = '<img src="' + e.target.result + '" alt="photo" />';
    };
    reader.readAsDataURL(file);
    this.value = "";
  };

  document.getElementById("contactName").oninput = function () {
    var photo = document.getElementById("avatarPath").value;
    if (photo) return;
    var name = this.value;
    var box = document.getElementById("avatarPreview");
    if (name.length >= 2) {
      var c = getColor(name);
      box.style.background =
        "linear-gradient(135deg," + c[0] + "," + c[1] + ")";
      box.innerHTML =
        '<span style="font-size:2rem;font-weight:700">' +
        getInitials(name) +
        "</span>";
    } else {
      box.style.background = "linear-gradient(135deg,#7c3aed,#4f46e5)";
      box.innerHTML = '<i class="fas fa-user"></i>';
    }
  };
};

// تحديث الإحصائيات
function updateStats() {
  document.getElementById("statTotal").textContent = contacts.length;
  document.getElementById("statFav").textContent = contacts.filter(
    function (c) {
      return c.fav;
    },
  ).length;
  document.getElementById("statEmer").textContent = contacts.filter(
    function (c) {
      return c.emer;
    },
  ).length;
}

// بناء كارت واحد
function buildCard(c) {
  var col = getColor(c.name);

  var avatar = "";
  if (c.photo) {
    avatar =
      '<div class="c-avatar"><img src="' +
      c.photo +
      '" alt="' +
      c.name +
      '" /></div>';
  } else {
    avatar =
      '<div class="c-avatar" style="background:linear-gradient(135deg,' +
      col[0] +
      "," +
      col[1] +
      ')">' +
      getInitials(c.name) +
      "</div>";
  }

  var pills = getGroupLabel(c.group);
  if (c.fav)
    pills +=
      '<span class="pill pill-fav"><i class="fas fa-star"></i> Favorite</span>';
  if (c.emer)
    pills +=
      '<span class="pill pill-emer"><i class="fas fa-heart-pulse"></i> Emergency</span>';

  var emailBtn = "";
  if (c.email) {
    emailBtn =
      '<a class="c-btn btn-email" href="mailto:' +
      c.email +
      '"><i class="fas fa-envelope"></i> Email</a>';
  }

  var details =
    '<div class="c-detail"><i class="fas fa-phone"></i>' + c.phone + "</div>";
  if (c.email)
    details +=
      '<div class="c-detail"><i class="fas fa-envelope"></i>' +
      c.email +
      "</div>";
  if (c.address)
    details +=
      '<div class="c-detail"><i class="fas fa-location-dot"></i>' +
      c.address +
      "</div>";
  if (c.notes)
    details +=
      '<div class="c-detail"><i class="fas fa-note-sticky"></i>' +
      c.notes +
      "</div>";

  return (
    '<div class="col-md-6">' +
    '<div class="contact-card">' +
    '<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">' +
    avatar +
    "<div>" +
    '<div class="c-name">' +
    c.name +
    "</div>" +
    '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">' +
    pills +
    "</div>" +
    "</div>" +
    "</div>" +
    details +
    '<div class="c-actions">' +
    '<a class="c-btn btn-call" href="tel:' +
    c.phone +
    '"><i class="fas fa-phone"></i> Call</a>' +
    emailBtn +
    '<button class="c-btn btn-edit" onclick="openEdit(\'' +
    c.id +
    '\')"><i class="fas fa-pen"></i> Edit</button>' +
    '<button class="c-btn btn-del" onclick="deleteContact(\'' +
    c.id +
    '\')"><i class="fas fa-trash"></i> Delete</button>' +
    "</div>" +
    "</div>" +
    "</div>"
  );
}

// بناء عنصر في السايدبار
function buildSideItem(c) {
  var col = getColor(c.name);
  var av = "";
  if (c.photo) {
    av =
      '<div class="side-av"><img src="' +
      c.photo +
      '" alt="' +
      c.name +
      '" /></div>';
  } else {
    av =
      '<div class="side-av" style="background:linear-gradient(135deg,' +
      col[0] +
      "," +
      col[1] +
      ')">' +
      getInitials(c.name) +
      "</div>";
  }
  return (
    '<div class="side-item">' +
    av +
    '<div style="flex:1;min-width:0">' +
    '<p class="side-name">' +
    c.name +
    "</p>" +
    '<p class="side-phone">' +
    c.phone +
    "</p>" +
    "</div>" +
    '<a href="tel:' +
    c.phone +
    '" class="side-call-btn"><i class="fas fa-phone"></i></a>' +
    "</div>"
  );
}

// رسم الكروت
function renderGrid(query) {
  var list = contacts;
  if (query) {
    list = contacts.filter(function (c) {
      return (
        c.name.toLowerCase().indexOf(query.toLowerCase()) !== -1 ||
        c.phone.indexOf(query) !== -1 ||
        (c.email || "").toLowerCase().indexOf(query.toLowerCase()) !== -1
      );
    });
  }

  var grid = document.getElementById("contactsGrid");
  if (list.length === 0) {
    grid.innerHTML =
      '<div class="col-12"><div class="empty-state">' +
      '<div class="empty-icon"><i class="fas fa-address-card"></i></div>' +
      "<h6>No contacts found</h6>" +
      "<p>" +
      (query
        ? "Try a different search term"
        : 'Click "Add Contact" to get started') +
      "</p>" +
      "</div></div>";
    return;
  }

  var html = "";
  for (var i = 0; i < list.length; i++) {
    html += buildCard(list[i]);
  }
  grid.innerHTML = html;
}

// رسم السايدبار
function renderSidebar() {
  var favs = contacts.filter(function (c) {
    return c.fav;
  });
  var emers = contacts.filter(function (c) {
    return c.emer;
  });

  var favsEl = document.getElementById("sidebarFavs");
  favsEl.innerHTML = favs.length
    ? favs.map(buildSideItem).join("")
    : '<div class="side-empty">No favorites yet</div>';

  var emersEl = document.getElementById("sidebarEmer");
  emersEl.innerHTML = emers.length
    ? emers.map(buildSideItem).join("")
    : '<div class="side-empty">No emergency contacts</div>';
}

// رسم الكل
function renderAll() {
  updateStats();
  renderGrid(document.getElementById("searchInput").value);
  renderSidebar();
}

// فتح Modal الإضافة
function openAdd() {
  editId = null;
  document.getElementById("modalTitle").textContent = "Add New Contact";
  document.getElementById("contactId").value = "";
  document.getElementById("contactName").value = "";
  document.getElementById("contactPhone").value = "";
  document.getElementById("contactEmail").value = "";
  document.getElementById("contactAddress").value = "";
  document.getElementById("contactGroup").value = "";
  document.getElementById("contactNotes").value = "";
  document.getElementById("contactFavorite").checked = false;
  document.getElementById("contactEmergency").checked = false;
  document.getElementById("avatarPath").value = "";

  var box = document.getElementById("avatarPreview");
  box.style.background = "linear-gradient(135deg,#7c3aed,#4f46e5)";
  box.innerHTML = '<i class="fas fa-user"></i>';

  clearErrors();
  document.body.style.overflow = "hidden";
  document.getElementById("contactModal").style.display = "block";
}

// فتح Modal التعديل
function openEdit(id) {
  var c = null;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      c = contacts[i];
      break;
    }
  }
  if (!c) return;

  editId = id;
  document.getElementById("modalTitle").textContent = "Edit Contact";
  document.getElementById("contactId").value = c.id;
  document.getElementById("contactName").value = c.name;
  document.getElementById("contactPhone").value = c.phone;
  document.getElementById("contactEmail").value = c.email || "";
  document.getElementById("contactAddress").value = c.address || "";
  document.getElementById("contactGroup").value = c.group || "";
  document.getElementById("contactNotes").value = c.notes || "";
  document.getElementById("contactFavorite").checked = c.fav;
  document.getElementById("contactEmergency").checked = c.emer;
  document.getElementById("avatarPath").value = c.photo || "";

  var box = document.getElementById("avatarPreview");
  if (c.photo) {
    box.innerHTML = '<img src="' + c.photo + '" alt="photo" />';
  } else {
    var col = getColor(c.name);
    box.style.background =
      "linear-gradient(135deg," + col[0] + "," + col[1] + ")";
    box.innerHTML =
      '<span style="font-size:2rem;font-weight:700">' +
      getInitials(c.name) +
      "</span>";
  }

  clearErrors();
  document.body.style.overflow = "hidden";
  document.getElementById("contactModal").style.display = "block";
}

// إغلاق Modal
function closeModal() {
  document.getElementById("contactModal").style.display = "none";
  document.body.style.overflow = "";
}

// مسح الأخطاء
function clearErrors() {
  document.getElementById("nameErr").classList.add("d-none");
  document.getElementById("phoneErr").classList.add("d-none");
  document.getElementById("emailErr").classList.add("d-none");
  document.getElementById("contactName").classList.remove("is-invalid");
  document.getElementById("contactPhone").classList.remove("is-invalid");
  document.getElementById("contactEmail").classList.remove("is-invalid");
}

// Validation
function validate() {
  var name = document.getElementById("contactName").value.trim();
  var phone = document.getElementById("contactPhone").value.trim();
  var email = document.getElementById("contactEmail").value.trim();
  var ok = true;

  if (!/^[a-zA-Z\u0600-\u06FF\s]{2,50}$/.test(name)) {
    document.getElementById("nameErr").classList.remove("d-none");
    document.getElementById("contactName").classList.add("is-invalid");
    ok = false;
  }

  if (!/^01[0125]\d{8}$/.test(phone)) {
    document.getElementById("phoneErr").classList.remove("d-none");
    document.getElementById("contactPhone").classList.add("is-invalid");
    ok = false;
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById("emailErr").classList.remove("d-none");
    document.getElementById("contactEmail").classList.add("is-invalid");
    ok = false;
  }

  return ok;
}

// حفظ جهة الاتصال
function saveContact(e) {
  e.preventDefault();
  if (!validate()) return;

  var data = {
    name: document.getElementById("contactName").value.trim(),
    phone: document.getElementById("contactPhone").value.trim(),
    email: document.getElementById("contactEmail").value.trim(),
    address: document.getElementById("contactAddress").value.trim(),
    group: document.getElementById("contactGroup").value,
    notes: document.getElementById("contactNotes").value.trim(),
    fav: document.getElementById("contactFavorite").checked,
    emer: document.getElementById("contactEmergency").checked,
    photo: document.getElementById("avatarPath").value || null,
  };

  if (editId) {
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].id === editId) {
        contacts[i] = Object.assign(contacts[i], data);
        break;
      }
    }
  } else {
    data.id = Date.now().toString();
    contacts.push(data);
  }

  saveContacts(contacts);
  closeModal();
  renderAll();

  Swal.fire({
    title: editId ? "Contact Updated!" : "Contact Added!",
    text:
      data.name +
      " has been " +
      (editId ? "updated" : "added") +
      " successfully.",
    icon: "success",
    confirmButtonColor: "#7c3aed",
    timer: 2000,
    showConfirmButton: false,
  });
}

// حذف جهة الاتصال
function deleteContact(id) {
  var c = null;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      c = contacts[i];
      break;
    }
  }
  if (!c) return;

  Swal.fire({
    title: "Delete Contact?",
    text: 'Are you sure you want to delete "' + c.name + '"?',
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Delete",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#f43f5e",
    cancelButtonColor: "#9ca3af",
  }).then(function (result) {
    if (!result.isConfirmed) return;

    contacts = contacts.filter(function (x) {
      return x.id !== id;
    });
    saveContacts(contacts);
    renderAll();

    Swal.fire({
      title: "Deleted!",
      icon: "success",
      confirmButtonColor: "#7c3aed",
      timer: 1800,
      showConfirmButton: false,
    });
  });
}
