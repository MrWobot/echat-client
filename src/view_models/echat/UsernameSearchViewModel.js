import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import WhenFinishedModifying from '../../core/WhenFinishedModifying';
import SearchUserSummaryViewModel from '../users/SearchUserSummaryViewModel';
import UserProfileSummarysManager from '../../users/UserProfileSummarysManager'; 
import FrequencyLimitedCallback from '../../core/FrequencyLimitedCallback'; 
import SearchBaseViewModel from './SearchBaseViewModel'; 
let params, instance = null;
export default class UsernameSearchViewModel extends SearchBaseViewModel{
	static initialize(params){
		if(instance!==null)
			throw new Error('Already Initialized');
		instance = new UsernameSearchViewModel(params);
		UsernameSearchViewModel.bindingsHandler.changed('instance', instance);
		return instance;
	}
	static get instance(){
		if(instance==null)
			throw new Error('Not initialized');
		return instance;
	}
	static dispose(){
		if(isNullOrUndefined(instance))return;
		instance.dispose();
		instance = null;
	}
	constructor(params){
		super(params);
		this._doRequest = this._doRequest.bind(this);
		this.show = this.show.bind(this);
	}
	show(params){
		const {api} = params;
		this._api = api;
		super.show(params);
	}
	_doRequest(){
		let cancelled = false;
		if(this._cancelCurrentRequest)
		{
			this._cancelCurrentRequest();
		}
		this._cancelCurrentRequest=()=>cancelled=true;
		this._api.usernameSearchSearch({str:this._searchString}).then(({userIds})=>{
			if(cancelled)return;
			const existingUsers = this._entries;
			let users;
			if(existingUsers){
				const mapUserIdToExistingUser = new Map();
				existingUsers.forEach(u=>mapUserIdToExistingUser.set(u.userId, u));
				const newUserIds = userIds?userIds.filter(i=>!mapUserIdToExistingUser.has(i)):[];
				const usersToKeep = [];
				const usersToDispose =[];
				existingUsers.forEach(e=>{
					if(userIds.indexOf(e.userId)>=0)
						usersToKeep.push(e);
					else
						usersToDispose.push(e);
				});
				usersToDispose.forEach(u=>u.dispose());
				users = usersToKeep.concat(newUserIds.map(userId=>{
					const userProfileSummary =  UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(userId);
					return new SearchUserSummaryViewModel({userProfileSummary, clicked:this._clickedEntry});
				}));
			}
			else{
				users = !userIds?[]:userIds.map(userId=>{
					const userProfileSummary =  UserProfileSummarysManager.instance.getUserProfileSummaryViewModel(userId);
					return new SearchUserSummaryViewModel({userProfileSummary, clicked:this._clickedEntry});
				})
			}
			this._setEntries(users);
		}).catch(console.error);
	}
}
exposeBinding(UsernameSearchViewModel, 'instance', ()=>instance);