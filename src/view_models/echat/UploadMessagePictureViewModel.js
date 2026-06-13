import MultimediaError from '../../errors/MultimediaError';
import PictureOptionsViewModel from '../multimedia/PictureOptionsViewModel';
import PictureViewModel from '../multimedia/PictureViewModel';
export default class UploadMessagePictureViewModel extends PictureViewModel{
	constructor({userMultimediaItem, api, remove}){
		super({userMultimediaItem, api, remove});
		this.expandOptions = this.expandOptions.bind(this);
		this.delete = this.delete.bind(this);
	}
	expandOptions(){
		PictureOptionsViewModel.instance.show({userMultimediaItem:this._userMultimediaItem, updateMetadata:this._api.updateProfilePictureMetadata});
	}
	delete(){
		this._remove(this);
		this._api.deletePendingUserMultimedia({multimediaToken:this._userMultimediaItem.multimediaToken}).catch(console.error);
	}
}