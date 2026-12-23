document.addEventListener("DOMContentLoaded", () => {
    // Datos iniciales de ejemplo
    let usuarios = [
        {
            id: 1,
            nombre: "Pedro",
            apellido: "González",
            fechaNacimiento: "1988-04-12",
            correo: "p.gonzalez@edifica.cl",
            cargo: "Jefe de Obra",
            fechaIngreso: "2020-03-15"
        },
        {
            id: 2,
            nombre: "Camila",
            apellido: "Rojas",
            fechaNacimiento: "1994-09-25",
            correo: "c.rojas@edifica.cl",
            cargo: "Prevencionista de Riesgos",
            fechaIngreso: "2022-08-01"
        },
        {
            id: 3,
            nombre: "Luis",
            apellido: "Valdivia",
            fechaNacimiento: "1982-11-03",
            correo: "l.valdivia@edifica.cl",
            cargo: "Maestro Mayor",
            fechaIngreso: "2018-01-10"
        }
    ];

    let usuarioPendiente = null;

    // Referencias del DOM
    const gridUsuarios = document.getElementById("gridUsuarios");
    const contadorUsuarios = document.getElementById("contadorUsuarios");
    const formPersonal = document.getElementById("formPersonal");
    const btnLimpiar = document.getElementById("btnLimpiar");
    const btnConfirmarAgregar = document.getElementById("btnConfirmarAgregar");
    const resumenUsuario = document.getElementById("resumenUsuario");

    const inputNombre = document.getElementById("nombre");
    const inputApellido = document.getElementById("apellido");
    const inputFechaNacimiento = document.getElementById("fechaNacimiento");
    const inputCorreo = document.getElementById("correo");
    const inputCargo = document.getElementById("cargo");
    const inputFechaIngreso = document.getElementById("fechaIngreso");

    const errorFechaNacimiento = document.getElementById("errorFechaNacimiento");
    const errorCorreo = document.getElementById("errorCorreo");
    const errorFechaIngreso = document.getElementById("errorFechaIngreso");

    // Instancia del modal de Bootstrap
    const modalElement = document.getElementById("modalConfirmacion");
    const modalConfirmacion = new bootstrap.Modal(modalElement);

    // Formatear fecha YYYY-MM-DD a DD/MM/YYYY
    function formatearFecha(fechaISO) {
        if (!fechaISO) return "";
        const [anio, mes, dia] = fechaISO.split("-");
        return `${dia}/${mes}/${anio}`;
    }

    // Validar que una fecha ISO (YYYY-MM-DD) sea real y válida
    function esFechaValida(fechaStr) {
        if (!fechaStr) return false;
        const [anio, mes, dia] = fechaStr.split("-").map(Number);
        if (!anio || !mes || !dia) return false;

        const fecha = new Date(anio, mes - 1, dia);
        return (
            !Number.isNaN(fecha.getTime()) &&
            fecha.getFullYear() === anio &&
            fecha.getMonth() === mes - 1 &&
            fecha.getDate() === dia
        );
    }

    // Validar si la persona es mayor de 18 años al día de hoy
    function esMayorDeEdadHoy(fechaNacStr) {
        if (!esFechaValida(fechaNacStr)) return false;
        const [anNac, mesNac, diaNac] = fechaNacStr.split("-").map(Number);

        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        const fechaCumple18 = new Date(anNac + 18, mesNac - 1, diaNac);
        return hoy >= fechaCumple18;
    }

    // Renderizar cuadrícula de usuarios
    function renderizarUsuarios() {
        gridUsuarios.innerHTML = "";
        contadorUsuarios.textContent = usuarios.length;

        if (usuarios.length === 0) {
            gridUsuarios.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-warning text-center mb-0">
                        <i class="bi bi-exclamation-triangle me-2"></i>No hay personal registrado en la nómina. Agrega un trabajador usando el formulario.
                    </div>
                </div>
            `;
            return;
        }

        usuarios.forEach((usuario) => {
            const col = document.createElement("div");
            col.className = "col-12 col-md-6 col-lg-4";

            col.innerHTML = `
                <div class="card h-100 user-card shadow-sm">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h3 class="h5 fw-bold mb-0 text-construccion">${usuario.nombre} ${usuario.apellido}</h3>
                            <span class="badge badge-cargo rounded-pill px-2 py-1">${usuario.cargo}</span>
                        </div>
                        <hr class="my-2">
                        <ul class="list-unstyled small mb-3 flex-grow-1">
                            <li class="mb-1"><i class="bi bi-envelope-fill text-warning me-2"></i><strong>Correo:</strong> ${usuario.correo}</li>
                            <li class="mb-1"><i class="bi bi-cake2-fill text-warning me-2"></i><strong>Nacimiento:</strong> ${formatearFecha(usuario.fechaNacimiento)}</li>
                            <li><i class="bi bi-calendar-check-fill text-warning me-2"></i><strong>Ingreso:</strong> ${formatearFecha(usuario.fechaIngreso)}</li>
                        </ul>
                        <button type="button" class="btn btn-outline-danger btn-sm w-100 btn-eliminar" data-id="${usuario.id}">
                            <i class="bi bi-trash3 me-1"></i> Eliminar Registro
                        </button>
                    </div>
                </div>
            `;

            gridUsuarios.appendChild(col);
        });
    }

    // Marcar estado de validación en cada input
    function marcarCampo(campo, esValido) {
        if (esValido) {
            campo.classList.remove("is-invalid");
            campo.classList.add("is-valid");
        } else {
            campo.classList.remove("is-valid");
            campo.classList.add("is-invalid");
        }
    }

    // Validar todo el formulario
    function validarFormulario() {
        let formularioValido = true;
        const regexTexto = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,}$/;
        const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        const nombre = inputNombre.value.trim();
        const apellido = inputApellido.value.trim();
        const fechaNacimiento = inputFechaNacimiento.value;
        const correo = inputCorreo.value.trim().toLowerCase();
        const cargo = inputCargo.value;
        const fechaIngreso = inputFechaIngreso.value;

        // Nombre
        const nombreOk = regexTexto.test(nombre);
        marcarCampo(inputNombre, nombreOk);
        if (!nombreOk) formularioValido = false;

        // Apellido
        const apellidoOk = regexTexto.test(apellido);
        marcarCampo(inputApellido, apellidoOk);
        if (!apellidoOk) formularioValido = false;

        // Fecha de nacimiento: obligatoria y mayor de 18 años
        if (fechaNacimiento === "") {
            errorFechaNacimiento.textContent = "Debes ingresar una fecha de nacimiento válida.";
            marcarCampo(inputFechaNacimiento, false);
            formularioValido = false;
        } else if (!esMayorDeEdadHoy(fechaNacimiento)) {
            errorFechaNacimiento.textContent = "La persona debe ser mayor de 18 años.";
            marcarCampo(inputFechaNacimiento, false);
            formularioValido = false;
        } else {
            marcarCampo(inputFechaNacimiento, true);
        }

        // Correo único y formato válido
        const correoFormatoOk = regexCorreo.test(correo);
        const correoExiste = usuarios.some((u) => u.correo.toLowerCase() === correo);

        if (!correoFormatoOk) {
            errorCorreo.textContent = "Ingresa un correo electrónico con formato válido.";
            marcarCampo(inputCorreo, false);
            formularioValido = false;
        } else if (correoExiste) {
            errorCorreo.textContent = "Este correo electrónico ya está registrado en la nómina.";
            marcarCampo(inputCorreo, false);
            formularioValido = false;
        } else {
            marcarCampo(inputCorreo, true);
        }

        // Cargo
        const cargoOk = cargo !== "";
        marcarCampo(inputCargo, cargoOk);
        if (!cargoOk) formularioValido = false;

        // Fecha de ingreso: solo fecha bien ingresada
        if (!esFechaValida(fechaIngreso)) {
            errorFechaIngreso.textContent = "Ingresa una fecha de ingreso válida.";
            marcarCampo(inputFechaIngreso, false);
            formularioValido = false;
        } else {
            marcarCampo(inputFechaIngreso, true);
        }

        if (!formularioValido) return null;

        return {
            id: Date.now(),
            nombre,
            apellido,
            fechaNacimiento,
            correo,
            cargo,
            fechaIngreso
        };
    }

    // Limpiar estilos de validación
    function limpiarValidaciones() {
        const campos = formPersonal.querySelectorAll(".form-control, .form-select");
        campos.forEach((campo) => {
            campo.classList.remove("is-valid", "is-invalid");
        });
    }

    // Evento submit del formulario
    formPersonal.addEventListener("submit", (e) => {
        e.preventDefault();
        const nuevoUsuario = validarFormulario();

        if (!nuevoUsuario) return;

        usuarioPendiente = nuevoUsuario;

        // Cargar datos en el modal de confirmación
        resumenUsuario.innerHTML = `
            <li class="list-group-item"><strong>Nombre completo:</strong> ${nuevoUsuario.nombre} ${nuevoUsuario.apellido}</li>
            <li class="list-group-item"><strong>Cargo:</strong> ${nuevoUsuario.cargo}</li>
            <li class="list-group-item"><strong>Correo:</strong> ${nuevoUsuario.correo}</li>
            <li class="list-group-item"><strong>Fecha de nacimiento:</strong> ${formatearFecha(nuevoUsuario.fechaNacimiento)}</li>
            <li class="list-group-item"><strong>Fecha de ingreso:</strong> ${formatearFecha(nuevoUsuario.fechaIngreso)}</li>
        `;

        modalConfirmacion.show();
    });

    // Evento confirmar en el modal
    btnConfirmarAgregar.addEventListener("click", () => {
        if (usuarioPendiente) {
            usuarios.push(usuarioPendiente);
            usuarioPendiente = null;
            renderizarUsuarios();
            formPersonal.reset();
            limpiarValidaciones();
            modalConfirmacion.hide();
        }
    });

    // Evento delegativo para eliminar usuarios
    gridUsuarios.addEventListener("click", (e) => {
        const btnEliminar = e.target.closest(".btn-eliminar");
        if (!btnEliminar) return;

        const id = Number(btnEliminar.dataset.id);
        const usuario = usuarios.find((u) => u.id === id);

        if (usuario && confirm(`¿Seguro que deseas eliminar a ${usuario.nombre} ${usuario.apellido} de la nómina?`)) {
            usuarios = usuarios.filter((u) => u.id !== id);
            renderizarUsuarios();
        }
    });

    // Limpiar estilos al resetear formulario
    btnLimpiar.addEventListener("click", () => {
        setTimeout(limpiarValidaciones, 0);
    });

    // Carga inicial
    renderizarUsuarios();
});
