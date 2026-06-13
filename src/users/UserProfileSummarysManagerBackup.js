import isNullOrUndefined from '../core/isNullOrUndefined';
const MAX_N_SUMMARYS_CACHED = 1000;
let instance;
export default class UserProfileSummaryViewModelsManager{
	static get instance(){
		if(isNullOrUndefined(instance))
			throw new Error('Not initialized');
		return instance;
	}
	static initialize({api}){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new UserProfileSummaryViewModelsManager({api});
		return instance;
	}
	constructor({api}){
		this._api = api;
		//this._summarys =[];
		this._mapUserIdToUserProfileSummaryViewModel = new Map();
		this._mapUserIdToGettingRemoteCallbacks = new Map();
		this.getUserProfileSummaryViewModel = this.getUserProfileSummaryViewModel.bind(this);
		this.getUserProfileSummaryViewModels = this.getUserProfileSummaryViewModels.bind(this);
		this._doRequest = this._doRequest.bind(this);
		this._getSummaryRemote = this._getSummaryRemote.bind(this);
		//this._overflowSummarys = this._overflowSummarys.bind(this);
	}
	getUserProfileSummaryViewModels(userIds){
		let summarys = [];
		let promises = [];
		userIds.forEach(userId=>{
			const [summary, promise] = this.getUserProfileSummaryViewModel(userId);
			if(summary){
				summarys.push(summary);
				return;
			}
			promises.push(promise);
		});
		if(promises.length<=0)
			return Promise.resolve(summarys);
		return Promise.allSettled(promises).then((results)=>{
			return summarys.
				concat(results
					.filter(p=>p.status==='fulfilled')
					.map(p=>p.value)
				);
		});
	}
	getUserProfileSummaryViewModel(userId){
		const summary = this._mapUserIdToUserProfileSummaryViewModel.get(userId);
		if(summary){
			/*
			const index = this._summarys.indexOf(summary);
			if(index<0){
				console.error(new Error('Something went very wrong, this should never happen');
			}
			else{
				this._summarys.splice(index, 1);
				this._summarys.push(summary);
			}*/
			return [summary, null];
		}
		const promise = this._getSummaryRemote(userId);
		return [null, promise];
	}
	_getSummaryRemote(userId){
		return new Promise((resolve, reject)=>{
			let listForUserId = this._mapUserIdToGettingRemoteCallbacks.get(userId);
			if(listForUserId)
			{
				listForUserId.push([resolve, reject]);
				return;
			}
			listForUserId=[[resolve, reject]];
			this._mapUserIdToGettingRemoteCallbacks.set(userId, listForUserId);
			if(this._scheduledGetRemote)return;
			this._scheduledGetRemote = true;
			setTimeout(this._doRequest, 0);
		});
	}
	_doRequest(){
		if(this._mapUserIdToGettingRemoteCallbacks.size<1)
			return;
		const userIds = new Set(this._mapUserIdToGettingRemoteCallbacks.keys());
		this._api.getPublicUserProfileSummaryViewModels(Array.from(userIds)).then(({userProfileSummarys})=>{
			this._scheduledGetRemote = false;
			for(let summary of userProfileSummarys){
				if(isNullOrUndefined(summary))continue;
				const remoteCallbacks = this._mapUserIdToGettingRemoteCallbacks.get(summary.userId);
				remoteCallbacks.forEach(r=>{
					try{
						r[0](summary);
					}
					catch(err){
						console.error(err);
					}
				});
				this._mapUserIdToUserProfileSummaryViewModel.set(summary.userId, new UserProfileSummaryViewModel(summary));
				//this._summarys.push(summary);
				this._mapUserIdToGettingRemoteCallbacks.delete(summary.userId);
				userIds.delete(summary.userId);
			}
			for(let userId of userIds){
				const error = new Error(`Failed to get summary for userId ${userId}`);
				const remoteCallbacks = this._mapUserIdToGettingRemoteCallbacks.get(userId);
				remoteCallbacks.forEach(r=>{
					try{
						r[1](error);
					}
					catch(err){
						console.error(err);
					}
				});
				this._mapUserIdToGettingRemoteCallbacks.delete(userId);
			}
			//this._overflowSummarys();
			this._doRequest();
		});
	}/*
	_overflowSummarys(){
		const nToRemove = this._summarys.length - MAX_N_SUMMARYS_CACHED;
		if(nToRemove<1)return;
		const toRemove = this._summarys.slice(0, nToRemove);
		this._summarys = this._summarys.slice(nToRemove, this._summarys.length);
		toRemove.forEach(summary=>this._mapUserIdToUserProfileSummaryViewModel.delete(summary.userId));
	}*/
}