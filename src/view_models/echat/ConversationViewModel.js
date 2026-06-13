import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import eventEnable from '../../core/eventEnable';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MessageGroupViewModel from './MessageGroupViewModel';
import MessageViewModel from './MessageViewModel';
import HashSource from '../../core/HashSource';
import IgnoresManager from '../../ignores/IgnoresManager';
import MentionViewModel from './MentionViewModel';
import buildMessageLoading from './buildMessageLoading';
import buildMessageGroupHandling from './buildMessageGroupHandling';
import buildConversationInput from './buildConversationInput';
import buildReplyingTo from './buildReplyingTo';
import MessageMenuViewModel from './MessageMenuViewModel';
import MessageEditorViewModel from './MessageEditorViewModel';
import EmoticonsMenuViewModel from '../emoticons/EmoticonsMenuViewModel';
import EmoticonsMenuShowing from '../../emoticons/EmoticonsMenuShowing';
import CurrentUserId from '../../authentication/CurrentUserId';
import ConstantsClientOnly from '../../constants/ClientOnly';
import ConstantsGenerated from '../../constants/Generated';
import Dialogs from '../../dialogs/Dialogs';
import DialogType from '../../enums/DialogType';
import MultimediaItemStatus from '../../multimedia/MultimediaItemStatus';
import _canBeGroupedConversationDefault from './_canBeGroupedConversationDefault';
export default class ConversationViewModel{
	constructor({api, apiLoadMessages, conversationType, canBeGrouped, createMessageGroupViewModel,
		hasIgnore}){
		if(!createMessageGroupViewModel)
			createMessageGroupViewModel= (p)=>new MessageGroupViewModel(p);
		if(!conversationType) throw new Error('conversationType');
		this._conversationType = conversationType;
		eventEnable(this);
		this._api = api;
		this._hasIgnore = hasIgnore;
		const disposes = (this._disposes = []);
		this.send = this.send.bind(this);
		this.dispose = this.dispose.bind(this);
		this._hoveringMessageChanged = this._hoveringMessageChanged.bind(this);
		this._handleClickReply = this._handleClickReply.bind(this);
		this._toggleReaction = this._toggleReaction.bind(this);
		this._setConversationId = this._setConversationId.bind(this);
		buildMessageGroupHandling({
			self:this, 
			createMessageGroupViewModel:(params)=>createMessageGroupViewModel(params), 
			createMessageViewModel:(params)=>{
				params.toggleReaction = this._toggleReaction;
				const {userMultimediaItems} = params;
				const replyMessage = params.message.replyMessage;
				if(replyMessage){
					params.message.replyMessage = new MessageViewModel({
						conversation:params.conversation,
						message:replyMessage,
						onClick:this._handleClickReply
					});
				}
				if(userMultimediaItems){
					params.message.userMultimediaItems = userMultimediaItems;
				}
				return new MessageViewModel(params);
			},
			maxNMessages:ConstantsClientOnly.MAX_N_LOADED_MESSAGES,
			hoveringChanged:this._hoveringMessageChanged
		});
		buildMessageLoading({
			self:this, 
			nEntriesPerLoad:ConstantsClientOnly.N_MESSAGES_PER_LOAD,
			apiLoadMessages
		});
		buildConversationInput({
			self:this
		});
		buildReplyingTo({self:this});
		this._canBeGrouped = canBeGrouped?canBeGrouped:_canBeGroupedConversationDefault;
		this.editMessage = this.editMessage.bind(this);
		this.reactToMessage = this.reactToMessage.bind(this);
		this.deleteMessage = this.deleteMessage.bind(this);
		this.uploadPicture = this.uploadPicture.bind(this);
		this.uploadVideo = this.uploadVideo.bind(this);
		this.shown = this.shown.bind(this);
		this._handleDeletedMessages = this._handleDeletedMessages.bind(this);
		this._handleModifiedMessage = this._handleModifiedMessage.bind(this);
		this._handleReactToMessage = this._handleReactToMessage.bind(this);
		this._handleUnreactToMessage = this._handleUnreactToMessage.bind(this);
		this._setLoadedSuccessfully = this._setLoadedSuccessfully.bind(this);
		exposeMethod(this, 'send', this.send);
		disposes.push(IgnoresManager.instance
			.addEventListener('ignoredChanged', this._handleIgnoredChanged)
		);
		this._loadingHandles = new Handles({onChange:()=>this.bindingsHandler.changed('loading', this.loading)});
		this._loadingHandleInitialize = this._loadingHandles.take();
		exposeBinding(this, 'loading', ()=>this.loading);
		exposeBinding(this, 'loadedSuccessfully', ()=>this.loadedSuccessfully);
		this._loadedSuccessfully = false;
	}
	get hasIgnore(){
		return this._hasIgnore;
	}
	get conversationId(){
		return this._conversationId;
	}
	get conversationType(){
		return this._conversationType;
	}
	shown(){
		this.dispatchEvent({type:'shown'});
	}
	get loading(){
		return this._loadingHandles.taken;
	}
	get loadedSuccessfully(){
		return this._loadedSuccessfully;
	}
	_setLoadedSuccessfully(value){
		if(this._loadedSuccessfully === value)return;
		this._loadedSuccessfully = value;
		this.bindingsHandler.changed('loadedSuccessfully', value);
	}
	_setConversationId(value){
		this._conversationId = value;
		this._loadingHandleInitialize.dispose();
		if(value){
			this._setLoadedSuccessfully(true);
		}
	}
	get messageEditor(){
		if(!this._messageEditor)
			this._messageEditor = new MessageEditorViewModel({
				conversationId:this._conversationId,
				conversationType:this._conversationType,
				api:this._api
		});
		return this._messageEditor;
	}
	editMessage(params){
		params = {...params, type:'editMessage'};
		this.dispatchEvent(params);
	}
	reactToMessage({model}){
		EmoticonsMenuViewModel.show({showing:EmoticonsMenuShowing.Emoticons, callbackPickedEmoticon:(emoticon)=>{
			EmoticonsMenuViewModel.hide();
			const {code, multimediaToken}=emoticon;
			this._api.reactToMessage({
				conversationId:this._conversationId,
				conversationType:this._conversationType,
				messageReaction:{
					code,
					messageId:model.id,
					multimediaToken
				}
			}).catch(console.error);
		}});
	}
	deleteMessage(params){
		this._api.deleteMessages({
			conversationId:this._conversationId,
			conversationType:this._conversationType,
			messageIds:[params.model.id]
		}).catch(console.error);
	}
	send(takeClientMessageAndClear){
		if(!this._conversationId)return;
		const {uploadMessageMultimedias} = this;
		const hasMultimedia = uploadMessageMultimedias&&uploadMessageMultimedias.length>0;
		if(hasMultimedia)
		{
			if(!this._checkNotStillUploadingMultimedia())
				return;
		}			
		let message = takeClientMessageAndClear();	
		if((!message||!message.content)&&!hasMultimedia)
			return;
		if(!message)
			message = {};
		console.log('MESSAGE SETTING ON IS: ');
		console.log(message);
		message.userMultimediaItems = this.uploadMessageMultimedias?.map(u=>u.userMultimediaItem);
		message.replyTo = this._replyToMessageId;
		this._clearUploadMessageMultimedias();
		this._replyToMessageId=null;
		this.clearReplyTo();
		return this._send(message);
	}
	dispose(){
		this._disposes.forEach(d=>{try{d();}catch(err){console.error(err);}});
		this._disposeMessageGroupHandling();
		this.bindingsHandler.dispose();
	}
	_hoveringMessageChanged(params){
		if(this._messageEditor){
			if(this._messageEditor.model===params.model){
				params.isHovering = false;
			}
		}
		params.handler = this;
		MessageMenuViewModel.instance.hoveringMessageChanged(params);
	}
	_handleDeletedMessages({ids}){
		this._deleteMessages(ids);
	}
	_handleModifiedMessage({message}){
		this._modifiedMessage(message);
	}
	_handleReactToMessage({messageReaction}){
		const {messageId}=messageReaction;
		const message = this._getMessageLocal(messageId);
		message?.reactions.add(messageReaction);
		//TODO way of caching for a short time incase loading just as this comes in and already come from server
	}
	_handleUnreactToMessage({messageReaction}){
		const {messageId}=messageReaction;
		const message = this._getMessageLocal(messageId);
		message._reactions?.remove(messageReaction);
	}
	_toggleReaction(params){
		const {code, multimediaToken, messageId, includesMe} = params;
		const messageReaction = {
				code, multimediaToken,userId:CurrentUserId.get(), messageId};
		const req = {
			conversationId:this._conversationId,
			conversationType:this._conversationType,
			messageReaction
		};
		if(includesMe){
			this._api.unreactToMessage(req).catch(console.error); 
				return;
		}
		this._api.reactToMessage(req).catch(console.error);; 
	}
	_handleClickReply(messageId){
		this.goToMessage(messageId).then(message=>message?.goTo()).catch(console.error);
	}
}