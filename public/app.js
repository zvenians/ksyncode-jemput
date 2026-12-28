"use strict";
const $ = (id) => document.getElementById(id);
const modal = document.querySelector("dialog");
const areas = [
  "Balikpapan Baru",
  "Sepinggan",
  "Damai",
  "Batu Ampar",
  "Gunung Sari",
  "Klandasan",
  "Manggar",
];
const schools = [
  "SD Tunas Pesisir",
  "SMP Bukit Ceria",
  "SD Pelita Teluk",
  "SMA Cakrawala",
];
const families = ["Ibu Rani", "Ayah Adi", "Tante Lia"];
const morning = [
  "Mobil menuju rumah",
  "Nara naik di depan rumah",
  "Mobil menuju sekolah",
  "Nara tiba di gerbang sekolah",
  "Guru piket menerima Nara",
];
const times = ["06.10", "06.15", "06.25", "06.35", "06.37"];
const key = "jemput-v1";
const initial = () => ({
  orders: [],
  guardian: 0,
  phase: 1,
  alerts: [],
  closed: false,
  incident: "",
  delay: 0,
});
let db = initial(),
  timer,
  view,
  preview = 0,
  selected,
  temporary = false;
try {
  db = JSON.parse(localStorage.getItem(key)) || db;
} catch {
  temporary = true;
}
function save(note) {
  if (note) db.alerts.unshift(note);
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {
    temporary = true;
  }
}
const money = (n) => "Rp" + n.toLocaleString("id-ID");
const options = (list) => list.map((x) => `<option>${x}</option>`).join("");
const btn = (action, label, style = "dark") =>
  `<button type="button" class="${style}" data-open="${action}">${label}</button>`;
const row = (a, b) => `<div class="row"><span>${a}</span><b>${b}</b></div>`;
const bar = (...items) => `<div class="bar">${items.join("")}</div>`;
const note = (a, b) => `<div class="note"><strong>${a}</strong>${b}</div>`;
const consent = (label) =>
  `<label><input required type="checkbox"> ${label}</label>`;
const dateStr = (d) => d.toISOString().slice(0, 10);
const today = new Date(Date.now() + 28800000);
function calendar(day, count) {
  const d = new Date(day + "T00:00:00Z"),
    out = [];
  while (out.length < count) {
    if (d.getUTCDay() % 6) out.push(dateStr(d));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}
today.setUTCDate(today.getUTCDate() + 1);
const start = calendar(dateStr(today), 1)[0];
const fmt = (d) =>
  new Date(d).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
$("area").innerHTML = options(areas);
$("school").innerHTML = options(schools);
$("menu").onclick = () =>
  $("menu").setAttribute("aria-expanded", $("links").classList.toggle("show"));
$("links").onclick = () => {
  if ($("links").classList.contains("show")) $("menu").click();
};
$("close").onclick = () => modal.close();
modal.onclose = () => clearInterval(timer);
document.addEventListener("click", (e) => {
  const action = e.target.closest("[data-open]")?.dataset.open;
  if (action) go(action);
});
function show(title, html) {
  $("screen").innerHTML =
    `<small>Simulasi • ${temporary ? "Sesi sementara" : "Tersimpan di browser ini"}</small><h2 id="title" tabindex="-1">${title}</h2>${html}`;
  if (!modal.open) modal.showModal();
  $("title").focus({ preventScroll: true });
  modal.scrollTop = 0;
}
function form(callback) {
  $("form").onsubmit = (e) => {
    e.preventDefault();
    callback();
  };
}
const error = () => '<div role="alert" id="error"></div>';
$("finder").onsubmit = (e) => {
  e.preventDefault();
  go("quote");
};
const startTimes = [375, 365, 380, 355, 370, 360, 345];
function formatTime(min) {
  return (
    String(Math.floor(min / 60)).padStart(2, "0") +
    "." +
    String(min % 60).padStart(2, "0")
  );
}
function tripInfo() {
  const ai = $("area").selectedIndex,
    si = $("school").selectedIndex,
    k = $("kind").selectedIndex;
  const fare = (18000 + 2000 * Math.abs(ai - si)) * (k ? 1 : 1.6);
  const pickup = formatTime(startTimes[ai]);
  const time = [pickup + " & 14.00", pickup, "14.00"][k] + " WITA";
  const duration = 410 - startTimes[ai] + si * 3;
  return { ai, si, k, fare, time, duration };
}
function ticket() {
  const { ai, si, fare, time, duration } = tripInfo();
  $("number").textContent = String.fromCharCode(65 + ai) + "0" + (si + 1);
  $("cost").textContent = money(
    Math.round(fare * ($("plan").selectedIndex ? 1 : 16)),
  );
  $("when").innerHTML = time + "<br>" + duration + " menit per arah";
}
$("finder").addEventListener("change", ticket);
ticket();
function quote() {
  const { ai, si, k, fare, time } = tripInfo();
  const route =
      k === 2
        ? schools[si] + " → " + areas[ai]
        : areas[ai] + (k ? " → " : " ↔ ") + schools[si],
    kind = $("kind").value;
  show(
    "Pilihan jemputan",
    note(route, kind + " · " + time) +
      `<form id="form">
 <label>Paket<select id="pack">${options(["Bulanan · 20 hari sekolah", "Harian · 1 hari"])}</select></label>
 <label>Mulai tanggal<input type="date" required min="${start}" id="date" value="${start}"></label>
 <label>Penumpang contoh<select id="kids">${options(["Nara", "Bima", "Nara & Bima"])}</select></label>
 <div id="total" aria-live="polite"></div>${consent("Saya paham ini pesanan simulasi.")}${error()}<button>Ajukan jemputan</button></form>`,
  );
  $("pack").selectedIndex = $("plan").selectedIndex;
  $("pack").onchange = () => {
    $("plan").selectedIndex = $("pack").selectedIndex;
    ticket();
  };
  let order;
  function calculate() {
    const daily = $("pack").selectedIndex,
      idx = $("kids").selectedIndex,
      date = $("date").value;
    order = null;
    if (
      !date ||
      date < start ||
      !new Date(date).getUTCDay() ||
      new Date(date).getUTCDay() === 6
    ) {
      $("total").innerHTML =
        "Pilih hari Senin sampai Jumat mulai " + fmt(start) + ".";
      return;
    }
    const days = calendar(date, daily ? 1 : 20),
      kids = $("kids").value,
      price = Math.round(fare * (daily ? 1 : 16) * (idx === 2 ? 2 : 1));
    order = {
      route,
      kind,
      k,
      time,
      days,
      kids,
      price,
      status: "Diajukan",
      absent: [],
      pack: $("pack").value,
      id: 1001 + db.orders.length,
    };
    $("total").innerHTML =
      row("Total " + (idx === 2 ? 2 : 1) + " anak", money(price)) +
      "<small>" +
      fmt(date) +
      (daily ? "" : " sampai " + fmt(days.at(-1))) +
      "</small>";
  }
  $("form").oninput = calculate;
  calculate();
  form(() => {
    calculate();
    if (!order) return;
    if (
      db.orders.some(
        (o) =>
          !["Dibatalkan", "Ditolak"].includes(o.status) &&
          (!k || !o.k || k === o.k) &&
          o.days.some((day) => order.days.includes(day)) &&
          o.kids.split(" & ").some((name) => order.kids.includes(name)),
      )
    ) {
      $("error").innerHTML =
        "Jadwal anak sudah terisi. Pilih tanggal atau perjalanan lain." +
        btn("family", "Lihat pesanan");
      return;
    }
    db.orders.unshift(order);
    selected = order.id;
    save("Pengajuan #" + selected + " masuk.");
    go("order");
  });
}
function family() {
  show(
    "Portal Orang Tua",
    note("Nara • SD Tunas Pesisir", statusText()) +
      bar(
        btn("tracking", "Pantau Nara", ""),
        btn("schedule", "Jadwal"),
        btn("guardian", "Penerima & PIN"),
        btn("alerts", "Kabar (" + db.alerts.length + ")"),
      ) +
      "<h3>Pesanan keluarga</h3>" +
      (db.orders
        .map((o) =>
          row(
            "#" + o.id + " · " + o.kids + " · " + o.status,
            btn("id" + o.id, "Detail"),
          ),
        )
        .join("") ||
        "<p>Belum ada pesanan. Coba cari rute dari area rumah.</p>") +
      btn("new", "Cari rute baru") +
      bar(btn("driver", "Pengemudi", "plain"), btn("ops", "Operator", "plain")),
  );
}
function orderDetail(o) {
  show(
    "Pesanan #" + o.id,
    note(o.status, o.route) +
      "<div>" +
      row(o.kids, o.kind) +
      row(o.pack, o.time) +
      row("Mulai", fmt(o.days[0])) +
      row("Terakhir", fmt(o.days.at(-1))) +
      row("Total", money(o.price)) +
      "</div>" +
      (o.status === "Diajukan"
        ? "<p>Tunggu persetujuan operator atau coba peran operator untuk meninjau pengajuan.</p>" +
          btn("ops", "Tinjau sebagai operator")
        : o.status === "Disetujui"
          ? btn("pay", "Simulasikan pembayaran", "")
          : o.status === "Lunas"
            ? bar(
                btn("schedule", "Jadwal & izin"),
                btn("print", "Cetak kuitansi", ""),
              )
            : "") +
      bar(
        btn("family", "Portal Orang Tua"),
        ...(["Diajukan", "Disetujui"].includes(o.status)
          ? [btn("cancel", "Batalkan", "plain")]
          : []),
      ),
  );
}
function schedule() {
  const active = db.orders.filter((o) => o.status === "Lunas");
  show(
    "Jadwal & izin",
    active.length
      ? "<p>Pilih Izin untuk melewatkan satu hari bagi semua anak di pesanan itu. Izin bisa dibatalkan dan tidak mengubah tarif.</p>" +
          active
            .map(
              (o) =>
                `<div><h3>#${o.id} · ${o.kids}</h3>${o.kind} • ${o.time}${o.days.map((day) => row(fmt(day), btn("skip/" + o.id + "/" + day, o.absent.includes(day) ? "Batalkan izin" : "Izin", o.absent.includes(day) ? "" : "dark"))).join("")}</div>`,
            )
            .join("") +
          btn("family", "Kembali")
      : "<p>Jadwal muncul setelah pembayaran simulasi. Perjalanan contoh Nara tersedia di menu Pantau Nara.</p>" +
          bar(btn("new", "Buat pesanan"), btn("family", "Kembali", "plain")),
  );
}
const phases = [
  "Menunggu jemputan di sekolah",
  "Nara naik dari sekolah",
  "Dalam perjalanan pulang",
  "Tiba di rumah",
  "Diserahkan kepada ",
];
const statusText = () =>
  phases[db.phase] +
  (db.phase === 4 ? families[db.guardian] : "") +
  (db.incident ? " · Laporan aktif, perjalanan dijeda" : "");
const eta = () =>
  db.phase >= 3
    ? "Sudah tiba"
    : "Perkiraan tiba 14." + String(25 + db.delay).padStart(2, "0") + " WITA";
const pin = () => ["4628", "7352", "8641"][db.guardian];
const van = "Pak Arif • Minibus kuning • KT 01 DEMO";
function tracking() {
  show(
    "Perjalanan pulang",
    note(statusText(), eta()) +
      `<progress max="4" value="${db.phase}" aria-label="Tahap perjalanan"></progress>${van}<p>SD Tunas Pesisir ke Balikpapan Baru. Status mengikuti tindakan pengemudi di demo ini.</p>` +
      bar(
        btn("guardian", "Penerima & PIN"),
        btn("driver", "Coba jadi pengemudi", ""),
        btn("family", "Kembali", "plain"),
      ),
  );
}
function guardian() {
  show(
    "Penerima di rumah",
    "<p>Pengemudi mencocokkan nama penerima dan PIN sebelum menyerahkan anak. Jika berbeda, pengemudi menunggu arahan operator.</p>" + note(
      families[db.guardian],
      db.phase === 4
        ? "PIN sudah digunakan"
        : "PIN demo untuk pengemudi • " + pin(),
    ) +
      (db.phase < 4
        ? `<form id="form"><label>Ganti penerima<select id="guardian">${options(families)}</select></label><button>Simpan penerima</button></form>`
        : "") +
      bar(
        btn("family", "Portal Orang Tua"),
        btn("driver", "Pengemudi", "plain"),
      ),
  );
  if (db.phase < 4) {
    $("guardian").selectedIndex = db.guardian;
    form(() => {
      db.guardian = $("guardian").selectedIndex;
      save("Penerima dipilih · " + families[db.guardian]);
      guardian();
    });
  }
}
function driver() {
  const phase = db.phase;
  const controls =
    phase < 3
      ? btn(
          "advance",
          ["Konfirmasi Nara naik", "Mulai perjalanan", "Konfirmasi tiba"][
            phase
          ],
          "",
        )
      : phase === 3
        ? `<form id="form">${consent("Saya sudah mencocokkan penerima dengan " + families[db.guardian] + ".")}<label>PIN penerima<input inputmode="numeric" id="pin" required pattern="[0-9]{4}" maxlength="4"></label>${error()}<button>Konfirmasi serah terima</button></form>`
        : db.closed
          ? "<p>Kabin sudah diperiksa. Perjalanan selesai.</p>"
          : `<form id="form">${consent("Seluruh kursi dan kabin sudah diperiksa.")}<button>Tutup perjalanan</button></form>`;
  show(
    "Pengemudi",
    van +
      note("Nara · " + statusText(), eta()) +
      (db.incident
        ? "<p>" + db.incident + " · Tunggu tindak lanjut operator.</p>"
        : controls) +
      bar(
        ...(!db.incident && phase < 4
          ? [btn("report", "Laporkan kendala", "plain")]
          : []),
        btn("ops", "Operator"),
        btn("family", "Portal Orang Tua", "plain"),
      ) +
      (db.closed ? btn("repeat", "Ulangi perjalanan contoh") : ""),
  );
  if (!db.incident && phase === 3)
    form(() => {
      if ($("pin").value !== pin()) {
        $("error").textContent =
          "PIN tidak cocok. Tunda serah terima dan hubungi operator.";
        return;
      }
      go("advance");
    });
  if (phase === 4 && !db.closed)
    form(() => {
      db.closed = true;
      save("Pemeriksaan kabin selesai.");
      driver();
    });
}
function ops() {
  show(
    "Operator",
    note("Perjalanan contoh", statusText()) +
      (db.incident
        ? note(db.incident, "Tinjau laporan sebelum melanjutkan.") +
          btn("resolve", "Tandai sudah ditangani", "")
        : "") +
      bar(btn("driver", "Pengemudi"), btn("family", "Orang tua", "plain")) +
      "<h3>Daftar pesanan</h3>" +
      (db.orders
        .map(
          (o) =>
            `<div class="note">#${o.id} · ${o.status}<strong>${o.kids}</strong>${o.route}<br>${o.kind} · ${o.time}<br>${fmt(o.days[0])} · ${money(o.price)}<br>${o.absent.length ? "Izin " + o.absent.map(fmt).join(", ") : ""}${o.status === "Diajukan" ? bar(btn("ok" + o.id, "Setujui"), btn("no" + o.id, "Tolak", "plain")) : btn("id" + o.id, "Lihat detail", "plain")}</div>`,
        )
        .join("") || "<p>Belum ada pengajuan.</p>") +
      (db.orders.length ? btn("export", "Unduh CSV") : "") +
      btn("new", "Cari rute", "plain"),
  );
}
function csv() {
  const a = document.createElement("a");
  const lines = [
    [
      "Pesanan",
      "Anak",
      "Rute",
      "Perjalanan",
      "Tanggal",
      "Jam",
      "Tarif",
      "Status",
      "Izin",
    ],
    ...db.orders.flatMap((o) =>
      o.days.map((d) => [
        o.id,
        o.kids,
        o.route,
        o.kind,
        d,
        o.time,
        o.price,
        o.status,
        o.absent.includes(d) ? "Ya" : "Tidak",
      ]),
    ),
  ];
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + lines.map((l) => l.join(",")).join("\r\n")], {
      type: "text/csv",
    }),
  );
  a.download = "jadwal-ksyncode.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function demo() {
  show(
    "Jemputan pagi Nara",
    `<div id="scene" aria-live="polite"></div><progress max="4" value="${preview}" id="progress" aria-label="Tahap"></progress>${van}${bar(btn("play", "Putar simulasi"), btn("next", "Berikutnya", ""), btn("family", "Portal Orang Tua", "plain"))}`,
  );
  const draw = () => {
    $("scene").innerHTML = note(times[preview] + " WITA", morning[preview]);
    $("progress").value = preview;
    $("screen").querySelector("[data-open=next]").textContent =
      preview === 4 ? "Ulangi" : "Berikutnya";
  };
  draw();
  const play = $("screen").querySelector("[data-open=play]");
  const stop = () => {
    clearInterval(timer);
    timer = null;
    play.textContent = "Putar simulasi";
  };
  const next = () => {
    preview = (preview + 1) % 5;
    draw();
    if (preview === 4) stop();
  };
  play.onclick = () => {
    if (timer) return stop();
    if (preview === 4) next();
    play.textContent = "Jeda";
    timer = setInterval(next, 2300);
  };
  $("screen").querySelector("[data-open=next]").onclick = () => {
    stop();
    next();
  };
}
function go(action) {
  if (["play", "next"].includes(action)) return;
  clearInterval(timer);
  timer = null;
  if (action === "trip") {
    preview = 0;
    return demo();
  }
  if (/^(ok|no|id)\d+$/.test(action)) selected = +action.slice(2);
  const o = db.orders.find((x) => x.id === selected);
  if (action.startsWith("id")) return orderDetail(o);
  if (/^(ok|no)\d+$/.test(action) && o.status === "Diajukan") {
    o.status = action.startsWith("ok") ? "Disetujui" : "Ditolak";
    save("#" + o.id + " · " + o.status);
    return ops();
  }
  if (action.startsWith("skip/")) {
    const [, id, day] = action.split("/"),
      item = db.orders.find((x) => x.id === +id);
    const off = item.absent.includes(day);
    item.absent = off
      ? item.absent.filter((d) => d !== day)
      : [...item.absent, day];
    save("#" + id + " · " + (off ? "Ikut kembali " : "Izin ") + fmt(day));
    const button = $("screen").querySelector('[data-open="' + action + '"]');
    button.textContent = off ? "Izin" : "Batalkan izin";
    button.className = off ? "dark" : "";
    return;
  }
  const handlers = {
    family,
    tracking,
    driver,
    ops,
    guardian,
    schedule,
    quote,
    export: csv,
    order: () => orderDetail(o),
    print: () => window.print(),
    new: () => {
      modal.close();
      location.hash = "rute";
      $("area").focus();
    },
    alerts: () =>
      show(
        "Kabar keluarga",
        (db.alerts.map((t) => `<div class="row">${t}</div>`).join("") ||
          "Belum ada kabar baru.") + btn("family", "Kembali"),
      ),
    cancel: () =>
      show(
        "Batalkan #" + selected + "?",
        bar(btn("cancelled", "Ya, batalkan"), btn("order", "Kembali", "plain")),
      ),
    cancelled: () => {
      o.status = "Dibatalkan";
      save("#" + selected + " dibatalkan.");
      orderDetail(o);
    },
    pay: () =>
      show(
        "Pembayaran simulasi",
        note(
          money(o.price),
          "Pesanan #" + selected + " · Tidak ada dana yang berpindah.",
        ) +
          bar(
            btn("paid", "Tandai lunas", ""),
            btn("order", "Kembali", "plain"),
          ),
      ),
    paid: () => {
      o.status = "Lunas";
      save("#" + selected + " lunas. Jadwal tersedia.");
      orderDetail(o);
    },
    advance: () => {
      db.phase++;
      save(statusText());
      driver();
    },
    report: () => {
      show(
        "Laporan ke operator",
        `<form id="form"><label>Kendala<select id="issue">${options(["Terlambat 10 menit", "Penerima tidak cocok", "Gangguan kendaraan"])}</select></label><button>Catat laporan simulasi</button></form>` +
          btn("driver", "Kembali", "plain"),
      );
      form(() => {
        db.incident = $("issue").value;
        if (!$("issue").selectedIndex) db.delay = 10;
        save(db.incident);
        driver();
      });
    },
    resolve: () => {
      db.incident = "";
      save("Operator menandai kendala selesai.");
      ops();
    },
    repeat: () => {
      db.phase = 0;
      db.delay = 0;
      db.closed = false;
      save("Perjalanan pulang dimulai ulang.");
      driver();
    },
    reset: () =>
      show(
        "Reset data demo?",
        "<p>Pesanan, izin dan kabar di browser ini akan dihapus.</p>" +
          bar(btn("clear", "Ya, reset"), btn("family", "Kembali", "plain")),
      ),
    clear: () => {
      db = initial();
      save();
      family();
    },
  };
  handlers[action]?.();
}
