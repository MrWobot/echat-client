import eventEnable from '../core/eventEnable';
import isNullOrUndefined from '../core/isNullOrUndefined';
import ConversationDemuxHandle from './ConversationDemuxHandle';
let instance = null;
export default class ConversationDemux{
	static initialize(params){
		if(instance)
			throw new Error('Already Initialized');
		instance = new ConversationDemux(params);
		return instance;
	}
	static get instance(){
		if(!instance)
			throw new Error('Not initialized');
		return instance;
	}
	constructor({api}){
		eventEnable(this);
		this._mapConversationIdToConversations = new Map();
		this.register= this.register.bind(this);
		this._handleForConversation = this._handleForConversation.bind(this);
		this._disposeConversationHandle = this._disposeConversationHandle.bind(this);
		['deletedMessages', 'modifiedMessage', 'reactToMessage', 'unreactToMessage', 'message']
		.forEach(name=>{
			api.addEventListener(name, this._handleForConversation);
		});
	}
	register(conversationId){
		if(isNullOrUndefined(conversationId)||conversationId<=0)
			throw new Error('Invalid conversation id');
		const handle = new ConversationDemuxHandle({conversationId, dispose:this._disposeConversationHandle});
		let conversationHandles = this._mapConversationIdToConversations.get(conversationId);
		if(!conversationHandles){
			conversationHandles = [];
			this._mapConversationIdToConversations.set(conversationId, conversationHandles);
		}
		conversationHandles.push(handle);
		return handle;
	}
	_handleForConversation(e){
		const {conversationId}=e;
		if(isNullOrUndefined(conversationId)){
			throw new Error('Had no conversationId on '+JSON.stringify(e));
		}
		const conversationHandles = this._mapConversationIdToConversations.get(conversationId);
		if(!conversationHandles)return;
		if(conversationHandles.length<1)
		{
			console.error(new Error('Something went wrong'));
		}
		conversationHandles.forEach(h=>{
			try{
				h.dispatchEvent(e);
			}
			catch(err)
			{
				console.error(err);
			}
		});
	}
	_disposeConversationHandle(conversationHandle){
		const conversationHandles = this._mapConversationIdToConversations.get(conversationHandle.conversationId);
		if(!conversationHandles)return;
		const index = conversationHandles.indexOf(conversationHandle);
		if(index<0)return;
		conversationHandles.splice(index, 1);
	}
}