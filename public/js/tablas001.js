var socket = io();
var bla = '                              '; var RTantes = false; var RTdespues = false;
var RTtot = 0; var RTec000 = '';
var clickEnLaTabla = false;
var clickEnElMenu = false;
var clickEnLaFecha = false;
var RTkey; var prome; var min; var max;
var tabK, vacK, fijK, camK, tabL, vacL, fijL, camL;
var RTnumPag = 10; var RTarg = []; var RTfun = []; var RTpro = [];
var RTparteFija; var aTab = []; var htmAdi; var ho;
var RTec = ''; var RTfil; var RTreader;
const abajo = '&#9660';
const arriba = '&#9650';
const cuerpoLogin = document.getElementById("cuerpo").innerHTML;

// se llama cuando pulsan al boton del campo, para pedir las opciones
function tabBusc(boto) {
    borraMenores('1');
    var eve = window.event;
    eve.stopPropagation();
    xtabxxEle.innerHTML = ""; xtabxxEle.style.visibility = "hidden";
    document.getElementById("pov").style.visibility = "hidden";
    camK = boto.id.substr(0, boto.id.length - 1);
    ho = document.getElementById(camK);
    camL = ho.maxLength;
    tabK = ho.getAttribute("t");
    fijK = ho.getAttribute("v"); if (fijK == null) { fijK = ''; }
    comK = ho.getAttribute("c");     // tabla compuesta ej. Edo,Mun,Par
    var arrC = [];
    if (comK != null) {
        arrC = comK.split('+');
    }
    atrA = null; atrB = null; atrC = null;
    if (arrC.length === 1) { atrA = arrC[0]; }
    if (arrC.length === 2) { atrA = arrC[0]; atrB = arrC[1]; }
    if (arrC.length === 3) { atrA = arrC[0]; atrB = arrC[1]; atrC = arrC[2]; }
    if (atrA != null) {
        var hoaA = document.getElementById(atrA); let LcaA = hoaA.maxLength;
        fijK += (hoaA.value + bla.substr(0, LcaA)).substr(0, LcaA);
    }
    if (atrB != null) {
        var hobB = document.getElementById(atrB); let LcaB = hobB.maxLength;
        fijK += (hobB.value + bla.substr(0, LcaB)).substr(0, LcaB);
    }
    if (atrC != null) {
        var hocC = document.getElementById(atrC); let LcaC = hocC.maxLength;
        fijK += (hocC.value + bla.substr(0, LcaC)).substr(0, LcaC);
    }
    // atributo mst indicara que es un campo anterior dependiente ej. MUN debe tener mst="EDO"

    if (atrC != null) {
        let exis = hocC.getAttribute("mst"); if (exis == null) { hocC.setAttribute("mst", camK) }
    } else {
        if (atrB != null) {
            let exis = hobB.getAttribute("mst"); if (exis == null) { hobB.setAttribute("mst", camK) }
        } else {
            if (atrA != null) {
                let exis = hoaA.getAttribute("mst"); if (exis == null) { hoaA.setAttribute("mst", camK) }
            }
        }
    }
    // establece parte fija
    fijL = fijK.length;
    vacL = 17 - fijL - camL; if (vacL < 0) { camL += vacL; vacL = 0; }
    vacK = bla.substr(0, vacL);
    RTparteFija = tabK + vacK + fijK;
    let camV = ho.value.toUpperCase(); if (camV == null || camV.length > camL) { camV = bla.substr(0, camL); }
    RTkey = RTparteFija + camV;
    min = 1; max = RTtot;
    leeRT();
}
function encontro() {
    // ajuste de fronteras posibles, antes del primero o despues del ultimo
    if (prome < 1) { prome = 1; }
    if (prome >= RTtot) { prome -= RTnumPag - 1; }
    // lee registros requeridos de misma tabla y llena RTarg y RTfun
    RTarg = []; RTfun = []; RTpro = [];
    leeProme();
    if (RTec000.substr(0, 20 - camL) !== RTparteFija) {        // si es > ultimo de tabla
        prome -= RTnumPag - 1; if (prome <= 0) { prome = 1; }
        leeProme();
    }

    for (let aa = 0; aa < RTnumPag - 1; aa++) {
        if (prome <= RTtot) {
            if (RTec000.substr(0, 20 - camL) === RTparteFija) {
                RTarg[aa] = RTec000.substr(20 - camL, camL);
                RTfun[aa] = RTec000.substr(20, 30);
                RTpro[aa] = prome;
            } else {
                if (RTec000.substr(0, 20 - camL) > RTparteFija) { break; }
                aa -= 1;
            }
            prome += 1; leeProme();
        }
    }
    // rellena y muestra los elementos de la tabla 
    RTantes = false; RTdespues = false;
    if (RTpro.length > 0) {
        prome = RTpro[0] - 1;
        if (prome > 0) {
            leeProme();
            if (RTec000.substr(0, 20 - camL) === RTparteFija) { RTantes = true; }
        }
        prome = RTpro[RTpro.length - 1] + 1;
        if (prome < RTtot) {
            leeProme();
            if (RTec000.substr(0, 20 - camL) === RTparteFija) { RTdespues = true; }
        }
        construyeHtml();
        xtabxxEle.innerHTML = htmAdi; xtabxxEle.style.visibility = "visible";
    }
    // si no hay elementos en la tabla, despliega pop-up de advertencia
    else {
        xtabxxEle.innerHTML = ''; xtabxxEle.style.visibility = "hidden";
        povEle.textContent = 'NO HAY ELEMENTOS, (Falta rellenar algun campo precedente) o (la tabla esta vacia) o (el campo tiene una longitud errada) esto hace que no se encuentren los elementos de la tabla="' + tabK + '"';
        nnn = camTab.indexOf(ho.id);
        povEle.style.left = lefTab[nnn] + widTab[nnn] + 20;
        povEle.style.width = '150px';
        povEle.style.visibility = "visible";
    }
}
function construyeHtml() {
    xtabxxEle.innerHTML = ''; xtabxxEle.style.visibility = 'hidden';
    xcalxxEle.innerHTML = ''; xcalxxEle.style.visibility = 'hidden';
    htmAdi = '';
    let posi = 0;
    if (RTantes) { agregaUnInput(("°" + bla.substr(0, 20) + arriba), posi); posi += 1; }   //indica <<< antes
    // rellena las lineas intermedias
    for (let i = 0; i < RTarg.length; i++) {
        tabla = RTarg[i] + '=' + RTfun[i];
        agregaUnInput(tabla, posi++);
    }
    if (RTdespues) { agregaUnInput(("~" + bla.substr(0, 20) + abajo), posi); }             // indica >>> despues
}
function agregaUnInput(tabla, i) {
    nnn = camTab.indexOf(ho.id);
    var tt = topTab[nnn] + ((i + 1) * (heiTab[nnn])) - xtabxxTop;
    var tl = lefTab[nnn] + 15 - xtabxxLeft;
    var tw = widTab[nnn] + 120;
    htmAdi += '<input style="top:' + tt.toString() + 'px; left:' + tl.toString() + 'px; ';
    htmAdi += 'width: ' + tw.toString() + 'px; height: ' + heiTab[nnn].toString() + 'px; " value="' + tabla;
    htmAdi += '" onclick="tabSele(this)" onmouseover="enFoco(this)" onmouseout="fueraFoco(this)"';
    htmAdi += ' onwheel="tabWheel(event)" class="ot"></input>';
}
function tabWheel(eve) {
    if (RTdespues && eve.deltaY > 0) { prome = RTpro[1]; encontro(); }
    if (RTantes && eve.deltaY < 0) { prome = RTpro[0] - 1; encontro(); }
}
function muestraSigue() {
    if (RTpro.length > 0) { prome = RTpro[RTpro.length - 1] + 1; encontro(); }
    else { RTkey = tabK + vacK + fijK; min = 1; max = RTtot; leeRT(); }
}
function muestraAnter() {
    RTantes = true; RTdespues = true;
    if (RTpro.length > 0) { prome = RTpro[0] - RTnumPag + 1; encontro(); }
    else { RTkey = tabK + vacK + fijK + 'Z'; min = 1; max = RTtot; leeRT() }
}
// Maneja el caso de que se selecciono un elemento de la tabla
function tabSele(ele) {
    if (ele.value.substr(0, 1) === "~") { muestraSigue(); }
    else {
        if (ele.value.substr(0, 1) === "°") { muestraAnter(); }
        else {
            xtabxxEle.innerHTML = '';
            let eCam = document.getElementById(camK);
            // si ha cambiado el valor, lo cambia y si tiene clase "c" (lleva la descripcion) 
            let nueVal = ele.value.substr(0, camL);
            if (eCam.classList.contains('c')) { nueVal += ele.value.substr(camL); }
            if (eCam.vale !== nueVal) {
                eCam.value = nueVal;
                // anula los valores de todos los campos que dependan de este (atributo "mst")
                let camA = ho.getAttribute("mst");
                if (camA != null) {
                    let camB = document.getElementById(camA);
                    if (camB != null) {
                        camB.value = '';
                        let camC = camB.getAttribute("mst");
                        if (camC != null) {
                            let camD = document.getElementById(camC); camD.value = '';
                            let camE = camD.getAttribute('mst');
                            if (camE != null) {
                                let camF = document.getElementById(camE); camE.value = '';
                            }
                        }
                    }
                }
                // elemento con atributo e indica que se debe simular un enter, despues
                var tipo = ho.getAttribute("e");
                if (tipo != null) {
                    // simula un enter y selecciona la opcion escogida
                    a0 = prendeInd(parseInt(tipo));
                    construyeStringDeRespuesta();
                    spinner = document.getElementById('spin-loader').classList.add('is-active');
                    alServidor('normal', campoFijo).then(leeLargo, errorStandard)
                }
            }
        }
    }
}
function leeProme() {
    RTec000 = aTab[prome - 1];
}
function leeRT() {
    prome = (max + min) / 2; prome = Math.trunc(prome); if (prome == 0) { encontro(); }
    leeProme();

    if (RTec000.substr(0, 20) !== RTkey) {
        if (max - min === 1) {
            if (prome > 1) { prome += 1; }
            encontro();
        } else {
            if (RTec000.substr(0, 20) < RTkey) { min = prome; }
            if (RTec000.substr(0, 20) > RTkey) { max = prome; }
            if (min < max) {
                leeRT();
            } else { encontro(); }
        }
    } else { encontro(); }
}
// La funcion a ser llamada
function inicializaTablas() {
    // ********************************************************************************
    // ********************************************************************************
    // ***  Inicializaciones, marca cada campo con tabla con boton                  ***
    // ********************************************************************************
    // ********************************************************************************
    aTab = sessionStorage['RT'].split('~');
    RTtot = aTab.length;
    // pide todos los elementos que tengan el atributo t, ej. "a[ttt]" devolveria lo
    var tz = document.querySelectorAll('[' + "t" + ']');
    htmAdi = '';
    for (let ii = 0; ii < tz.length; ii++) {
        // los campos de tabla (clase t) pero solo de input (clase I) se marcan como tabla para escogerla
        if (!tz[ii].readOnly && !tz[ii].classList.contains('vh')) {
            nnn = camTab.indexOf(tz[ii].id);
            var ztt = topTab[nnn] + 2; ztt = ztt.toString();
            var tl = lefTab[nnn];
            var tw = widTab[nnn];
            var th = heiTab[nnn];
            var tw2 = widTab[nnn] / 2; if (tw2 > 20) { tw2 = 20; }
            if (tz[ii].classList.contains("ad")) { var donde = tl.toString(); }
            else { donde = (tl + tw - tw2 + 4).toString(); }
            htmAdi += '<input id="' + tz[ii].id + 'B" class="bt" style="top:' + ztt + 'px; left:' + donde + 'px; width:' + tw2 + 'px; height:' + th + 'px;" onclick="tabBusc(this)" value="&#9205"></input>';
        }
    }
    // agrega los cuadritos de los campos con tabla en el cuerpo del documento
    document.getElementById('cuerpo').insertAdjacentHTML('beforeend', htmAdi);
}
function xcalxxClick(event) { clickEnLaFecha = true; }
function xtabxxClick(event) { clickEnLaTabla = true; }
function enFoco(x) { x.classList.add("foco"); }     // console.log('enfoco'); 
function fueraFoco(x) { x.classList.remove("foco"); }     //console.log('fuerafoco');
socket.on('refreshRt50', (file) => {
    RTfil = file.RT;
    sessionStorage.removeItem('RT');
    RTfil = RTfil.replace(/(\r\n|\n|\r)/gm, "");  // elimina cr o lf
    sessionStorage['RT'] = RTfil;
})


socket.on('reports', (data) => {
    if (data.ok) {
        intentarEstadoCuenta(data.file, function () {
            var url = `${API_HOST_SIFE}download/${data.file}?jwt=${sessionStorage.getItem('token')}`
            console.log("reports - url ", url)
            /*   downloadFileFromServer(url, data.file); */
        });
    } else {
        console.log('No existe el archivo que desea Desacargar')
    }
})
function recibirRT() {
    if (sessionStorage['RT'] === undefined) {
        if (!sessionStorage['token']) {
            errorStandard('Ocurrio un error al comunicarse con el servidor', sessionStorage['RT']);
            sessionStorage.removeItem('RT');
            return false;
        }
        else {
            socket.emit('sendRt50', sessionStorage.getItem('token'), function (file) {
                RTfil = file.RT;
                sessionStorage.removeItem('RT');
                RTfil = RTfil.replace(/(\r\n|\n|\r)/gm, "");  // elimina cr o lf
                sessionStorage['RT'] = RTfil;
            })
        }
    }
    else if (sessionStorage['token']) {
        socket.emit('saveClient', sessionStorage.getItem('token'), function (file) {
            RTfil = file.RT;
            sessionStorage.removeItem('RT');
            RTfil = RTfil.replace(/(\r\n|\n|\r)/gm, "");  // elimina cr o lf
            sessionStorage['RT'] = RTfil;
        })
    }
}
var inputLogin = document.getElementById('Pas')
inputLogin.addEventListener('keyup', function (e) {
    if (e.keyCode === 13) {
        if (canSendAjax === true) {
            canSendAjax = false;
            e.preventDefault();
            document.getElementById('btnLogin').click();
        }

    }

})

// ===== Estados de cuenta recibidos por archivo (nombre = token de 20 caracteres + lo que envíe el AS400 .txt) =====
function intentarEstadoCuenta(archivo, alFallar, intento) {
    intento = intento || 0;
    var base = (typeof API_HOST_SIFE !== 'undefined') ? API_HOST_SIFE : '/';
    var jwt = sessionStorage.getItem('token');
    fetch(base + 'estado-cuenta/recibido?archivo=' + encodeURIComponent(archivo) + '&formato=json', { headers: { Authorization: jwt } })
        .then(function (r) {
            if (r.ok) return r.json();
            return r.text().then(function (t) {
                if (/no contiene movimientos/i.test(t) && intento < 3) {
                    setTimeout(function () { intentarEstadoCuenta(archivo, alFallar, intento + 1); }, 3000);
                    return null;
                }
                return Promise.reject();
            });
        })
        //.then(function (d) { if (d === null) return; if (d && d.ok) avisoEstadoCuenta(archivo); else alFallar(); })
        .then(function (d) { if (d === null) return; if (d && d.ok) avisoEstadoCuenta(archivo, d.titulo); else alFallar(); })
        .catch(function () { alFallar(); });
}

// Cierra el aviso del estado de cuenta (llamado desde el onclick inline del botón)
function cerrarAvisoEC() {
    console.log('[EC] CLIC EN CERRAR');
    var box = document.getElementById('aviso-estado-cuenta');
    if (box) box.remove();
}


function avisoEstadoCuenta(archivo, titulo) {
    var base = (typeof API_HOST_SIFE !== 'undefined') ? API_HOST_SIFE : '/';
    var jwt = sessionStorage.getItem('token');
    var url = function (f) {
        return base + 'estado-cuenta/recibido?archivo=' + encodeURIComponent(archivo) + '&formato=' + f + '&jwt=' + encodeURIComponent(jwt);
    };
    var prev = document.getElementById('aviso-estado-cuenta'); if (prev) prev.remove();
    var box = document.createElement('div');
    box.id = 'aviso-estado-cuenta';
    box.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:99999;background:#fff;padding:16px 18px;border-radius:8px;box-shadow:0 4px 20px rgba(0,0,0,.35);min-width:300px;max-width:380px;font-family:Verdana;border:3px solid #163a75';
    box.innerHTML = '<h5 id="aec-titulo" style="margin:0 0 8px">Su estado de cuenta está listo</h5>' +
        /* '<div id="aec-info" style="font-size:13px;margin-bottom:12px;color:#444">Cargando...</div>' + */
        '<button type="button" id="aec-pdf">Ver / imprimir (PDF)</button> ' +
        '<button type="button" id="aec-xlsx">Excel</button> ' +
        /* '<button type="button" id="aec-csv">CSV</button> ' + */
        '<button type="button" id="aec-x" style="float:right" onclick="cerrarAvisoEC()">Cerrar</button>';

    box.querySelector('#aec-titulo').textContent = titulo || 'Su reporte está listo';
    document.body.appendChild(box);
    box.querySelector('#aec-pdf').onclick = function () { window.open(url('pdf'), '_blank'); };
    box.querySelector('#aec-xlsx').onclick = function () { window.location.href = url('xlsx'); };
    // box.querySelector('#aec-csv').onclick = function () { window.location.href = url('csv'); };   // botón CSV comentado en el HTML
    /*  box.querySelector('#aec-x').onclick = function () { box.remove(); };  */
    // Título del cuadro = línea H de la ráfaga (campo "reporte"); si no viene, queda el texto por defecto
    if (!titulo) {
        fetch(url('json')).then(function (r) { return r.json(); }).then(function (d) {
            var el = box.querySelector('#aec-titulo');
            if (el && d && d.titulo) el.textContent = d.titulo;
        }).catch(function () { /* sin título: se deja el texto por defecto */ });
    }
}
