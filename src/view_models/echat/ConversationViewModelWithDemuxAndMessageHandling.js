import ConversationViewModel from './ConversationViewModel';
import ConversationViewModelWithDemux from './ConversationViewModelWithDemux';
export default class ConversationViewModelWithDemuxAndMessageHandling extends ConversationViewModelWithDemux{
	constructor(params){
		super(params);
		this._gotConversation = this._gotConversation.bind(this);
	}
	_gotConversation(params){
		super._gotConversation(params);
		if(this._disposed)return;
		this._disposes.push(this._conversationDemuxHandle.addEventListener('message',
			this._handleIncomingMessage));
	}
	dispose(){
		super.dispose();
	}
}