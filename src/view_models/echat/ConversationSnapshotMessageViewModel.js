import MessageViewModel from './MessageViewModel';
import CurrentUserId from '../../authentication/CurrentUserId';
export default class ConversationSnapshotMessageViewModel extends MessageViewModel{
	constructor(params){
		super(params);
		const {message}=params;
		const {userId, userIdsInConversation, seen, conversationId}=message;
		this._conversationId = conversationId;
		this._seen = seen;
		const myUserId = CurrentUserId.get();
		this._otherUserId = userIdsInConversation.filter(u=>u!==myUserId)[0];
	}
	get seen(){
		return this._seen;
	}
	set seen(value){
		this._seen = value;
	}
	get conversationId(){
		return this._conversationId;
	}
	get otherUserId(){
		return this._otherUserId;
	}
}