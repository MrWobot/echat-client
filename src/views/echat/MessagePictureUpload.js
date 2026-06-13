import Picture from '../multimedia/Picture';
export default class MessagePictureUpload extends Picture{
	constructor({model, editable, isMe}){
		super({model:model.userMultimediaItem, editModel:model, editable, isMe});
		this.element.classList.add('message-picture');
	}
}