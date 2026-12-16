var htmlmanu1; var htmlmanu2; var htmlmanu3; var htmlmanu4; var htmlmanu5; var htmlmanu;
var manu1Ele; var manu2Ele; var manu3Ele; var manu4Ele; var manu5Ele;
var kolos = []; var kollet = [];
var aMen = []; var aLength; var progRaton; var hh = 30; var ww = 120; var niv;
var menCtl = [0, 0, 0, 0, 0, 0];
//var aLet = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "a", "b", "c", "d", "e", "f", "g"];
//var aLet = ["10","11","12","13","14","15","16","17","18","19","20","21","22","23","24","25","26"];
var aLet = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20"];
var divisor = 2
var manuWid = 0;


function construyeYMuestramanu(rec) {
    // el ultimo elemento recibido es el juego de colores de los niveles, y
    // de las letras, separados por |, se descarta y se guarda aparte 
    povEle.style.visibility = "hidden";

    // Detectar marca 'UC' al inicio (clave vencida) antes de partir el menú
    var claveVencida = (rec.trim().substr(0, 2) === 'UC');
    if (claveVencida) {
        rec = rec.replace('UC', '**');
    }

    aMen = rec.substr(0, (rec.length - 1)).split('°');
    aLength = aMen.length - 3;
    // colores de fondo que se escogieron para los niveles de este menu y sus letras
    kolos = aMen[aLength + 1].split('|');
    kollet = aMen[aLength + 2].split('|');
    for (let ii = 0; ii < aLength; ii += 3) {
        let nni = parseInt(aMen[ii]);
        menCtl[nni] += 1;
        for (let kk = nni + 1; kk < 7; kk++) { menCtl[kk] = 0; }
        var mid = '';
        for (let kk = 1; kk < 7; kk++) { if (menCtl[kk] > 0) { mid += aLet[menCtl[kk]]; } }
        aMen[ii] = mid;
    }
    htmlmanu1 = '';
    for (let ii = 0; ii < aLength; ii += 3) {
        niv = aMen[ii].length / divisor;
        if (niv < 1 || niv > 5) { niv = 1; }
        if (niv == 1) { construyeSpanNiv1(ii); }
    }
     // agrega un elemento para completar el ancho restante de la barra del menu
    htmlmanu1 += "<div class='manu-filler' style='background-color:#" + kolos[0] + "; color:#" + kollet[0] + ";'></div>";
    manu1Ele.innerHTML = htmlmanu1;
    manuEle.onmouseleave = function () {
        borraMenores('1');
    };
    manu1Ele.onscroll = function () {
        borraMenores('1');
    };
    // agrega un span para completar el ancho de la pantalla
   /*  manuWid += 1300;
    if (manuWid > 0) {
        htmlmanu1 += "<span ";
        htmlmanu1 += "style='background-color:#" + kolos[0] + "; color:#" + kollet[0] + ";";
        htmlmanu1 += "width:" + manuWid - 300 + "px;";
        htmlmanu1 += "'></span>";
    } */
    manu1Ele.innerHTML = htmlmanu1;

     // Aviso cuando carga MENU000 (solo Seguridad y Salir por clave vencida)
     if (claveVencida) {
        var modalExistente = document.getElementById("modal-error-2");
        if (modalExistente) modalExistente.remove();
    
        document.body.insertAdjacentHTML('beforeend',
            '<div id="modal-error-2" class="modal-error-backdrop">' +
                '<div style="background-color:rgb(252, 240, 240); border: 1px solid #ebccd3; ' +
                            'padding: 20px; border-radius: 5px; color: #721c24; ' +
                            'margin: auto; width: 90%; max-width: 500px; text-align: center;">' +
                    '<h2 style="color:black; font-family:verdana;">Contraseña vencida</h2>' +
                    '<p style="color:black; font-family:verdana; font-size:15px;">' +
                        'Por favor haga clic en <b>Seguridad</b> para cambiarla, ' +
                        'luego presione <b>Salir</b> e inicie sesión nuevamente con su nueva contraseña.' +
                    '</p>' +
                    '<button style="border: 1px solid #000; border-radius: 5px; padding: 10px 20px; cursor: pointer;" ' +
                            'onclick="cerrarModalError2(event)">Entendido</button>' +
                '</div>' +
            '</div>'
        );
    }
}
// se llama cuando se entra en un nivel 1, con menu mostrable o se da click a un elemento de un nivel > 1 
function mc(idxP, niva) {
    xtabxxEle.innerHTML = ""; xtabxxEle.style.visibility = "hidden";
    xcalxxEle.innerHTML = ''; xcalxxEle.style.visibility = 'hidden';
    povEle.style.visibility = "hidden";
    if (niva == 2) { clickEnElMenu = true; }
    var idx = idxP.toString();
    var bas = "";
    // aLet trabaja con dos posiciones 
    for (let ii = 0; ii < idx.length; ii += divisor) {
        var letras = idx.substr(ii, divisor);
        for (let jj = 1; jj < aLet.length; jj++) {
            if (letras == aLet[jj]) {
                bas += aLet[jj];
                break;
            }
        }
    }
    var lbas = bas.length;
    borraMenores(bas);
    for (var jj = 0; jj < aLength; jj += 3) {
        if (bas == aMen[jj]) { break; }
    }
    // si es la llamada a un programa lo llama
    if (aMen[jj + 2] != '') {
        borraMenores('1');
        pm(' ', aMen[jj + 2]);
    }
    // si no construye el submenu correspondiente
    else {
        htmlmanu = '';
        for (var ii = jj + 3; ii < aLength; ii += 3) {
            if (lbas == (aMen[ii].length - divisor) && bas == aMen[ii].substr(0, lbas)) { construyeSpanNiv2(ii, lbas); }
        }
        // arreglo aLet trabaja con dos carateres 
        var n1 = parseInt(bas.substr(0 * divisor, divisor));
        var n2 = parseInt(bas.substr(1 * divisor, divisor));
        var n3 = parseInt(bas.substr(2 * divisor, divisor));
        var n4 = parseInt(bas.substr(3 * divisor, divisor));
        // arreglo aLet trabaja con dos carateres 
        let lbasNivel = lbas / divisor;
        var scrollOffset = manu1Ele.scrollLeft || 0;
        if (lbasNivel == 1) {
            manu2Ele.innerHTML = htmlmanu;
            manu2Ele.style.visibility = 'visible';
            manu2Ele.style.top = hh.toString() + 'px';
            manu2Ele.style.left = (((n1 - 1) * ww) - scrollOffset).toString() + 'px';
        }
        if (lbasNivel == 2) {
            manu3Ele.innerHTML = htmlmanu;
            manu3Ele.style.visibility = 'visible';
            manu3Ele.style.top = (n2 * hh).toString() + 'px';
            manu3Ele.style.left = ((n1 * ww) - scrollOffset).toString() + 'px';
        }
        if (lbasNivel == 3) {
            manu4Ele.innerHTML = htmlmanu;
            manu4Ele.style.visibility = 'visible';
            manu4Ele.style.top = ((n2 + n3 - 1) * hh).toString() + 'px';
            manu4Ele.style.left = (((n1 + 1) * ww) - scrollOffset).toString() + 'px';
        }
        if (lbasNivel == 4) {
            manu5Ele.innerHTML = htmlmanu;
            manu5Ele.style.visibility = 'visible';
            manu5Ele.style.top = ((n2 + n3 + n4 - 2) * hh).toString() + 'px';
            manu5Ele.style.left = (((n1 + 2) * ww) - scrollOffset).toString() + 'px';
        }
    }
}
function construyeSpanNiv1(ii) {
    manuWid -= 118;   //ancho standard
    htmlmanu1 += "<span oncontextmenu='bd(" + ii + ")' onmouseover='";
    if (aMen[ii + 2] != '') { htmlmanu1 += "mc1()' p='" + aMen[ii + 2] + "' " + "onclick='" }
    htmlmanu1 += "mc(" + comiLLas + aMen[ii] + comiLLas + ",1)' ";
    htmlmanu1 += "style='background-color:#" + kolos[0] + "; color:#" + kollet[0] + ";";
    htmlmanu1 += "'>  " + aMen[ii + 1] + "</span>";
}
function construyeSpanNiv2(ii, lbas) {
    var pro = ''; var flec = '';
    if (aMen[ii + 2] == '') { flec += ' &#9654'; }
    htmlmanu += "<span oncontextmenu='bd(" + ii + ")' onclick='mc(" + comiLLas + aMen[ii] + comiLLas + ",2)' ";
    if (aMen[ii + 2] != '') { htmlmanu += "p='" + aMen[ii + 2] + "'"; }
    htmlmanu += "style='border: 1px solid; background-color:#" + kolos[lbas / divisor] + ";";
    htmlmanu += "color:#" + kollet[lbas / divisor] + ";";
    htmlmanu += "'>" + aMen[ii + 1] + flec + "</span>";
}
// se llama cuando se entra a un nivel 1 con programa  
function mc1() {
    povEle.style.visibility = "hidden";
    clickEnElMenu = true;
    borraMenores('1');
}
// si pulsan boton derecho, enseña el programa que se llamaria
function bd(ii) {
    if (aMen[ii + 2] !== '') {
        var nn = [];
        for (let jj = 0; jj < 5; jj++) { nn[jj] = 0; if (jj < aMen[ii].length) { nn[jj] = parseInt(aMen[ii].substr(jj, 1)); } }
        povEle.innerHTML = "Esta opcion activa el programa ===> " + aMen[ii + 2];
        var sum = 0; for (let jj = 1; jj < 5; jj++) { sum += nn[jj]; }
        var ttt = hh + (sum * hh) - ((aMen[ii].length - 1) * hh);
        povEle.style.top = ttt.toString() + "px";
        ttt = (nn[0] * ww); for (let jj = 2; jj < 5; jj++) { if (nn[jj] > 0) { ttt += ww; } }
        povEle.style.left = ttt.toString() + "px";
        povEle.style.width = '80px';
        povEle.style.height = '40px';
        povEle.style.backgroundColor = "rgb(100, 238, 250)";
        povEle.style.color = "rgb(0, 0, 0)";
        povEle.style.visibility = "visible";
    }
}
function borraMenores(bas) {
    // dividir por 2, arreglo aLet trabaja con dos carateres 
    let basNivel = bas.length / divisor
    if (basNivel < 5) { manu5Ele.innerHTML = ''; manu5Ele.style.visibility = 'hidden'; }
    if (basNivel < 4) { manu4Ele.innerHTML = ''; manu4Ele.style.visibility = 'hidden'; }
    if (basNivel < 3) { manu3Ele.innerHTML = ''; manu3Ele.style.visibility = 'hidden'; }
    if (basNivel < 2) { manu2Ele.innerHTML = ''; manu2Ele.style.visibility = 'hidden'; }
}