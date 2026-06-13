import UploadMultimediaItemDialogBase from './UploadMultimediaItemDialogBase';
import i from '../../ui_core/i';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import VideoPlayer from '../../components/VideoPlayer';
import './UploadVideoDialog.scss';
let instance;
export default class UploadVideoDialog extends UploadMultimediaItemDialogBase{
	static initialize({model}){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new UploadVideoDialog({model});
	}
	constructor({model}){
		super({model, className:'upload-video-dialog', title:'Upload Video'});
		const disposes = this._disposes;
		this.dispose = this.dispose.bind(this);
		this._videoChanged = this._videoChanged.bind(this);
		this._visibleChanged2 = this._visibleChanged2.bind(this);
		this._videoPlayer = new VideoPlayer({toggleMaximizeButton:false});
		this._videoPlayerElement = this._videoPlayer.element;
		this._innerElement.insertBefore(this._videoPlayerElement, this._innerElement.childNodes[0]);
		PropertyBindingFactory.standard(this, model, 'video', this._videoChanged);
		PropertyBindingFactory.standard(this, model, 'visible', this._visibleChanged2);
		document.body.appendChild(this._element);
	}
	dispose(){
		super.dispose();
	}
	_videoChanged(value){
		_addElseRemoveClass(value, 'has-video', this._element);
		this._videoPlayer.load(value);
	}
	_visibleChanged2(value){
		if(!value)
			this._videoPlayer.stop();
	}
}