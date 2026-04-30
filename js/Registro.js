// *Variable global para edición*
let indiceEditar = null;

// *Cargar usuarios al iniciar*
document.addEventListener("DOMContentLoaded", function () {
  const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
  usuarios.forEach(usuario => agregarFila(usuario));
});

// *Registrar o actualizar usuario*
document.getElementById("formRegistro").addEventListener("submit", function (e) {
  e.preventDefault();

  let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

  const usuario = {
    nombre: document.getElementById("nombre").value,
    apellidos: document.getElementById("apellidos").value,
    tipoDocumento: document.getElementById("tipoDocumento").value,
    documento: document.getElementById("numeroDocumento").value,
    telefono: document.getElementById("telefono").value,
    cargo: document.getElementById("cargo").value,
    tipoContrato: document.getElementById("tipoContrato").value,
    salario: document.getElementById("salario").value,
    fechaIngreso: new Date().toLocaleDateString()
  };

  if (indiceEditar !== null) {
    // *Mantener fecha de ingreso original*
    usuario.fechaIngreso = usuarios[indiceEditar].fechaIngreso;

    // *Actualizar usuario en array y localStorage*
    usuarios[indiceEditar] = usuario;
    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    // *Actualizar fila de la tabla*
    actualizarFila(indiceEditar, usuario);

    indiceEditar = null;
    document.querySelector("button[type='submit']").textContent = "Registrar";
  } else {
    // *Verificar duplicado por documento*
    if (usuarios.some(u => u.documento === usuario.documento)) {
      alert("Ya existe un usuario con este documento.");
      return;
    }

    usuarios.push(usuario);
    localStorage.setItem("usuarios", JSON.stringify(usuarios));
    agregarFila(usuario);
  }

  this.reset();
});

// *Agregar fila a la tabla*
function agregarFila(usuario) {
  const tbody = document.getElementById("tablaPersonalBody");
  const fila = document.createElement("tr");

  // Asignar atributos data-* para consultar/editar funcionen
  fila.dataset.documento = usuario.documento;
  fila.dataset.nombre = usuario.nombre;
  fila.dataset.apellidos = usuario.apellidos;
  fila.dataset.tipodocumento = usuario.tipoDocumento;
  fila.dataset.telefono = usuario.telefono;
  fila.dataset.cargo = usuario.cargo;
  fila.dataset.tipocontrato = usuario.tipoContrato;
  fila.dataset.salario = usuario.salario;

  fila.innerHTML = `
    <td>${usuario.nombre} ${usuario.apellidos}</td>
    <td>${usuario.cargo}</td>
    <td>${usuario.fechaIngreso}</td>
    <td>
      <button class="btn btn-info btn-sm" onclick="consultarUsuario(this)">Consultar</button>
      <button class="btn btn-warning btn-sm" onclick="editarUsuario(this)">Editar</button>
      <button class="btn btn-danger btn-sm" onclick="eliminarUsuario(this)">Eliminar</button>
    </td>
  `;

  tbody.appendChild(fila);
}

// *Actualizar fila existente*
function actualizarFila(indice, usuario) {
  const tbody = document.getElementById("tablaPersonalBody");
  const fila = tbody.children[indice];

  fila.dataset.nombre = usuario.nombre;
  fila.dataset.apellidos = usuario.apellidos;
  fila.dataset.tipodocumento = usuario.tipoDocumento;
  fila.dataset.documento = usuario.documento;
  fila.dataset.telefono = usuario.telefono;
  fila.dataset.cargo = usuario.cargo;
  fila.dataset.tipocontrato = usuario.tipoContrato;
  fila.dataset.salario = usuario.salario;

  fila.children[0].textContent = usuario.nombre + " " + usuario.apellidos;
  fila.children[1].textContent = usuario.cargo;
  fila.children[2].textContent = usuario.fechaIngreso;
}

// *Consultar usuario*
function consultarUsuario(boton) {
  const fila = boton.closest("tr");
  document.getElementById("contenidoConsultar").innerHTML = `
    <p><strong>Nombre:</strong> ${fila.dataset.nombre} ${fila.dataset.apellidos}</p>
    <p><strong>Documento:</strong> ${fila.dataset.tipodocumento} ${fila.dataset.documento}</p>
    <p><strong>Teléfono:</strong> ${fila.dataset.telefono}</p>
    <p><strong>Cargo:</strong> ${fila.dataset.cargo}</p>
    <p><strong>Tipo de contrato:</strong> ${fila.dataset.tipocontrato}</p>
  `;

  new bootstrap.Modal(document.getElementById("modalConsultar")).show();
}

// *Editar usuario*
function editarUsuario(boton) {
  const fila = boton.closest("tr");
  indiceEditar = [...fila.parentNode.children].indexOf(fila);

  document.getElementById("nombre").value = fila.dataset.nombre;
  document.getElementById("apellidos").value = fila.dataset.apellidos;
  document.getElementById("tipoDocumento").value = fila.dataset.tipodocumento;
  document.getElementById("numeroDocumento").value = fila.dataset.documento;
  document.getElementById("telefono").value = fila.dataset.telefono;
  document.getElementById("cargo").value = fila.dataset.cargo;
  document.getElementById("salario").value = fila.dataset.salario;

  document.querySelector("button[type='submit']").textContent = "Guardar cambios";
}

// *Eliminar usuario*
function eliminarUsuario(boton) {
  const fila = boton.closest("tr");
  const documento = fila.dataset.documento;

  const confirmar = confirm("¿Estás seguro de que quieres eliminar este usuario?");
  if (!confirmar) return;

  let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
  usuarios = usuarios.filter(u => u.documento !== documento);
  localStorage.setItem("usuarios", JSON.stringify(usuarios));

  fila.remove();
}
