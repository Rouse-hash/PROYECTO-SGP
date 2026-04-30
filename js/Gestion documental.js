// --- Inicialización y carga desde localStorage ---
let documentos = [];

const datosGuardados = localStorage.getItem('documentosGuardados');
if (datosGuardados) {
  const metadatos = JSON.parse(datosGuardados);
  documentos = metadatos.map(doc => ({
    ...doc,
    archivo: null // no se puede recuperar desde localStorage
  }));
  actualizarTabla();
}

// --- Variables globales ---
let documentoAEliminar = null;
let documentoAEditar = null;
const versiones = {};

// --- Registro de documentos ---
document.getElementById('formDocumento').addEventListener('submit', function(e) {
  e.preventDefault();

  const tipo = document.getElementById('tipoDocumento').value;
  const fecha = document.getElementById('fechaDocumento').value;
  const archivo = document.getElementById('archivoDocumento').files[0];
  const descripcion = document.getElementById('descripcionDocumento').value;

  if (!tipo || !fecha || !archivo) {
    mostrarAlerta('Por favor complete todos los campos obligatorios.', 'danger');
    return;
  }

  if (documentoAEditar) {
    const doc = documentos.find(d => d.id === documentoAEditar);
    if (doc) {
      agregarVersion(doc.id, doc.nombre, doc.fecha);
      doc.nombre = archivo.name;
      doc.tipo = tipo;
      doc.fecha = fecha;
      doc.descripcion = descripcion;
      doc.archivo = archivo;
      doc.estado = 'Actualizado';
      mostrarAlerta('Documento actualizado y nueva versión creada.', 'info');
    }
    documentoAEditar = null;
  } else {
    const nuevoDoc = {
      id: Date.now(),
      nombre: archivo.name,
      tipo,
      fecha,
      descripcion,
      estado: 'Registrado',
      archivo
    };
    documentos.push(nuevoDoc);
    mostrarAlerta('Documento registrado exitosamente.', 'success');
  }

  const documentosParaGuardar = documentos.map(doc => ({
    id: doc.id,
    nombre: doc.nombre,
    tipo: doc.tipo,
    fecha: doc.fecha,
    descripcion: doc.descripcion,
    estado: doc.estado
  }));
  localStorage.setItem('documentosGuardados', JSON.stringify(documentosParaGuardar));

  actualizarTabla();
  this.reset();
});

// --- Renderizar tabla ---
function actualizarTabla() {
  const tbody = document.querySelector('#tablaDocumentos tbody');
  tbody.innerHTML = '';

  documentos.forEach((doc, index) => {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${index + 1}</td>
      <td>${doc.nombre}</td>
      <td>${doc.tipo}</td>
      <td><span class="badge bg-info">${doc.estado}</span></td>
      <td>
        <button class="btn btn-sm btn-husi-descargar me-1" onclick="descargarDocumento(${doc.id})">
          <i class="bi bi-download"></i> Descargar
        </button>
        <button class="btn btn-sm btn-danger me-1" onclick="confirmarEliminar(${doc.id})">
          <i class="bi bi-trash"></i> Eliminar
        </button>
        <button class="btn btn-sm btn-secondary" onclick="verVersiones(${doc.id})">
          <i class="bi bi-files"></i> Versiones
        </button>
      </td>
      <td><input type="checkbox" class="form-check-input seleccionado" data-id="${doc.id}"></td>
    `;
    tbody.appendChild(fila);
  });
}

// --- Acciones individuales ---
function descargarDocumento(id) {
  const doc = documentos.find(d => d.id === id);
  if (!doc || !doc.archivo) {
    mostrarAlerta('El archivo no está disponible después de recargar la página.', 'danger');
    return;
  }

  const url = URL.createObjectURL(doc.archivo);
  const a = document.createElement('a');
  a.href = url;
  a.download = doc.nombre;
  a.click();
  URL.revokeObjectURL(url);
  mostrarAlerta(`Descargando: ${doc.nombre}`, 'info');
}

function confirmarEliminar(id) {
  documentoAEliminar = id;
  const modal = new bootstrap.Modal(document.getElementById('modalConfirmacion'));
  modal.show();
}

document.getElementById('btnConfirmarEliminar').addEventListener('click', function() {
  if (documentoAEliminar !== null) {
    // Eliminar uno o varios según el tipo de documentoAEliminar
    if (Array.isArray(documentoAEliminar)) {
      documentos = documentos.filter(d => !documentoAEliminar.includes(d.id));
    } else {
      documentos = documentos.filter(d => d.id !== documentoAEliminar);
    }

    // Guardar metadatos en localStorage (objeto completo)
    const documentosParaGuardar = documentos.map(doc => ({
      id: doc.id,
      nombre: doc.nombre,
      tipo: doc.tipo,
      fecha: doc.fecha,
      descripcion: doc.descripcion,
      estado: doc.estado
    }));
    localStorage.setItem('documentosGuardados', JSON.stringify(documentosParaGuardar));

    actualizarTabla();
    mostrarAlerta('Documento(s) eliminado(s).', 'warning');
    documentoAEliminar = null;
  }

  const modal = bootstrap.Modal.getInstance(document.getElementById('modalConfirmacion'));
  modal.hide();
});
// --- Versiones ---
function verVersiones(id) {
  const doc = documentos.find(d => d.id === id);
  if (!doc) return;

  if (!versiones[id]) {
    versiones[id] = [{ nombre: doc.nombre, fecha: doc.fecha }];
  }

  const tbody = document.querySelector('#tablaVersiones tbody');
  tbody.innerHTML = '';

  versiones[id].forEach((ver, index) => {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${index + 1}</td>
      <td>${ver.nombre}</td>
      <td>${ver.fecha}</td>
      <td>
        <button class="btn btn-sm btn-success" onclick="descargarVersion(${id}, ${index})">
          <i class="bi bi-download"></i> Descargar
        </button>
      </td>
    `;
    tbody.appendChild(fila);
  });

  const modal = new bootstrap.Modal(document.getElementById('modalVersiones'));
  modal.show();
}

function descargarVersion(id, index) {
  const ver = versiones[id][index];
  const doc = documentos.find(d => d.id === id);
  if (!doc || !doc.archivo) {
    mostrarAlerta('El archivo no está disponible después de recargar la página.', 'danger');
    return;
  }

  const url = URL.createObjectURL(doc.archivo);
  const a = document.createElement('a');
  a.href = url;
  a.download = ver.nombre;
  a.click();
  URL.revokeObjectURL(url);
  mostrarAlerta(`Descargando versión: ${ver.nombre}`, 'info');
}

function agregarVersion(id, nombre, fecha) {
  if (!versiones[id]) versiones[id] = [];
  versiones[id].push({ nombre, fecha });
}

// --- Acciones masivas ---
function descargarSeleccionados() {
  const seleccionados = document.querySelectorAll('.seleccionado:checked');
  if (seleccionados.length === 0) {
    mostrarAlerta('No hay documentos seleccionados.', 'danger');
    return;
  }
  seleccionados.forEach(chk => descargarDocumento(Number(chk.dataset.id)));
}

function eliminarSeleccionados() {
  const seleccionados = document.querySelectorAll('.seleccionado:checked');
  if (seleccionados.length === 0) {
    mostrarAlerta('No hay documentos seleccionados.', 'danger');
    return;
  }
  const ids = Array.from(seleccionados).map(chk => Number(chk.dataset.id));
  documentos = documentos.filter(d => !ids.includes(d.id));
  const documentosParaGuardar = documentos.map(doc => ({
    id: doc.id,
    nombre: doc.nombre,
    tipo: doc.tipo,
    fecha: doc.fecha,
    descripcion: doc.descripcion,
    estado: doc.estado
  }));
  localStorage.setItem('documentosGuardados', JSON.stringify(documentosParaGuardar));
  actualizarTabla();
  mostrarAlerta('Documentos eliminados.', 'warning');
}

// --- Seleccionar todos ---
document.getElementById('seleccionarTodos').addEventListener('change', function() {
  const checks = document.querySelectorAll('.seleccionado');
  checks.forEach(chk => chk.checked = this.checked);
});

// --- Alertas ---
function mostrarAlerta(mensaje, tipo = 'info') {
  const contenedor = document.createElement('div');
  contenedor.className = `alert alert-${tipo} alert-dismissible fade show mt-3`;
  contenedor.role = 'alert';
  contenedor.innerHTML = `
    ${mensaje}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;
  document.querySelector('main').prepend(contenedor);

  setTimeout(() => {
    contenedor.classList.remove('show');
    contenedor.classList.add('fade');
  }, 3000);
}