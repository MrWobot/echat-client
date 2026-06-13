import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import ConversationViewModelWithDemuxAndMessageHandling from './ConversationViewModelWithDemuxAndMessageHandling';
import EChatUserAPI from '../../api/EChatUserAPI';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import ConversationType from '../../enums/ConversationType';
import ActiveConversationsCleanupManager from '../../echat/ActiveConversationsCleanupManager';
import WallPostViewModel from './WallPostViewModel';
export default class WallConversationViewModel extends ConversationViewModelWithDemuxAndMessageHandling{
	constructor({userId, gotConversationId, gotContextInfo}){
		super({
			conversationType:ConversationType.Wall, 
			api:EChatUserAPI.instance, 
			apiLoadMessages:EChatUserAPI.instance.loadMessagesHistory,
			canBeGrouped:()=>false, 
			createMessageGroupViewModel:(p)=>{
				if(!this.conversationId) 
					throw new Error('has no conversationId yet');
				return new WallPostViewModel({...p, wallConversationId:this.conversationId, 
					reactToMessage:this.reactToMessage});
			}
		});
		this._userId = userId;
		this._gotConversationId = (res)=>{
			gotConversationId(res);
			ActiveConversationsCleanupManager.instance.add(res.conversationId);
		};
		this._gotContextInfo = gotContextInfo;
		this._disposed = false;
		this._send = this._send.bind(this);
		this._uploadMessagePicture = this._uploadMessagePicture.bind(this);
		this._uploadMessageVideo = this._uploadMessageVideo.bind(this);
		this._api = EChatUserAPI.instance;
		this._api.getWallConversation({userId})
			.then(this._gotConversation).catch(console.error);
		this._userProfileSummary = UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(userId);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		
		window.testit = this.dispose;
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible === value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
		if(value){
			this.shown();
		}
	}
	get conversationId(){
		return this._conversationId;
	}
	get userProfileSummary(){
		return this._userProfileSummary;
	}
	_send(clientMessage){
		
		this._api.sendMessage({
			...clientMessage,
			conversationId:this._conversationId,
			conversationType:this._conversationType});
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
			conversationType:this._conversationType
		});
	}
	dispose(){
		super.dispose();
		this._disposed = true;
		ActiveConversationsCleanupManager.instance.cleanup(this._conversationId);
	}
}