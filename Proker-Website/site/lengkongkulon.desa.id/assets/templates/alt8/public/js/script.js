$(function () {
    // burger menu
    $('.burger-menu').on('click', function () {
        $('.burger-menu').toggleClass('burger-active')
        $('#navlist').toggleClass('navmenu-active')

    })

    // selengkap nya sambutan
    $('#sambutan_selengkap').on('click', function () {
        $("#isi_sambutan").toggleClass('line-clamp-3');

        if ($("#isi_sambutan").hasClass('line-clamp-3')) {
            // Kalau teks terpotong, tombol jadi "Lebih Banyak"
            $('#sambuatan_lebihBanyak').html('Lebih Banyak');
        } else {
            // Kalau teks penuh, tombol jadi "Lebih Sedikit"
            $('#sambuatan_lebihBanyak').html('Lebih Sedikit');
        }
    });





    // swiper pengumuman homepage
    var pengumuman = new Swiper(".pengumumanSwiper", {
        autoplay: {
            delay: 2000, // 3 detik per slide
            disableOnInteraction: false // tetap autoplay meski user interaksi
        },
        breakpoints: {
            640: {
                slidesPerView: 2,
                spaceBetween: 20,
            },
            768: {
                slidesPerView: 3,
                spaceBetween: 40,
            },
        },
        navigation: {
            nextEl: ".custom-next",
            prevEl: ".custom-prev",
        },
    });

    // swiper perangkat
    var perangkat = new Swiper(".perangkatSwiper", {
        loop: true, // infinite loop
        autoplay: {
            delay: 2000, // 3 detik per slide
            disableOnInteraction: false // tetap autoplay meski user interaksi
        },
        breakpoints: {
            320: {
                slidesPerView: 1,
                spaceBetween: 10
            },
            480: {
                slidesPerView: 2,
                spaceBetween: 15
            },
            768: {
                slidesPerView: 3,
                spaceBetween: 20
            },
            1024: {
                slidesPerView: 4,
                spaceBetween: 30
            },
        },
        navigation: {
            nextEl: ".custom-next",
            prevEl: ".custom-prev",
        },
    });

    // swiper lapak homepage
    var lapak = new Swiper(".lapakSwiper", {
        loop: true, // infinite loop
        autoplay: {
            delay: 2000, // 3 detik per slide
            disableOnInteraction: false // tetap autoplay meski user interaksi
        },
        breakpoints: {
            320: {
                slidesPerView: 1,
                spaceBetween: 10
            },
            480: {
                slidesPerView: 2,
                spaceBetween: 15
            },
            768: {
                slidesPerView: 3,
                spaceBetween: 20
            },
        },
        navigation: {
            nextEl: ".custom-next",
            prevEl: ".custom-prev",
        },
    });
    // swiper lapak produk
    var lapakProduk = new Swiper(".produkSwiper", {
        loop: true, // infinite loop
        autoplay: {
            delay: 1500, // 3 detik per slide
            disableOnInteraction: false // tetap autoplay meski user interaksi
        },
    });





    // conter untuk bagian jumlah penduduk auto nambah
    function isVisible($el) {
        var scrollTop = $(window).scrollTop();
        var windowHeight = $(window).height();
        var elTop = $el.offset().top;
        var elBottom = elTop + $el.height();

        return (elTop < (scrollTop + windowHeight)) && (elBottom > scrollTop);
    }

    function startCounter($el) {
        var target = parseInt($el.data('target'));
        var count = 0;
        var speed = 400;
        var increment = Math.ceil(target / speed);

        function update() {
            count += increment;
            if (count < target) {
                $el.text(count);
                setTimeout(update, 10);
            } else {
                $el.text(target);
            }
        }

        update();
    }

    var started = {};

    $(window).on('scroll load', function () {
        $('.counter_penduduk').each(function (index) {
            var $this = $(this);
            if (!started[index] && isVisible($this)) {
                started[index] = true;
                startCounter($this);
            }
        });
    });
    // end conter untuk bagian jumlah penduduk auto nambah


    // kelender
    const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    let today = new Date();
    let currentMonth = today.getMonth();
    let currentYear = today.getFullYear();

    // Format data libur ke array objek dengan Date dan keterangan
    var events = parsed ?
        parsed.map((value) => ({
            Date: new Date(value.year, value.month - 1, value.day),
            Title: value.keterangan,
        })) :
        [];

    function renderCalendar(month, year) {
        $('#monthYear').text(`${monthNames[month]}, ${year}`);
        $('#dates').empty();

        const firstDay = new Date(year, month).getDay();
        const daysInMonth = 32 - new Date(year, month, 32).getDate();

        const prevDays = firstDay;
        const prevMonthDays = 32 - new Date(year, month - 1, 32).getDate();



        for (let i = prevDays; i > 0; i--) {
            $('#dates').append(`<div class="inactive">${prevMonthDays - i + 1}</div>`);
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const currentDate = new Date(year, month, i);

            // Cari event libur dengan tahun, bulan, dan tanggal
            const holidayEvent = events.find(
                (event) =>
                    event.Date.getFullYear() === currentDate.getFullYear() &&
                    event.Date.getMonth() === currentDate.getMonth() &&
                    event.Date.getDate() === currentDate.getDate()
            );

            const holidayClass = holidayEvent ? 'holiday' : '';
            const isToday = (i === today.getDate() && month === today.getMonth() && year === today.getFullYear());
            $('#dates').append(`<div class="date ${isToday ? 'active' : ''} ${holidayClass ? 'holiday' : ''}">${i}${
            holidayEvent
              ? `<div class="hover-dropdown"><span class='holiday-title'>${holidayEvent.Title}</span></div>`
              : ''
          }</div>`);
        }

        const totalCells = prevDays + daysInMonth;
        const nextDays = (7 - (totalCells % 7)) % 7;
        for (let i = 1; i <= nextDays; i++) {
            $('#dates').append(`<div class="inactive">${i}</div>`);
        }
    }

    $('#prevMonth').click(function () {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar(currentMonth, currentYear);
    });

    $('#nextMonth').click(function () {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar(currentMonth, currentYear);
    });

    renderCalendar(currentMonth, currentYear);
})