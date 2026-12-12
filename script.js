
// HARGA TIKET
const ticketPrices = {
  Regular: 75000,
  Student: 60000
};

function formatRupiah(number) {
  return "Rp" + Number(number).toLocaleString("id-ID");
}

// PENYIMPANAN DATA PESERTA
function getParticipants() {
  return JSON.parse(localStorage.getItem("designdayParticipants")) || [];
}

function saveParticipants(data) {
  localStorage.setItem("designdayParticipants", JSON.stringify(data));
}

// PENGAMANAN TEKS
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function(char) {
    return {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char];
  });
}

// HITUNG TOTAL HARGA
const ticketType = document.getElementById("jenisTiket");
const ticketQuantity = document.getElementById("jumlah");
const totalPrice = document.getElementById("totalHarga");

function calculateTotal() {
  if (!ticketType || !ticketQuantity || !totalPrice) return;

  const price = ticketPrices[ticketType.value];
  const quantity = Number(ticketQuantity.value) || 1;

  totalPrice.textContent = formatRupiah(price * quantity);
}

if (ticketType) {
  ticketType.addEventListener("change", calculateTotal);
}

if (ticketQuantity) {
  ticketQuantity.addEventListener("input", calculateTotal);
}

// MENAMPILKAN E-TICKET
function showETicket(person) {
  const section = document.getElementById("eticketSection");
  if (!section) return;

  document.getElementById("ticketNama").textContent = person.nama;
  document.getElementById("ticketKode").textContent = person.kode;
  document.getElementById("ticketJenis").textContent = person.jenis;
  document.getElementById("ticketJumlah").textContent = person.jumlah;
  document.getElementById("ticketTotal").textContent =
    formatRupiah(person.total);

  section.hidden = false;
  section.scrollIntoView({ behavior: "smooth" });
}

// CETAK E-TICKET
function printTicket() {
  window.print();
}

// PROSES PENDAFTARAN
const registrationForm = document.getElementById("registrationForm");

if (registrationForm) {
  registrationForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const nama = document.getElementById("nama").value.trim();
    const email = document.getElementById("email").value.trim();
    const whatsapp = document.getElementById("whatsapp").value.trim();
    const jenis = ticketType.value;
    const jumlah = Number(ticketQuantity.value);

    if (nama.length < 3) {
      alert("Nama harus terdiri dari minimal 3 karakter.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert("Masukkan alamat email yang valid.");
      return;
    }

    if (!/^08[0-9]{8,13}$/.test(whatsapp)) {
      alert("Nomor WhatsApp harus dimulai dengan 08 dan berisi 10-15 angka.");
      return;
    }

    if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 5) {
      alert("Jumlah tiket hanya boleh 1 sampai 5.");
      return;
    }

    const participants = getParticipants();

    const ticketsBooked = participants.reduce(
      (sum, person) => sum + Number(person.jumlah), 0
    );

    if (ticketsBooked + jumlah > 30) {
      alert("Maaf, kuota workshop maksimal 30 tiket.");
      return;
    }

    const participant = {
      id: Date.now(),
      kode: "DD" + Math.floor(100000 + Math.random() * 900000),
      nama: nama,
      email: email,
      whatsapp: whatsapp,
      jenis: jenis,
      jumlah: jumlah,
      total: ticketPrices[jenis] * jumlah
    };

    participants.push(participant);
    saveParticipants(participants);

    const successMessage = document.getElementById("successMessage");

    if (successMessage) {
      successMessage.hidden = false;
      successMessage.innerHTML = `
        <strong>Pendaftaran Berhasil!</strong><br>
        Terima kasih, ${escapeHTML(participant.nama)}.<br>
        Kode tiket: <strong>${participant.kode}</strong><br>
        Silakan lihat E-ticket digital di bawah formulir.
      `;
    }

    registrationForm.reset();
    calculateTotal();
    renderParticipants();
    showETicket(participant);
  });
}

// MENAMPILKAN DATA PESERTA
function renderParticipants() {
  const participantList = document.getElementById("participantList");

  if (!participantList) return;

  const participants = getParticipants();

  let totalTiket = 0;
  let totalPendapatan = 0;

  participantList.innerHTML = "";

  if (participants.length === 0) {
    participantList.innerHTML = `
      <tr>
        <td colspan="6" class="empty-data">
          Belum ada peserta yang mendaftar.
        </td>
      </tr>
    `;
  }

  participants.forEach(function(person) {
    totalTiket += Number(person.jumlah);
    totalPendapatan += Number(person.total);

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${escapeHTML(person.nama)}</td>
      <td>${escapeHTML(person.email)}</td>
      <td>${escapeHTML(person.jenis)}</td>
      <td>${person.jumlah}</td>
      <td>${formatRupiah(person.total)}</td>
      <td>
        <button class="delete-btn" data-id="${person.id}">
          Hapus
        </button>
      </td>
    `;

    participantList.appendChild(row);
  });

  const totalPeserta = document.getElementById("totalPeserta");
  const totalTiketElement = document.getElementById("totalTiket");
  const totalPendapatanElement = document.getElementById("totalPendapatan");

  if (totalPeserta) totalPeserta.textContent = participants.length;
  if (totalTiketElement) totalTiketElement.textContent = totalTiket;

  if (totalPendapatanElement) {
    totalPendapatanElement.textContent = formatRupiah(totalPendapatan);
  }
}

// MENGHAPUS DATA PESERTA
const participantList = document.getElementById("participantList");

if (participantList) {
  participantList.addEventListener("click", function(event) {
    if (event.target.classList.contains("delete-btn")) {
      const id = Number(event.target.dataset.id);

      if (confirm("Apakah kamu yakin ingin menghapus peserta ini?")) {
        const updated = getParticipants().filter(
          person => person.id !== id
        );

        saveParticipants(updated);
        renderParticipants();
      }
    }
  });
}

// COUNTDOWN WORKSHOP
function startCountdown() {
  const daysElement = document.getElementById("days");
  const hoursElement = document.getElementById("hours");
  const minutesElement = document.getElementById("minutes");
  const secondsElement = document.getElementById("seconds");
  const message = document.getElementById("countdownMessage");

  if (!daysElement || !hoursElement || !minutesElement || !secondsElement) {
    return;
  }

  const eventDate = new Date("2026-12-20T09:00:00+07:00").getTime();

  function updateCountdown() {
    const now = Date.now();
    const difference = eventDate - now;

    if (difference <= 0) {
      daysElement.textContent = "00";
      hoursElement.textContent = "00";
      minutesElement.textContent = "00";
      secondsElement.textContent = "00";

      if (message) {
        message.textContent = "Workshop ARTORA telah dimulai atau selesai.";
      }
      return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    daysElement.textContent = String(days).padStart(2, "0");
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

// FAQ
if (window.jQuery) {
  $(document).ready(function() {
    $(".faq-question").on("click", function() {
      $(this).next(".faq-answer").slideToggle(250);

      const icon = $(this).find("span");
      icon.text(icon.text() === "+" ? "−" : "+");
    });
  });
}

// JALANKAN FUNGSI
calculateTotal();
renderParticipants();
startCountdown();
