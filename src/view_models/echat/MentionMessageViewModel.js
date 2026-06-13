import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MessageViewModel from './MessageViewModel';
export default class MentionMessageViewModel extends MessageViewModel{
	constructor(params){
		const {message, onClick} = params;
		super({
			message:{
				id:message.messageId,
				content:message.contentSnapshot, 
				sentAt:message.atTime, 
				userId:message.userIdMentioning, 
				version:2
			}
		});
		this._seen = message.seen;
		this.update = this.update.bind(this);
		this.onClick = ()=>onClick(this);
		const {conversationId, messageId}=message;
		this._conversationId = conversationId;
		this._messageId = messageId;
		exposeBinding(this, 'seen', ()=>this.seen);
	}
	get conversationId(){
		return this._conversationId;
	}
	get messageId(){
		return this._messageId;
	}
	get seen(){
		return this._seen;
	}
	set seen(value){
		if(this._seen===value)return;
		this._seen = value;
		this.bindingsHandler.changed('seen', value);
	}
	update({contentSnapshot, version}){
		super.update({content:contentSnapshot, version:this.version});
	}
}