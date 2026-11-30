/* Pages behind the coming-soon password: without it, go to the coming-soon page. */
(function () {
  var ok = false;
  try { ok = localStorage.getItem("mn-key") === "1e39f3691a7dcd34ef2e5d19e3fd1f640ed375443b8c539ddf54581276657502"; } catch (e) {}
  /* the password stays until Markus says the site opens; then: if (true) ok = true; */
  if (!ok) { document.documentElement.style.visibility = "hidden"; location.replace("./"); }
})();
