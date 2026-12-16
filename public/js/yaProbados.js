// variables Globales
var interfazCliente = '';
var largo;
var largoAdic;
var hayPantalla = false;
var token = ' ';
var msgControl = ' ';                 // string con los primeros 101 bytes recibidos xx + indicadores
var blan = ' ';                 // string que se llenara con 500 blancos
var cero = '0';                 // string que se llenara con 100 ceros
var campoFijo;
var signoDeDecimales = ',';
var a0 = ' ';
var titope = ' ';
var povEle;
var cuerpoEle;
var xtabxxEle; var xtabxxTop = 0; var xtabxxLeft = 0;
var xcalxxEle;
var graficosEle;
var manuEle;
var swFinal = false;
var camTab = []; var topTab = []; var lefTab = []; var widTab = []; var heiTab = [];
var spinner;
var idioma;
var canSendAjax = true;                          // Variable de estado
var edit; //variable global

// funcion inicial que se llama cuando se introducen el Usuario y el Password
function usuarioPassword() {
    spinner = document.getElementById('spin-loader').classList.add('is-active');
    for (i = 0; i < 99; i++) { cero += '0'; }     // rellena variable con muchos ceros, para relleno
    for (i = 0; i < 1000; i++) { blan += ' '; }     // rellena otra con muchos blancos, para relleno
    var valUsu = document.getElementById("Usu").value.toUpperCase();   // usuario
    var valPas = document.getElementById("Pas").value.toUpperCase();   // y su password
    var valIdi = document.getElementById("Idiomas").value.toUpperCase();   // y el idioma
    login('login', valUsu + ';' + valPas + ';' + valIdi).then(llenarMenu, errorStandard)
        .catch(errorStandard);
}
// cuando se valida el usuario y password, se recibe el menu y se muestra este
function llenarMenu(jsonMenu) {
    spinner = document.getElementById("spin-loader").classList.remove("is-active");
    xtabxxEle = document.getElementById("xtabxx");    // elemento flotante para tablas
    xcalxxEle = document.getElementById("xcalxx");    // elemento flotante para calendario
    povEle = document.getElementById("pov");    // elemento flotante para otros usos
    cuerpoEle = document.getElementById("cuerpo");
    graficosEle = document.getElementById("graficos");
    manuEle = document.getElementById("manu");
    manu1Ele = document.getElementById("manu1");
    manu2Ele = document.getElementById("manu2");
    manu3Ele = document.getElementById("manu3");
    manu4Ele = document.getElementById("manu4");
    manu5Ele = document.getElementById("manu5");
    let respue = jsonMenu.menu;
    construyeYMuestramanu(respue.substr(7));
    cuerpoEle.innerHTML = '';

    if (respue.substr(5, 2) === 'UC') {
        errorStandard2({
            err: {
                statusText: 'Contraseña vencida',
                message: 'Por favor haga clic en Seguridad para cambiarla, luego presione Salir e inicie sesión nuevamente con su nueva contraseña.'
            }
        });
    }

    recibirRT()
    // rutinas que deben ejecutarse solo una vez, por cada sesion, para evitar que se
    // generen muchisimos eventos iguales, esto he leido (LG) que no ocurre en algunos
    // browsers mas nuevos, pero nos ocurrio y por eso lo movimos para aca
    // chequea codigos 13=enter,  33=paginaAtras,  34=paginaProx
    window.addEventListener("keydown", function (event) {
        if (event.keyCode == 13 || event.keyCode == 33 || event.keyCode == 34) {
            if (canSendAjax === true) {
                canSendAjax = false;
                spinner = document.getElementById('spin-loader').classList.add('is-active');
                event.stopPropagation();
                event.returnValue = false;
                if (event.keyCode == 13) { a0 = prendeInd(0); }
                if (event.keyCode == 33) { a0 = prendeInd(7); }
                if (event.keyCode == 34) { a0 = prendeInd(8); }
                construyeStringDeRespuesta();
                alServidor('normal', campoFijo).then(leeLargo, errorStandard)
            }
        }
    });
    // deshabilita el boton derecho de su comportamiento standard, en el Sife tiene otro distinto
    document.oncontextmenu = document.body.oncontextmenu = function () { return false; }
    window.addEventListener("click", bodyClick);
    // establece fijado el elemento xtabxx y le asigna el evento click
    // graba los valores (top,left) de la division que tendra las tablas
    xtabxxEle.onclick = xtabxxClick;
    xtabxxEle.style.visibility = "visible";  // lo hace visible para poder saber donde esta
    xtabxxTop = xtabxxEle.offsetTop;
    xtabxxLeft = xtabxxEle.offsetLeft;
    xtabxxEle.style.visibility = "hidden";  // lo esconde, otra vez, hasta que se necesite
    // evento del elemento del calendario
    xcalxxEle.onclick = xcalxxClick;
}
// Si se escoge un elemento del menu
function pm(Event, programa) {
    borraMenores('1');
    xtabxxEle.style.visibility = "hidden";  // lo hace esconde, otra vez, hasta que se necesite
    xcalxxEle.style.visibility = "hidden";  // lo hace esconde
    spinner = document.getElementById('spin-loader').classList.add('is-active');
    if (programa === 'logout') {
        manu1Ele.innerHTML = ''; manu1Ele.style.visibility = 'hidden';
        xcalxxEle.innerHTML = ''; xcalxxEle.style.visibility = 'hidden';
        logout();
    }
    else {
        if (hayPantalla) { a0 = prendeInd(2); enviaRespuestaYRecibeLargo(programa); }
        else { enviaProgramaDeMenu(programa); }
    }
}

//*******************************************************************D
//*******************************************************************D
// Si se le da a un boton de PF
//*******************************************************************D
function Pf(indi) {
    console.log('indi', indi)
    if (indi === 14) {
        indicador = indi;
    }
    var resulOk = true;
    // chequeo si el indicador requiere confirmacion, son los de clase zz
    var confir = document.getElementsByClassName('zz');
    var swconfir = false;
    titope = '';
    if (confir.length > 0) {
        for (let ii = 0; ii < confir.length; ii++) {
            var boto = confir[ii].id;
            if (indi == boto.substr(1, 2)) {
                titope = confir[ii].title;
                swconfir = true;
            }
        }
    }
    if (swconfir) {
        if (idioma == 'EN') {
            var pregunta = 'You have to accept to: ';
        } else { pregunta = 'Debe aprobar la opcion de: ' }
        pregunta += titope;
        if (confirm(pregunta)) { pfCompletalo(indi); }
    }
    else {
        pfCompletalo(indi);
    }
}
// envia los datos del mapa al servidor
function pfCompletalo(indi) {
    console.log("Indicador", indi)
    spinner = document.getElementById('spin-loader').classList.add('is-active');
    a0 = prendeInd(indi);
    construyeStringDeRespuesta();
    alServidor('normal', campoFijo).then(leeLargo, errorStandard)
    console.log("despues del alServidor", window.interfazCliente)
}

//*******************************************************************D
//*******************************************************************D
// envia programa seleccionado del menu de opciones, recibe respuesta y la muestra 
//*******************************************************************D
function enviaProgramaDeMenu(programa) {
    xtabxxEle.innerHTML = ''; xtabxxEle.style.visibility = "hidden";
    xcalxxEle.innerHTML = ''; xcalxxEle.style.visibility = 'hidden';
    a0 = prendeInd(0); campoFijo = 'ME' + a0 + programa;
    if (!e) var e = window.event; e.cancelBubble = true; if (e.stopPropagation) e.stopPropagation();
    largo = '';
    alServidor('normal', campoFijo).then(leeLargo);
}

function parseaJson(jsonMalformado) {
    return jsonMalformado.replace(/<\+/g, "[")
        .replace(/->/g, "]")
}

function corregirTOSAL(jsonString) {
    return jsonString.replace(
        /"TOSAL":\[[^\]]*]/,
        (match) => {
            const count = (match.match(/"OSAL":\[/g) || []).length;
            const nuevaLista = `"TOSAL":[${Array(count).fill('"OSAL"').join(',')}]`;
            return nuevaLista;
        }
    );
}

// Función global para gestionar la apertura de ventanas y carga de PDFs
function abrirVentanaPDF(blobUrl) {
    var nuevaVentana = window.open('', '_blank');
    if (!nuevaVentana) {
        console.error("El navegador bloqueó la apertura de la ventana emergente.");
        return;
    }

    // Si recibe una URL (Blob), redirecciona la ventana; si no, maneja el error
    if (blobUrl) {
        nuevaVentana.location.href = blobUrl;
    } else {
        nuevaVentana.document.body.innerHTML = '<h3>Error generando el PDF.</h3></br><spam>' + largo +'</spam>';
    }
}

//*******************************************************************D
//*******************************************************************D
// construye el cuerpo de la pantalla
//*******************************************************************D
async function llenaCuerpo() {
    console.log("largo", largo);
    const edit = largo.substring(0, 5);

    if (edit && edit !== "<span" && edit !== null) {
        let reparado = parseaJson(largo);
        let jsonObject;

        try {
            jsonObject = JSON.parse(reparado);
        } catch (e) {
            errorStandard2({
                ok: false,
                err: {
                    statusText: 'Error',
                    message: largo
                }
            });
            return;
        }

        if (!jsonObject) {
            errorStandard2({
                ok: false,
                err: {
                    statusText: 'Error',
                    message: largo
                }
            });
            return;
        }

        try {
            const response = await fetch('/generar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(jsonObject),
            });
            console.log('response ', response);
            if (!response.ok) throw new Error(`Error HTTP ${response.status}`);

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            // LLAMADA DIRECTA A LA FUNCIÓN CON LA URL EXITOSA
            abrirVentanaPDF(url);

            Pf(3);
        } catch (err) {
            Pf(3);
            console.error("Error generando el PDF:", err);

            // LLAMADA DIRECTA A LA FUNCIÓN PARA MOSTRAR EL ERROR EN LA VENTANA
            abrirVentanaPDF(null);
        }

        return;
    }

   
        // Si no cumple la condición anterior, continúa con el flujo normal
    var avisoEC = document.getElementById('aviso-estado-cuenta'); if (avisoEC) avisoEC.remove();
    cuerpoEle.innerHTML = largo;    
    cuerpoEle.innerHTML = largo;
    modificacionesEspeciales();
    document.getElementById('spin-loader').classList.remove('is-active');
    llenaArregloCamposConTabla();
    inicializaTablas();
    inicializaFechas();
    agregaTabIndex();
    agregaOjoPasswords();
    revisaSiGraficos();
    revisaMenerrYBotonDeVideo();
    hayPantalla = true;
    canSendAjax = true;
}

//*******************************************************************D
//*******************************************************************D
// revisa el contenido del campo menerr, en caso de que NO comienze con OK le agrega la clase "mr"
//*******************************************************************D
function revisaMenerrYBotonDeVideo() {
    var merr = document.getElementById('MENERR');
    if (merr) {
        if (merr.value.substr(0, 2) !== 'OK') {
            merr.classList.add("mr");
        }
    }
    // revisa los campos que tengan clase bv, videos para ver si se debe mostrar el boton, 
    // solo si el indicador 17 fue prendido por el servidor y el video es el que se llama como la pantalla
    var claVB = document.querySelectorAll("[bv]");
    for (let ii = 0; ii < claVB.length; ii++) {
        var ms = msgControl.substr(132, 10).trim();
        var cl = claVB[ii].getAttribute("bv").trim();
        var wwwe = msgControl.substr(23, 1);
        if (msgControl.substr(132, 10).trim() === claVB[ii].getAttribute("bv").trim() &&
            msgControl.substr(23, 1) === '0') {
            claVB[ii].classList.add("vh");
        }
    }
}
// Modificaciones especiales a campos, modifica atributos cuando se requiere
// vienen en el campo PFS (siempre existe) o en el campo PFT si existe
// el formato de las ordenes es el siguiente
//     entre parentesis instruccion para un campo    CAMPO;rgb#120,200,100;;10px:CAMPO2;;;12px:
//          separado por ; cada una de las caracteristicas
//               1) nombre del campo
//               2) color de fondo
//               3) color de la letra
//               4) tamaño de la letra  ej. 200%  small, 30px, etc.
//  ejemplo 'MENERR;rgb(0,0,0);rgb(255,0,0);40px:OTRO;a;b;c;:';
function modificacionesEspeciales() {
    var pfs = document.getElementById('PFS'); modificacionesEspecialesAtiendeUnElemento(pfs);
    var pft = document.getElementById('PFT'); modificacionesEspecialesAtiendeUnElemento(pft);
}
function modificacionesEspecialesAtiendeUnElemento(pfs) {
    if (pfs !== undefined && pfs != null) {
        var pfsVal = pfs.value;
        if (pfsVal !== '') {
            var pfsEle = pfsVal.split(':');
            for (let ii = 0; ii < pfsEle.length; ii++) {
                var pfsCada = pfsEle[ii].split(';');
                var pfsCam = document.getElementById(pfsCada[0]);
                if (pfsCam != undefined && pfsCam != null) {
                    if (pfsCada[1] != undefined) { pfsCam.style.backgroundColor = pfsCada[1]; }
                    if (pfsCada[2] != undefined) { pfsCam.style.color = pfsCada[2]; }
                    if (pfsCada[3] != undefined) { pfsCam.style.fontSize = pfsCada[3]; }
                    if (pfsCada[4] != undefined) { pfsCam.style.fontSize = pfsCada[4]; }
                }
            }
        }
    }
}
// para que se recorran los campos en un orden logico, se les agrega tabindex a todos
// los que pueden ser llenados, con un numero ascendente para pasear por ellos, a los demas -1
function agregaTabIndex() {
    // procesa todos los elementos que tienen datos, clase I para agregarle tabind.style.backgroundColor = pfsCada[1];ex
    var tod = document.getElementsByClassName('I');
    var aCIn = [];
    for (var ii = 0; ii < tod.length; ii++) {
        // ordena los campo de entrada, que no sean readonly o esten escondidos o sea cuadrito de tabla, 
        // segun su posicion en la pantalla
        if (!tod[ii].readOnly && !tod[ii].classList.contains("vh") &&
            !tod[ii].classList.contains("bt")) {
            var
                nnn = camTab.indexOf(tod[ii].id);
            var orden = (("000000" + topTab[nnn]).slice(-6)).toString() +
                (("000000" + lefTab[nnn]).slice(-6)).toString() +
                ("0000" + ii.toString()).slice(-4);
            aCIn.push(orden);
        }
    }
    // ahora los clasifica en orden ascendente primero TOP y luego LEFT 
    for (let jj = 0; jj < aCIn.length; jj++) {
        var kk = jj + 1;
        for (kk = kk; kk < aCIn.length; kk++) {
            if (aCIn[jj].substr(0, 12) > aCIn[kk]) {
                let aux = aCIn[jj];
                aCIn[jj] = aCIn[kk];
                aCIn[kk] = aux;
            }
        }
    }
    // y ahora les agrega tabindex a estos elementos en el orden ordenado por el sort anterior
    // le quita el foco (tabindex=-1) a cualquier elemento y 
    // le pone un No. ascendente a los que si puedan modificarse     
    var toto = document.getElementsByTagName('input');
    for (let jj = 0; jj < toto.length; jj++) { toto[jj].tabIndex = -1; }
    let tabInd = 1;
    for (let jj = 0; jj < aCIn.length; jj++) {
        let numeS = aCIn[jj].substr(12, 4);
        let nume = parseInt(numeS);
        let nomb = tod[nume].id;
        tod[nume].tabIndex = tabInd++;
    }
}
// en un area de 99 bytes, pone 1 en posicion indicada y 0 en el resto
function prendeInd(indi) {
    var noven;
    var aa = parseInt(indi);

    if (aa > 1 && aa < 99) { noven = cero.slice(0, aa - 1) + '1' + cero.slice(0, 99 - aa); }
    else {
        if (aa === 99) { noven = cero.slice(0, 98) + '1'; }
        else { noven = '1' + cero.slice(0, 98); }
    }
    return noven;
}
// llena el arreglos con campos de input del html recibido y guarda sus dimensiones
function llenaArregloCamposConTabla() {
    // para evitar estar pidiendo las coordenadas de los campos del DOM, porque eso implica
    // el recalculo de todos los campos, por cada peticion, se registran los tamaños que se
    // reciben en largo y de esta forma cuando se necesitan estan en los arreglos
    camTab = []; topTab = []; lefTab = []; widTab = []; heiTab = [];
    var ina, inz, ida, idz, aid, toa, toz, ato, wia, wiz, awi, hea, hez, ahe, lea, lez, ale;
    var xx = 0; var pepe = 0;
    while (xx < largo.length) {
        ina = largo.indexOf("<input ", xx); if (ina === -1) { break; }
        inz = largo.indexOf("/>", xx); if (inz === -1) { break; }
        ida = largo.indexOf("id='", ina);
        // se procesa si el id es de este input, puede ser que no si hubiera un boton intermedio sin id
        if (ida < inz) {
            ida += 4; idz = largo.indexOf("'", ida); aid = largo.substr(ida, idz - ida);
            toa = largo.indexOf("top:", ina); toa += 4;
            lea = largo.indexOf("left:", ina); lea += 5;
            wia = largo.indexOf("width:", ina); wia += 6;
            hea = largo.indexOf("height:", ina); hea += 7;
            toz = largo.indexOf("px", toa);
            ato = largo.substr(toa, toz - toa); if (toa < ina || toa > inz) { ato = 0; }
            lez = largo.indexOf("px", lea);
            ale = largo.substr(lea, lez - lea); if (lea < ina || lea > inz) { ale = 0; }
            wiz = largo.indexOf("px", wia);
            awi = largo.substr(wia, wiz - wia); if (wia < ina || wia > inz) { awi = 0; }
            hez = largo.indexOf("px", hea);
            ahe = largo.substr(hea, hez - hea); if (hea < ina || hea > inz) { ahe = 0; }
            camTab.push(aid);
            // para que se guarden numeros tuve que usar un campo intermedio
            // haciendolo en una sola instruccion NO se guardaba como numero ??
            pepe = parseInt(ato); topTab.push(pepe);
            pepe = parseInt(ale); lefTab.push(pepe);
            pepe = parseInt(awi); widTab.push(pepe);
            pepe = parseInt(ahe); heiTab.push(pepe);
        }
        xx = inz;
        xx += 2;
    }
}

function agregaOjoPasswords() {
    var cuerpo = document.getElementById('cuerpo');
    if (!cuerpo) return;
    var pwdInputs = cuerpo.querySelectorAll('input[type="password"]');
    pwdInputs.forEach(function (inp) {
        if (inp.readOnly || inp.disabled || inp.dataset.hasEye === '1') return;
        inp.dataset.hasEye = '1';

        var topNum = parseInt(inp.style.top || inp.offsetTop || 0, 10);
        var leftNum = parseInt(inp.style.left || inp.offsetLeft || 0, 10);
        var widthNum = parseInt(inp.style.width || inp.offsetWidth || 100, 10);
        var heightNum = parseInt(inp.style.height || inp.offsetHeight || 20, 10);

        var eye = document.createElement('i');
        eye.className = 'fas fa-eye';
        eye.title = 'Pasa el cursor aquí para ver la contraseña';
        eye.style.position = 'absolute';
        eye.style.top = (topNum + Math.max(0, Math.floor((heightNum - 14) / 2))) + 'px';
        eye.style.left = (leftNum + widthNum + 8) + 'px';
        eye.style.cursor = 'pointer';
        eye.style.color = '#555';
        eye.style.fontSize = '14px';
        eye.style.zIndex = '50';

        eye.onmouseenter = function () {
            inp.type = 'text';
            eye.classList.remove('fa-eye');
            eye.classList.add('fa-eye-slash');
        };
        eye.onmouseleave = function () {
            inp.type = 'password';
            eye.classList.remove('fa-eye-slash');
            eye.classList.add('fa-eye');
        };

        inp.parentNode.appendChild(eye);
    });
}
function enviaRespuestaYRecibeLargo(programa) {
    construyeStringDeRespuesta();
    alServidor('normal', campoFijo).then(function (jsonResp) {
        largo = '';
        largo = jsonResp.sendTotalMessage.substr(225, jsonResp.sendTotalMessage.length - 225);
        token = jsonResp.sendTotalMessage.substr(121, 10);
        if (programa) {
            enviaProgramaDeMenu(programa);
        }
        else {
            llenaCuerpo();
        }
    }, function (error) {
        sessionStorage.removeItem('token');
        errorStandard(error);
        return false;
    }).catch(errorStandard);
}
async function leeLargo(jsonResp) {
    // al lugar de los campos hay que sumarle 5 bytes de la longitud y tener en cuenta que empieza en cero
    // para poder compararlas con la definicion en R&sckarea o C&sckareaal 
    largo = jsonResp.sendTotalMessage.substr(225, jsonResp.sendTotalMessage.length - 225);
    msgControl = jsonResp.sendTotalMessage.substr(0, 225);
    var inss = msgControl.substr(23, 1);
    token = msgControl.substr(121, 10);
    idioma = msgControl.substr(167, 2);

    // lee la cantidad de pedazos que hayan y los agrega en "largo"
    while (jsonResp.sendTotalMessage.substr(131, 1) === '+') {
        a0 = prendeInd(0);
        campoFijo = '  ' + a0;
        jsonResp = await alServidor('normal', campoFijo);
        largo += jsonResp.sendTotalMessage.substr(225, jsonResp.sendTotalMessage.length - 225);
    }
    llenaCuerpo();
}
// rutina de manejo del hipervinculo de campos
function hv(val, cam) {
    if (canSendAjax === true) {
        canSendAjax = false
        document.getElementById(cam).value = val;
        a0 = cero.substr(0, 99);
        construyeStringDeRespuesta();
        alServidor('normal', campoFijo).then(leeLargo, errorStandard)
    }
}
// function construyeStringDeRespuesta() {
//     borraMenores('1');
//     xtabxxEle.style.visibility = "hidden";  // esconde la posible tabla que estuviera visible
//     xcalxxEle.style.visibility = "hidden";  // esconde el posible calendario que estuviese visible
//     var arrNeg = ['}', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'];
//     campoFijo = "  " + a0 + blan.slice(0, 15) + token + blan.slice(0, 94);
//     var campo = ' ';
//     var vale = '';
//     // procesa todos los elementos que tienen datos, clase I
//     var tod = document.getElementsByClassName('I');
//     var valorDePf = '';
//     for (var i = 0; i < tod.length; i++) {
//         if (tod[i].id == 'PF') {
//             var tz = document.querySelectorAll('[' + "pf" + ']');
//             for (var u = 0; u < tz.length; u++) {
//                 valorDePf += tz[u].value + "|";
//             }
//         }
//         // busca el atributo "es" que indica el numero de simbolos de separacion edicion
//         // busca el atributo w, indica tipo de campo, 
//         // si es un numero 0-9 indica que es numerico y el digito dice cuantos decimales tiene
//         // si es la letra "F" es un campo de fecha      
//         // de otra forma es alfa-numerico
//         var tipo = tod[i].getAttribute("w");
//         var longit = tod[i].maxLength;
//        // console.log("Longitud campo :", longit)
//         if (longit === undefined) { longit = tod[i].size
//             console.log("Longitud campo 2:", longit) ; 
//             if (longit === undefined) { longit = 1; } }
//         // ajusta la longitud quitandole los caracteres de edicion
//         var caracEdic = tod[i].getAttribute("es");
//         if (caracEdic == undefined) { caracEdic = 0; }
//         longit -= caracEdic;
//         console.log("Longitud campo 3:", longit) ;
//         var vale = tod[i].value;
//         if (tipo == null) { tipo = 'A'; }
//         // si es numerico, maneja la posible palabra de edicion y los puntos y comas
//         if (tipo >= '0' && tipo <= '9') {
//             var signoNeg = vale.indexOf('-');

//             // Ve numero de decimales que tiene el campo y lo compara con los que deberia tener, para completar o eliminar
//             var sonDec = parseInt(tipo);
//             // ve donde esta el simbolo de los decimales, si existe
//             var lonActual = vale.length;
//             console.log("Longitud campo actual :", lonActual)
//             var posi = vale.indexOf(signoDeDecimales);
//             if (posi > -1) { var deciAct = lonActual - (posi + 1); } else { deciAct = 0; }

//             if (deciAct < sonDec) { vale += cero.substr(0, sonDec - deciAct); }
//             else {
//                 if (deciAct > sonDec) { vale = vale.substr(0, lonActual + sonDec - deciAct); }
//             }
//             vale = vale.split('=')[0];          // En caso de que el valor venga de un combo box, elimina los caracteres despues del igual
//             vale = vale.replace(/\D/g, "");     // deja solo los numeros

//             campo = (cero.substr(0, longit) + vale).slice(-longit);
//             // si el campo es negativo, cambia el ultimo digito por su equivalente negativo
//             if (signoNeg >= 0) {
//                 campo = campo.substr(0, campo.length - 1) + arrNeg[parseInt(campo.substr(campo.length - 1, 1))];
//             }
//         }
//         else {
//             // si es fecha lo toma como numerico 
//             if (tipo == 'F') {
//                 vale = vale.replace(/\D/g, "");                              // deja solo los numeros
//                 campo = (cero.substr(0, longit) + vale).slice(-longit);
//             }
//             else {
//                 // cualquier otro lo toma como alfabetico agregandole blancos a la derecha
//                 // lleva a mayusculas o minusculas si existe la clase M o  n 
//                 if (tod[i].classList.contains('m')) { vale = vale.toLowerCase(); }
//                 if (tod[i].classList.contains('M')) { vale = vale.toUpperCase(); }
//                 if (tod[i].id == "PF") { vale = valorDePf; }   // el

//                 // --- NUEVA INSTRUCCIÓN ---
//                 // Si el primer carácter es "=", lo reemplaza por un espacio en blanco
//                 if (vale.charAt(0) === '=') {
//                      console.log("longit: ", longit);
//                      console.log("vale: ", vale);
//                     vale = ' ' + vale.slice(1);
//                 }

//                 campo = (vale + blan.substr(0, longit)).substr(0, longit);
//                 console.log("longitud de campo :", campo.length )
//             }
//         }
//         campoFijo += campo;
        
//     }
// }
// cuando se le haya dado click en el body, hay que ver si es en un area protegida de tabla, calendario o
// menu, si no es asi en cada caso se elimina esa area. asi con un click desaparecen, porque no se necesitan mas


function construyeStringDeRespuesta() {
    borraMenores('1');
    xtabxxEle.style.visibility = "hidden";  // esconde la posible tabla que estuviera visible
    xcalxxEle.style.visibility = "hidden";  // esconde el posible calendario que estuviese visible
    var arrNeg = ['}', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'];
    campoFijo = "  " + a0 + blan.slice(0, 15) + token + blan.slice(0, 94);
    var campo = ' ';
    var vale = '';
    
    // procesa todos los elementos que tienen datos, clase I
    var tod = document.getElementsByClassName('I');
    var valorDePf = '';
    
    for (var i = 0; i < tod.length; i++) {
        if (tod[i].id == 'PF') {
            var tz = document.querySelectorAll('[' + "pf" + ']');
            for (var u = 0; u < tz.length; u++) {
                valorDePf += tz[u].value + "|";
            }
        }
        
        var tipo = tod[i].getAttribute("w");
        var longit = tod[i].maxLength;
        
        // CORRECCIÓN 1: Validar si maxLength no está definido o es negativo (común en textareas)
        if (longit === undefined || longit < 0) { 
            longit = tod[i].size || (tod[i].value ? tod[i].value.length : 0);
            // console.log("Longitud campo 2:", longit); 
            if (longit === undefined || longit <= 0) { longit = 1; } 
        }
        
        // ajusta la longitud quitandole los caracteres de edicion
        var caracEdic = tod[i].getAttribute("es");
        if (caracEdic == undefined) { caracEdic = 0; }
        longit -= caracEdic;
        
        // Asegurar que longit no sea negativo
        if (longit < 0) { longit = 0; }
        
        console.log("Longitud campo 3:", longit);
        var vale = tod[i].value;
        if (tipo == null) { tipo = 'A'; }
        
        // si es numerico, maneja la posible palabra de edicion y los puntos y comas
        if (tipo >= '0' && tipo <= '9') {
            var signoNeg = vale.indexOf('-');
            var sonDec = parseInt(tipo);
            var lonActual = vale.length;
            var posi = vale.indexOf(signoDeDecimales);
            if (posi > -1) { var deciAct = lonActual - (posi + 1); } else { deciAct = 0; }

            if (deciAct < sonDec) { vale += cero.substr(0, sonDec - deciAct); }
            else {
                if (deciAct > sonDec) { vale = vale.substr(0, lonActual + sonDec - deciAct); }
            }
            vale = vale.split('=')[0];           
            vale = vale.replace(/\D/g, "");    

            campo = (cero.substr(0, longit) + vale).slice(-longit);
            if (signoNeg >= 0) {
                campo = campo.substr(0, campo.length - 1) + arrNeg[parseInt(campo.substr(campo.length - 1, 1))];
            }
        }
        else {
            if (tipo == 'F') {
                vale = vale.replace(/\D/g, "");                            
                campo = (cero.substr(0, longit) + vale).slice(-longit);
            }
            else {
                if (tod[i].classList.contains('m')) { vale = vale.toLowerCase(); }
                if (tod[i].classList.contains('M')) { vale = vale.toUpperCase(); }
                if (tod[i].id == "PF") { vale = valorDePf; }   

                if (vale.charAt(0) === '=') {
                     console.log("longit: ", longit);
                     console.log("vale: ", vale);
                    vale = ' ' + vale.slice(1);
                }

                // CORRECCIÓN 2: Uso de padEnd o asegurando espacio suficiente sin depender de un 'blan' corto
                campo = vale.padEnd(longit, ' ').substr(0, longit);
                // console.log("longitud de campo :", campo.length);
            }
        }
        campoFijo += campo;
    }
}

function bodyClick(event) {
    povEle.style.visibility = "hidden";
    if (!clickEnLaTabla) { xtabxxEle.innerHTML = ""; xtabxxEle.style.visibility = "hidden"; }
    if (!clickEnLaFecha) { xcalxxEle.innerHTML = ""; xcalxxEle.style.visibility = "hidden"; }
    if (!clickEnElMenu) { borraMenores('1'); }
    clickEnElMenu = false;
    clickEnLaTabla = false;
    clickEnLaFecha = false;
}
// Realizar logout del cliente en el web server
function logout() {
    campoFijo = 'logoutUser';
    alServidor('logout', campoFijo);
    sessionStorage.removeItem('token');
    cuerpoEle.innerHTML = '';
    manuEle.innerHTML = '';
    graficosEle.innerHTML = '';
    xtabxxEle.innerHTML = '';
    xcalxxEle.innerHTML = ''; xcalxxEle.style.visibility = 'hidden';
    spinner = document.getElementById('spin-loader').classList.remove('is-active');
    location.reload();
}
