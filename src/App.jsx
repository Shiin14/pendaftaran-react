import {
  useState,
  useTransition,
  useOptimistic,
  useActionState,
  useEffect,
} from "react";

import { useFormStatus } from "react-dom";

import "./App.css";

// ===============================
// PROSES DAN VALIDASI PENDAFTARAN
// ===============================

async function daftarPeserta(previousState, formData) {
  const nama = formData.get("nama");
  const email = formData.get("email");

  // Validasi nama
  if (!nama || nama.trim() === "") {
    return {
      success: false,
      message: "Nama wajib diisi.",
    };
  }

  // Validasi email
  if (!email || email.trim() === "") {
    return {
      success: false,
      message: "Email wajib diisi.",
    };
  }

  // Validasi format email
  if (!email.includes("@")) {
    return {
      success: false,
      message: "Email tidak valid.",
    };
  }

  // Simulasi proses
  await new Promise((resolve) => {
    setTimeout(resolve, 2000);
  });

  return {
    success: true,
    message: "Pendaftaran berhasil!",
    peserta: {
      id: Date.now(),
      nama,
      email,
    },
  };
}

// ===============================
// TOMBOL SUBMIT
// ===============================

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? "Memproses..." : "Daftar"}
    </button>
  );
}

// ===============================
// APLIKASI UTAMA
// ===============================

function App() {
  // Daftar peserta sebenarnya
  const [peserta, setPeserta] = useState([]);

  // useTransition
  const [isPending, startTransition] = useTransition();

  // useActionState
  const [state, formAction] = useActionState(
    daftarPeserta,
    {
      success: false,
      message: "",
      peserta: null,
    }
  );

  // useOptimistic
  const [optimisticPeserta, addOptimisticPeserta] =
    useOptimistic(
      peserta,
      (currentPeserta, pesertaBaru) => [
        ...currentPeserta,
        pesertaBaru,
      ]
    );

  // ===============================
  // SIMPAN HASIL PENDAFTARAN
  // ===============================

  useEffect(() => {
    if (state.success && state.peserta) {
      setPeserta((dataLama) => {
        // Mencegah data yang sama masuk dua kali
        const sudahAda = dataLama.some(
          (item) => item.id === state.peserta.id
        );

        if (sudahAda) {
          return dataLama;
        }

        return [
          ...dataLama,
          state.peserta,
        ];
      });
    }
  }, [state]);

  // ===============================
  // SUBMIT FORM
  // ===============================

  function handleSubmit(formData) {
    const nama = formData.get("nama");
    const email = formData.get("email");

    const pesertaBaru = {
      id: Date.now(),
      nama,
      email,
    };

    startTransition(() => {
      // Tampilkan peserta secara langsung
      addOptimisticPeserta(pesertaBaru);

      // Jalankan validasi dan proses
      formAction(formData);
    });
  }

  // ===============================
  // TAMPILAN
  // ===============================

  return (
    <div className="container">

      {/* FORM PENDAFTARAN */}
      <div className="card">

        <h1>Formulir Pendaftaran Online</h1>

        <form action={handleSubmit}>

          <div className="form-group">
            <label htmlFor="nama">
              Nama
            </label>

            <input
              type="text"
              id="nama"
              name="nama"
              placeholder="Masukkan nama"
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">
              Email
            </label>

            <input
              type="email"
              id="email"
              name="email"
              placeholder="Masukkan email"
            />
          </div>

          <SubmitButton />

        </form>

        {/* Loading */}
        {isPending && (
          <p className="loading">
            Loading...
          </p>
        )}

        {/* Status */}
        {state.message && (
          <p className="status">
            {state.message}
          </p>
        )}

      </div>


      {/* DAFTAR PESERTA */}
      <div className="card">

        <h2>Daftar Peserta</h2>

        <div className="peserta-list">

          {optimisticPeserta.map((peserta) => (
            <div
              className="peserta"
              key={peserta.id}
            >

              <div className="peserta-nama">
                {peserta.nama}
              </div>

              <div className="peserta-email">
                {peserta.email}
              </div>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}

export default App;