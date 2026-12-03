// ====== ESTILOS PARA LOS MODALES (AGREGADO) ======
if (!document.getElementById("modal-error-styles")) {
    var estilos = document.createElement("style");
    estilos.id = "modal-error-styles";
    estilos.innerHTML = `
        .modal-error-backdrop {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background-color: rgba(0, 0, 0, 0.5);
            z-index: 99999;
            display: flex;
            justify-content: center;
            align-items: center;
        }
    `;
    document.head.appendChild(estilos);
}

// maneja los posibles errores que sucedan
// errores comunes a varias situaciones, se recibe el error e informacion adicional
function errorStandard(error) {
    //var error;
    //var datos;
    var valor       = document.getElementById("cuerpo");
    cuerpoOriginal  = valor.innerHTML;
    
    // MODIFICADO: Ahora el diseño original se envuelve en un backdrop para que flote sobre la pantalla
    valor.innerHTML =
        '<div class="modal-error-backdrop">' +
            '<div style="background-color:rgb(252, 240, 240); border: 1px solid #ebccd3; ' +
                        'padding: 20px 20px 20px 20px; border-radius: 5px; color: #721c24; ' +
                        'margin-right: auto; margin-left: auto; ' +
                        'width: 90%; max-width: 500px; max-height: 500px; text-align: center;" >' +
                '<h1 style="color:black; font-family:verdana;">' + error.err.statusText + '</h1>' +
                '<h3 style="color:black; font-family:verdana;">' + error.err.message + '</h3>' +
                '<button style="border: 1px solid #00000; border-radius: 5px; padding: 10px; cursor: pointer;" onclick="regresar(event)" >Reintentar</button>' +
            '</div >' +
        '</div>';
        
    /* valor.innerHTML = 
        '<h1>' + error.err.statusText + '</h1>' +
        '<h2>' + error.err.message + '</h2>' +
        '<button onclick="regresar(event)" >Reintentar</button>' ;  */
    spinner = document.getElementById('spin-loader').classList.remove('is-active');
    return true;
}

function errorStandard2(error) {
    //var error;
    //var datos;
    var valor       = document.getElementById("cuerpo");
    cuerpoOriginal  = valor.innerHTML;
    
    // MODIFICADO: Se envuelve en el backdrop y se AGREGA el botón para cerrar el modal
    valor.innerHTML =
        '<div id="modal-error-2" class="modal-error-backdrop">' +
            '<div style="background-color:rgb(252, 240, 240); border: 1px solid #ebccd3; ' +
                        'padding: 20px 20px 20px 20px; border-radius: 5px; color: #721c24; ' +
                        'margin-right: auto; margin-left: auto; ' +
                        'width: 90%; max-width: 500px; max-height: 500px; text-align: center;" >' +
                '<h1 style="color:black; font-family:verdana;">' + error.err.statusText + '</h1>' +
                '<h3 style="color:black; font-family:verdana;">' + error.err.message + '</h3>' +
                // AGREGADO: Botón para cerrar este modal quitándolo de la pantalla
                '<button style="border: 1px solid #00000; border-radius: 5px; padding: 10px; cursor: pointer;" onclick="cerrarModalError2(event)" >Cerrar</button>' +
            '</div >' +
        '</div>';
        
    /* valor.innerHTML = 
        '<h1>' + error.err.statusText + '</h1>' +
        '<h2>' + error.err.message + '</h2>' +
        '<button onclick="regresar(event)" >Reintentar</button>' ;  */
    spinner = document.getElementById('spin-loader').classList.remove('is-active');
    return true;
}

// rutina para regresar al menu inicial
function regresar(e) {
    if (!e) var e = window.event;
    e.cancelBubble = true;
    if (e.stopPropagation) e.stopPropagation();
    location.reload();
}

// ====== FUNCIÓN NUEVA PARA ELIMINAR EL MODAL 2 DE LA PANTALLA (AGREGADO) ======
function cerrarModalError2(e) {
    if (!e) var e = window.event;
    e.cancelBubble = true;
    if (e.stopPropagation) e.stopPropagation();
    
    var modal = document.getElementById("modal-error-2");
    if (modal) {
        modal.remove(); // Elimina el modal de la pantalla permitiendo interactuar con el fondo
    }
}