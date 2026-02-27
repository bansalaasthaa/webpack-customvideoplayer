import playIcon from './assets/svg/play.svg';
import pauseIcon from './assets/svg/pause.svg';
import volumeHighIcon from './assets/svg/volume-high.svg';
import volumeMuteIcon from './assets/svg/volume-mute.svg';
import fullscreenIcon from './assets/svg/fullscreen.svg';
import exitFullscreenIcon from './assets/svg/exit-fullscreen.svg';

export function initVideoPlayer(config) {
    const video = document.querySelector(config.videoElement);

    const setIcon = (element, icon) => {
        element.innerHTML = `<img src="${icon}" class="video-player__icon" alt="">`;
    };

    let container;
    if (config.container) {
        container = document.querySelector(config.container);
    } else {
        container = video.parentElement;
    }

    video.controls = false;
    video.classList.add('video-player__media');

    const controls = document.createElement("div");
    controls.className = "video-player__controls";

    const progressBar = document.createElement("input");
    progressBar.type = "range";
    progressBar.className = "video-player__progress-bar";
    progressBar.value = 0;
    progressBar.min = 0;
    progressBar.max = 100;
    progressBar.step = 0.1;

    const controlsMain = document.createElement("div");
    controlsMain.className = "video-player__controls-main";

    const leftGroup = document.createElement("div");
    leftGroup.className = "video-player__group video-player__group--left";

    const rightGroup = document.createElement("div");
    rightGroup.className = "video-player__group video-player__group--right";

    const playBtn = document.createElement("button");
    playBtn.className = "video-player__btn video-player__btn--play";
    setIcon(playBtn, playIcon);

    const timeDisplay = document.createElement("div");
    timeDisplay.className = "video-player__time";
    timeDisplay.innerHTML = "00:00 / 00:00";

    const volumeGroup = document.createElement("div");
    volumeGroup.className = "video-player__volume-group";

    const muteBtn = document.createElement("button");
    muteBtn.className = "video-player__btn video-player__btn--mute";
    setIcon(muteBtn, volumeHighIcon);

    const volumeSliderWrapper = document.createElement("div");
    volumeSliderWrapper.className = "video-player__volume-slider-wrapper";

    const volumeSlider = document.createElement("input");
    volumeSlider.type = "range";
    volumeSlider.className = "video-player__volume-slider";
    volumeSlider.min = "0";
    volumeSlider.max = "1";
    volumeSlider.step = "0.05";

    volumeSliderWrapper.appendChild(volumeSlider);
    volumeGroup.appendChild(muteBtn);
    volumeGroup.appendChild(volumeSliderWrapper);

    const speedSelect = document.createElement("select");
    speedSelect.className = "video-player__speed-select";

    const speeds = [0.5, 1, 1.25, 1.5, 2];
    for (let i = 0; i < speeds.length; i++) {
        const option = document.createElement("option");
        option.className = "video-player__speed-option";
        option.value = speeds[i];
        option.innerHTML = speeds[i] + "x";
        if (speeds[i] === 1) {
            option.selected = true;
        }
        speedSelect.appendChild(option);
    }

    const fullscreenBtn = document.createElement("button");
    fullscreenBtn.className = "video-player__btn video-player__btn--fullscreen";
    setIcon(fullscreenBtn, fullscreenIcon);

    leftGroup.appendChild(playBtn);
    if (config.controls.volume == true) {
        leftGroup.appendChild(volumeGroup);
    }
    leftGroup.appendChild(timeDisplay);

    if (config.controls.playbackSpeed == true) {
        rightGroup.appendChild(speedSelect);
    }
    if (config.controls.fullscreen == true) {
        rightGroup.appendChild(fullscreenBtn);
    }

    controlsMain.appendChild(leftGroup);
    controlsMain.appendChild(rightGroup);

    controls.appendChild(progressBar);
    controls.appendChild(controlsMain);
    container.appendChild(controls);

    setControlsDisabled(true);

    function formatTime(t) {
        const m = Math.floor(t / 60);
        const s = Math.floor(t % 60);

        let mString = m;
        let sString = s;

        if (m < 10) {
            mString = "0" + m;
        }
        if (s < 10) {
            sString = "0" + s;
        }
        return mString + ":" + sString;
    }

    function setControlsDisabled(isDisabled) {
        const buttons = controls.getElementsByTagName("button");
        for (let i = 0; i < buttons.length; i++) {
            buttons[i].disabled = isDisabled;
        }

        const inputs = controls.getElementsByTagName("input");
        for (let j = 0; j < inputs.length; j++) {
            inputs[j].disabled = isDisabled;
        }

        const selects = controls.getElementsByTagName("select");
        for (let k = 0; k < selects.length; k++) {
            selects[k].disabled = isDisabled;
        }

        if (isDisabled) {
            controls.style.opacity = "0.5";
        } else {
            controls.style.opacity = "1";
        }
    }

    function togglePlay() {
        if (video.paused) {
            video.play();
        } else {
            video.pause();
        }
    }

    playBtn.addEventListener("click", togglePlay);
    video.addEventListener("click", togglePlay);

    video.addEventListener("play", function () {
        setIcon(playBtn, pauseIcon);
    });

    video.addEventListener("pause", function () {
        setIcon(playBtn, playIcon);
    });

    function onMetadataLoaded() {
        setControlsDisabled(false);
        timeDisplay.innerHTML = "00:00 / " + formatTime(video.duration);

        if (config.defaults) {
            if (config.defaults.volume) {
                video.volume = config.defaults.volume;
                volumeSlider.value = config.defaults.volume;
            }
            if (config.defaults.speed) {
                video.playbackRate = config.defaults.speed;
                speedSelect.value = config.defaults.speed;
            }
        }
    }

    if (video.readyState >= 1) {
        onMetadataLoaded();
    } else {
        video.addEventListener("loadedmetadata", onMetadataLoaded);
    }

    let isSeeking = false;
    let wasPlaying = false;

    progressBar.addEventListener("mousedown", function () {
        isSeeking = true;
        if (video.paused == false) {
            wasPlaying = true;
        } else {
            wasPlaying = false;
        }
        video.pause();
    });

    progressBar.addEventListener("input", function () {
        const time = (progressBar.value / 100) * video.duration;
        video.currentTime = time;
        timeDisplay.innerHTML = formatTime(time) + " / " + formatTime(video.duration);
    });

    progressBar.addEventListener("mouseup", function () {
        isSeeking = false;
        if (wasPlaying == true) {
            video.play();
        }
    });

    video.addEventListener("timeupdate", function () {
        if (isSeeking == false) {
            const percentage = (video.currentTime / video.duration) * 100;
            progressBar.value = percentage;
            timeDisplay.innerHTML = formatTime(video.currentTime) + " / " + formatTime(video.duration);
        }
    });

    volumeSlider.addEventListener("input", function () {
        video.volume = volumeSlider.value;
        video.muted = false;
        if (video.volume == 0) {
            setIcon(muteBtn, volumeMuteIcon);
        } else {
            setIcon(muteBtn, volumeHighIcon);
        }
    });

    muteBtn.addEventListener("click", function () {
        if (video.muted) {
            video.muted = false;
            volumeSlider.value = video.volume;
            setIcon(muteBtn, volumeHighIcon);
        } else {
            video.muted = true;
            volumeSlider.value = 0;
            setIcon(muteBtn, volumeMuteIcon);
        }
    });

    speedSelect.addEventListener("change", function () {
        video.playbackRate = speedSelect.value;
    });

    fullscreenBtn.addEventListener("click", function () {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            container.requestFullscreen();
        }
    });

    document.addEventListener("fullscreenchange", function () {
        if (document.fullscreenElement) {
            setIcon(fullscreenBtn, exitFullscreenIcon);
        } else {
            setIcon(fullscreenBtn, fullscreenIcon);
        }
    });
}
