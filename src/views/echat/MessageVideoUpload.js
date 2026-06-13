import Video from '../multimedia/Video';
export default class MessageVideoUpload extends Video{
	constructor({model, editable, isMe}){
		super({model:model.userMultimediaItem, editModel:model, editable, isMe});
		this.element.classList.add('message-video');
	}
}