
/* Formato de la comunicacion con el servidor de datos (AS400)   
       longitud      xxxxx     longitud en bytes del mensaje            001-005
       fina.         xx        estado comunicacion ME,b,**              006-007 
       indi          x(99)     indicadores internos del as400           008-106
       prog          x(10)     programa a llamar                        107-116
       lonadi        x(5)      ????                                     117-121
       token         x(10)     token de seguridad                       122-131
       haymas        x         (+) NO es el ultimo pedazo, hay mas      132-132
       pant          x(10)     codigo de la pantalla                    133-142
       usuario inter x(25)     codigo interno del usuario               143-167
       relleno       x(58)     disponible                               168-225
*/
// rutinas AJAX de comunicacion con el servidor
// comunicacion con el servidor con rutina + parametro
function login(rutina, campo1) {
    window.interfazCliente = '';
    campo1 = encodeURIComponent(campo1);
    var elUrl = API_HOST_SIFE + rutina;
    console.log("login - elUrl", elUrl)
    return new Promise(function (resolve, reject) {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', elUrl, true);
        xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded; charset=utf-8');
        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                if (xhr.status >= 200 && xhr.status < 300) {
                    var resp = xhr.responseText;
                    window.interfazCliente = JSON.parse(resp);
                    sessionStorage.setItem('token', window.interfazCliente.token)
                    resolve(window.interfazCliente);
                }
                else {
                    var failResp = xhr.response;
                    window.interfazCliente = JSON.parse(failResp);
                    reject(window.interfazCliente)
                }
            }
        }
        xhr.onerror = function () {
            reject({
                ok: false,
                err: {
                    statusText: 'Gateway Timeout',
                    message: 'se interrumpio comunicacion con servidor, podria ser que ha transcurrido mucho TIEMPO ' +
                        'desde el último uso, si este es el caso reabra la sesion, de otra forma revise el mensaje'
                }
            })
        };
        xhr.send(`testa=${campo1}`);
    });
}
function alServidor(rutina, campo1) {
    window.interfazCliente = '';
    campo1 = encodeURIComponent(campo1);
    var elUrl = API_HOST_SIFE + rutina;
    return new Promise(function (resolve, reject) {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', elUrl, true);
        xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded; charset=utf-8')
        xhr.setRequestHeader('Accept', 'application/json, text/javascript, */*; q=0.01');
        xhr.setRequestHeader('Authorization', sessionStorage.getItem('token'));
        xhr.timeout = 25000;
        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                if (xhr.status >= 200 && xhr.status < 300) {
                    var resp = xhr.responseText;
                    window.interfazCliente = JSON.parse(resp);
                    resolve(window.interfazCliente);
                }
                else {
                    var failResp = xhr.response
                    window.interfazCliente = JSON.parse(failResp)
                    reject(window.interfazCliente);
                }
            }
        };
        xhr.ontimeout = function () {
            reject({
                ok: false,
                err: {
                    statusText: 'Gateway Timeout',
                    message: 'Se cerró la comunicación por inactividad con el servidor, intente conectarse nuevamente'
                }
            })
        };
        xhr.onerror = function () {
            reject({
                ok: false,
                err: {
                    statusText: 'Gateway Timeout',
                    message: 'se cortó comunicacion No.2 con el servidor, podria ser que ha transcurrido mucho TIEMPO ' +
                        'desde el último uso, si este es el caso reabra la sesion, de otra forma revise el mensaje'
                }
            });
        };
        xhr.send("campo1=" + campo1);
    })
}

function uploadFileToServer(formData) {
    var elUrl = API_HOST_SIFE;
    return new Promise(function (resolve, reject) {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', `${elUrl}upload`, true);
        xhr.setRequestHeader('Authorization', sessionStorage.getItem('token'));

        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                if (xhr.status >= 200 && xhr.status < 300) {
                    var jsonResp = xhr.responseText;
                    jsonResp = JSON.parse(jsonResp);
                    alert(jsonResp.message)
                    resolve(jsonResp);
                }
                else {
                    var jsonFail = xhr.responseText;
                    jsonFail = JSON.parse(jsonFail);
                    reject(jsonFail);
                }
            }
        }
        xhr.onerror = function () {
            reject({
                ok: false,
                err: {
                    statusText: 'Gateway Timeout',
                    message: 'cortó la comunicacion No.2 con el servidor, podria ser que ha transcurrido mucho TIEMPO ' +
                        'desde el último uso, si es asi, reabra la sesion, de otra forma revise el mensaje'
                }
            });
        };
        xhr.send(formData);
    })
}

function downloadFileFromServer1(elUrl, filename) {
    const leeData = async () => {
        let response = await fetch(elUrl);
        let list = response.json();
        console.log("downloadFileFromServer1", list)
        return list;
    }
    leeData()
}

// function downloadFileFromServer(elUrl, filename) {
//     console.log("downloadFileFromServer - ", elUrl, filename)

//     let urlPrueba = 'https://run.mocky.io/v3/b3bcb9d2-d8e9-43c5-bfb7-0062c85be6f9'
//     var xhr = new XMLHttpRequest();
//     xhr.open('GET', `${elUrl}`);
//     //xhr.open('GET', urlPrueba); 
//     xhr.setRequestHeader("Cache-Control", "no-cache");
//     xhr.onload = function () {
//         if (xhr.status >= 200 && xhr.status < 300) {
//             var jsonResp = xhr.responseText;
//             console.log("jsonResp", jsonResp)
//             var blob = new Blob([jsonResp], { type: 'text/plain' })
//             let url = window.URL.createObjectURL(blob);
//             let a = document.createElement('a')
//             a.style = "display: none";
//             a.href = url;
//             a.download = filename;
//             a.click();
//             window.URL.revokeObjectURL(url);
//         }
//         else {
//             var jsonFail = xhr.responseText;
//             jsonFail = JSON.parse(jsonFail);
//             alert(jsonFail);
//         }
//     }
//     xhr.onprogress = function (event) {
//         console.log("event", event)
//         if (event.lengthComputable) { console.log(`Recibidos ${event.loaded} de ${event.total} bytes`); }
//         else { console.log(`Recibidos ${event.loaded} bytes`); }
//     };

//     xhr.onerror = function () {
//         alert('cortó la comunicacion No.2 con el servidor, podria ser que ha transcurrido mucho TIEMPO ' +
//             'desde el último uso, si es asi, reabra la sesion, de otra forma revise el mensaje')
//     };

//     xhr.send(null);
// } 



// function downloadFileFromServer(elUrl, filename) {
//     var xhr = new XMLHttpRequest();
//     xhr.open('GET', elUrl);
//     xhr.setRequestHeader("Cache-Control", "no-cache");
//     xhr.responseType = 'blob';

//     xhr.onload = function () {
//         if (xhr.status >= 200 && xhr.status < 300) {
//             var blob = xhr.response;
//             var reader = new FileReader();
//             reader.onload = function() {
//                 var text = reader.result.replace(/(?:\\[rn])+/g, "\n");
//                 var url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
//                 var a = document.createElement('a');
//                 a.style = "display: none";
//                 a.href = url;
//                 a.download = filename;
//                 document.body.appendChild(a);
//                 a.click();
//                 window.URL.revokeObjectURL(url);
//                 document.body.removeChild(a);
//             };
//             reader.readAsText(blob);
//         }
//         else {
//             var jsonFail = xhr.responseText;
//             jsonFail = JSON.parse(jsonFail);
//             alert(jsonFail);
//         }
//     }

//     xhr.send();
// }

function downloadFileFromServer(elUrl, filename) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', elUrl);
    xhr.setRequestHeader("Cache-Control", "no-cache");
    xhr.responseType = 'blob';

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
            var blob = xhr.response;
            var reader = new FileReader();
            reader.onload = function () {
                var text = reader.result;
                var lines = text.replace(/(?:\\[rn])+/g, "\n").split("\n");

                // Convertir CSV a formato de matriz de filas y columnas
                var data = lines.map(line => line.split(";"));
                console.log(data)
                // Crear un libro de Excel
                var workbook = XLSX.utils.book_new();
                var sheet = XLSX.utils.aoa_to_sheet(data);

                // Agregar hoja al libro y descargar
                XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet 1');
                XLSX.writeFile(workbook, filename);
            };
            reader.readAsText(blob);
        }
        else {
            var jsonFail = xhr.responseText;
            jsonFail = JSON.parse(jsonFail);
            alert(jsonFail);
        }
    }
    xhr.onprogress = function (event) {
        if (event.lengthComputable) {
            console.log(`Recibidos ${event.loaded} de ${event.total} bytes`);
        } else {
            console.log(`Recibidos ${event.loaded} bytes`);
        }
    };

    xhr.onerror = function () {
        alert('Error en la comunicación con el servidor');
    };

    xhr.send();
}




// function downloadFileFromServer(elUrl, filename) {
//     let xhr = new XMLHttpRequest();
//     xhr.open('GET', elUrl);
//     xhr.responseType = 'blob'; // Indicamos que la respuesta es un blob
//     xhr.setRequestHeader("Cache-Control", "no-cache");

//     xhr.onload = function () {
//         if (xhr.status >= 200 && xhr.status < 300) {
//             let blob = xhr.response;
//             let reader = new FileReader();
//             reader.onload = function () {
//                 let arrayBuffer = reader.result;
//                 let uint8Array = new Uint8Array(arrayBuffer);
//                 let content = new TextDecoder('utf-8').decode(uint8Array);
//                 content = content.replace(/(?:\\[rn])+/g, "\n").split("\n"); // Eliminamos \r\n
//                 console.log(content)
//                 var data = content.map(line => line.split(";"));
//                 let modifiedBlob = new Blob([data], { type: 'text/xlsx' });

//                 let url = window.URL.createObjectURL(modifiedBlob);

//                 let a = document.createElement('a');
//                 a.style = "display: none";
//                 a.href = url;
//                 a.download = filename;
//                 document.body.appendChild(a);
//                 a.click();
//                 window.URL.revokeObjectURL(url);
//                 document.body.removeChild(a);
//             };
//             reader.readAsArrayBuffer(blob);
//         } else {
//             alert('Error al descargar el archivo');
//         }
//     };

//     xhr.onprogress = function (event) {
//         if (event.lengthComputable) {
//             console.log(`Recibidos ${event.loaded} de ${event.total} bytes`);
//         } else {
//             console.log(`Recibidos ${event.loaded} bytes`);
//         }
//     };

//     xhr.onerror = function () {
//         alert('Error en la comunicación con el servidor');
//     };

//     xhr.send();
// }



