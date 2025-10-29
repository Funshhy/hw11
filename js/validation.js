// js/validation.js
(function () {
  "use strict";

  // ----- visual helpers -----
  function setStatus(group, isValid, okMsg, badMsg) {
    const help = group.querySelector(".help-block");
    group.classList.remove("has-error", "has-success");
    if (isValid) {
      group.classList.add("has-success");
      help.textContent = okMsg || "Looks good.";
    } else {
      group.classList.add("has-error");
      help.textContent = badMsg || "Please correct this field.";
    }
  }
  const groupOf = (input) => input.closest(".form-group");

  // ----- validators -----
  // Names: letters + optional internal ' or -, min 2 chars
  const nameRegex = /^[A-Za-z]+(?:[\'-][A-Za-z]+)*$/;
  function validateName(input) {
    const v = input.value.trim();
    const g = groupOf(input);
    if (!v)              { setStatus(g,false,null,"This field is required."); return false; }
    if (v.length < 2)    { setStatus(g,false,null,"Minimum 2 characters.");  return false; }
    if (!nameRegex.test(v)) {
      setStatus(g,false,null,"Letters only; hyphens/apostrophes allowed between letters.");
      return false;
    }
    setStatus(g,true,"Looks good."); return true;
  }

  // Email: EXACT regex from assignment
  const emailRegex =
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  function validateEmail(input) {
    const v = input.value.trim();
    const g = groupOf(input);
    if (!v)                 { setStatus(g,false,null,"Email is required."); return false; }
    if (!emailRegex.test(v)) { setStatus(g,false,null,"Enter a valid email address."); return false; }
    setStatus(g,true,"Email looks valid."); return true;
  }

  // Phone: exactly 10 digits, numbers only
  function validatePhone(input) {
    const v = input.value.trim();
    const g = groupOf(input);
    if (!v)                 { setStatus(g,false,null,"Phone number is required."); return false; }
    if (!/^\d{10}$/.test(v)) { setStatus(g,false,null,"Enter exactly 10 digits (numbers only)."); return false; }
    setStatus(g,true,"Phone looks valid."); return true;
  }

  // Shared for username & password
  function validateMinLength(input, min = 6) {
    const v = input.value.trim();
    const g = groupOf(input);
    if (!v)               { setStatus(g,false,null,"This field is required."); return false; }
    if (v.length < min)   { setStatus(g,false,null,`Must be at least ${min} characters.`); return false; }
    setStatus(g,true,"Looks good."); return true;
  }

  // Comments required
  function validateComments(input) {
    const v = input.value.trim();
    const g = groupOf(input);
    if (!v) { setStatus(g,false,null,"Comments cannot be empty."); return false; }
    setStatus(g,true,"Thanks!"); return true;
  }

  // ----- wire up -----
  document.addEventListener("DOMContentLoaded", function () {
    const form      = document.getElementById("contactForm");
    const firstName = document.getElementById("firstName");
    const lastName  = document.getElementById("lastName");
    const email     = document.getElementById("email");
    const phone     = document.getElementById("phone");
    const username  = document.getElementById("username");
    const password  = document.getElementById("password");
    const comments  = document.getElementById("comments");
    const formStatus= document.getElementById("formStatus");
    const submitBtn = document.getElementById("submitBtn");

    // Live feedback on type
    firstName.addEventListener("input", () => validateName(firstName));
    lastName .addEventListener("input", () => validateName(lastName));
    email    .addEventListener("input", () => validateEmail(email));
    phone    .addEventListener("input", () => validatePhone(phone));
    username .addEventListener("input", () => validateMinLength(username,6));
    password .addEventListener("input", () => validateMinLength(password,6));
    comments .addEventListener("input", () => validateComments(comments));

    // On blur also
    [firstName,lastName,email,phone,username,password,comments].forEach(inp=>{
      inp.addEventListener("blur", () => {
        switch (inp.id) {
          case "firstName":
          case "lastName":   validateName(inp); break;
          case "email":      validateEmail(inp); break;
          case "phone":      validatePhone(inp); break;
          case "username":
          case "password":   validateMinLength(inp,6); break;
          case "comments":   validateComments(inp); break;
        }
      });
    });

    // Final submit gate (still enforced with wizard)
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const ok =
        validateName(firstName) &&
        validateName(lastName)  &&
        validateEmail(email)    &&
        validatePhone(phone)    &&
        validateMinLength(username,6) &&
        validateMinLength(password,6) &&
        validateComments(comments);

      formStatus.textContent = ok
        ? " Form is valid. (Demo prevents real submit.)"
        : "  Please fix the highlighted fields.";
    });

    // ---------- Wizard Mode (advance ONLY on Enter) ----------
    const WIZARD_ENABLED = true; // toggle false to disable
    if (WIZARD_ENABLED) {
      const order = ["firstName","lastName","email","phone","username","password","comments"];
      const validators = {
        firstName: el => validateName(el),
        lastName:  el => validateName(el),
        email:     el => validateEmail(el),
        phone:     el => validatePhone(el),
        username:  el => validateMinLength(el, 6),
        password:  el => validateMinLength(el, 6),
        comments:  el => validateComments(el),
      };

      // Hide all groups except the first
      order.forEach((id, idx) => {
        const group = document.getElementById("group-" + id);
        if (idx !== 0) group.classList.add("wizard-hidden");
      });

      // Hide submit until final step is revealed
      submitBtn.classList.add("wizard-hidden");

      function revealNext(currentId) {
        const i = order.indexOf(currentId);
        if (i >= 0 && i < order.length - 1) {
          const nextId = order[i + 1];
          const nextGroup = document.getElementById("group-" + nextId);
          nextGroup.classList.remove("wizard-hidden");
          const nextField = document.getElementById(nextId);
          nextField.focus({ preventScroll: false });
          nextGroup.scrollIntoView({ behavior: "smooth", block: "center" });
          if (i + 1 === order.length - 1) {
            submitBtn.classList.remove("wizard-hidden");
          }
        } else {
          submitBtn.classList.remove("wizard-hidden");
        }
      }

      // Advance ONLY when user presses Enter (no auto-lock on input)
      order.forEach((id) => {
        const field = document.getElementById(id);
        const group = document.getElementById("group-" + id);

        field.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault(); // don't submit form here
            if (validators[id](field)) {
              if (!field.disabled) {
                field.disabled = true;
                group.classList.add("wizard-step-complete");
                revealNext(id);
              }
            }
          }
        });
      });
    }
  });
})();
