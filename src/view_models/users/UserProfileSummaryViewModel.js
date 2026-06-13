import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import eventEnable from '../../core/eventEnable';
import CurrentUserId from '../../authentication/CurrentUserId';
import IgnoresManager from '../../ignores/IgnoresManager';
import UsersViewModel from '../../view_models/users/UsersViewModel';
import OnlineStatus from '../../enums/OnlineStatus';
export default class UserProfileSummaryViewModel{
	constructor({userId, load, clicked}){
		eventEnable(this);
		this._clicked = clicked;
		this._userId =  userId;
		this._load = load;
		this.clicked = this.clicked.bind(this);
		this.dispose = this.dispose.bind(this);
		this._gotUserProfileSummary = this._gotUserProfileSummary.bind(this);
		this.whenLoaded = this.whenLoaded.bind(this);
		this._remoteCallbacks = [];
		this._dispatchLoaded = this._dispatchLoaded.bind(this);
		this._setIgnored = this._setIgnored.bind(this);
		this.addOnlineScope = this.addOnlineScope.bind(this);
		this.removeOnlineScope = this.removeOnlineScope.bind(this);
		this.addRecentlyOnlineScope = this.addRecentlyOnlineScope.bind(this);
		this.removeRecentlyOnlineScope = this.removeRecentlyOnlineScope.bind(this);
		this._updateOnlineStatus = this._updateOnlineStatus.bind(this);
		this._onlineStatus = userId===CurrentUserId.get()?OnlineStatus.Online:OnlineStatus.Offline;
		this._loaded = false;
		exposeBinding(this, 'isIgnored', ()=>this.isIgnored);
		exposeBinding(this, 'onlineStatus', ()=>this.onlineStatus);
	}
	get onlineStatus(){
		return this._onlineStatus;
	}
	addOnlineScope(scopeType, scopeId){
		let hadNone;
		if(isNullOrUndefined(this._onlineScopes)){
			this._onlineScopes= new Set();
			hadNone = true;
		}
		else{
			hadNone = this._onlineScopes.size<=0;
		}
		const scope = `${scopeType}_${scopeId}`;
		this._onlineScopes.add(scope);
		if(hadNone){
			this._updateOnlineStatus();
		}
	}
	addRecentlyOnlineScope(scopeType, scopeId){
		let hadNone;
		if(isNullOrUndefined(this._recentlyOnlineScopes)){
			this._recentlyOnlineScopes= new Set();
			hadNone = true;
		}
		else{
			hadNone = this._recentlyOnlineScopes.size<=0;
		}
		const scope = `${scopeType}_${scopeId}`;
		this._recentlyOnlineScopes.add(scope);
		if(hadNone){
			this._updateOnlineStatus();
		}
	}
	removeOnlineScope(scopeType, scopeId){
		if(isNullOrUndefined(this._onlineScopes))
			return;
		const scope = `${scopeType}_${scopeId}`;
		if(this._onlineScopes.delete(scope)){
			if(this._onlineScopes.size<=0){
				this._updateOnlineStatus();
			}
		}
	}
	removeRecentlyOnlineScope(scopeType, scopeId){
		if(isNullOrUndefined(this._recentlyOnlineScopes))
			return;
		const scope = `${scopeType}_${scopeId}`;
		if(this._recentlyOnlineScopes.delete(scope)){
			if(this._recentlyOnlineScopes.size<=0){
				this._updateOnlineStatus();
			}
		}
	}
	_updateOnlineStatus(){
		let newOnlineStatus = OnlineStatus.Offline;
		if(this._userId===CurrentUserId.get()
			||(this._onlineScopes&&this._onlineScopes.size>0)){
			newOnlineStatus =  OnlineStatus.Online;
		}
		else
		{
			if(this._recentlyOnlineScopes&&this._recentlyOnlineScopes.size>0){
				newOnlineStatus = OnlineStatus.RecentlyOnline;
			}
		}
		if(this._onlineStatus === newOnlineStatus)return;
		this._onlineStatus = newOnlineStatus;
		this.bindingsHandler.changed('onlineStatus', this._onlineStatus);
		this.dispatchEvent({sender:this, type:'onlineStatusChanged', onlineStatus:this._onlineStatus});
	}
	get userId(){
		return this._userId;
	}
	get isIgnored(){
		return IgnoresManager.instance.isIgnored(this._userId);
	}
	getFriendshipStatus(){
		return UsersViewModel.instance.associates.getFriendshipStatus(this._userId);
	}
	_setIgnored(value){
		this.bindingsHandler.changed('isIgnored', value);
	}
	get isMe(){
		return this._userId===CurrentUserId.get();
	}
	get mainPicture(){
		return this._mainPicture;
	}
	get mainChildFriendlyPicture(){
		return this._mainChildFriendlyPicture;
	}
	get username(){
		return this._username;
	}
	get loaded(){
		return this._loaded;
	}
	get associateType(){
		return this._associateType;
	}
	clicked({position}){
		if(this._clicked)
			this._clicked(this, position);
		this.dispatchEvent({type:'clicked', user:this, position});
	}
	whenLoaded(){
		if(this.loaded)
			return Promise.resolve(this);
		return new Promise((resolve, reject)=>{
			this._remoteCallbacks.push([resolve, reject]);
			if(this._loading){
				return;
			}
			this._loading = true;
			this._load(this._userId).then((userProfileSummary)=>{
				this._loading = false;
				this._gotUserProfileSummary(userProfileSummary);
				this._loaded = true;
				this._remoteCallbacks.forEach(r=>{
					try{
						r[0](this);
					}
					catch(err){
						console.error(err);
					}
				});
				this._remoteCallbacks = [];
				this._dispatchLoaded();
			}).catch((err)=>{
				this._loading = false;
				this._remoteCallbacks.forEach(r=>{
					try{
						r[1](err);
					}
					catch(er){
						console.error(er);
					}
				});
				this._remoteCallbacks = [];
			});
		});
	}
	_gotUserProfileSummary({username, mainChildFriendlyPicture, mainPicture, associateType}){
		this._username = username;
		this._mainChildFriendlyPicture = mainChildFriendlyPicture;
		this._mainPicture = mainPicture;
		this._associateType = associateType;
	}
	_dispatchLoaded(){
		this.dispatchEvent({type:'loaded'});
	}
	dispose(){
		this.bindingsHandler?.dispose();
	}
	static fromUserId({userId, load, clicked}){
		return new UserProfileSummaryViewModel({userId, load, clicked});
	}
}