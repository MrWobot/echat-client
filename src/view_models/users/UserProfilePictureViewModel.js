import MultimediaError from '../../errors/MultimediaError';
import PictureOptionsViewModel from '../multimedia/PictureOptionsViewModel';
import PictureViewModel from '../multimedia/PictureViewModel';
export default class UserProfilePictureViewModel extends PictureViewModel{
	constructor({userMultimediaItem, api, remove}){
		super({userMultimediaItem, api, remove});
		this.expandOptions = this.expandOptions.bind(this);
		this.delete = this.delete.bind(this);
	}
	expandOptions(){
		PictureOptionsViewModel.instance.show({userMultimediaItem:this._userMultimediaItem, updateMetadata:this._api.updateProfilePictureMetadata});
	}
	delete(){
		const remove = this._remove;
		const handleError = (err)=>{
			console.error(err);
		};
		this._api.deleteProfilePicture({multimediaToken:this._userMultimediaItem.multimediaToken})
		.then(({failedReason})=>{
			if(failedReason){
				handleError(new MultimediaError(failedReason));
				return;
			}
			remove(this);
		}).catch(handleError);
	}
}