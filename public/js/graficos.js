var cxlaseGlobal = '';   var comiLLas = '"'; 
var xct, xch, xcth, xcw, xcl, xclw, max, min, xTramo, xanCol;
var xx      = [];   var staAng  = [];
var yy      = [];   var jj      = [];   var kk  = [];
var yyO     = [];   var jjO     = [];   var kkO = [];  
var valDes  = [];   var arrValres = [];
var kolo    = [ '#f8c06c','#128517','#754490','#23f023','#f30303','#5ec6f0','#e0e0ff','#62b5f0','#db92c2','#2c3705',
                '#ffebb9','#da0020','#d5d782','#3432f0','#ffebf0','#227364',
                '#a7cd14','#0260a5','#f0d6c2','#52485a','#a8ff42'];
var gca     =[   "&#128077","&#128076","&#128079","&#128080","&#128074","&#128078"];
var gcb     =[   "&#127752","&#127774","&#127751","&#127880","&#127879","&#127889","&#127888","&#127891"];
var gcc     =[   "&#128514","&#128516","&#128517","&#128543","&#128534","&#128545"];            
var valot   = [];
var htmGrafi = '';

function revisaSiGraficos () {
    htmGrafi   = ''; 
    graficosEle.innerHTML = '';
    var estos   = document.getElementsByClassName( 'g' );    
    for ( let auxil = 0; auxil < estos.length; auxil++){
        let tipos  = estos[auxil].getAttribute("tg");
        let vario  = tipos.split(',');
        if (vario.length>0) {var tipogra  = vario[0];} else {tipogra = ' ';}
        if (vario.length>1) {var param1   = vario[1];} else {param1 = '1';}
        if (vario.length>2) {var param2   = vario[2];} else {param2 = '000000';}
        estos[auxil].style.visibility = "hidden";
        switch(tipogra) {
            case "ga":   rectAyuda     ( estos [ auxil ], param1, param2 ); break;
            case "gr":   rectangulo    ( estos [ auxil ], param1, param2 ); break;
            case "gl":   lineaRecta    ( estos [ auxil ], param1, param2 ); break;
            case "gm":   recMinCua     ( estos [ auxil ]        ); break;
            case "gh3":  colBarHor     ( estos [ auxil ], 3     ); break;
            case "gh2":  colBarHor     ( estos [ auxil ], 2     ); break;
            case "gh1":  colBarHor     ( estos [ auxil ], 1     ); break;
            case "g3":   barVerCol     ( estos [ auxil ], 3     ); break;
            case "g2":   barVerCol     ( estos [ auxil ], 2     ); break;
            case "g1":   barVerCol     ( estos [ auxil ], 1     ); break;
            case "gca":  gradoSatisf   ( estos [ auxil ], 'gca' ); break;
            case "gcb":  gradoSatisf   ( estos [ auxil ], 'gcb' ); break;
            case "gcc":  gradoSatisf   ( estos [ auxil ], 'gcc' ); break;
            case "gb":   canBarra      ( estos [ auxil ]        ); break;
            case "gt":   serieDeTiempo ( estos [ auxil ]        ); break;
            case "gp":   dibujaDonaPie ( estos [ auxil ], false ); break;
            case "gq":   dibujaDonaPie ( estos [ auxil ], true  ); break;
            case "gn":   circulObje    ( estos [ auxil ], true  ); break;
            case "go":   circulObje    ( estos [ auxil ], false ); break;
        }
    }
    // hace un solo svg si existe
    let cabecera = document.getElementById('cabecera')
    let cabAlto = parseInt(cabecera.getAttribute("alto"))
    let cabAncho = parseInt(cabecera.getAttribute("ancho"))
    let svgBase = "<svg top='0' left='0' height='" + cabAlto + "' width='" + cabAncho + "' xmlns='http://www.w3.org/2000/svg'>";
    if (htmGrafi != '') { graficosEle.innerHTML = svgBase + htmGrafi + "</svg>"; }
    /* let svgBase = "<svg top='0' left='0' height='530' width='1350' xmlns='http://www.w3.org/2000/svg'>";
  
    if (htmGrafi != ''){
        graficosEle.innerHTML = svgBase + htmGrafi + "</svg>";
    } */
}
// gl recta entre dos puntos            
function lineaRecta ( xc, param1, param2 ) {
    xct = xc.offsetTop;     xch = xc.offsetHeight;      xcth = xct + xch;
    xcl = xc.offsetLeft;    xcw = xc.offsetWidth;       xclw = xcl + xcw;
    htmGrafi += "<path d='M" +  xcl + "," + xct  + " L" +  xcw + "," + xch  +
        "' stroke='#" + param2 + "' stroke-width='" + param1 + "px'/>"; 
}
// gr rectangulo            
function rectangulo ( xc, param1, param2 ) {
    xct = xc.offsetTop;     xch = xc.offsetHeight;      xcth = xct + xch;
    xcl = xc.offsetLeft;    xcw = xc.offsetWidth;       xclw = xcl + xcw;
    htmGrafi += "<path d='M" +  xcl + "," + xct  + " h" +  xcw + " v" + xch  + " h-" + xcw + " z" +
        "' stroke='#" + param2 + "' stroke-width='" + param1 + "px' fill-opacity='0' />"; 
}
// ay rectAyuda        
function rectAyuda ( xc, param1, param2 ) {
    xct = xc.offsetTop;     xch = xc.offsetHeight;      xcth = xct + xch;
    xcl = xc.offsetLeft;    xcw = xc.offsetWidth;       xclw = xcl + xcw;
    htmGrafi += "<path d='M" +  xcl + "," + xct  + " h" +  xcw + " v" + xch  + " h-" + xcw + " z" +
        "' stroke='#" + param2 + "' stroke-width='" + param1 + "px' fill='white' fill-opacity='1' />"; 
}
// gh grafico de barras Horizontales de tres arrValres (tres barras x periodo)           
function colBarHor ( xc, nn ) {
    leeValDados ( xc, nn, false );
    htmGrafi += ejeCoo( 4 );
    htmGrafi +=                 horRec ( yyO, "red",   1, nn);
    if (nn > 1) {   htmGrafi += horRec ( jjO, "green", 2, nn);}
    if (nn > 2) {   htmGrafi += horRec ( kkO, "blue",  3, nn);}
    htmGrafi += ejeVerTxt ( nn + 2 );
    htmGrafi += ejeHorTxt ( 4 );
}
// marca las divisiones en los ejes
function ejeCoo ( numHor ) { 
    let ejes = "<path d='M" +  xcl + "," + xcth  + " h" +  xcw + " v-" + xch + " h-" + xcw + " z"  +
        "' stroke='#555' stroke-width='1' fill='#ffffff'/>"; 
    ejes += ejeVerDiv ();
    ejes += ejeHorDiv (numHor);
    ejes += "<text x=" + (xcl+20) + " y=" + (xct+10) + " font-size=10>" + arrValres[0] + "</text>";   
    return ejes;
}
// dibuja lineas horizontales cortando el eje vertical
function ejeVerDiv (){
    var ve = valDes.length;
    let nn = Math.round (xch / ve);
    let diviv = "<path d='";  let paso = xct;
    for (let ii = 0; ii < ve-1; ii++ ){ paso += nn; diviv += "M" + xcl + "," + paso + " h" + xcw + " "; }
    diviv += "' stroke='#555' stroke-width='1' fill='#ffffff' opacity='0.2' stroke-dasharray='1,1'/>";
    return diviv;
}
// dibuja lineas verticales cortando el eje horizontal
function ejeHorDiv ( numHor ){
    var nn = Math.round( xcw / numHor );
    let divih = "<path d='";  var paso = xcl;
    for (let ii=0; ii<numHor; ii++){ paso += nn;  divih += "M " +  paso + "," + xct + " v" + xch + " ";}
    divih += "' stroke='#555' stroke-width='1' fill='#fff' opacity='0.2' stroke-dasharray='2,2'/>";
    return divih;
}
function horRec ( arr, kol, idx, tot){
    var rt;  var rl = xcl;  var rw;  var rh;
    var ve = arr.length;  
    var nn = Math.round (xch / ve); 
    var resu = '';
    rh = Math.round(nn/(tot+2));    // ancho de cada columna
    rt = xct + Math.round(((idx*nn)/(tot+2)));  // ubica el lugar donde empieza la barra
    for (let ii = 0; ii < arr.length; ii++) {
        rw = Math.round(((arr[ii]-min)*100)/(max-min));
        resu += "<path d='M" + (xcl+rw) + "," + rt + " l3,-3 h-" + rw + " l-3,3 h" + rw + 
                " l3,-3 v" + rh + " l-3,3 v-" + rh + 
                " v" + rh + " h-" + rw + "v-" + rh + " h" + rw + 
                "' fill='" + kol + "' opacity='0.5' stroke='#fff' stroke-width='1'/>";                    
        rt += nn;
    }
    return resu;
}
// pone el texto en el eje vertical, a cada columna
function ejeVerTxt ( ancho) {
    var ve = valDes.length;
    let nn = Math.round (xch / ve);
    var escalas = "";  
    var paso = xct - 20;
    for (let ii=0; ii < ve; ii++){
        paso += nn;
        escalas += "<text " + "x=" + xcl  + " y=" + paso + 
                " fill='black' font-size='8'>" + valDes[ii] + "</text>";                    
    }
    return escalas;
}
function ejeHorTxt (numHor){
    var escalas = '';
    var nn = Math.round( xcw / numHor );
    var tramo = Math.round((max - min) / numHor);
    var paso = xcl;
    var inic = min;
    for (let ii = 0; ii <= numHor; ii++ ){
        if (ii == numHor){inic = max;}
        escalas  += "<text x=" + paso + " y=" + xcth + " fill='black' font-size=8>" + inic + "</text>";
        paso += nn;
        inic += tramo;
    }
    return escalas;
}
function circulObje ( xc, targ ) {
    xc.style.zIndex = "-2";
    leeValDados ( xc, 1, false );
    if (targ) {var obje = "  (Centro)"} else{ obje = '   (Llenar)'; }
    htmGrafi += "<text font-size='12' fill='black'" +
            " x=" + (xcl+10) + " y=" + xct + " font-family='arial'>" +
             valDes [0] + obje + "</text>";
    var ang = Math.ceil ( 360  / yyO.length );    // partes para dividir el circulo
    var radix   = xcw/2 - 20;         var radiy  = xch/2 - 20;                
    var cenx    = ((xcw/2) + xcl);    var ceny  = ((xch/2) + xct);
    var endAng  = 0;
    var ptox = []; var ptoy = [];
    var xa100 = []; var ya100 = []; var xa120 = []; var ya120 = []; 
    for ( let ii = 0; ii < yy.length; ii++) {
        staAng = endAng;        var staAngRadian = Math.PI*staAng/180;
        endAng = staAng + ang;  var endAngRadian = Math.PI*endAng/180;
        var medAng = (endAng + staAng) / 2;
        var medAngRadian = (endAngRadian + staAngRadian) / 2;
        if (targ) {var porce = yyO[ii]%100;} else {porce = 100 - (yyO[ii]%100);}
        inix = parseInt(cenx + (radix*porce/100*Math.cos(medAngRadian)));
        iniy = parseInt(ceny + (radiy*porce/100*Math.sin(medAngRadian)));
        let descri = valDes[ii] + '=' + yyO [ ii ] + "  angulo=" + medAng;
        let funOver = "onmouseover='fpi(" + (inix+30) + "," + iniy + "," +
            comiLLas + descri + comiLLas + ")' ";
        htmGrafi += "<circle cx=" + inix + " cy=" + iniy + 
                " r='3'" + funOver + " fill='#fab1bb' />";
        ptox.push(inix);  ptoy.push(iniy);
        var x100 = parseInt(cenx + (radix*Math.cos(medAngRadian)));
        var y100 = parseInt(ceny + (radiy*Math.sin(medAngRadian)));
        var x120 = parseInt(cenx + (radix*1.2*Math.cos(medAngRadian)));
        var y120 = parseInt(ceny + (radiy*1.2*Math.sin(medAngRadian)));
        xa100.push(x100);  ya100.push(y100);
        xa120.push(x120);  ya120.push(y120);
    }
    htmGrafi += "<circle cx=" + cenx + " cy=" + ceny + " r=" + radix + 
            " fill='#555' stroke-width='1' opacity='0.3' />";
    htmGrafi += "<circle cx=" + cenx + " cy=" + ceny + " r='5' fill='#00b1bb'/>";
    // une los puntos con linea discontinua
    htmGrafi += "<path d='M" + ptox[0] + "," + ptoy[0];
    for ( let ii = 1; ii < yy.length; ii++){
        htmGrafi += " L " + ptox [ii] + "," + ptoy [ii];    
    }
    htmGrafi += "z' stroke='#555' stroke-width='1'" +
                " opacity='0.2' stroke-dasharray='2,2'"  + "/>";
    // dibuja las rayas extendidas y el texto
    endAng  = 0; 
    for (let ii = 0; ii < xa100.length; ii++){
        staAng = endAng;        
        endAng = staAng + ang;
        let alfa = (staAng + endAng)/2;
        htmGrafi += "<path d='M" + xa100[ii] + "," + ya100[ii] + " L " + xa120 [ii] + "," + ya120[ii] +
                "' stroke='" + kolo [ii] + "'/>";
        if (alfa > 90 && alfa < 270) {var aEnd = " text-anchor='end'";} else {aEnd =" ";}
        htmGrafi += "<text font-size='8' fill='black'" + aEnd +
            " x=" + xa120[ii] + " y=" + ya120[ii] + " font-family='arial' opacity='0.6'>" +
             yyO [ii] + " " + valDes[ii] + "</text>";
    }
    // hace las escalas de 20 en 20
    for (let ii = 0; ii < 4; ii++){
        var radEsp = Math.round ( ( ( ii + 1 ) * radix ) / 5 ); 
        if ( targ ) { radEsp = radix - radEsp; }
        htmGrafi +=    "<circle cx=" + cenx + " cy=" + ceny + " r='" + radEsp + "' fill='#00b1bb'" +
                    " stroke='#555' stroke-width='1' opacity='0.1' stroke-dasharray='2,2'/>";
        var porx = 100 - Math.round ((ii+1)*100/5);
        htmGrafi +=    "<text font-size='8' fill='black'" + " x=" + cenx + " y=" + (ceny - radEsp) + 
                    " font-family='arial' opacity='0.3'>" + porx + "%</text>";
    }
}             
function serieDeTiempo ( xc ) {
    leeValDados ( xc, 1, true );
    if (arrOk ( xc, yy )) {
        htmGrafi += usuEjes( 2, 3 ); 
        htmGrafi += "<path d='M" + xcl + "," + Math.trunc(yy[0]) + " ";
        for (let ii = 1; ii < yy.length; ii++) {
            htmGrafi += 'l ' + xTramo + ","  + Math.trunc((yy[ii] - yy[ii-1])) + " "; 
        }
        // rellena la parte de abajo del grafico
        let ulti = yy.length - 1;
        htmGrafi += "v " + (xcth - yy[ulti]) + " h-" + (xTramo*ulti) + " z"; 
        htmGrafi += "' stroke='#fAB1BB' stroke-width='1' stroke-dasharray='6,4' opacity='0.1'/>" ;
        // dibuja circulitos en cada punto
        for ( let ii = 0; ii < yy.length; ii++ ) {
            let ayux = xcl + ( xTramo * ii ); 
            let ayuy = yy[ii];
            let descri = valDes[ii] + '=' + yyO [ ii ];
            let funOver = "onmouseover='fpi(" + (ayux+30) + "," + ayuy + "," +
                comiLLas + descri + comiLLas + ")' ";
            htmGrafi += "<circle cx=" + ayux + " cy=" + ayuy + 
                        " r='3'" + funOver + " fill='#fab1bb' />";
        }
        htmGrafi += valEjeHor ( 0 ); 
    }
}
// verifica que un arreglo contenga datos numericos, si no da el error standard y returna false
function arrOk ( xc, arr ){
    for (let ii = 0; ii < arr.length; ii++ ) {
        if ( isNaN (arr [ ii ] )) { errorGraficos ( xc ); return false; }
    }
    return true;
}
function dibujaDonaPie ( xc, hueco ) {
    xc.style.zIndex = "-2";
    leeValDados ( xc, 1, false );
    // encuentra la proporcion en grados de todos los arrValres
    let total   = 0;
    for ( let ii = 0; ii < yyO.length; ii++ ) { total += yyO[ii]; }
    var ang = []; var per = [];  var dist = 0;
    for ( var tt = 0; tt < yyO.length; tt++){
        ang [tt] = (Math.ceil ( yyO[tt] * 360 ) / total );
        per [tt] = Math.round((Math.ceil ( yyO[tt] * 100) / total ));
        dist    += ang[tt];
    }
    ang [tt - 1] += 360 - dist;                
    var radix       = xcw/2 - 20;         var radiy  = xch/2 - 20;                
    var cenx        = ((xcw/2) + xcl);    var ceny   = ((xch/2) + xct);
    var endAng      = 0;
    for ( let ii = 0; ii < yyO.length; ii++){
        staAng = endAng;            var staAngRadian = Math.PI*staAng/180;
        endAng = staAng + ang [ii]; var endAngRadian = Math.PI*endAng/180;
        inix = parseInt(cenx + radix*Math.cos(staAngRadian));
        iniy = parseInt(ceny + radiy*Math.sin(staAngRadian));
        finx = parseInt(cenx + radix*Math.cos(endAngRadian));
        finy = parseInt(ceny + radiy*Math.sin(endAngRadian));
        // calcula datos para la caja de ayuda
        var alfa = ( endAng + staAng ) / 2;
        var prox = parseInt(cenx + radix * Math.cos ( ( staAngRadian + endAngRadian ) / 2 ));
        var proy = parseInt(ceny + radiy * Math.sin ( ( staAngRadian + endAngRadian ) / 2 ));
        var descri = valDes [ii] + "  Valor=" + yyO [ ii ];
        if          ( alfa >= 0  && alfa <  90) {var xttx = prox;       var yyy = proy;} 
        else {  if  ( alfa >= 90 && alfa < 180) {    xttx = prox - 100;     yyy = proy;} 
                else { if ( alfa >= 180 && alfa < 270) { xttx = prox - 100; yyy = proy - 40; }
                       else                            { xttx = prox;       yyy = proy - 40;}
            }
        }
        if (xttx < 0) { xttx = 0; } if ( yyy < 0 ) { yyy = 0; }
        var funOver = "onmouseover='fpi(" + xttx + "," + yyy + "," +
            comiLLas + descri + comiLLas + ")' ";
        let contr = " 0 0 1 "; if (( endAng - staAng ) > 180 ) { contr = " 0 1 1 ";}
        htmGrafi += "<path stroke='white' stroke-width='2' "                   +
            "d='M" + cenx + "," + ceny + " L " + inix + "," + iniy + " "    +
            "A " + radix + "," + radiy +  contr                             + 
            finx + " " + finy + "z' fill='" + kolo [ii] + "' " + funOver    + 
            "/>";
        if ( hueco ) { var fraRad = 5/6; } else { fraRad = 1/2; }
        let rdlx = radix*fraRad; let rdly = radix*fraRad;
        var medAngRadian = (endAngRadian + staAngRadian) / 2;
        finx = parseInt(cenx + rdlx*Math.cos(medAngRadian) - 10);
        finy = parseInt(ceny + rdly*Math.sin(medAngRadian));
        var fac = 10;
        var pllx = parseInt(cenx + ((radix+fac)*Math.cos(medAngRadian)));
        var plly = parseInt(ceny + ((radiy+fac)*Math.sin(medAngRadian)));
        htmGrafi += "<path d='M" + prox + "," + proy + " L " + pllx + "," + plly +
                 "' stroke='" + kolo [ii] + "'/>";
        if (alfa > 90 && alfa < 270) {var aEnd = " text-anchor='end'";} else {aEnd ="";}
        htmGrafi += "<text font-size='10' fill='black' " + aEnd +
            " x=" + pllx + " y=" + plly + " font-family='arial' opacity='0.6' " + ">" +
             per[ii] + "% " + valDes[ii] + "</text>";
    }
    if ( hueco ) { 
        htmGrafi += 
            "<circle stroke='white' stroke-width='1' cx=" + cenx + " cy=" + ceny +
            " r='" + Math.round((radix * .66)) + "' fill='white'/>";
    }
    // titulo del grafico
    htmGrafi  += "<text x=" + xcl + " y=" + xct + " opacity='0.3'" + 
        " fill='black' font-size='10'>" + arrValres[0] + "</text>";
}           
function canBarra ( xc ) {
    xcAjusta (xc);
    if (isNaN(arrValres[1])) { errorGraficos( xc ); }
    else {
        var porce = Math.round(arrValres[1]);
        let arr = [];
        arr [0] = xcl;                  arr [1] = xct;
        arr [2] = xcw * porce / 100;    arr [3] = xch;
        htmGrafi += usuRect ( arr, kolo[0], true );
        arr[0]  = arr[0] + arr[2];
        arr[2]  = xcw - arr[2];
        htmGrafi += usuRect(arr, kolo[4], true);
        htmGrafi +=   
            "<text x=" + xcl + " y=" + Math.round((xct + (xch * .66))) +
            " fill='black' font-size=10" +
            ">" + porce + '% ' + arrValres[0] + "</text>";
        let porceComple = Math.round(100 - porce);
        htmGrafi +=   
            "<text x=" + xclw + " y=" + Math.round((xct + (xch * .66))) +
            " fill='black' font-size=10 text-anchor='end'>" + porceComple + "%</text>";}
}
// muestra un error standard con los datos
function errorGraficos ( xc ) {
    povEle.textContent = "Campo=" + xc.id + " tiene el valor "+ xc.value + " que es un error que impide mostrar el grafico";
    povEle.style.top         = xct;
    povEle.style.left        = xcl;
    povEle.style.visibility = "visible"; 
}
// g3 grafico de barras de tres arrValres (tres barras x periodo)           
function barVerCol ( xc, nn ) {
    leeValDados ( xc, nn, false );
    htmGrafi += usuEjes( 0, 3 );
    htmGrafi += allRectArreglo ( yy, 1, "red" );
    if (nn > 1) {htmGrafi += allRectArreglo ( jj, 2, "green" );}
    if (nn > 2) {htmGrafi += allRectArreglo ( kk, 3, "blue" );}
    htmGrafi += valEjeHor ( ( nn + 2 ) );
}
function allRectArreglo ( valy, nn, kol ) {
    let donde = '';
    for ( let ii = 0; ii < valy.length; ii++ ) {
        // establece los 4 parametros del rectangulo x,y,w,h
        let arr = [];
        arr[0]  = xx[ii] + (xanCol * (3 + ((nn - 1) * 2)));
        arr [1] = valy [ ii ];
        arr [2] = xanCol * 2;
        arr [3] = xcth - valy[ii];
        donde += usuRect(arr, kol, true);
    }
    return donde
}
function valEjeHor ( ancho) {
    // Pone valores al eje Horizontal, del minimo al maximo
    var escalas = "";
    if ( ancho == 0 ) { var ajuHor = 0; }
    if ( ancho == 3 ) { var ajuHor = 15; }
    if ( ancho == 4 ) { var ajuHor = 15; }
    if ( ancho == 5 ) { var ajuHor = 20; }
    var ytemp = xcth + 5;
    for (let ii=0; ii < yy.length; ii++){
        let xtemp =  parseInt(xcl + (ii * xTramo) + (xanCol*ancho) + ajuHor);
        escalas += "<text " + "x=" + xtemp  + " y=" + ytemp +  
        " fill='black' font-size='8' transform='rotate(315," + xtemp + "," +  ytemp +  ")' font-size='8'>" + valDes[ii] + "</text>";                    
    }
    return escalas;
}
function llenaVal(xc, dii){
    if ( isNaN ( arrValres [ dii ] ) ) { errorGraficos ( xc ); }
    var valy = Math.round ( arrValres  [ dii ] );
    if (min == null || min > valy) {min = valy;} if (max == null || max < valy) {max = valy;}
    return valy;                
}
function leeValDados (xc, nn, QuitarUno ) {
    xcAjusta ( xc ); 
    yy = []; jj = []; kk = []; valDes = []; min = null; max = null;
    yyO = []; jjO = []; kkO = []; 
    for (let ii = 1; ii < arrValres.length; ii += nn + 1 ) {  
        var valy = llenaVal (xc, ii);  yy.push(valy); yyO.push(valy);    
        if ( nn > 1 ) {valy = llenaVal (xc, ii+1);  jj.push(valy); jjO.push(valy);}
        if ( nn > 2 ) {valy = llenaVal (xc, ii+2);  kk.push(valy); kkO.push(valy);}
        valDes.push(arrValres[ ii + nn ]);
    }              
    // encontrar las coordenadas X de cada punto
    xx = [];
    let pedazos = yy.length; if ( QuitarUno ) { pedazos -= 1; }
    xTramo = Math.round ( xcw / ( pedazos ));
    xanCol = Math.round ( xTramo / ((nn*2)+6) );
    xx [ 0 ] = xcl; 
    for ( let ii = 1;  ii < yy.length; ii++){ xx [ ii ] = xx [ ii - 1 ] + xTramo; }
    if (QuitarUno) {xx [yy.length - 1] = xclw;}
    if (max > min) { yTramo = xch / (max - min);} else {yTramo = xch;}
    for ( let ii = 0; ii < yy.length; ii++ ) {
                       yy[ii] = Math.round(xcth - (( yy[ii] - min ) * yTramo ));
        if ( nn > 1 ){ jj[ii] = Math.round(xcth - (( jj[ii] - min ) * yTramo ));}
        if ( nn > 2 ){ kk[ii] = Math.round(xcth - (( kk[ii] - min ) * yTramo ));}
    }
} 
function xcAjusta ( xc ) {
    xct = xc.offsetTop;     xch = xc.offsetHeight;      xcth = xct + xch;
    xcl = xc.offsetLeft;    xcw = xc.offsetWidth;       xclw = xcl + xcw;
    arrValres = xc.value.split(',');
    valot.push (xc.value);
    xc.style.padding = "0"; xc.style.margin = "0"; xc.style.border = "none";  
}
// dice cuantas divisiones horizontales y verticales se deben dibujar
// 1=dice horizontales ym0, ym1, ym22 (no.elementos en y menos 0,1,2 )
function usuEjes ( ymenos, xhoriz ) { 
    let ejes = "<path d='M" + xcl + "," + xcth + " h " + xcw + " v-" + xch + " h-" + xcw + " z " +
        "' stroke='#555' stroke-width='1' fill='#ffffff'/>"; 
    ejes += diviVert (ymenos);
    ejes += diviHori (xhoriz);
    ejes += "<text x=" + (xcl+20) + " y=" + (xct+10) + " " + 
        " fill='black' "  + "font-size=10>" + arrValres[0] + "</text>";                
    return ejes;
}
// *************************************************************************
// *************************************************************************
// *************************************************************************
// recta de minimos cuadrados
function recMinCua ( xc ) {
    leeValDados ( xc, 0, true );
    htmGrafi += usuEjes( 1, 3 );
    //  dibujo los puntos, como rectangulos de 3x3
    var cua = []; cua [2]= 3; cua [3] = 3;
    for ( let ii = 0; ii < yy.length; ii++ ) {
        cua [0] = xx [ ii ] - 1;
        cua [1] = yy [ ii ] - 1;
        htmGrafi += usuRect (cua, 'black', false);
    }
    // calcular la pendiente de la recta con cuadrados minimos
    // pendiente  m = (n(sum(xy) - (sum(x)sum(y)))) / (nsum(x2)-(sum(x)2))
    //            a = (sum(y)/n) - (m.(sum(x)/n))
    //  recta  y = mx + a 
    var sumx = 0; var sumy = 0; var sumx2 = 0; var sumy2 = 0; var sumxy = 0;
    for (let ii = 0; ii < yy.length; ii++){
        let xixi = parseFloat ( xx [ ii ] );        let yiyi = parseFloat ( yy [ ii ] );
        sumx += xixi;               sumy += yiyi;
        sumx2 += ( xixi * xixi);    sumy2 += ( yiyi * yiyi);    sumxy += ( yiyi * xixi);
    }
    var sumXalCuad = sumx * sumx;
    var nter       = yy.length;
    var mPendiente = (nter * (sumxy) - (sumx * sumy)) / ((nter*sumx2)- (sumx*sumx));
    var aIndepend  = (sumy/nter)-((mPendiente*(sumx/nter)));                
    // Dibuja la recta encontrada mas tenue que los puntos, opacity 0.2
    let inix = xcl;    let iniy = Math.round((mPendiente*inix)+aIndepend);
    let finx = xclw;   let finy = Math.round((mPendiente*finx)+aIndepend);
    htmGrafi += "<path stroke='black' opacity='0.2' stroke-dasharray='5,5' stroke-width='2' " + 
                "d='M" + inix + " " + iniy + " L "  + finx + " " + finy + "'/>";
    // Uno de cada tres valores horizontales
    var uu = Math.round ( valDes.length / 4 );
    for (let ii = 0; ii < valDes.length; ii++){
        if ( ii % uu == 3 ) {
            htmGrafi  += "<text "+
                "x=" + Math.trunc((xcl+(xTramo*(((2*ii)-1)/2))))  + " y=" + xcth + 
                " fill='#000000' font-size='8' transform='rotate(315," + 
                Math.round((xcl+(xTramo*(((2*ii)-1)/2)))) + "," +  
                xcth +  ")' font-weight='bold'>" + ii + "</text>"; 
        }
    }
}

// grid de lineas verticales
function diviVert ( ymeno ){
    var ve = yy.length - ymeno;
    let divi = '';
    if (ve > 0) {
        divi = "<path d='";
        let nn = Math.round( xcw / (ve + 1 ));
        for (let ii = 0; ii < ve; ii++ ){
            divi += "M" +  (((ii+1)*nn)+xcl) + "," + xcth + " l0,-" + xch + " ";          
        }
        divi += "' stroke='#555' stroke-width='1' fill='#ffffff'" +
                " opacity='0.2' stroke-dasharray='1,1'"  + "/>";
    }
    return divi;
}
function gradoSatisfEjemplos (xc){
    xcAjusta (xc);
    var todo = '';
    if ( xc.value != 'a' && xc.value != 'b' && xc.value != 'c' ) { errorGraficos(xc); }
    else {
        if (xc.value == 'a') { var nn = gca.length;}
        if (xc.value == 'b') {     nn = gcb.length;}
        if (xc.value == 'c') {     nn = gcc.length;}
        for (let ii = 0; ii < nn; ii++ ) {
            arrValres [0] = ii + 1;
            todo += gradoSatisfBuscaCarac ('gc' + xc.value);
        }
        let fs = xch % 100; // si ponen un tamaño muy grande en height
        htmGrafi +=
            "<rect x=" + xcl + " y=" + xct + " width=" + xcw + " height=" + xch +
            " style='fill:none; stroke-width:1; stroke:rgba(0,0,0,0.1)'/>" +
            "<text font-size='" + fs + "' " +
            " x=" + xcl + " y=" + xcth + ">" + todo + "</text>";
    }
}
function usuRect (arr, kolo, d3 ) {
    for (let ii = 0; ii < 4; ii++){arr[ii] = Math.round(arr[ii]); }
    let resulta =  "<rect x=" + arr[0] + " y=" + arr[1] + " width=" + arr[2] +
            " height=" + arr[3] + " fill='" + kolo + "' opacity='0.5'/>";
    // ver si se va a dibujar en 3 dimensiones
    if ( d3 ) {
        resulta += "<path d='M " + arr[0] + "," + arr[1] + " l4,-4 h" + arr[2] + " l-4,4 z";
        resulta += "' stroke='#fff' stroke-width='1' fill='" + kolo + "' opacity='0.5'/>";
        resulta += "<path d='M " + (arr[0]+arr[2]) + "," + arr[1] +
            " l4,-4 v" + arr[3] + " l-4,4 z' stroke='#fff' stroke-width='1' fill='" + kolo + "'/>";
    }
    return resulta;
}

// muestran o esconden el elemento emergente, cuadrito de informacion
function fpi ( x, y, descri ) {
    povEle.textContent       = descri;
    povEle.style.top         = y.toString() + 'px';
    povEle.style.left        = x.toString() + 'px';
    povEle.style.visibility  = "visible"; 
}
function fpo() { povEle.style.visibility = "hidden"; }
function gradoSatisfBuscaCarac (cxlase) {
    if (cxlase == 'gca'){ 
        var nn = parseInt(arrValres[0]) - 1; if (nn >= gca.length) { nn = 0; }
        var carac = gca[nn];
    }
    if (cxlase == 'gcb'){     
        nn = parseInt(arrValres[0]) - 1;     if (nn >= gcb.length) { nn = 0; }
        carac = gcb[nn];
    }
    if (cxlase == 'gcc'){     
        nn = parseInt(arrValres[0]) - 1;     if (nn == gcc.length) { nn = 0; }
        carac = gcc[nn];
    }
    return carac;
}
function gradoSatisf ( xc, cxlase ) {
    xcAjusta ( xc );
    var carac = gradoSatisfBuscaCarac (cxlase); 
    let fs = xch % 100;  // para el caso de que pongan un tamaño muy grande
    htmGrafi +=
         "<rect x=" + xcl + " y=" + xct + " width=" + xcw + " height=" + xch +
        " style='fill:none;stroke-width:1;stroke:rgba(0,0,0,0.1)'/>" +
        "<text font-size='" + fs + "' " +
        " x=" + xcl + " y=" + xcth + ">" + carac + "</text>";
}
// grid de lineas horizontales
function diviHori ( ve ){
    let divi = ''; 
    if (ve > 0) {
        divi = "<path d='";
        var nn = Math.round( xch / (ve + 1 ));
        var paso = xct;
        for (let ii = 0; ii < ve; ii++ ) { paso += nn; divi += "M " + xcl+","+paso+" h "+ xcw;}
        divi += "' stroke='#555' stroke-width='1' fill='#ffffff'" +
                " opacity='0.2' stroke-dasharray='2,2'"  + "/>";
    }
    var diviText = '';
    var tramo = (max - min) / (ve + 1);
    for (let ii = 0; ii <= ve+1; ii++ ){
        if (ii==0){var despl = 10;} else {despl = 0;}
        diviText  += "<text x=" + ( xcl + 1 ) + " y=" + (( ii * nn ) + xct + despl ) + " " + 
            " fill='black' "  + "font-size=10>" + Math.trunc ( max - ( tramo * ii )) + "</text>";
    }
    return divi + diviText;
}