(function () {
  "use strict";
  var dialog = document.getElementById("reader-form-dialog");
  var heading = document.getElementById("reader-form-heading");
  var form = document.getElementById("reader-native-form");
  var panel = document.getElementById("reader-confirmation-panel");
  var frame = document.getElementById("reader-google-confirmation");
  var returnFocus = null, currentKind = "", selectedTopic = "", introductionId = "", originalMessage = null;
  var signupUrl = "https://docs.google.com/forms/d/e/1FAIpQLScNjbh3MGGJ4XBbH-c5XoxSv6GKkKhMehFoVSpKusRleDggYw/formResponse?embedded=true";
  var communityUrl = "https://docs.google.com/forms/d/e/1FAIpQLSdw9bXOQK1V2egSt2itsixRUxW39B0M6kInhjCutJ3d8m4pWw/formResponse?embedded=true";
  function resetView() { if (originalMessage !== null) { document.getElementById("reader-message").value = originalMessage; originalMessage = null; } form.hidden = false; panel.hidden = true; frame.removeAttribute("src"); document.getElementById("reader-submit").disabled = false; }
  function openPanelFromHash() {
    var id = window.location.hash.slice(1);
    if (["share", "ideas", "subscribe"].indexOf(id) !== -1) { var panel = document.getElementById(id); if (panel) { panel.open = true; } }
  }
  document.addEventListener("click", function (event) {
    var action = event.target.closest("[data-reader-form]");
    if (action && dialog && typeof dialog.showModal === "function") {
      event.preventDefault(); returnFocus = action; originalMessage = null; form.reset(); resetView();
      var kind = action.getAttribute("data-reader-form"); currentKind = kind;
      selectedTopic = action.getAttribute("data-story-topic") || "";
      introductionId = action.getAttribute("data-introduction-id") || "";
      document.getElementById("reader-story-choices").hidden = kind !== "story";
      document.getElementById("reader-public-name").disabled = kind !== "story";
      document.getElementById("reader-contact-optin").disabled = kind !== "story";
      document.getElementById("reader-publication-choice").hidden = kind === "connect";
      document.getElementById("reader-message").maxLength = (kind === "story" || kind === "connect") ? 5000 : 6000;
      var signup = kind === "subscribe";
      form.action = signup ? signupUrl : communityUrl;
      heading.textContent = signup ? "Stay connected" : kind === "connect" ? "Request an introduction" : kind === "idea" ? "Share an idea" : "Share your story";
      document.getElementById("reader-form-description").textContent = signup ? "Join The Regeneration Times for free research and recovery updates." : kind === "story" ? "Tell us what happened in everyday terms, what helped, what did not, and what you wish you had known. Share only your own experience or one you have permission to share. Avoid full names, dates of birth, medical records and contact details in the story." : kind === "connect" ? "Send the editors a private request. They can ask the contributor whether they are willing to connect. An introduction happens only if both people agree. No contact details are shared automatically." : "Tell us what would help. Your email is required so the editors can reply. Please omit identifying patient information.";
      if (kind === "connect") document.getElementById("reader-message").value = "Please ask " + (action.getAttribute("data-introduction-name") || "this contributor") + " whether they are open to an introduction.\n\nMy message:\n";
      document.getElementById("reader-message-fields").hidden = signup;
      document.getElementById("reader-message").required = !signup;
      document.getElementById("reader-message").disabled = signup;
      document.getElementById("reader-permission").disabled = signup;
      document.getElementById("reader-submission-type").disabled = signup;
      document.getElementById("reader-submission-type").value = kind === "story" ? "Personal story" : "Idea or feedback";
      document.getElementById("reader-consent-text").textContent = signup ? "I agree to join the email list and send my details through Google Forms." : "I agree to send this submission and my email to the editors through Google Forms, with the publication choice above.";
      document.getElementById("reader-submit").textContent = signup ? "Join the email list" : "Send to the editors";
      dialog.showModal(); document.getElementById("reader-form-close").focus(); return;
    }
    var link = event.target.closest('a[href^="#"]');
    if (link) { var box = document.getElementById(link.getAttribute("href").slice(1)); if (box && box.classList.contains("community-panel")) { box.open = true; } }
  });
  form.addEventListener("submit", function (event) {
    if (!form.reportValidity()) { event.preventDefault(); return; }
    var message = document.getElementById("reader-message");
    if (currentKind === "story") {
      originalMessage = message.value;
      message.value += "\n\n--- PRIVATE EDITOR PREFERENCES; OMIT FROM PUBLIC STORY ---\nPublic display name: " + (document.getElementById("reader-public-name").value.trim() || "A reader") + "\nPublication choice: " + document.getElementById("reader-permission").value + "\nIntroduction requests: " + (document.getElementById("reader-contact-optin").checked ? "Ask me first. Do not share contact details without my later agreement." : "No introductions. Do not contact me on another reader's behalf.") + "\nChoice recorded: " + new Date().toISOString() + (selectedTopic && /^[a-z0-9-]{1,160}$/.test(selectedTopic) ? "\nRelated public research ID: " + selectedTopic : "");
    } else if (currentKind === "connect" && /^[a-z0-9-]{1,100}$/.test(introductionId)) {
      originalMessage = message.value;
      message.value += "\n\nPrivate introduction request for published reader story: " + introductionId + "\nDo not publish this request or share my email without asking me first.";
      document.getElementById("reader-permission").value = "No, this is private feedback for the editors.";
    }
    // Native POST displays Google's actual confirmation or error. An iframe load is never treated as success.
    panel.hidden = false; form.hidden = true; document.getElementById("reader-submit").disabled = true;
  });
  document.getElementById("reader-try-again").addEventListener("click", function () { resetView(); document.getElementById("reader-email").focus(); });
  document.getElementById("reader-form-close").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) { var rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) { dialog.close(); } }
  });
  dialog.addEventListener("close", function () { originalMessage = null; form.reset(); resetView(); if (returnFocus) { returnFocus.focus(); } });
  window.addEventListener("hashchange", openPanelFromHash); openPanelFromHash();
})();

