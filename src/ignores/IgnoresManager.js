import eventEnable from '../core/eventEnable';
import isNullOrUndefined from '../core/isNullOrUndefined';
import CurrentUserId from '../authentication/CurrentUserId';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
let instance;
export default class IgnoresManager{
	static initialize({api}){
		if(!isNullOrUndefined(instance))
			throw new Error('Already initialized');
		instance = new IgnoresManager({api});
		return instance;
	}
	static get instance(){
		if(isNullOrUndefined(instance))
			throw new Error('Not initialize');
		return instance;
	}
	constructor({api}){
		this._api = api;
		eventEnable(this);
		this._ignoredUserIds = new Set();
		this.isIgnored = this.isIgnored.bind(this);
		this.ignore = this.ignore.bind(this);
		this.unignore = this.unignore.bind(this);
		this._whenInitialized = this._whenInitialized.bind(this);
		this._initialize = this._initialize.bind(this);
		this._clear = this._clear.bind(this);
		this._currentUserIdChanged = this._currentUserIdChanged.bind(this);
		this._handleApiUnignoredUser = this._handleApiUnignoredUser.bind(this);
		this._handleApiIgnoredUser = this._handleApiIgnoredUser.bind(this);
		this._dispatchIgnoredChanged = this._dispatchIgnoredChanged.bind(this);
		this._add = this._add.bind(this);
		this._remove = this._remove.bind(this);
		
		PropertyBindingFactory.standard(this, CurrentUserId, 'value', this._currentUserIdChanged);
		api.addEventListener('unignoredUser', this._handleApiUnignoredUser);
		api.addEventListener('ignoredUser', this._handleApiIgnoredUser);
	}
	isIgnored(userId){
		return this._ignoredUserIds.has(userId);
	}
	ignore(userId){
		return this._whenInitialized()
		.then(()=>this._api.ignoreUser({userId}).then(({
			success
		})=>{
			if(!success)
				throw new Error(`Ignoring user ${userId} failed`);
			this._add(userId);
		}));
	}
	unignore(userId){
		return this._whenInitialized()
		.then(()=>this._api.unignoreUser({userId}).then(({
			success
		})=>{
			if(!success)
				throw new Error(`Unignoring user ${userId} failed`);
			this._remove(userId);
		}));
	}
	_whenInitialized(){
		if(this._initialized){
			return Promise.resolve();
		}
		return new Promise((resolve)=>{
			if(this._whenInitializedCallbacks){
				this._whenInitializedCallbacks.push(resolve);
			}
			else
			{
				this._whenInitializedCallbacks=[resolve];
			}
			if(this._initializing)return;
			this._initialize();
		});
	}
	_initialize(secondTry){
		this._initializing = true;
		this._api.getUserIgnores({}).then(({success, userIgnores})=>{
			if(!success)
				throw new Error('Failed server side');
			const current = new Set(this._ignoredUserIds);
			this._ignoredUserIds.clear();
			userIgnores?.entries?.forEach(userId=>{
				current.delete(userId);
				this._add(userId);
			});
			current.forEach(userId=>{
				this._dispatchIgnoredChanged(userId, false);
			});
			this._whenInitializedCallbacks?.forEach((c)=>{
				try{
					c();
				}
				catch(err){
					console.error(err);
				}
			});
			this._initialized = true;
			this._whenInitializedCallbacks=null;
			this._initializing = false;
			try
			{
				this.dispatchEvent({type:'initialized', ignoredUserIds:this._ignoredUserIds});
			}
			catch(err){
				console.error(err);
			}
		}).catch((err)=>{
			console.error(err);
			if(secondTry){
				this._initializing = false;
				return;
			}
			setTimeout(()=>this._initialize(true), 2000);
		});
	}
	_clear(){
		this._ignoredUserIds.clear();
	}
	_currentUserIdChanged(value){
		this._clear();
		if(value){
			this._initialize();
		}
	}
	_handleApiUnignoredUser({userId}){
		if(!this._ignoredUserIds.has(userId))
			return;
		this._remove(userId);
	}
	_handleApiIgnoredUser({userId}){
		if(this._ignoredUserIds.has(userId))
			return;
		this._add(userId);		
	}
	_add(userId){		
		this._ignoredUserIds.add(userId);
		this._dispatchIgnoredChanged(userId, true);
	}
	_remove(userId){
		this._ignoredUserIds.delete(userId);
		this._dispatchIgnoredChanged(userId, false);
	}
	_dispatchIgnoredChanged(userId, isIgnored){
		this.dispatchEvent({type:'ignoredChanged', userId, isIgnored});
	}
}