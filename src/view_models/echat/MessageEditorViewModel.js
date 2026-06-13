import buildConversationInput from './buildConversationInput';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import eventEnable from '../../core/eventEnable';
import exposeBinding from '../../mvvm/exposeBinding';
import Handles from '../../core/Handles';
import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import UploadMessagePictureViewModel from './UploadMessagePictureViewModel';
export default class MessageEditorViewModel{
	constructor({conversationId, conversationType, api}){
		enableAcceptBindings(this);
		this._conversationId = conversationId;
		if(!conversationType) throw new Error('conversationType');
		this._conversationType = conversationType;
		this._api = api;
		eventEnable(this);
		this.send = this.send.bind(this);
		this.edit = this.edit.bind(this);
		this.hide = this.hide.bind(this);
		this._hide = this._hide.bind(this);
		this.pressedEscape = this.pressedEscape.bind(this);
		this._uploadMessagePicture = api.uploadMessagePicture;
		this._uploadMessageVideo = api.uploadMessageVideo;
		buildConversationInput({
			self:this,
			hideEmoticonsMenuOnSelect:true
		});
		this._busyHandles = new Handles({onChange:(busy)=>this.bindingsHandler.changed('busy', busy)});
		exposeBinding(this, 'busy', ()=>this.busy);
	}
	get model(){
		return this._currentEdit?.model;
	}
	get busy(){
		return this._busyHandles.taken;
	}
	send(takeClientMessageAndClear){
		const params = takeClientMessageAndClear();
		const {model} = this._currentEdit;
		const {uploadMessageMultimedias} = this;
		const hasMultimedia = uploadMessageMultimedias&&uploadMessageMultimedias.length>0;
		if(hasMultimedia)
		{
			if(!this._checkNotStillUploadingMultimedia())
				return;
		}
		const userMultimediaItems = uploadMessageMultimedias?.map(u=>u.userMultimediaItem);
		const message = {...params, userMultimediaItems, id:model.id};
		console.log(message);
		const handle = this._busyHandles.take();
		try{
			if(isNullOrUndefined(message.content)&&(isNullOrUndefined(userMultimediaItems)||userMultimediaItems.length<1))
			{
				this._api.deleteMessages({messageIds:[model.id]}).then(()=>{
					handle.dispose();
					this._hide();
				}).catch(err=>{
					console.error(err);
					handle.dispose();
				});
				return;
			}
			this._api.modifyMessage({
				conversationId:this._conversationId, 
				conversationType:this._conversationType,
				message
			})
			.then(()=>{
				handle.dispose();
				this._hide();
				model.updateContent(params);
				model.updateUserMultimediaItems(userMultimediaItems);
			})
			.catch(err=>{
				console.error(err);
				handle.dispose();
			});
		}
		catch(err){
			console.error(err);
			handle.dispose();
		}
	}
	edit({view, model}){
		if(this._currentEdit)
			this._currentEdit.model.updateContent(this._currentEdit.model);
		this._currentEdit = {model, view};
		this._clearUploadMessageMultimedias();
		const {userMultimediaItems} = model;
		if(!isNullOrUndefined(userMultimediaItems)){
			userMultimediaItems.forEach(userMultimediaItem=>
				this._addUploadMessageMultimedia(
					new UploadMessagePictureViewModel({
						userMultimediaItem, 
						api:this._api, 
						remove:this._removeUploadMessageMultimedia
					}
			)));
		}
		this.dispatchEvent({type:'newEdit', view, model});
	}
	pressedEscape(){
		this.hide();
	}
	hide(){
		if(this._currentEdit)
			this._currentEdit.model.updateContent(this._currentEdit.model);
		this._hide();
	}
	_hide(){
		this.dispatchEvent({type:'hide'});
		this._currentEdit = null;
	}
}