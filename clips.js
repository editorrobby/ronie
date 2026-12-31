/* LOOPING CLIPS: animate in and out as you scroll.
   This file works on its own. It can't affect script.js. */
(function () {
  var clips = Array.from(document.querySelectorAll(".clip"));
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var waiting = false;

  // A clip whose file isn't there yet is hidden, and so is the whole section
  // if none are there. They appear by themselves once you add the files.
  function hideMissing(clip) {
    clip.hidden = true;
    var section = document.getElementById("clips");
    if (section && clips.every(function (c) { return c.hidden; })) section.hidden = true;
  }
  clips.forEach(function (clip) {
    var video = clip.querySelector("video");
    if (!video) return;
    if (video.error || video.networkState === 3) hideMissing(clip);
    video.addEventListener("error", function () { hideMissing(clip); });
  });

  function update() {
    waiting = false;
    var height = window.innerHeight;
    var perRow = window.innerWidth <= 700 ? 2 : 3;

    clips.forEach(function (clip, i) {
      var box = clip.getBoundingClientRect();
      var past = box.bottom < height * 0.16;            // nearly gone at the top
      var isIn = !past && box.top < height * 0.9;       // has come up from the bottom

      clip.style.setProperty("--delay", (i % perRow) * 0.09 + "s");
      clip.classList.toggle("is-in", isIn || calm);
      clip.classList.toggle("is-past", past && !calm);

      // Loop while near the screen, rest when far away (saves battery)
      var video = clip.querySelector("video");
      if (!video) return;
      var near = box.bottom > -height * 0.3 && box.top < height * 1.3;
      if (near && video.paused) video.play().catch(function () {});
      if (!near && !video.paused) video.pause();
    });
  }

  function onScroll() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);
  document.addEventListener("visibilitychange", onScroll);
  update();
})();
