const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const topicForm = document.querySelector("#topic-form");
const topicInput = document.querySelector("#topic-input");
const searchNote = document.querySelector("#search-note");

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  navLinks.classList.toggle("open", !isOpen);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

topicForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const topic = topicInput.value.trim();

  if (!topic) {
    topicInput.focus();
    searchNote.textContent = "Type a topic or region to begin exploring.";
    return;
  }

  // The homepage is the first stage. Pass the chosen topic to the next page.
  window.location.href = `world.html?topic=${encodeURIComponent(topic)}`;
});
