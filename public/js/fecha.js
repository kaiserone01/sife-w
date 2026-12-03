var htmCal;
var meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
var mesesEN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
var mesesDia = [31,28,31,30,31,30,31,31,30,31,30,31];
var letDia   = ['D','L','M','M','J','V','S' ];
var letDiaEN = ['S','M','T','W','T','F','S' ];
var dia;
var mes;
var yea;
var basEle;

// incrementa o decrementa segun el mes y/o año actual
function mue ( nume ) {
    htmCal = '';
    xcalxxEle.innerHTML = ''; 
    xcalxxEle.style.visibility ="hidden";
    if ( nume == 1 ) { mes -= 1; if (mes < 0) { mes = 11; yea -= 1;} } 
    if ( nume == 2 ) { mes += 1; if (mes > 11){ mes = 0;  yea += 1;} } 
    if ( nume == 3 ) { yea -= 1; } 
    if ( nume == 4 ) { yea += 1; } 
    muestraCalendario( );
}
function calSele ( ele ) {
    dia = parseInt(ele.value);
    var dia2 = (cero.substr(0, 2) + dia).slice(-2);
    var met = mes + 1;
    if (basEle.maxLength == '10'){
        basEle.value =  (cero.substr(0, 2) + dia).slice(-2) + '/' + 
                        (cero.substr(0, 2) + met).slice(-2) + '/' + 
                        (cero.substr(0, 4) + yea).slice(-4);
    }
    if (basEle.maxLength == '7'){
        basEle.value =  (cero.substr(0, 2) + met).slice(-2) + '/' + 
                        (cero.substr(0, 4) + yea).slice(-4);
    }
    if (basEle.maxLength == '4'){
        basEle.value =  (cero.substr(0, 4) + yea).slice(-4);
    }
    xcalxxEle.innerHTML = '';
    xcalxxEle.style.visibility ="hidden";
    htmCal = '';
}

function fecCal (ele) {
    // muestra un calendario, basado en el valor de un campo que se ha pasado
    xcalxxEle.innerHTML = ''; 
    xcalxxEle.style.visibility ="hidden";
    htmCal = '';
    var eleId = ele.id;
    var basId = eleId.substr(1);     // le quita la F inicial del botoncito
    basEle = document.getElementById(basId);

    dia = 0; mes = 0; yea = 0;
    if (basEle.maxLength == '10'){
        dia = parseInt(basEle.value.substr(0,2));
        mes = parseInt(basEle.value.substr(3,2)) - 1;
        yea = parseInt(basEle.value.substr(6,4));
    }
    if (basEle.maxLength == '7'){ 
        dia = 1;
        mes = parseInt(basEle.value.substr(0,2)) - 1;
        yea = parseInt(basEle.value.substr(3,4));
    }
    if (basEle.maxLength == '4'){ 
        dia = 1;
        mes = -1;
        yea = basEle.value.substr(0,4);
    }
    if ( mes == -1 ) {
        var hoy = new Date();
        dia = parseInt(hoy.getDay());
        mes = parseInt(hoy.getMonth());
        yea = parseInt(hoy.getFullYear());
    }
    if (mes < 0 || mes > 11){mes = 0;}
    muestraCalendario ( );
}
function muestraCalendario ( ) {
    var cuantos = buscaInicioMes ();
    var semana = cuantos % 7;
    // semana += 2; if ( semana > 6 ) { semana -= 7; }
    xcalxxEle.innerHTML = '';
    xcalxxEle.style.visibility = 'hidden';

    nnn = camTab.indexOf ( basEle.id );
    var tt = topTab[nnn] + ( heiTab[nnn] );
    var tl = lefTab[nnn] + 15;
    xcalxxEle.style.top = tt + "px";
    xcalxxEle.style.left = tl + "px";

    htmCal += '<input type="button" onclick="mue(1)" style="width:10px; height:15px; border:none; padding:0px;" class="sa" value="&#9664"></input>';
    if (idioma == 'EN'){var mmes = mesesEN[mes];} else {mmes = meses[mes];}
    htmCal += '<input style="width:80px; height:15px; border:none; padding:0px;" class="ot F8 ac" value="' + mmes + '"></input>';
    htmCal += '<input type="button" onclick="mue(2)" style="width:10px; height:15px; border:none; padding:0px;" class="sa" value="&#9654"></input>';

    htmCal += '<input style="width:22px; height:15px; border:none; padding:0px;" class="ot F8"></input>';
    
    htmCal += '<input type="button" onclick="mue(3)" style="width:10px; height:15px; border:none; padding:0px;" class="sa" value="&#9664"></input>';
    htmCal += '<input style="width:40px;  height:15px; border:none; padding:0px;" value="' + yea +'" class="ot F8 ac"></input>';
    htmCal += '<input type="button" onclick="mue(4)" style="width:10px; height:15px; border:none; padding:0px;" class="sa" value="&#9654"></input>';
    
    // pone los dias de la semana
    for ( var ii=0; ii < 7; ii++){
        if (idioma = 'EN'){var ddia = letDiaEN[ii];} else{ddia=letDia[ii];}
        htmCal += '<input style="width:20px; height:15px;" class="ot ac" value="' + ddia + '"></input>';
    }
    var elDia = 1;
    var vale = -1;
    for (var ii = 0; ii < 42; ii++){
        if (elDia == 1 && ii == semana) { vale = 0; }
        if ( vale > -1 ) {
            vale += 1;
            if ( vale > mesesDia [mes] ) { vale = -10; }
        }
        if (vale > 0 ) { 
            htmCal += '<input style="width:20px; height:20px;"'; 
            htmCal += '" onclick="calSele(this)" onmouseover="enFoco(this)" onmouseout="fueraFoco(this)"';
            htmCal += ' class="ot" value="' + vale.toString() + '"></input>';
            //htmCal += ' class="ot" value="' + vale.toString() + '"></input>';
        }
        else{
            htmCal += '<input style="width:20px; height:20px" class="ot"></input>';
        }
    }
    xcalxxEle.innerHTML = htmCal;
    xcalxxEle.style.visibility ="visible";
    clickEnLaFecha = true;
}
function buscaInicioMes (){
    // asume bloques de 4 años donde el ultimo es bisiesto, por tanto 
    var xxyea = parseInt( parseInt ( yea ) / 4);
    var xxres = yea - (xxyea * 4);
    var xxDias = xxyea * 1461;  if (xxres == 0 ) { xxDias -= 1461; }
    if ( xxres == 0 ) { mesesDia [ 1 ] = 29; }   else { mesesDia [ 1 ] = 28; }
    if ( xxres == 0 ) { xxDias += ( 365 * 3 ); } else { xxDias += ( 365 * (xxres - 1) ); }
    for ( var ii = 0; ii < mes; ii++ ) { xxDias += mesesDia [ ii ]; }
    return xxDias;
}
// agrega un botoncito para pedir que muestre un calendario
// a los campos que sean de fecha
function inicializaFechas (){
    // pide todos los elementos que tengan el atributo w de fecha
    var tz = document.querySelectorAll ( '[' + "w" + ']' );
    htmCal = '';
    for (let ii = 0; ii < tz.length; ii++) {
        // los campos de fecha pero solo de input (clase I) se marcan para pedir el calendario
        var tipF        = tz[ii].getAttribute("w");
        if ( ! tz[ii].readOnly && !tz[ii].classList.contains('vh') && tipF == 'F')  {
            nnn = camTab.indexOf ( tz[ii].id );
            var ztt = topTab[nnn] + 2; ztt = ztt.toString();
            var tl = lefTab[nnn];
            var tw = widTab[nnn];
            var th = heiTab[nnn];
            var tw2 = widTab[nnn] / 2; if ( tw2 > 20 ) { tw2 = 20;}
            if (tz[ii].classList.contains("ad"))    { var donde =   tl.toString(); } 
            else                                    {     donde = ( tl + tw - tw2 + 4).toString(); }
            htmCal += '<input id="F' + tz[ii].id + '" class="bt" style="top:' + ztt + 'px; left:' + donde + 'px; width:'+ tw2 + 'px; height:' + th + 'px;" onclick="fecCal(this)" value="&#9205"></input>';
        }
    }
    // agrega los cuadritos de los campos con fecha en el cuerpo del documento
    document.getElementById('cuerpo').insertAdjacentHTML('beforeend', htmCal);
}