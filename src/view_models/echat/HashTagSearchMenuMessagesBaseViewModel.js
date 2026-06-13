import HashTagSearchScopeTypeBaseMenuViewModel from './HashTagSearchScopeTypeBaseMenuViewModel';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import groupBy from '../../core/groupBy';
import MessagesBulkFetcher from '../../echat/MessagesBulkFetcher';
export default class HashTagSearchMenuMessagesBaseViewModel extends HashTagSearchScopeTypeBaseMenuViewModel{
	constructor(params){
		super(params);
		const {conversationType} = params;
		if(isNullOrUndefined(conversationType))
			throw new Error('conversationType');
		this._conversationType = conversationType;
		this._handleEntries = this._handleEntries.bind(this);
	}
	_handleEntries({exactMatches, partialMatches}, nSearchOperation){
		if(!this._parseEntryFromChatRoomMessages)
			throw new Error('this._parseEntryFromChatRoomMessages not provided by derived class');
		let promises = exactMatches?exactMatches.map(e=>{
			const {scopeId, scopeId2}=e;
			return MessagesBulkFetcher.instance.fetch({
				conversationId:scopeId, 
				conversationType:this._conversationType, 
				messageId:scopeId2
			});
		}):[];
		if(partialMatches){
				promises = promises.concat(partialMatches.map(e=>{
				const {scopeId, scopeId2, tag}= e;
				return MessagesBulkFetcher.instance.fetch({
					conversationId:scopeId, 
					conversationType:this._conversationType, 
					messageId:scopeId2
				});
			}));
		}
		Promise.allSettled(promises)
		.then((res)=>{
			if(!isNullOrUndefined(this._nSearchOperationHandleEntries)&&(this._nSearchOperationHandleEntries>nSearchOperation))
				return;
			this._nSearchOperationHandleEntries = nSearchOperation;
			const clientMessages = res.filter(p=>p.status!=='rejected').map(p=>p.value);
			const entries = groupBy(clientMessages, c=>c.conversationId)
			.map(g=>this._parseEntryFromChatRoomMessages(
				{conversationId:g[0].conversationId, clientMessages:g}
			));	
			this._entries?.forEach(e=>e.dispose());
			this._setEntries(entries);
		})
		.catch(console.error);
	}
}