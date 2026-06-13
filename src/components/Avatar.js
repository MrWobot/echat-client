import E from '../ui_core/E';
import _loadMultimediaImage from '../views/_loadMultimediaImage';
import isNullOrUndefined from '../core/isNullOrUndefined';
export default class Avatar{
	constructor({userProfileSummary, multimediaSubType}){
		this._multimediaSubType = multimediaSubType;
		this._doDisposeCurrentLoad = this._doDisposeCurrentLoad.bind(this);
		const element = (this._element = E.div('avatar'));
		this._img = E.img();
		element.appendChild(this._img);
	}
	set userProfileSummary(value){
		this._userProfileSummary = value;
		if(this._releaseCurrentUserProfileSummary){
			this._releaseCurrentUserProfileSummary();
		}
		this._doDisposeCurrentLoad();
		this._img.src = null;
		this._img.classList.remove('visible');
		if(isNullOrUndefined(value)){
			this._releaseCurrentUserProfileSummary= null;
			this._disposeCurrentLoad = null;
			return;
		}
		const uponLoad = ()=>{
			const {mainPicture}=value;
			if(!isNullOrUndefined(mainPicture)){
			this._doDisposeCurrentLoad();
				this._disposeCurrentLoad = _loadMultimediaImage(this._img, mainPicture, this._multimediaSubType);
			}
		};
		if(value.addEventListener){
			this._releaseCurrentUserProfileSummary = value.addEventListener('loaded', uponLoad);
		}
		uponLoad();
	}
	get element(){
		return this._element;
	}
	dispose(){
		if(this._releaseCurrentUserProfileSummary){
			this._releaseCurrentUserProfileSummary();
		}
		this._doDisposeCurrentLoad();
	}
	_doDisposeCurrentLoad(){
		if(this._disposeCurrentLoad){
			this._disposeCurrentLoad();
		}
	}
}