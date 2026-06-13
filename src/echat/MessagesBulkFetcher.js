import isNullOrUndefined from '../core/isNullOrUndefined';
let instance;
export default class MessagesBulkFetcher{
	static get instance(){
		if(isNullOrUndefined(instance))
			throw new Error('Not initialized');
		return instance;
	}
	static initialize(params){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new MessagesBulkFetcher(params);
		return instance;
	}
	constructor({api}){
		this._api = api;
		this._mapConversationIdToConversationTypeAndMapMessageIdToPromises = new Map();
		this.fetch = this.fetch.bind(this);
		this._scheduleFetch = this._scheduleFetch.bind(this);
		this._doFetch = this._doFetch.bind(this);
	}
	fetch({conversationId, conversationType, messageId}){
		return new Promise((resolve, reject)=>{
			let conversationTypeAndMapMessageIdsToPromises = this._mapConversationIdToConversationTypeAndMapMessageIdToPromises.get(conversationId);
			let mapMessageIdsToPromises;
			if(!conversationTypeAndMapMessageIdsToPromises){
				mapMessageIdsToPromises = new Map();
				conversationTypeAndMapMessageIdsToPromises = [conversationType, mapMessageIdsToPromises];
				mapMessageIdsToPromises.set(messageId, [[resolve, reject]]);
				this._mapConversationIdToConversationTypeAndMapMessageIdToPromises.set(conversationId, conversationTypeAndMapMessageIdsToPromises);
				this._scheduleFetch();
				return;
			}
			if(conversationTypeAndMapMessageIdsToPromises[0]!==conversationType){
				throw new Error(`ConversationType mismatch, values: ${conversationTypeAndMapMessageIdsToPromises[0]} and ${conversationType}`);
			}
			mapMessageIdsToPromises = conversationTypeAndMapMessageIdsToPromises[1];
			let promises = mapMessageIdsToPromises.get(messageId);
			if(!promises){
				mapMessageIdsToPromises.set(messageId, [[resolve, reject]]);
				return;
			}
			promises.push([resolve, reject]);
			this._scheduleFetch();
		});
	}
	_scheduleFetch(){
		if(this._scheduledFetchTimeout){
			return;
		}
		this._scheduledFetchTimeout = setTimeout(this._doFetch, 0);
	}	
	_doFetch(){
		this._scheduledFetchTimeout = null;
		const conversationAndMessageIds = [];
		const map = this._mapConversationIdToConversationTypeAndMapMessageIdToPromises;
		map.forEach((conversationTypeAndMapMessageIdToPromises, conversationId)=>{
			const [conversationType, mapMessageIdToPromises] = conversationTypeAndMapMessageIdToPromises;
			
			const messageIds = [];
			mapMessageIdToPromises.forEach((promises, messageId)=>{
				messageIds.push(messageId);
			});
			conversationAndMessageIds.push({
				conversationId, 
				conversationType,
				messageIds
			});
		});
		this._mapConversationIdToConversationTypeAndMapMessageIdToPromises = new Map();
		this._api.fetchIndividualMessages({
			conversationAndMessageIds
		}).then(({results})=>{
			console.log(results);
			results.forEach(({conversationId, conversationType, failedReason, messages})=>{
				const conversationTypeAndMapMessageIdsToPromises = map.get(conversationId);
				if(!conversationTypeAndMapMessageIdsToPromises){
					console.error('Should have had mapping, something is wrong with the code');
					return;
				}
				if(failedReason){
					const error = new Error(`Failed for reason ${failedReason}`);
					conversationTypeAndMapMessageIdsToPromises[1].forEach((promises, messageId)=>{
						promises.forEach(p=>{
							try{
								p[1](error);
							}
							catch(err){
								console.error(err);
							}
						});
					});
					return;
				}
				const mapMessageIdsToPromises = conversationTypeAndMapMessageIdsToPromises[1];
				messages.forEach(message=>{
					message.conversationId = conversationId;
					message.conversationType = conversationType;
					const promises = mapMessageIdsToPromises.get(message.id);
					if(!promises){
						console.error('Should have had mapping, something is wrong with the code');
						return;
					}
					promises.forEach(([resolve])=>{
						try{
							resolve(message);
						}
						catch(err){
							console.error(err);
						}
					});
				});
			});
		}).catch((err)=>{
			map.forEach(conversationTypeAndMapMessageIdsToPromises=>{
				conversationTypeAndMapMessageIdsToPromises[1].forEach(promises=>{
					promises.forEach(([reject])=>{
						try{
							reject(err);
						}
						catch(err){
							console.error(err);
						}
					});
				});
			});
		});
	}
}