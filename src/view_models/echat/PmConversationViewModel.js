import exposeBinding from '../../mvvm/exposeBinding';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import ConversationViewModelWithDemux from './ConversationViewModelWithDemux';
import EChatUserAPI from '../../api/EChatUserAPI';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import ConversationDemux from '../../conversations/ConversationDemux';
import ConversationType from '../../enums/ConversationType';
import CurrentUserId from '../../authentication/CurrentUserId';
const DELAY_SET_SEEN = 1000;
export default class PmConversationViewModel extends ConversationViewModelWithDemux{
	constructor({otherUserId, gotConversationId, gotContextInfo, getConversationSnapshot}){
		super({
			conversationType:ConversationType.Pm, 
			api:EChatUserAPI.instance, apiLoadMessages:EChatUserAPI.instance.loadMessagesHistory
		});
		this._gotContextInfo = gotContextInfo;
		this._getConversationSnapshot = getConversationSnapshot;
		this._disposed = false;
		this._send = this._send.bind(this);
		this.clickedDescription = this.clickedDescription.bind(this);
		this._uploadMessagePicture = this._uploadMessagePicture.bind(this);
		this._uploadMessageVideo = this._uploadMessageVideo.bind(this);
		this._doSetSeenIfAbleAndNecessary = this._doSetSeenIfAbleAndNecessary.bind(this);
		this.wasActiveWhenUserClickedPage = this.wasActiveWhenUserClickedPage.bind(this);
		this._otherUserId = otherUserId;
		this._gotConversationId = gotConversationId;
		this._api = EChatUserAPI.instance;
		this._api.getPmConversation({otherUserId})
			.then(this._gotConversation).catch(console.error);
		this._userProfileSummary = UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(otherUserId);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		const doSetSeenIfAbleAndNecessaryWithoutWasActive = ()=>this._doSetSeenIfAbleAndNecessary(false);
		this._disposes.push(this.addEventListener('loaded', doSetSeenIfAbleAndNecessaryWithoutWasActive));
		PropertyBindingFactory.standard(this, this, 'isAtEnd', doSetSeenIfAbleAndNecessaryWithoutWasActive);
		PropertyBindingFactory.standard(this, this, 'loadedToEnd', doSetSeenIfAbleAndNecessaryWithoutWasActive);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible === value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	set isActive(value){
		this._isActive = value;
		if(value){
			this._doSetSeenIfAbleAndNecessary();
		}
	}
	get isActive(){
		return this._isActive;
	}
	get otherUserId(){
		return this._otherUserId;
	}
	get conversationId(){
		return this._conversationId;
	}
	get userProfileSummary(){
		return this._userProfileSummary;
	}
	get canSeeNewMessageFromOtherUser(){
		return this.isActive&&this.loadedToEnd&&this.loaded&&this.isAtEnd&&!this.newMessageFurtherDown
	}
	clickedDescription(position){
		UserPopupMenuViewModel.show(this._userProfileSummary, position);
	}
	_send(clientMessage){
		this._api.sendMessage({
			...clientMessage,
			conversationId:this._conversationId,
			conversationType:this._conversationType
		});
	}
	_uploadMessagePicture(params){
		if(!this._conversationId) throw new Error('No conversationId');
		return this._api.uploadMessagePicture({
			...params, 
			conversationId:this._conversationId,
			conversationType:this._conversationType,
		});
	}
	_uploadMessageVideo(params){
		if(!this._conversationId) throw new Error('No conversationId');
		return this._api.uploadMessageVideo({
			...params, 
			conversationId:this._conversationId,
			conversationType:this._conversationType,
		});
	}
	_doSetSeenIfAbleAndNecessary(wasActive){
		this._getDo = ()=>(wasActive||this.isActive)&&this.loadedToEnd&&this.loaded&&this.isAtEnd&&!this.newMessageFurtherDown;
		if(!this._getDo()){
			if(this._cancelPendingSetSeen)
				this._cancelPendingSetSeen();
			return;
		}
		if(this._cancelPendingSetSeen)return;
		let cancelled = false;
		this._cancelPendingSetSeen = ()=>cancelled = true;
		setTimeout(()=>{
			this._cancelPendingSetSeen = null;
			if(cancelled || !this._getDo())return;
			if(isNullOrUndefined(this._messageGroups)||this._messageGroups.length<1)return;
			const latestMessageGroup = this._messageGroups[this._messageGroups.length-1];
			const latestMessage = latestMessageGroup.messages[latestMessageGroup.messages.length-1];
			if(latestMessage.userId===CurrentUserId.get())return;
			const {conversationId}=this;
			const conversationSnapshot = this._getConversationSnapshot(conversationId);
			if(conversationSnapshot&&conversationSnapshot.seen)return;
			this._api.setSeenMessage({conversationId, messageId:latestMessage.id});
			conversationSnapshot?.setSeenOnMessage(latestMessage.id, true);
		}, DELAY_SET_SEEN);
	}
	wasActiveWhenUserClickedPage(){
		this._doSetSeenIfAbleAndNecessary(true);
	}
	dispose(){
		this.myBindings?.dispose();
		this._conversationDemuxHandle?.dispose();
		this._disposed = true;
		super.dispose();
	}
}