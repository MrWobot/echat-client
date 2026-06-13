import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import ConversationViewModelWithDemuxAndMessageHandling from './ConversationViewModelWithDemuxAndMessageHandling';
import EChatUserAPI from '../../api/EChatUserAPI';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import ConversationType from '../../enums/ConversationType';
import ActiveConversationsCleanupManager from '../../echat/ActiveConversationsCleanupManager';
import WallPostViewModel from './WallPostViewModel';
export default class CommentsViewModel extends ConversationViewModelWithDemuxAndMessageHandling{
	constructor({conversationId, getCommentsConversation, gotContextInfo}){
		super({
			conversationType:ConversationType.Comments, 
			api:EChatUserAPI.instance, 
			apiLoadMessages:EChatUserAPI.instance.loadMessagesHistory,
			canBeGrouped:()=>false
		});
		this._gotContextInfo = gotContextInfo;
		this._send = this._send.bind(this);
		this._uploadMessagePicture = this._uploadMessagePicture.bind(this);
		this._uploadMessageVideo = this._uploadMessageVideo.bind(this);
		this._api = EChatUserAPI.instance;
		if(!conversationId){
			getCommentsConversation()
				.then((res)=>{
					ActiveConversationsCleanupManager.instance.add(res.conversationId);
					this._gotConversation(res);
				})
				.catch(console.error);
		}
		else{
			ActiveConversationsCleanupManager.instance.add(conversationId);
			this._gotConversation({conversationId, successful:true});
		}
		//this.shown();
	}
	get conversationId(){
		return this._conversationId;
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
			conversationType:this._conversationType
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
		ActiveConversationsCleanupManager.instance.cleanup(this._conversationId);
	}
}