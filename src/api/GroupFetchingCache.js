import isNullOrUndefined from '../core/isNullOrUndefined';
const MAX_N_SUMMARYS_CACHED = 1000;
let instance;
export default class GroupFetchingCache{
	constructor({api}){
		this._api = api;
		this._mapIdToEntry = new Map();
		this._mapIdToGettingRemoteCallbacks = new Map();
		this.getEntry = this.getEntry.bind(this);
		this._doRequest = this._doRequest.bind(this);
		this._getRemote = this._getRemote.bind(this);
	}
	getEntry(id){
		let entry = this._mapIdToEntry.get(id);
		if(entry){
			return entry;
		}
		entry = this._createEntry(id, this._getRemote);
		this._mapIdToEntry.set(id, entry);
		return entry;
	}
	_getRemote(id){
		if(isNullOrUndefined(id))throw new Error(`id cannot be ${id}`);
		return new Promise((resolve, reject)=>{
			let callbacksForId = this._mapIdToGettingRemoteCallbacks.get(id);
			if(callbacksForId)
			{
				console.error(new Error('This should never happen'));
			}
			this._mapIdToGettingRemoteCallbacks.set(id, [resolve, reject]);
			if(this._scheduledGetRemote)return;
			this._scheduledGetRemote = true;
			setTimeout(this._doRequest, 0);
		});
	}
	_doRequest(){
		if(this._mapIdToGettingRemoteCallbacks.size<1){
			this._scheduledGetRemote = false;
			return;
		}
		const ids = new Set(this._mapIdToGettingRemoteCallbacks.keys());
		this._fetch(ids).then((entries)=>{
			for(let entry of entries){
				if(isNullOrUndefined(entry))continue;
				const entryId = this._getEntryId(entry);
				const callbacksForId = this._mapIdToGettingRemoteCallbacks.get(entryId);
				try{
					callbacksForId[0](entry);
				}
				catch(err){
					console.error(err);
				}
				this._mapIdToGettingRemoteCallbacks.delete(entryId);
				ids.delete(entryId);
			}
			this._failedToGetRemote(ids);
			this._doRequest();
		}).catch((err)=>{
			this._scheduledGetRemote = false;
			this._failedToGetRemote(ids);
		});
	}
	_failedToGetRemote(ids){
		for(let id of ids){
			const error = new Error(`Failed to fetch for id ${id}`);
			const callbacksForId = this._mapIdToGettingRemoteCallbacks.get(id);
			try{
				callbacksForId[1](error);
			}
			catch(err){
				console.error(err);
			}
			this._mapIdToGettingRemoteCallbacks.delete(id);
		}
	}
}