// Crea o actualiza la contraseña del usuario que podrá iniciar sesión.
// Uso:
//   npm run crear-usuario -- "Nombre" correo@ejemplo.com contraseñaSegura
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function main() {
  const [nombre, email, password] = process.argv.slice(2);

  if (!nombre || !email || !password) {
    console.error('Uso: npm run crear-usuario -- "Nombre" correo@ejemplo.com contraseñaSegura');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 10);

  await pool.query(
    `INSERT INTO usuarios (nombre, email, password_hash)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE nombre = VALUES(nombre), password_hash = VALUES(password_hash)`,
    [nombre, email, hash]
  );

  console.log(`Usuario listo: ${email}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
