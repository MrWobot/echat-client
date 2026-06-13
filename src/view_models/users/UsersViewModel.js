import AccountViewModel from './AccountViewModel';
import AssociatesViewModel from './AssociatesViewModel';
import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import CurrentUserId from '../../authentication/CurrentUserId';
import eventEnable from '../../core/eventEnable';
import UserProfileViewModel from './UserProfileViewModel';
import UsersShowing from '../../enums/UsersShowing';
let instance = null, params = null;
export default class UsersViewModel
{
	static initialize(paramsIn){
		if(!isNullOrUndefined(params)){
			throw new Error('Already initialized');
		}
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(params)){
			throw new Error('Not initialized');
		}
		if(isNullOrUndefined(instance)){
			instance = new UsersViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	static dispose(){
		if(!params)return;
		instance.dispose();
		instance = null;
		params = null;
		this.bindingsHandler.changed('instance', instance);
	}
	constructor({logOut, api, allAssociateEntries}){
		eventEnable(this);
		this._api = api;
		this._setMyUserProfile = this._setMyUserProfile.bind(this);
		this._setShowing = this._setShowing.bind(this);
		this.showMyProfile = this.showMyProfile.bind(this);
		this.loadMyProfile = this.loadMyProfile.bind(this);
		this.loadUserProfile = this.loadUserProfile.bind(this);
		this._setAssociatesEditor = this._setAssociatesEditor.bind(this);
		this.showAssociatesEditor = this.showAssociatesEditor.bind(this);
		this._dispatchActive = this._dispatchActive.bind(this);
		this.dispose = this.dispose.bind(this);
		this._setContextInfo = this._setContextInfo.bind(this);
		enableAcceptBindings(this);
		this._account = new AccountViewModel({logOut, showMyProfile:this.showMyProfile,
			showAssociatesEditor:this.showAssociatesEditor});
		this._associates = new AssociatesViewModel({api:this._api,
			loadUserProfile:this.loadUserProfile, showAssociatesEditor:this.showAssociatesEditor,
			showMyProfile:this.showMyProfile,
			allAssociateEntries
		
		});
		exposeBinding(this, 'userProfile', ()=>this.userProfile, (value)=>this.userProfile = value);
		exposeBinding(this, 'associatesEditor', ()=>this.associatesEditor);
		exposeBinding(this, 'myUserProfile', ()=>this.myUserProfile);
		exposeBinding(this, 'showing', ()=>this.showing, (value)=>this.showing=value);
		window.showAssociatesEditor= this.showAssociatesEditor;
		exposeBinding(this, 'menuExpanded', ()=>this.menuExpanded, (value)=>this.menuExpanded = value);
		exposeBinding(this, 'contextInfo', ()=>this.contextInfo);
	}
	get contextInfo(){
		return this._contextInfo;
	}
	_setContextInfo(value){
		if(this._contextInfo===value)return;
		this._contextInfo = value;
		this.bindingsHandler.changed('contextInfo', value);
	}
	get menuExpanded(){
		return this._menuExpanded;
	}
	set menuExpanded(value){
		if(this._menuExpanded===value)return;
		this._menuExpanded = value;
		this.bindingsHandler.changed('menuExpanded', value);
	}
	get myUserProfile(){
		return this._myUserProfile;
	}
	_setMyUserProfile(value){
		if(this._myUserProfile===value)return;
		this._myUserProfile = value;
		this.bindingsHandler.changed('myUserProfile', value);
	}
	get userProfile(){
		return this._userProfile;
	}
	set userProfile(value){
		if(this._userProfile===value)return;
		if(!isNullOrUndefined(this._userProfile))
			this._userProfile.dispose();
		this._userProfile = value;
		value?.load();
		this.bindingsHandler.changed('userProfile', value);
	}
	get associates(){
		return this._associates;
	}
	get showing(){
		return this._showing;
	}
	_setShowing(value){
		if(this._showing===value)return;
		this._showing = value;
		this.bindingsHandler.changed('showing', value);
	}
	showMyProfile(){
		this._setShowing(UsersShowing.MyProfile);
		this.loadMyProfile();
		this.myUserProfile.show();
		this._dispatchActive();
	}
	loadMyProfile(){
		if(isNullOrUndefined(this._myUserProfile)){
			this._setMyUserProfile(new UserProfileViewModel({
				api:this._api,
				isMine:true
			}));
		}
		return this._myUserProfile;
	}
	get account(){
		return this._account;
	}
	get associatesEditor(){
		return this._associatesEditor;
	}
	_setAssociatesEditor(value){
		if(this._associatesEditor===value)return;
		this._associatesEditor = value;
		this.bindingsHandler.changed('associatesEditor', value);
	}
	loadUserProfile({userId}){
		this._setShowing(UsersShowing.OtherUsersProfile);
		if(isNullOrUndefined(userId)||userId===0)
			throw new Error('userId was '+userId);
		this.userProfile = new UserProfileViewModel({api:this._api, 
			isMine:(userId===CurrentUserId.get()), profileUserId:userId});
	}
	showAssociatesEditor(params){
		const {userId}=params||{};
		this.menuExpanded = false;
		this._setShowing(UsersShowing.AssociatesEditor);
		if(isNullOrUndefined(this._associatesEditor))
			this._setAssociatesEditor(this._associates);
		this._associates.show();
		this._dispatchActive();
	}
	dispose(){
		this._account?.dispose();
		this._myUserProfile?.dispose();
		this._userProfile?.dispose();
		this._setMyUserProfile(null);
		this._associatesEditor?.dispose();
		this._setAssociatesEditor(null);
		this.userProfile = null;
		this.bindingsHandler?.dispose();
	}
	_dispatchActive(){
		this.dispatchEvent({type:'active'});
	}
}
exposeBinding(UsersViewModel, 'instance', ()=>instance);