function uploadFile() {
    var fileInput = document.getElementById('upload-file');
    var file = fileInput.files[0];
    var formData = new FormData();
    formData.append('file', file);
    uploadFileToServer(formData).then((res)=>{
        alert(res.message);
    }, (rej)=> {
        alert(rej.err.message);
    })
}

function downloadFile(file){
    var win = window.open(`${API_HOST_SIFE}download/${file}?jwt=${sessionStorage.getItem('token')}`)
    win.focus();
}

