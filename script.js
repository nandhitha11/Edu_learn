// ====================== LOGIN / LOGOUT ======================
function login() {
  const username = document.getElementById("username")?.value?.trim();
  const password = document.getElementById("password")?.value?.trim();
  const errorMsg = document.getElementById("errorMsg");

  if (username && password) {
    localStorage.setItem("loggedInUser", username);
    window.location.href = "home.html";
  } else if (errorMsg) {
    errorMsg.textContent = "Please enter both username and password.";
  }
}

function logout() {
  localStorage.removeItem("loggedInUser");
  window.location.href = "index.html";
}

// ====================== STORAGE UTILITIES ======================
function getStorageArray(key) {
  const data = JSON.parse(localStorage.getItem(key)) || [];
  return Array.isArray(data) ? data : [];
}

function saveStorageArray(key, arr) {
  localStorage.setItem(key, JSON.stringify(arr));
}

// ====================== CART ======================
function addToCart(course) {
  const cart = getStorageArray("cartCourses");
  if (!cart.some(c => c.title === course.title)) {
    cart.push(course);
    saveStorageArray("cartCourses", cart);
    alert(`🛒 ${course.title} added to cart!`);
  } else {
    alert("This course is already in your cart.");
  }
  updateCounts();
  renderCartItems();
}

function updateCartCount() {
  const cartCount = document.getElementById("cart-count");
  if (cartCount) cartCount.textContent = getStorageArray("cartCourses").length;
}
// ====================== CLEAR CART ======================
function clearCart() {
  // Empty the cart array
  localStorage.setItem("cartCourses", JSON.stringify([]));

  // Update cart count in nav
  updateCartCount();
  updateNavCounts();

  // Remove displayed cart items (if you have a cart container)
  const cartContainer = document.getElementById("cartItemsContainer"); // replace with your cart container id
  if (cartContainer) cartContainer.innerHTML = "";

  alert("🛒 Cart cleared!");
}

// Attach event listener
document.addEventListener("DOMContentLoaded", () => {
  const clearBtn = document.querySelector(".clear-btn");
  if (clearBtn) clearBtn.addEventListener("click", clearCart);
});

// ====================== ENROLLMENT ======================
function enrollCourse(course) {
  const enrolled = getStorageArray("enrolledCourses");
  if (!enrolled.some(c => c.title === course.title)) {
    course.progress = 0;
    course.completed = false;
    enrolled.push(course);
    saveStorageArray("enrolledCourses", enrolled);
    alert(`✅ You enrolled in ${course.title}`);
  } else {
    alert("You already enrolled in this course.");
  }
  updateCounts();
  renderEnrolledItems();
}

function updateEnrollCount() {
  const enrollCount = document.getElementById("enroll-count");
  if (enrollCount) enrollCount.textContent = getStorageArray("enrolledCourses").length;
}

// ====================== UPDATE NAV COUNTS ======================
function updateCounts() {
  updateEnrollCount();
  updateCartCount();
}

// ====================== RENDER ENROLLED COURSES ======================
function renderEnrolledItems() {
  const container = document.getElementById("my-learning-courses");
  const emptyMessage = document.getElementById("emptyMessage");
  const enrolled = getStorageArray("enrolledCourses");
  if (!container) return;

  container.innerHTML = "";
  if (enrolled.length === 0) {
    if (emptyMessage) emptyMessage.textContent = "You haven't enrolled in any courses yet.";
    return;
  } else if (emptyMessage) {
    emptyMessage.textContent = "";
  }

  enrolled.forEach((course, index) => {
    const card = document.createElement("div");
    card.classList.add("course-card");
    card.innerHTML = `
      <img src="${course.image}" alt="${course.title}" style="max-width:100%; border-radius:8px;">
      <h3>${course.title}</h3>
      <p>${course.progress}% completed</p>
      <div class="course-actions">
        <button class="start-btn" data-title="${course.title}">Start</button>
        <button class="clear-enrolled-btn" data-index="${index}">❌ Remove</button>
      </div>
    `;
    container.appendChild(card);
  });

  // Attach events
  document.querySelectorAll(".clear-enrolled-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.index, 10);
      enrolled.splice(idx, 1);
      saveStorageArray("enrolledCourses", enrolled);
      updateCounts();
      renderEnrolledItems();
    });
  });

  document.querySelectorAll(".start-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const title = btn.dataset.title;
      localStorage.setItem("activeCourse", title);
      window.location.href = "course.html";
    });
  });
}

// ====================== RENDER CART COURSES ======================
function renderCartItems() {
  const container = document.getElementById("cart-items");
  const cart = getStorageArray("cartCourses");
  if (!container) return;

  container.innerHTML = "";
  if (cart.length === 0) {
    container.innerHTML = "<p>Cart is empty.</p>";
    return;
  }

  cart.forEach((course, index) => {
    const card = document.createElement("div");
    card.classList.add("cart-item");
    card.innerHTML = `
      <h4>${course.title}</h4>
      <button class="remove-cart-btn" data-index="${index}">❌ Remove</button>
    `;
    container.appendChild(card);
  });

  document.querySelectorAll(".remove-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.dataset.index, 10);
      cart.splice(idx, 1);
      saveStorageArray("cartCourses", cart);
      updateCounts();
      renderCartItems();
    });
  });
}

// ====================== COURSE PAGE ======================
function loadCoursePage() {
  const courseTitleEl = document.getElementById("courseTitle");
  const progressBar = document.getElementById("progressBar");
  const progressText = document.getElementById("progressText");
  const videoEl = document.getElementById("lessonVideo");
  const certContainer = document.getElementById("certificateContainer");

  const activeTitle = localStorage.getItem("activeCourse");
  const enrolled = getStorageArray("enrolledCourses");
  const course = enrolled.find(c => c.title === activeTitle);

  if (!course) return;
  if (courseTitleEl) courseTitleEl.textContent = course.title;

  function updateProgressUI() {
    if (progressBar) progressBar.style.width = course.progress + "%";
    if (progressText) progressText.textContent = course.progress + "% completed";
  }

  updateProgressUI();

  // Video end: mark complete & show certificate
  if (videoEl && certContainer) {
    videoEl.addEventListener("ended", () => {
      course.progress = 100;
      course.completed = true;
      saveStorageArray("enrolledCourses", enrolled);
      updateProgressUI();
      renderEnrolledItems();

      certContainer.innerHTML = `<button id="certBtn">🎉 Download Certificate</button>`;
      document.getElementById("certBtn").addEventListener("click", () => {
        generateCertificate(course.title);
      });
    });
  }
}

// ====================== CERTIFICATE GENERATION ======================
function generateCertificate(courseTitle) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const username = localStorage.getItem("loggedInUser") || "Student";
  const date = new Date().toLocaleDateString();

  // Border
  doc.setDrawColor(36, 75, 12);
  doc.setLineWidth(6);
  doc.rect(20, 20, 555, 400);

  // Logo
  const img = new Image();
  img.src = "assests/learn.png";
  img.onload = () => {
    doc.addImage(img, "PNG", 240, 30, 100, 100);

    // Text
    doc.setFontSize(30);
    doc.setTextColor(255, 87, 34);
    doc.text("Certificate of Completion", 300, 160, { align: "center" });

    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text("This certifies that", 300, 200, { align: "center" });

    doc.setFontSize(24);
    doc.text(username, 300, 240, { align: "center" });

    doc.setFontSize(16);
    doc.text("has successfully completed the course", 300, 280, { align: "center" });

    doc.setFontSize(20);
    doc.text(courseTitle, 300, 320, { align: "center" });

    doc.setFontSize(14);
    doc.text(`Date: ${date}`, 300, 360, { align: "center" });

    doc.save(`${username}_${courseTitle}_Certificate.pdf`);
  };
}

// ====================== DOM READY ======================
document.addEventListener("DOMContentLoaded", () => {
  updateCounts();
  renderEnrolledItems();
  renderCartItems();

  if (document.body.classList.contains("course-page")) {
    loadCoursePage();
  }

  document.querySelectorAll(".add-cart").forEach(btn => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".course-card");
      const title = card.querySelector("h3").textContent;
      const image = card.querySelector("img").src;
      addToCart({ title, image });
    });
  });

  document.querySelectorAll(".enroll-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".course-card");
      const title = card.querySelector("h3").textContent;
      const image = card.querySelector("img").src;
      enrollCourse({ title, image });
    });
  });
});
