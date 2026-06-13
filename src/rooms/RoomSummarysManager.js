import isNullOrUndefined from '../core/isNullOrUndefined';
import RoomSummaryViewModel from '../view_models/echat/RoomSummaryViewModel';
import GroupFetchingCache from '../api/GroupFetchingCache';
const MAX_N_SUMMARYS_CACHED = 1000;
let instance;
export default class RoomSummarysManager extends GroupFetchingCache{
	static get instance(){
		if(isNullOrUndefined(instance))
			throw new Error('Not initialized');
		return instance;
	}
	static initialize(params){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new RoomSummarysManager(params);
		return instance;
	}
	constructor({api, clickedRoom}){
		super({api});
		this._api = api;
		this._clickedRoom = clickedRoom;
		this._createEntry = this._createEntry.bind(this);
		this._fetch = this._fetch.bind(this);
		this._getEntryId = this._getEntryId.bind(this);
		this.getRoomSummaryViewModel = this.getEntry;
	}
	_createEntry(conversationId, load){
		return RoomSummaryViewModel.fromConversationId({conversationId, load, 
			clicked:({conversationId})=>this._clickedRoom(conversationId)
		});
	}
	_fetch(ids){
		return this._api.getRoomSummarys({conversationIds:Array.from(ids)})
			.then(({summarys})=>summarys);
	}
	_getEntryId({conversationId}){
		return conversationId;
	}
}