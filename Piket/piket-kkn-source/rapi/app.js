(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([
  "object" == typeof document ? document.currentScript : void 0,
  12415,
  (a) => {
    "use strict";
    var b = a.i(43476),
      c = a.i(71645);
    let d = ["masak", "cuci", "bersih", "libur"],
      e = {
        masak: {
          label: "Belanja & Masak",
          short: "Masak",
          emoji: "🛒",
          color: "#EC835A",
          soft: "#F7D8CB",
          ink: "#7A3415",
        },
        cuci: {
          label: "Cuci Peralatan Masak",
          short: "Cuci alat",
          emoji: "🍳",
          color: "#6DA7EC",
          soft: "#CDE2FB",
          ink: "#1D4C82",
        },
        bersih: {
          label: "Bersih-bersih Posko",
          short: "Bersih posko",
          emoji: "🧹",
          color: "#55BF50",
          soft: "#CAEAC7",
          ink: "#1F5A1C",
        },
        libur: {
          label: "Libur",
          short: "Libur",
          emoji: "🌴",
          color: "#A096EB",
          soft: "#DFDBFD",
          ink: "#3E3480",
        },
      };
    function f(a, b) {
      for (let c of d) if (a[c].includes(b)) return c;
      return null;
    }
    function g(a = new Date()) {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(a);
    }
    function h(a, b) {
      return a.days.find((a) => a.date === b);
    }
    let i = {
      long: { weekday: "long", day: "numeric", month: "long" },
      short: { weekday: "short", day: "numeric", month: "short" },
      range: { day: "numeric", month: "short" },
    };
    function j(a, b = "long") {
      return new Intl.DateTimeFormat("id-ID", {
        ...i[b],
        timeZone: "UTC",
      }).format(new Date(`${a}T00:00:00Z`));
    }
    function k(a, b) {
      let c = a.days[0],
        d = a.days[a.days.length - 1];
      if (!c || !c.date || !d || !d.date) return { kind: "nodates" };
      if (b < c.date) {
        var e;
        return {
          kind: "before",
          daysLeft:
            ((e = c.date),
            Math.round(
              (Date.parse(`${e}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) /
                864e5,
            )),
          first: c,
        };
      }
      if (b > d.date) return { kind: "after", last: d };
      let f = h(a, b);
      return f ? { kind: "during", today: f } : { kind: "nodates" };
    }
    function l(a) {
      return (
        !!a &&
        "object" == typeof a &&
        Array.isArray(a.days) &&
        Array.isArray(a.names) &&
        a.days.every((a) => "number" == typeof a.day && Array.isArray(a.masak))
      );
    }
    let m = "piket:name",
      n = "piket:schedule",
      o = "piket:subName",
      p = "piket:installDismissed";
    function q(a) {
      try {
        return localStorage.getItem(a);
      } catch {
        return null;
      }
    }
    function r(a, b) {
      try {
        null === b ? localStorage.removeItem(a) : localStorage.setItem(a, b);
      } catch {}
    }
    function s() {
      let a = navigator.userAgent;
      return (
        /iPad|iPhone|iPod/.test(a) ||
        ("MacIntel" === navigator.platform && navigator.maxTouchPoints > 1)
      );
    }
    function t() {
      return (
        window.matchMedia("(display-mode: standalone)").matches ||
        !0 === navigator.standalone
      );
    }
    function u(a = 8e3) {
      return Promise.race([
        navigator.serviceWorker.ready,
        new Promise((b, c) =>
          setTimeout(
            () => c(Error("Service worker belum siap. Muat ulang halaman.")),
            a,
          ),
        ),
      ]);
    }
    async function v(a, b, c = "POST") {
      let d = await fetch(a, {
          method: c,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(b),
        }),
        e = await d.json().catch(() => ({}));
      if (!d.ok || !1 === e.ok) throw Error(e.error || `Gagal (${d.status})`);
      return e;
    }
    function w({ names: a, current: c, onPick: d, onCancel: e }) {
      let f = [...a].sort((a, b) => a.localeCompare(b, "id"));
      return (0, b.jsxs)("section", {
        className: "card",
        children: [
          (0, b.jsx)("h2", { children: "Kamu siapa?" }),
          (0, b.jsx)("p", {
            className: "muted",
            children: "Pilih nama kamu sekali aja. Bisa diganti kapan pun.",
          }),
          (0, b.jsx)("div", {
            className: "name-grid",
            children: f.map((a) =>
              (0, b.jsx)(
                "button",
                {
                  className: a === c ? "name-btn selected" : "name-btn",
                  onClick: () => d(a),
                  children: a,
                },
                a,
              ),
            ),
          }),
          e &&
            (0, b.jsx)("button", {
              className: "link",
              onClick: e,
              children: "Batal",
            }),
        ],
      });
    }
    function x({ name: a }) {
      let [d, e] = (0, c.useState)("checking"),
        [f, g] = (0, c.useState)(null),
        [h, i] = (0, c.useState)(null);
      return (
        (0, c.useEffect)(() => {
          fetch("/api/config")
            .then((a) => a.json())
            .then((a) => i(a.vapidPublicKey ?? null))
            .catch(() => void 0);
        }, []),
        (0, c.useEffect)(() => {
          let b = !1;
          return (
            (async () => {
              if (!(
                "serviceWorker" in navigator &&
                "PushManager" in window &&
                "Notification" in window
              ))
                return void e(s() && !t() ? "need-install" : "unsupported");
              if ("denied" === Notification.permission) return void e("denied");
              try {
                let c = await u(),
                  d = await c.pushManager.getSubscription();
                if (b) return;
                d && "granted" === Notification.permission
                  ? (e("on"),
                    q(o) !== a &&
                      (await v("/api/subscribe", {
                        name: a,
                        subscription: d.toJSON(),
                      }),
                      r(o, a)))
                  : e("off");
              } catch {
                b || e("off");
              }
            })(),
            () => {
              b = !0;
            }
          );
        }, [a]),
        (0, b.jsxs)("section", {
          className: "card notify",
          children: [
            (0, b.jsxs)("div", {
              className: "card-head",
              children: [
                (0, b.jsx)("span", {
                  className: "card-icon",
                  "aria-hidden": !0,
                  children: "🔔",
                }),
                (0, b.jsxs)("div", {
                  children: [
                    (0, b.jsx)("h2", { children: "Pengingat piket" }),
                    (0, b.jsx)("p", {
                      className: "muted",
                      children:
                        "Tiap malam sekitar jam 7 kamu dapat info piket besok.",
                    }),
                  ],
                }),
              ],
            }),
            "checking" === d &&
              (0, b.jsx)("p", { className: "muted", children: "Memeriksa…" }),
            "need-install" === d &&
              (0, b.jsx)("p", {
                className: "hint",
                children:
                  "Di iPhone, notifikasi hanya jalan kalau aplikasi ini sudah dipasang di layar utama. Ikuti panduan pasang di bawah, lalu buka dari ikonnya.",
              }),
            "unsupported" === d &&
              (0, b.jsx)("p", {
                className: "hint",
                children:
                  "Browser ini belum mendukung notifikasi. Coba buka pakai Chrome (Android) atau Safari (iPhone).",
              }),
            "denied" === d &&
              (0, b.jsx)("p", {
                className: "hint",
                children:
                  "Notifikasi diblokir. Buka pengaturan aplikasi atau situs ini di HP, izinkan notifikasi, lalu buka ulang aplikasinya.",
              }),
            ("off" === d || "busy" === d) &&
              (0, b.jsx)("button", {
                className: "btn primary",
                onClick: async function () {
                  if ((g(null), !h))
                    return void g({
                      text: "Server notifikasi belum siap. Coba lagi sebentar lagi.",
                      tone: "err",
                    });
                  let b = await Notification.requestPermission();
                  if ("granted" !== b)
                    return void e("denied" === b ? "denied" : "off");
                  e("busy");
                  try {
                    let b = await u(),
                      c = (function (a) {
                        let b = "=".repeat((4 - (a.length % 4)) % 4),
                          c = atob(
                            (a + b).replace(/-/g, "+").replace(/_/g, "/"),
                          ),
                          d = new Uint8Array(new ArrayBuffer(c.length));
                        for (let a = 0; a < c.length; a++)
                          d[a] = c.charCodeAt(a);
                        return d;
                      })(h),
                      d = await b.pushManager.getSubscription();
                    if (!d)
                      try {
                        d = await b.pushManager.subscribe({
                          userVisibleOnly: !0,
                          applicationServerKey: c,
                        });
                      } catch {
                        let a = await b.pushManager.getSubscription();
                        (await a?.unsubscribe(),
                          (d = await b.pushManager.subscribe({
                            userVisibleOnly: !0,
                            applicationServerKey: c,
                          })));
                      }
                    (await v("/api/subscribe", {
                      name: a,
                      subscription: d.toJSON(),
                    }),
                      r(o, a),
                      e("on"),
                      g({
                        text: "Pengingat aktif. Coba kirim notif tes.",
                        tone: "ok",
                      }));
                  } catch (a) {
                    (e("off"),
                      g({
                        text:
                          a instanceof Error
                            ? a.message
                            : "Gagal menyalakan pengingat",
                        tone: "err",
                      }));
                  }
                },
                disabled: "busy" === d,
                children: "busy" === d ? "Sebentar…" : "Nyalakan pengingat",
              }),
            "on" === d &&
              (0, b.jsxs)(b.Fragment, {
                children: [
                  (0, b.jsxs)("p", {
                    className: "status-on",
                    children: [
                      (0, b.jsx)("span", {
                        className: "dot",
                        "aria-hidden": !0,
                      }),
                      " Aktif untuk ",
                      (0, b.jsx)("b", { children: a }),
                    ],
                  }),
                  (0, b.jsxs)("div", {
                    className: "btn-row",
                    children: [
                      (0, b.jsx)("button", {
                        className: "btn",
                        onClick: async function () {
                          g(null);
                          try {
                            let b = await u(),
                              c = await b.pushManager.getSubscription();
                            if (!c)
                              throw Error(
                                "Langganan tidak ditemukan. Nyalakan ulang pengingat.",
                              );
                            (await v("/api/test-push", {
                              name: a,
                              subscription: c.toJSON(),
                            }),
                              g({
                                text: "Notif tes dikirim. Cek HP kamu.",
                                tone: "ok",
                              }));
                          } catch (a) {
                            g({
                              text:
                                a instanceof Error
                                  ? a.message
                                  : "Gagal kirim tes",
                              tone: "err",
                            });
                          }
                        },
                        children: "Kirim notif tes",
                      }),
                      (0, b.jsx)("button", {
                        className: "btn ghost",
                        onClick: async function () {
                          (g(null), e("busy"));
                          try {
                            let a = await u(),
                              b = await a.pushManager.getSubscription();
                            (b &&
                              (await v(
                                "/api/subscribe",
                                { endpoint: b.endpoint },
                                "DELETE",
                              ).catch(() => void 0),
                              await b.unsubscribe()),
                              r(o, null),
                              e("off"));
                          } catch (a) {
                            (e("on"),
                              g({
                                text:
                                  a instanceof Error
                                    ? a.message
                                    : "Gagal mematikan",
                                tone: "err",
                              }));
                          }
                        },
                        children: "Matikan",
                      }),
                    ],
                  }),
                ],
              }),
            f &&
              (0, b.jsx)("p", {
                className: "ok" === f.tone ? "msg ok" : "msg err",
                children: f.text,
              }),
          ],
        })
      );
    }
    function y() {
      let [a, d] = (0, c.useState)(!1),
        [e, f] = (0, c.useState)(!1),
        [g, h] = (0, c.useState)(null);
      return ((0, c.useEffect)(() => {
        if (t() || "1" === q(p)) return;
        (f(s()), d(!0));
        let a = (a) => {
            (a.preventDefault(), h(a));
          },
          b = () => d(!1);
        return (
          window.addEventListener("beforeinstallprompt", a),
          window.addEventListener("appinstalled", b),
          () => {
            (window.removeEventListener("beforeinstallprompt", a),
              window.removeEventListener("appinstalled", b));
          }
        );
      }, []),
      a)
        ? (0, b.jsxs)("section", {
            className: "card install",
            children: [
              (0, b.jsxs)("div", {
                className: "card-head",
                children: [
                  (0, b.jsx)("span", {
                    className: "card-icon",
                    "aria-hidden": !0,
                    children: "📲",
                  }),
                  (0, b.jsxs)("div", {
                    children: [
                      (0, b.jsx)("h2", { children: "Pasang di HP" }),
                      (0, b.jsx)("p", {
                        className: "muted",
                        children:
                          "Biar bisa dibuka kayak aplikasi dan dapat notifikasi.",
                      }),
                    ],
                  }),
                ],
              }),
              g
                ? (0, b.jsx)("button", {
                    className: "btn primary",
                    onClick: async () => {
                      await g.prompt();
                      let { outcome: a } = await g.userChoice;
                      ("accepted" === a && d(!1), h(null));
                    },
                    children: "Pasang aplikasi",
                  })
                : e
                  ? (0, b.jsxs)("ol", {
                      className: "steps",
                      children: [
                        (0, b.jsxs)("li", {
                          children: [
                            "Buka halaman ini di ",
                            (0, b.jsx)("b", { children: "Safari" }),
                            ".",
                          ],
                        }),
                        (0, b.jsxs)("li", {
                          children: [
                            "Ketuk tombol ",
                            (0, b.jsx)("b", { children: "Bagikan" }),
                            " (kotak dengan panah ke atas).",
                          ],
                        }),
                        (0, b.jsxs)("li", {
                          children: [
                            "Pilih ",
                            (0, b.jsx)("b", {
                              children: "Tambah ke Layar Utama",
                            }),
                            " (Add to Home Screen), lalu ",
                            (0, b.jsx)("b", { children: "Tambah" }),
                            ".",
                          ],
                        }),
                        (0, b.jsx)("li", {
                          children:
                            "Buka aplikasinya dari ikon di layar utama, lalu nyalakan pengingat.",
                        }),
                      ],
                    })
                  : (0, b.jsxs)("ol", {
                      className: "steps",
                      children: [
                        (0, b.jsxs)("li", {
                          children: [
                            "Buka menu browser (",
                            (0, b.jsx)("b", { children: "⋮" }),
                            " di pojok kanan atas Chrome).",
                          ],
                        }),
                        (0, b.jsxs)("li", {
                          children: [
                            "Pilih ",
                            (0, b.jsx)("b", { children: "Instal aplikasi" }),
                            " atau ",
                            (0, b.jsx)("b", {
                              children: "Tambahkan ke layar utama",
                            }),
                            ".",
                          ],
                        }),
                      ],
                    }),
              (0, b.jsx)("button", {
                className: "link",
                onClick: () => {
                  (r(p, "1"), d(!1));
                },
                children: "Nanti aja",
              }),
            ],
          })
        : null;
    }
    function z({
      schedule: a,
      name: c,
      today: g,
      onChangeName: i,
      onOpenDay: l,
    }) {
      let m,
        n = g ? k(a, g) : { kind: "nodates" },
        o = (function (a, b) {
          let c = { masak: 0, cuci: 0, bersih: 0, libur: 0 };
          for (let d of a.days) {
            let a = f(d, b);
            a && (c[a] += 1);
          }
          return c;
        })(a, c),
        p = g
          ? h(
              a,
              ((m = new Date(`${g}T00:00:00Z`)).setUTCDate(m.getUTCDate() + 1),
              m.toISOString().slice(0, 10)),
            )
          : void 0;
      return (0, b.jsxs)(b.Fragment, {
        children: [
          (0, b.jsxs)("div", {
            className: "hello",
            children: [
              (0, b.jsxs)("p", {
                children: ["Halo, ", (0, b.jsx)("b", { children: c }), " 👋"],
              }),
              (0, b.jsx)("button", {
                className: "link",
                onClick: i,
                children: "Ganti nama",
              }),
            ],
          }),
          "during" === n.kind &&
            (0, b.jsx)(A, {
              label: "Hari ini",
              day: n.today,
              name: c,
              big: !0,
              onOpen: l,
            }),
          "during" === n.kind &&
            p &&
            (0, b.jsx)(A, { label: "Besok", day: p, name: c, onOpen: l }),
          "before" === n.kind &&
            (0, b.jsxs)(b.Fragment, {
              children: [
                (0, b.jsxs)("section", {
                  className: "card soft",
                  children: [
                    (0, b.jsx)("p", {
                      className: "eyebrow",
                      children: "Belum mulai",
                    }),
                    (0, b.jsxs)("h2", {
                      children: [
                        "KKN mulai ",
                        1 === n.daysLeft ? "besok" : `${n.daysLeft} hari lagi`,
                      ],
                    }),
                    (0, b.jsx)("p", {
                      className: "muted",
                      children: n.first.date && j(n.first.date, "long"),
                    }),
                  ],
                }),
                (0, b.jsx)(A, {
                  label: "Tugas pertamamu",
                  day: n.first,
                  name: c,
                  onOpen: l,
                }),
              ],
            }),
          "after" === n.kind &&
            (0, b.jsxs)("section", {
              className: "card soft",
              children: [
                (0, b.jsx)("h2", { children: "KKN sudah selesai 🎉" }),
                (0, b.jsxs)("p", {
                  className: "muted",
                  children: [
                    "Makasih udah piket bareng selama ",
                    a.days.length,
                    " hari.",
                  ],
                }),
              ],
            }),
          (0, b.jsx)(x, { name: c }),
          (0, b.jsx)(y, {}),
          (0, b.jsxs)("section", {
            className: "card",
            children: [
              (0, b.jsxs)("h2", {
                children: ["Jadwal ", a.days.length, " hari"],
              }),
              (0, b.jsx)("div", {
                className: "chips",
                children: d.map((a) =>
                  (0, b.jsxs)(
                    "span",
                    {
                      className: "chip",
                      style: { background: e[a].soft, color: e[a].ink },
                      children: [e[a].emoji, " ", o[a], "×"],
                    },
                    a,
                  ),
                ),
              }),
              (0, b.jsx)("ul", {
                className: "day-list",
                children: a.days.map((a) => {
                  let d = f(a, c),
                    e = !!g && a.date === g,
                    h = !!g && !!a.date && a.date < g;
                  return (0, b.jsx)(
                    "li",
                    {
                      children: (0, b.jsxs)("button", {
                        className: `day-row${e ? " today" : ""}${h ? " past" : ""}`,
                        onClick: () => l(a.day),
                        children: [
                          (0, b.jsxs)("span", {
                            className: "day-no",
                            children: ["Hari ", a.day],
                          }),
                          (0, b.jsx)("span", {
                            className: "day-date",
                            children: a.date ? j(a.date, "short") : "",
                          }),
                          d && (0, b.jsx)(B, { task: d }),
                        ],
                      }),
                    },
                    a.day,
                  );
                }),
              }),
            ],
          }),
        ],
      });
    }
    function A({ label: a, day: c, name: d, big: g, onOpen: h }) {
      let i = f(c, d),
        k = i ? e[i] : null;
      return (0, b.jsxs)("button", {
        className: g ? "task-card big" : "task-card",
        style: k
          ? { background: k.soft, borderColor: k.color, color: k.ink }
          : void 0,
        onClick: () => h(c.day),
        children: [
          (0, b.jsxs)("span", {
            className: "eyebrow",
            children: [
              a,
              " · Hari ",
              c.day,
              c.date ? ` \xb7 ${j(c.date, "long")}` : "",
            ],
          }),
          (0, b.jsx)("span", {
            className: "task-title",
            children: k ? `${k.emoji} ${k.label}` : "Tidak ada tugas",
          }),
          (0, b.jsx)("span", {
            className: "task-more",
            children: "Lihat timnya →",
          }),
        ],
      });
    }
    function B({ task: a }) {
      let c = e[a];
      return (0, b.jsxs)("span", {
        className: "pill",
        style: { background: c.soft, color: c.ink },
        children: [c.emoji, " ", c.short],
      });
    }
    function C({ schedule: a, name: c, today: f, dayNo: g, onDayChange: h }) {
      let i = a.days.length,
        l = f ? k(a, f) : null,
        m = l?.kind === "during" ? l.today.day : l?.kind === "after" ? i : 1,
        n = Math.min(Math.max(g ?? m, 1), i),
        o = a.days[n - 1],
        p = !!f && o?.date === f;
      return o
        ? (0, b.jsxs)(b.Fragment, {
            children: [
              (0, b.jsxs)("section", {
                className: "card day-picker",
                children: [
                  (0, b.jsx)("button", {
                    className: "icon-btn",
                    onClick: () => h(n - 1),
                    disabled: n <= 1,
                    "aria-label": "Hari sebelumnya",
                    children: "‹",
                  }),
                  (0, b.jsxs)("div", {
                    className: "day-picker-mid",
                    children: [
                      (0, b.jsx)("select", {
                        value: n,
                        onChange: (a) => h(Number(a.target.value)),
                        "aria-label": "Pilih hari",
                        children: a.days.map((a) =>
                          (0, b.jsxs)(
                            "option",
                            { value: a.day, children: ["Hari ", a.day] },
                            a.day,
                          ),
                        ),
                      }),
                      (0, b.jsxs)("p", {
                        className: "muted",
                        children: [
                          o.date ? j(o.date, "long") : "",
                          p ? " · hari ini" : "",
                        ],
                      }),
                    ],
                  }),
                  (0, b.jsx)("button", {
                    className: "icon-btn",
                    onClick: () => h(n + 1),
                    disabled: n >= i,
                    "aria-label": "Hari berikutnya",
                    children: "›",
                  }),
                ],
              }),
              l?.kind === "during" &&
                !p &&
                (0, b.jsx)("button", {
                  className: "link center",
                  onClick: () => h(l.today.day),
                  children: "Balik ke hari ini",
                }),
              d.map((a) =>
                (0, b.jsxs)(
                  "section",
                  {
                    className: "card group",
                    style: { borderTopColor: e[a].color },
                    children: [
                      (0, b.jsxs)("h3", {
                        style: { color: e[a].ink },
                        children: [e[a].emoji, " ", e[a].label],
                      }),
                      (0, b.jsx)("div", {
                        className: "people",
                        children: o[a].map((d) =>
                          (0, b.jsx)(
                            "span",
                            {
                              className: d === c ? "person me" : "person",
                              style:
                                d === c
                                  ? { background: e[a].soft, color: e[a].ink }
                                  : void 0,
                              children: d,
                            },
                            d,
                          ),
                        ),
                      }),
                    ],
                  },
                  a,
                ),
              ),
            ],
          })
        : null;
    }
    function D({ title: a, range: c }) {
      return (0, b.jsxs)("header", {
        className: "app-header",
        children: [
          (0, b.jsx)("h1", { children: a }),
          (0, b.jsx)("p", { children: c }),
        ],
      });
    }
    a.s(
      [
        "default",
        0,
        function ({ title: a }) {
          let [d, e] = (0, c.useState)(!1),
            [f, h] = (0, c.useState)(null),
            [i, k] = (0, c.useState)("loading"),
            [o, p] = (0, c.useState)(""),
            [s, t] = (0, c.useState)(null),
            [u, v] = (0, c.useState)(!1),
            [x, y] = (0, c.useState)("saya"),
            [A, B] = (0, c.useState)(null),
            [E, F] = (0, c.useState)(""),
            [G, H] = (0, c.useState)(!1),
            I = (0, c.useCallback)(async () => {
              try {
                let a = await fetch("/api/schedule", { cache: "no-store" }),
                  b = await a.json();
                if (!a.ok || !l(b))
                  throw Error((b && b.error) || "Gagal memuat jadwal");
                (h(b), k("ok"), r(n, JSON.stringify(b)));
              } catch (a) {
                (p(a instanceof Error ? a.message : "Gagal memuat jadwal"),
                  k((a) => ("ok" === a ? "ok" : "stale")));
              }
            }, []);
          if (
            ((0, c.useEffect)(() => {
              F(g());
              let a = q(m);
              a && t(a);
              let b = q(n);
              if (b)
                try {
                  let a = JSON.parse(b);
                  l(a) && h(a);
                } catch {}
              let c = Number(
                new URLSearchParams(window.location.search).get("hari"),
              );
              (c > 0 && (y("hari"), B(c)),
                e(!0),
                I(),
                "serviceWorker" in navigator &&
                  navigator.serviceWorker
                    .register("/sw.js")
                    .catch(() => void 0));
              let d = () => {
                  "visible" === document.visibilityState && (F(g()), I());
                },
                f = () => {
                  (H(!navigator.onLine), navigator.onLine && I());
                };
              return (
                H(!navigator.onLine),
                document.addEventListener("visibilitychange", d),
                window.addEventListener("online", f),
                window.addEventListener("offline", f),
                () => {
                  (document.removeEventListener("visibilitychange", d),
                    window.removeEventListener("online", f),
                    window.removeEventListener("offline", f));
                }
              );
            }, [I]),
            (0, c.useEffect)(() => {
              f && s && !f.names.includes(s) && (t(null), r(m, null));
            }, [f, s]),
            !d || (!f && "loading" === i))
          )
            return (0, b.jsx)("main", {
              className: "shell center",
              children: (0, b.jsx)("div", {
                className: "spinner",
                "aria-label": "Memuat",
              }),
            });
          if (!f)
            return (0, b.jsx)("main", {
              className: "shell center",
              children: (0, b.jsxs)("div", {
                className: "card",
                children: [
                  (0, b.jsx)("h2", { children: "Jadwal belum bisa dimuat" }),
                  (0, b.jsx)("p", {
                    className: "muted",
                    children: o || "Cek koneksi internet kamu.",
                  }),
                  (0, b.jsx)("button", {
                    className: "btn primary",
                    onClick: () => I(),
                    children: "Coba lagi",
                  }),
                ],
              }),
            });
          let J = f.days[0]?.date,
            K = f.days[f.days.length - 1]?.date,
            L =
              J && K
                ? `${j(J, "range")} – ${j(K, "range")}`
                : `${f.days.length} hari`;
          return !s || u
            ? (0, b.jsxs)("main", {
                className: "shell",
                children: [
                  (0, b.jsx)(D, { title: a, range: L }),
                  (0, b.jsx)(w, {
                    names: f.names,
                    current: s,
                    onPick: (a) => {
                      (t(a), r(m, a), v(!1));
                    },
                    onCancel: s ? () => v(!1) : void 0,
                  }),
                ],
              })
            : (0, b.jsxs)("main", {
                className: "shell with-nav",
                children: [
                  (0, b.jsx)(D, { title: a, range: L }),
                  (G || "stale" === i) &&
                    (0, b.jsx)("p", {
                      className: "banner",
                      children:
                        "Sedang offline. Ini jadwal terakhir yang tersimpan di HP kamu.",
                    }),
                  "saya" === x
                    ? (0, b.jsx)(z, {
                        schedule: f,
                        name: s,
                        today: E,
                        onChangeName: () => v(!0),
                        onOpenDay: (a) => {
                          (B(a), y("hari"), window.scrollTo({ top: 0 }));
                        },
                      })
                    : (0, b.jsx)(C, {
                        schedule: f,
                        name: s,
                        today: E,
                        dayNo: A,
                        onDayChange: B,
                      }),
                  (0, b.jsxs)("nav", {
                    className: "tabbar",
                    "aria-label": "Menu",
                    children: [
                      (0, b.jsxs)("button", {
                        className: "saya" === x ? "active" : "",
                        onClick: () => y("saya"),
                        children: [
                          (0, b.jsx)("span", {
                            "aria-hidden": !0,
                            children: "👤",
                          }),
                          "Jadwalku",
                        ],
                      }),
                      (0, b.jsxs)("button", {
                        className: "hari" === x ? "active" : "",
                        onClick: () => y("hari"),
                        children: [
                          (0, b.jsx)("span", {
                            "aria-hidden": !0,
                            children: "📅",
                          }),
                          "Per Hari",
                        ],
                      }),
                    ],
                  }),
                ],
              });
        },
      ],
      12415,
    );
  },
]);
