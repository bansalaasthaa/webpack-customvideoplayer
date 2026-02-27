import './sass/player.scss';
import { initVideoPlayer } from './player.js';

document.addEventListener('DOMContentLoaded', () => {
    initVideoPlayer({
        videoElement: "#video",
        container: "#video-wrapper",
        controls: {
            volume: true,
            fullscreen: true,
            playbackSpeed: true
        },
        defaults: {
            volume: 0.8,
            speed: 1
        }
    });
});
