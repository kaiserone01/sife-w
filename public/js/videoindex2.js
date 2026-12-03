var modal = document.getElementById('modalDialog');


function bv(element) {
    var videoName               = element.getAttribute('bv')
    modal.style.opacity         = '1';
    modal.style.pointerEvents   = 'auto';
    var divVideo                = document.getElementById('show-video');
    var video                   = document.createElement('video');
    video.setAttribute('id', 'video');
    video.setAttribute('controls','');
    video.setAttribute('autoplay','');
    video.setAttribute('class','popuptext');
    var source = document.createElement('source');
    source.setAttribute('src', `${API_HOST_SIFE}video/${videoName}?jwt=${sessionStorage.getItem('token')}`);
    source.setAttribute('type', 'video/mp4');
    divVideo.appendChild(video);
    video.appendChild(source);
}

function loginVideo(lgVideo) {
    var videoName = lgVideo.getAttribute('bv')
    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
    var divVideo = document.getElementById('show-video');
    var video = document.createElement('video');
    video.setAttribute('id', 'video');
    video.setAttribute('controls','');
    video.setAttribute('autoplay','');
    video.setAttribute('class','popuptext');
    var source = document.createElement('source');
    source.setAttribute('src', `http://localhost:3000/video/${videoName}`);
    source.setAttribute('type', 'video/mp4');
    divVideo.appendChild(video);
    video.appendChild(source);
}

function modalClose() {
    var video                   = document.getElementById('video');
    video.pause();
    video.removeChild(video.childNodes[0]);
    video.remove();
    modal.style.opacity         = '0';
    modal.style.pointerEvents   = 'none';
}

window.onclick = function (event) {
    if ( modal && event.target === modal ) { modalClose(); }
};
