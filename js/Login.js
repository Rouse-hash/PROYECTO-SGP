function login() {
  const usuario = document.getElementById("usuario").value;
  const contrasena = document.getElementById("contrasena").value;
  const error = document.getElementById("error");

  // Validación simulada
  if (usuario === "admin" && contrasena === "1234") {
    // 🔹 Aquí guardas el usuario en localStorage
    localStorage.setItem("usuario", usuario);

    // Redirigir a la página principal
    window.location.href = "Index.html";
  } else {
    error.textContent = "Usuario o contraseña incorrectos";
  }

  return false; // Evita que el formulario recargue la página
}

