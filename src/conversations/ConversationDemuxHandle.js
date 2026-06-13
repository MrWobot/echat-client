import eventEnable from '../core/eventEnable';
export default class ConversationDemuxHandle{
	constructor({conversationId, dispose}){
		eventEnable(this);
		this._conversationId = conversationId;
		this._dispose = dispose;
		this.dispose = this.dispose.bind(this);
	}
	get conversationId(){
		return this._conversationId;
	}
	dispose(){
		this._dispose(this);
	}
}