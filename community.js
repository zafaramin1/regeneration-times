(function () {
  "use strict";
  var list = document.getElementById("reader-stories-list"), status = document.getElementById("reader-stories-status"), retry = document.getElementById("reader-stories-retry"), loading = false;
  function node(tag, value) { var e = document.createElement(tag); if (value) e.textContent = value; return e; }
  function valid(story) {
    return story && story.publication_approved === true && typeof story.id === "string" && /^[a-z0-9-]{1,100}$/.test(story.id) && typeof story.title === "string" && story.title.length > 0 && story.title.length <= 180 && typeof story.display_name === "string" && story.display_name.length <= 80 && typeof story.text === "string" && story.text.length > 0 && story.text.length <= 5000 && !/[^\s@]+@[^\s@]+\.[^\s@]+/.test(story.title + " " + story.display_name + " " + story.text);
  }
  function render(stories) {
    list.replaceChildren(); var approved = stories.filter(valid);
    status.textContent = approved.length ? approved.length + (approved.length === 1 ? " reader story" : " reader stories") : "No reader stories have been published yet. You can share an experience for editorial review.";
    approved.forEach(function (story) {
      var card = node("article"); card.className = "reader-story";
      card.append(node("p", "PERSONAL EXPERIENCE"), node("h3", story.title), node("p", "Shared by " + (story.display_name || "A reader")));
      story.text.split(/\n\s*\n/).forEach(function (paragraph) { card.append(node("p", paragraph)); });
      if (story.introductions === "ask-first") {
        var button = node("button", "Request an introduction"); button.type = "button"; button.className = "quiet-button"; button.setAttribute("data-reader-form", "connect"); button.setAttribute("data-introduction-id", story.id); button.setAttribute("data-introduction-name", story.display_name || "this contributor"); card.append(button, node("p", "This contributor is open to being asked. Editors handle requests; both people must agree before contact details are exchanged."));
      } else card.append(node("p", "Shared for reading. This contributor is not accepting introduction requests."));
      list.append(card);
    });
  }
  function load() {
    if (loading) return; loading = true; retry.hidden = true; status.textContent = "Loading reader stories…";
    return fetch("data/community-stories.json", {cache: "no-cache"}).then(function (response) { if (!response.ok) throw new Error("Stories unavailable"); return response.json(); }).then(function (data) { if (!data || data.version !== 1 || !Array.isArray(data.stories) || data.stories.length > 100) throw new Error("Invalid stories"); render(data.stories); }).catch(function () { status.textContent = "Reader stories could not load. Try again below; you can still submit a story to the editors."; retry.hidden = false; }).finally(function () { loading = false; });
  }
  retry.addEventListener("click", load); load();
})();
