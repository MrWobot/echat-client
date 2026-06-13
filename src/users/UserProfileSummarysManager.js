import isNullOrUndefined from '../core/isNullOrUndefined';
import IgnoresManager from '../ignores/IgnoresManager';
import UserProfileSummaryViewModel from '../view_models/users/UserProfileSummaryViewModel';
import GroupFetchingCache from '../api/GroupFetchingCache';
const MAX_N_SUMMARYS_CACHED = 1000;
let instance;
export default class UserProfileSummarysManager extends GroupFetchingCache{
	static get instance(){
		if(isNullOrUndefined(instance))
			throw new Error('Not initialized');
		return instance;
	}
	static initialize({api, clickedUser}){
		if(!isNullOrUndefined(instance))
			throw new Error('Already Initialized');
		instance = new UserProfileSummarysManager({api, clickedUser});
		return instance;
	}
	constructor({api, clickedUser}){
		super({api});
		this._api = api;
		this._clickedUser = clickedUser;
		this._createEntry = this._createEntry.bind(this);
		this._fetch = this._fetch.bind(this);
		this._getEntryId = this._getEntryId.bind(this);
		this.getUserProfileSummaryViewModel = this.getEntry;
		this._handleIgnoredChanged = this._handleIgnoredChanged.bind(this);
		const ignoresManager = IgnoresManager.instance;
		ignoresManager.addEventListener('ignoredChanged', this._handleIgnoredChanged);
	}
	_createEntry(userId, load){
		return UserProfileSummaryViewModel.fromUserId({userId, load, clicked:this._clickedUser});
	}
	_fetch(ids){
		return this._api.getPublicUserProfileSummarys(Array.from(ids))
			.then(({userProfileSummarys})=>userProfileSummarys);
	}
	_getEntryId({userId}){
		return userId;
	}
	_ignoresInitialized({ignoredUserIds}){
		ignoredUserIds?.forEach(i=>{
			const userProfileSummary = this._mapUserIdToUserProfileSummaryViewModel.get(i);
			userProfileSummary?._setIgnored(true);
		});
	}
	_handleIgnoredChanged({userId, isIgnored}){
		this._mapIdToEntry.get(userId)?._setIgnored(isIgnored);
	}
}