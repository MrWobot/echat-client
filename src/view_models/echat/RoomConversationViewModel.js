import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import ConversationViewModel from './ConversationViewModel';
import ConversationType from '../../enums/ConversationType';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
export default class RoomConversationViewModel extends ConversationViewModel{
	constructor({api}){
		super({
			conversationType:ConversationType.PublicChatroom,
			api, 
			apiLoadMessages:api.loadMessagesHistory,
			hasIgnore:true
		});
		this._api = api;
		this._handleEnteredRoom = this._handleEnteredRoom.bind(this);
		this.isBanned = this.isBanned.bind(this);
		this.getAdministrator= this.getAdministrator.bind(this);
		this.ban = this.ban.bind(this);
		this.unban = this.unban.bind(this);
		this._send = this._send.bind(this);
		const disposes = this._disposes;
		[
			api.addEventListener('enteredRoom', this._handleEnteredRoom),
			api.addEventListener('message', this._handleIncomingMessage),
			
			api.addEventListener('deletedMessages', this._handleDeletedMessages),
			api.addEventListener('modifiedMessage', this._handleModifiedMessage),
			api.addEventListener('reactToMessage', this._handleReactToMessage),
			api.addEventListener('unreactToMessage', this._handleUnreactToMessage)
		]
		.forEach(d=>disposes.push(d));
		this._uploadMessagePicture = api.uploadMessagePicture;
		this._uploadMessageVideo = api.uploadMessageVideo;
	}
	isBanned(userId){
		return this._bannedUsers?.indexOf(userId)>=0?true:false;
	}
	getAdministrator(userId){
		return this._administrators?.find(a=>a.userId === userId);
	}
	ban(userId){
		this._api.banUser({userId}).catch(console.error);
	}
	unban(userId){
		this._api.unbanUser({userId}).catch(console.error);
	}
	timeout({userId, duration}){
		this._api.timeoutUser({userId, duration}).catch(console.error);
	}
	showUserInfo({userProfileSummary, position}){
		UserPopupMenuViewModel.show(userProfileSummary, position, this);
	}
	_send(chatRoomMessage){
		this._api.sendMessage({chatRoomMessage});
	}
	_handleEnteredRoom(params){
		const {info, messages, reactions, userMultimediaItems}=params;
		const {conversationId, bannedUsers, administrators}=info;
		this._bannedUsers = bannedUsers;
		this._administrators = administrators;
		this._setConversationId(conversationId);
		this._loadedToEnd = true;
		this._handleMessages({entries:messages, reactions, userMultimediaItems, scrollToEnd:true});
	}
}