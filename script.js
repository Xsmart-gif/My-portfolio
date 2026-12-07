// Update these fields to personalize the portfolio. Leave social URLs empty until
// you have real profile links; empty links remain non-clickable.
const profile = {
  name: "Chiemela Mercy",
  role: "Designer & developer",
  shortRole: "designer and developer",
  intro:
    "I turn thoughtful ideas into useful, human-centered digital experiences. This is where I share what I make and how I think.",
  about:
    "From the first rough sketch to the final details, I bring curiosity, care, and a healthy respect for the small things. I enjoy working across design and technology to turn complex ideas into clear, welcoming experiences.",
  email: "mercychiemela666@gmail.com",
  phone: "09012345678",
  socials: {
    github: "",
    linkedin: "",
    instagram: "",
    facebook: "",
  },
};

document.querySelectorAll("[data-profile]").forEach((element) => {
  const field = element.dataset.profile;
  if (typeof profile[field] === "string") element.textContent = profile[field];
});
document.title = `${profile.name} — Portfolio`;

document.querySelectorAll("[data-social]").forEach((link) => {
  const url = profile.socials[link.dataset.social];
  if (url) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
    link.setAttribute("title", `Add your ${link.dataset.social} URL in script.js`);
  }
});

const emailLink = document.querySelector("[data-email-link]");
const emailHint = document.querySelector("[data-email-hint]");
if (profile.email) {
  emailLink.href = `mailto:${profile.email}`;
  emailLink.textContent = profile.email;
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  emailLink.append(arrow);
  emailHint.hidden = true;
}

document.querySelector("#current-year").textContent = new Date().getFullYear();

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  primaryNav.classList.toggle("is-open", !isExpanded);
});

primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  });
});

const navLinks = [...document.querySelectorAll(".nav-link")];
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const isCurrent = link.hash === `#${entry.target.id}`;
        link.classList.toggle("is-active", isCurrent);
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  },
  { rootMargin: "-30% 0px -55% 0px" },
);
document.querySelectorAll("main > section[id]").forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.12 },
);
document.querySelectorAll(".reveal, .skill-item").forEach((element) => revealObserver.observe(element));

document.querySelectorAll(".project-card").forEach((card) => {
  const toggleButtons = card.querySelectorAll(".project-toggle, .project-detail-button");
  const details = card.querySelector(".project-details");
  const setExpanded = (expanded) => {
    card.classList.toggle("is-open", expanded);
    details.hidden = !expanded;
    toggleButtons.forEach((button) => {
      button.setAttribute("aria-expanded", String(expanded));
      const label = button.querySelector(".sr-only");
      if (label) label.textContent = `${expanded ? "Hide" : "Show"} details for ${card.querySelector("h3").textContent}`;
      else button.setAttribute("aria-label", `${expanded ? "Hide" : "Show"} details for ${card.querySelector("h3").textContent}`);
    });
  };
  toggleButtons.forEach((button) => {
    button.addEventListener("click", () => setExpanded(details.hidden));
  });
});

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  if (!profile.email) {
    formStatus.textContent = "Add your email in script.js to enable the message form.";
    return;
  }
  const fields = new FormData(contactForm);
  const subject = encodeURIComponent(`Portfolio inquiry from ${fields.get("name")}`);
  const body = encodeURIComponent(
    `From: ${fields.get("name")} (${fields.get("email")})\n\n${fields.get("message")}`,
  );
  window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  formStatus.textContent = "Your email app should open with your message ready to send.";
});
