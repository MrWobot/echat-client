import exposeBinding from '../../mvvm/exposeBinding';
import PictureOptionsViewModel from './PictureOptionsViewModel';
import MultimediaError from '../../errors/MultimediaError';
import eventEnable from '../../core/eventEnable';
import NotImplementedError from '../../errors/NotImplementedError';
export default class PictureViewModel{
	constructor({userMultimediaItem, api, remove}){
		eventEnable(this);
		this._api = api;
		this._remove = remove;
		this._userMultimediaItem = userMultimediaItem;
		this.expandOptions = this.expandOptions.bind(this);
		this.delete = this.delete.bind(this);
		this.dispose = this.dispose.bind(this);
		userMultimediaItem.addEventListener('dispose', this.dispose);
	}
	get multimediaTokenObject(){
		return this._userMultimediaItem.multimediaTokenObject;
	}
	get hash(){
		return this._userMultimediaItem.hash;
	}
	get userMultimediaItem(){
		return this._userMultimediaItem;
	}
	expandOptions(){
		throw new NotImplementedError();
	}
	delete(){
		throw new NotImplementedError();
	}
	dispose(){
		this._userMultimediaItem.removeEventListener('dispose', this.dispose);
		this._userMultimediaItem.dispose();
		this.dispatchEvent({type:'dispose'});
	}
}