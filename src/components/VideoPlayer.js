import i from '../ui_core/i';
import E from '../ui_core/E';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import isNullOrUndefined from '../core/isNullOrUndefined';
import Slider from './Slider';
import Urls from '../urls/Urls';
import TemporalCallback from '../core/TemporalCallback';
import enableAcceptBindings from '../mvvm/enableAcceptBindings';
import exposeBinding from '../mvvm/exposeBinding';
import ProgressBar from '../tippler_ui/ProgressBar';
import ResizeWatcher from '../ui_core/ResizeWatcher';
import EfficientMoveCycle from '../ui_core/EfficientMoveCycle';
import _createImageHoverButton from '../ui_core/_createImageHoverButton';
import FrequencyLimitedCallback from '../core/FrequencyLimitedCallback';
import ClickedOffManager from '../ui_core/ClickedOffManager';
import ClickedOff from '../ui_core/ClickedOff';
import './VideoPlayer.scss';
export default class VideoPlayer {
	constructor(props){
		const {maximized, closeable,  toggleMaximizeButton, forceFillWidth}=props;
		const disposes = (this._disposes = []);
		this._forceFillWidth = forceFillWidth;
		this._maximized = maximized;
		this.load = this.load.bind(this);
		this.play = this.play.bind(this);
		this.stop = this.stop.bind(this);
		this.hide = this.hide.bind(this);
		this._clickedPlayStopButton = this._clickedPlayStopButton.bind(this);
		//this._updateFillWidthHeight = this._updateFillWidthHeight.bind(this);
		this._startedTouchForwardReverse = this._startedTouchForwardReverse.bind(this);
		this._moveTouchForwardReverse = this._moveTouchForwardReverse.bind(this);
		this._onVolumeSliderValueChanged = this._onVolumeSliderValueChanged.bind(this);
		this._setVolumeVisible = this._setVolumeVisible.bind(this);
		this._hideVolume = this._hideVolume.bind(this);
		this._mouseActive = this._mouseActive.bind(this);
		this._showUI = this._showUI.bind(this);
		this._hideUI = this._hideUI.bind(this);
		this._onVideoTimeUpdate = this._onVideoTimeUpdate.bind(this);
		this._handleClickButtonFullscreen = this._handleClickButtonFullscreen.bind(this);
		this._videoEnded = this._videoEnded.bind(this);
		this._setVideoTimeFromTouchForwardReverseDistance = this._setVideoTimeFromTouchForwardReverseDistance.bind(this);
		this._endTouchForwardReverse = this._endTouchForwardReverse.bind(this);
		this._clickedProgressBar = this._clickedProgressBar.bind(this);
		this._setCurrentTime = this._setCurrentTime.bind(this);
		this._updateMaximized = this._updateMaximized.bind(this);
		this._setHasVideo = this._setHasVideo.bind(this);
		this._showVolume = this._showVolume.bind(this);
		this._toggleVolume = this._toggleVolume.bind(this);
		this._setPlaying = this._setPlaying.bind(this);
		
		this._element = E.div('video-player');
		this._videoElement = E.video();
		this._volumeWrapperElement = E.div('volume-wrapper');
		const volumeWrapperInnerElement = E.div('volume-wrapper-inner');
		const videoWrapperElement = E.div('video-wrapper');
		const controlsElement = E.div('controls');
		this._element.appendChild(videoWrapperElement);
		videoWrapperElement.appendChild(this._videoElement);
		videoWrapperElement.appendChild(controlsElement);
		const buttonPlayPause = E.button('button-play-pause');
		this._imgPlayPause = E.img();
		buttonPlayPause.appendChild(this._imgPlayPause);
		videoWrapperElement.appendChild(buttonPlayPause);
		this._setPlaying(false);
		buttonPlayPause.addEventListener('click', this._clickedPlayStopButton);
		this._element.addEventListener('mousemove', this._mouseActive);
		this._element.addEventListener('dblclick', ()=>{			
			this._maximized = !this._maximized;
			this._updateMaximized();
		});
		
		if(closeable){
			const buttonClose = _createImageHoverButton(i('Close'), 
				i('CloseHover'), 'button-close', this.hide, disposes);
			this._element.appendChild(buttonClose);
		}
				
		this.__uiVisible = false;
		exposeBinding(this, '_uiVisible', ()=>this._uiVisible, (value)=>this._uiVisible = value);
		exposeBinding(this, '_proportion', ()=>this._proportion, (value)=>this._proportion = value);
		this._progressBar =  new ProgressBar({
			propertyNameProgressProportion:'_proportion', 
			propertyNameVisible:'_uiVisible', 
			delayHide:false, 
			model:this,
			clickEvent:true});
			this._progressBar.addEventListener('clicked', this._clickedProgressBar);
		this._temporalCallbackHideUI = new TemporalCallback({callback:this._hideUI, delay:2000});
		controlsElement.appendChild(this._progressBar.element);
		//this._resizeWatcher = new ResizeWatcher({element:this._element, onResized:this._updateFillWidthHeight});
		this._videoElement.addEventListener('timeupdate', this._onVideoTimeUpdate, false);
		this._videoElement.addEventListener('ended', this._videoEnded, false);
		this._efficientMoveCycleTouchForwardReverse = new EfficientMoveCycle({
			element:this._videoElement, stopPropagation:false, preventDefault:true,
			onStart:this._startedTouchForwardReverse, onMove:this._moveTouchForwardReverse, 
			onEnd:this._endTouchForwardReverse, friendlyXY:true});
		this._frequencyLimitedCallbackTouchForwardReverse = new FrequencyLimitedCallback({frequencyHz:4});
		this._updateMaximized();
		this._setHasVideo(false);
		const buttonVolume = _createImageHoverButton(i('Volume'), 
				i('VolumeHover'), 'button-volume', this._toggleVolume, disposes);
		controlsElement.appendChild(buttonVolume);
		if(toggleMaximizeButton){
			
			const buttonFullScreen = _createImageHoverButton(i('FullScreen'), 
				i('FullScreenHover'), 'button-fullscreen', this._handleClickButtonFullscreen, disposes);
			controlsElement.appendChild(buttonFullScreen);
		}
		this._volumeWrapperElement.appendChild(volumeWrapperInnerElement);
		videoWrapperElement.appendChild(this._volumeWrapperElement);
		this._volumeSlider = new Slider({ 
				min:0, max:1, initial:0, 
				onValueChanged:this._onVolumeSliderValueChanged, 
				isHorizontal:false
			});
		volumeWrapperInnerElement.appendChild(this._volumeSlider.element);
		this._clickedOffManager = new ClickedOffManager({
			element:this._volumeWrapperElement, 
			hide:this._hideVolume});
		
	}
	_toggleVolume(){
		if(this._volumeShowing)
			this._hideVolume();
		else 
			this._showVolume();
	}
	_showVolume(){
		this._clickedOffVolumeHandle&&this._clickedOffVolumeHandle.dispose();
		this._clickedOffVolumeHandle = this._clickedOffManager.register();
		this._setVolumeVisible(true);
	}
	_hideVolume(){
		this._clickedOffVolumeHandle&&this._clickedOffVolumeHandle.dispose();
		this._setVolumeVisible(false);
	}
	_setVolumeVisible(value){
		if(value)
			this._volumeWrapperElement.classList.add('visible');
		else 
			this._volumeWrapperElement.classList.remove('visible');
		this._volumeShowing= value;
	}
	_onVolumeSliderValueChanged(e){
		const proportionVolume = 1-e;
		this._videoElement.volume=proportionVolume;
	}
	_setHasVideo(value){
		if(value)
			this._element.classList.add('has-video');
		else 
			this._element.classList.remove('has-video');
	}
	_setPlaying(value){
		this._playing = value;
		if(value){
			this._element.classList.add('playing');
			this._element.classList.remove('not-playing');
		}
		else{
			this._element.classList.remove('playing');
			this._element.classList.add('not-playing');
		}
		this._imgPlayPause.src= value?i('Pause').src:i('Play').src;
	}
	_handleClickButtonFullscreen(){
		this._maximized = !this._maximized;
		this._updateMaximized();
	}
	_updateMaximized(){
		
		if(this._maximized)
			this._element.classList.add('maximized');
		else 
			this._element.classList.remove('maximized');
	}
	_setCurrentTime(value){
		this._videoElement.currentTime = String(value);
	}
	get element(){
		return this._element;
	}
	_clickedProgressBar(e){
		const {duration} = this._videoElement;
		if(duration === Infinity || isNaN(Number(duration)))
			return;
		this._setCurrentTime(e.proportion*duration);
	}
	_startedTouchForwardReverse(e){
		this._touchDownNotCancelledYet = true;
		this._hideUISuspended = true;
		this._startTouchPosition = [e.x, e.y];
		this._videoProportionAtStartOfTouch = this._videoElement.currentTime/ this._videoElement.duration;
	}
	_moveTouchForwardReverse(e){
		this._touchDownNotCancelledYet = false;
		const distanceX = e.x - this._startTouchPosition[0];
		this._frequencyLimitedCallbackTouchForwardReverse.trigger(()=>this._setVideoTimeFromTouchForwardReverseDistance(distanceX));
	}
	_setVideoTimeFromTouchForwardReverseDistance(distanceX){
		const dProportion = distanceX / this._videoElement.offsetWidth;
		let newProportion = (this._videoProportionAtStartOfTouch+dProportion);
		if(newProportion>1)newProportion = 1;
		else if(newProportion<0)newProportion = 0;
		const {duration} = this._videoElement;
		if(duration === Infinity || isNaN(Number(duration)))
			return;
		this._setCurrentTime(newProportion*duration);
	}
	_endTouchForwardReverse(e){
		this._hideUISuspended = false;
		if(this._touchDownNotCancelledYet){
			if(!this._volumeShowing)
				this._clickedPlayStopButton();
			ClickedOff.triggerClicked(e);
		}
		this._temporalCallbackHideUI.trigger();

	}
	_updateFillWidthHeight(){
		return;
		const videoAspectRatio = this._videoElement.videoWidth/this._videoElement.videoHeight;
		const elementAspectRatio = this._element.offsetWidth/this._element.offsetHeight;
		const fillHeight = (!this._forceFillWidth|this._maximized)&&videoAspectRatio<=elementAspectRatio;
		if(fillHeight)this._element.classList.add('fill-height');
		else this._element.classList.remove('fill-height');
	}
	get _uiVisible(){
		return this.__uiVisible;
	}
	set _uiVisible(value){
		if(this.__uiVisible===value)return;
		this.__uiVisible = value;
		this.bindingsHandler.changed('_uiVisible', this.__uiVisible);
		if(value)this._element.classList.add('ui-visible');
		else this._element.classList.remove('ui-visible');
	}
	get _proportion(){
		return this.__proportion;
	}
	set _proportion(value){
		if(this.__proportion===value)return;
		this.__proportion = value;
		this.bindingsHandler.changed('_proportion', this.__proportion);
	}
	_mouseActive(){
		this._showUI();
	}
	_showUI(){
		this._uiVisible = true;
		//setTimeout(this._updateFillWidthHeight, 0);
		this._temporalCallbackHideUI.trigger();
	}
	_hideUI(){
		if(this._hideUISuspended)return;
		this._uiVisible = false;
	}
	_clickedPlayStopButton(){
		if(!this._uiVisible)return;
		if(this._playing)
			this.stop();
		else this._play();
	}
	play(src){
		this._setHasVideo(src?true:false);
		this._videoElement.src = src;
		if(src)
			this._play();
	}
	load(src){
		this._setHasVideo(src?true:false);
		this._videoElement.src = src;
		this._setPlaying(false);
	}
	_play(){
		this._videoElement.play();
		this._setPlaying(true);
	}
	stop(){
		this._videoElement.pause();
		this._setPlaying(false);
	}
	hide(){
		this.stop();
	}
	_onVideoTimeUpdate(e){
		const video = this._videoElement;
		const proportion =  video.currentTime/ video.duration;
		this._proportion= proportion;
	}
    _videoEnded(e) {
		this.stop();
		this._setCurrentTime(0);
		this._setPlaying(false);
    }
}
