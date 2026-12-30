# ERD Konseptual Teras Belajar

**Status:** rancangan awal. Login dan alur status akun masih belum diimplementasikan.

```mermaid
erDiagram
    ACCOUNTS o|--o| MEMBER_PROFILES : "akun dapat terhubung ke profil"
    MEMBER_PROFILES ||--o{ MEMBERSHIP_STATUS_HISTORY : "memiliki perubahan status"
    ACCOUNTS o|--o{ MEMBERSHIP_STATUS_HISTORY : "mencatat pelaku perubahan"

    ACCOUNTS {
        uuid id PK
        string username UK
        string password_hash
        enum account_type "ADMIN atau MEMBER"
        datetime created_at
        datetime updated_at
    }
    MEMBER_PROFILES {
        uuid id PK
        uuid account_id FK
        string full_name
        string email
        string phone
        string membership_status
        date joined_at
        datetime created_at
        datetime updated_at
    }
    MEMBERSHIP_STATUS_HISTORY {
        uuid id PK
        uuid member_profile_id FK
        uuid changed_by_account_id FK
        string previous_status
        string new_status
        string note
        datetime created_at
    }
```

## Keputusan yang sudah dicatat

- Jenis akun hanya **Admin** dan **Anggota**.
- Admin membuat akun anggota.
- Login menggunakan username dan kata sandi; backend menyimpan kata sandi sebagai hash.
- Admin memiliki akses penuh terhadap data anggota.
- Nama dan status keanggotaan menjadi data inti.
- Email dan nomor telepon opsional.
- Nomor anggota, alamat, tanggal lahir, dan foto tidak disimpan.
- Status keanggotaan: `PENDING_VERIFICATION`, `ACTIVE`, `INACTIVE`.

Schema database aktif tersedia di [schema.sql](schema.sql).
