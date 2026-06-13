import Picture from '../multimedia/Picture';
export default class UserProfilePicture extends Picture{
	constructor({model}){
		super({model:model.userMultimediaItem, editModel:model});
		this.element.classList.add('user-profile-picture');
	}
}