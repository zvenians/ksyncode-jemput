"use strict";
(() => {
  const homes = [
    [170, 460],
    [201, 501],
    [178, 412],
    [226, 490],
    [185, 476],
    [220, 440],
    [165, 505],
  ];
  const destinations = [
    [612, 197],
    [567, 161],
    [630, 238],
    [579, 207],
  ];
  const startTimes = [375, 365, 380, 355, 370, 360, 345];
  const route = $("route"),
    slider = $("travel"),
    play = $("play");
  let frame,
    progress = 0.4,
    last = 0,
    reverse = false,
    lengthPx;
  function localTime() {
    $("clock").textContent =
      new Date().toLocaleTimeString("id-ID", {
        timeZone: "Asia/Makassar",
        hour: "2-digit",
        minute: "2-digit",
      }) + " WITA";
  }
  localTime();
  setInterval(localTime, 15000);
  function place(el, x, y) {
    el.style.left = x / 8 + "%";
    el.style.top = y / 7 + "%";
  }
  function render() {
    const pos = reverse ? 1 - progress : progress;
    const point = route.getPointAtLength(pos * lengthPx);
    place($("bus"), point.x, point.y);
    $("done").style.strokeDasharray = lengthPx + " " + lengthPx;
    $("done").style.strokeDashoffset =
      (reverse ? -1 : 1) * (1 - progress) * lengthPx;
    slider.value = Math.round(progress * 100);
    const departure = reverse ? 840 : startTimes[$("area").selectedIndex];
    const min =
      departure +
      Math.round(
        progress *
          (410 -
            startTimes[$("area").selectedIndex] +
            $("school").selectedIndex * 3),
      );
    $("eta").textContent =
      String(Math.floor(min / 60)).padStart(2, "0") +
      "." +
      String(min % 60).padStart(2, "0");
    $("status").textContent =
      progress === 1
        ? reverse
          ? "Tiba di rumah"
          : "Tiba di sekolah"
        : progress === 0
          ? "Siap berangkat"
          : reverse
            ? "Menuju rumah"
            : "Menuju sekolah";
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    play.textContent = "▶";
    play.setAttribute("aria-label", "Putar simulasi");
  }
  function tick(now) {
    if (last)
      progress = Math.min(1, progress + Math.min(now - last, 80) / 16000);
    last = now;
    render();
    if (progress === 1) stop();
    else frame = requestAnimationFrame(tick);
  }
  function start() {
    if (progress === 1) progress = 0;
    play.textContent = "Ⅱ";
    play.setAttribute("aria-label", "Jeda simulasi");
    frame = requestAnimationFrame(tick);
  }
  function changeRoute() {
    stop();
    reverse = $("kind").selectedIndex === 2;
    const i = $("area").selectedIndex,
      j = $("school").selectedIndex;
    const [x, y] = homes[i],
      [a, b] = destinations[j];
    place($("home"), x, y);
    place($("campus"), a, b);
    $("home").firstChild.textContent = areas[i];
    $("campus").firstChild.textContent = schools[j];
    const path =
      "M" +
      x +
      " " +
      y +
      " L242 402 Q253 395 267 402 L338 420 Q353 423 360 410 L423 245 Q429 228 446 234 L542 273 Q556 279 566 263 L" +
      a +
      " " +
      b;
    route.setAttribute("d", path);
    $("done").setAttribute("d", path);
    lengthPx = route.getTotalLength();
    $("bus").firstElementChild.style.scale = reverse ? "-1 1" : "1";
    document.querySelector("#finder label:first-child span").textContent =
      reverse ? "Ke" : "Dari";
    document.querySelector("#finder label:nth-child(2) span").textContent =
      reverse ? "Dari" : "Ke";
    progress = 0.4;
    render();
  }
  for (const id of ["area", "school", "kind"])
    $(id).addEventListener("change", changeRoute);
  play.onclick = () => (frame ? stop() : start());
  slider.oninput = () => {
    stop();
    progress = Number(slider.value) / 100;
    render();
  };
  changeRoute();
})();
