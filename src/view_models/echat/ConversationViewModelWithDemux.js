import ConversationViewModel from './ConversationViewModel';
import ConversationDemux from '../../conversations/ConversationDemux';
export default class ConversationViewModelWithDemux extends ConversationViewModel{
	constructor(params){
		super(params);
		this._gotConversation = this._gotConversation.bind(this);
		this.dispose = this.dispose.bind(this);
	}
	get loaded(){
		return this._loaded;
	}
	_gotConversation(res){
		const {conversationId, successful}= res;
		if(conversationId<=0)throw new Error('Something went wrong. conversationId cannot be <= 0');
		this._setConversationId(conversationId);
		if(this._disposed)return;
		const loadingHandleMessages = this._loadingHandles.take();
		this._conversationDemuxHandle?.dispose();
		const demuxHandle = (this._conversationDemuxHandle = ConversationDemux.instance.register(conversationId));
		[
			demuxHandle,
			demuxHandle.addEventListener('deletedMessages', this._handleDeletedMessages),
			demuxHandle.addEventListener('modifiedMessage', this._handleModifiedMessage),
			demuxHandle.addEventListener('reactToMessage', this._handleReactToMessage),
			demuxHandle.addEventListener('unreactToMessage', this._handleUnreactToMessage),
		]
		.forEach(d=>this._disposes.push(d));
		this._gotConversationId&&this._gotConversationId(this);
		this.loadLatest()
			.catch(console.error)
			.then(()=>{
				loadingHandleMessages.dispose();
				this._loaded = true;
				this.dispatchEvent({type:'loaded'});
			});
	}
	dispose(){
		super.dispose();
		this._conversationDemuxHandle?.dispose();
	}
}