import i from '../../ui_core/i';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import Button from '../../tippler_ui/Button';
import VideoPlayer from '../../components/VideoPlayer';
import './InjectableVideoPlayer.scss';
export default class InjectableVideoPlayer{
	constructor({model}){
		this._model = model;
		const disposes = (this._disposes = []);
		this.dispose = this.dispose.bind(this);
		this._handlePlay = this._handlePlay.bind(this);
		this._videoPlayer = new VideoPlayer({toggleMaximizeButton:true});
		this._element = this._videoPlayer.element;
		this._element.classList.add('injectable-video-player');
		model.addEventListener('play', this._handlePlay);
	}
	get element(){
		return this._videoPlayer.element;
	}
	dispose(){
		this._videoPlayer.dispose();
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
	_handlePlay({multimediaTokenObject, view}){
		const currentView = this._currentView;
		if(currentView){
			const currentViewElement = currentView.element;
			currentViewElement.classList.remove('has-injected-player');
			currentViewElement.removeChild(this._element);
		}
		this._currentView = view;
		const viewElement = view.element;
		viewElement.classList.add('has-injected-player');
		viewElement.appendChild(this._element);
		this._videoPlayer.play(multimediaTokenObject.getUrl());
	}
}