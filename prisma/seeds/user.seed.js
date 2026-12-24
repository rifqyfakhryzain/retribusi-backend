const bcrypt = require("bcrypt");
const prisma = require("../../src/config/prisma.js");

async function seedUsers() {
  console.log("Membersihkan data user lama...");
  await prisma.user.deleteMany();
  console.log("Menambahkan data user baru dengan Hash...");

  const passwordAdminHash = await bcrypt.hash("admincicalengka", 10);
  const passwordKepalaCabangHash = await bcrypt.hash("kepalacabang123", 10);
  const passwordPetugasHash = await bcrypt.hash("petugas123", 10);

  const admin = await prisma.user.create({
    data: {
      nama: "Admin PT. Bangun Niaga Perkasa",
      username: "admin_cicalengka",
      password: passwordAdminHash,
      role: "ADMIN",
      is_active: true,
    },
  });

  const kepalaCabang = await prisma.user.create({
    data: {
      nama: "Kepala Cabang Pasar Cicalengka",
      username: "kepala_cabang",
      password: passwordKepalaCabangHash,
      role: "KEPALA_CABANG",
      is_active: true,
    },
  });

  const petugasData = [
    { nama: "Petugas Lapangan 1", username: "petugas" },
    { nama: "Petugas Lapangan 2", username: "petugas2" },
    { nama: "Petugas Lapangan 3", username: "petugas3" },
    { nama: "Petugas Lapangan 4", username: "petugas4" },
  ];

  const petugasList = [];
  for (const item of petugasData) {
    const createdPetugas = await prisma.user.create({
      data: {
        nama: item.nama,
        username: item.username,
        password: passwordPetugasHash,
        role: "PETUGAS",
        is_active: true,
      },
    });
    petugasList.push(createdPetugas);
  }

  return {
    admin,
    kepalaCabang,
    petugas: petugasList[0],
    petugasList,
  };
}

module.exports = seedUsers;
