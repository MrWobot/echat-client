import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import eventEnable from '../../core/eventEnable';
import IgnoresManager from '../../ignores/IgnoresManager';
import AlterAssociateEntryViewModel from '../users/AlterAssociateEntryViewModel';
import UsersViewModel from '../users/UsersViewModel';
import askIfUnfriendAndAct from '../users/askIfUnfriendAndAct';
import ConversationType from '../../enums/ConversationType';
import CurrentUserId from '../../authentication/CurrentUserId';
import AdministratorPrivilages from '../../enums/AdministratorPrivilages';
import FlagScopeType from '../../enums/FlagScopeType';
import ReportMenuViewModel from './ReportMenuViewModel';
import ExpandedImageViewModel from './ExpandedImageViewModel';
import FriendshipStatus from '../../enums/FriendshipStatus';
let params, instance = null;
export default class UserPopupMenuViewModel{
	static initialize(paramsIn/*{users}*/){
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(instance))
		{
			if(isNullOrUndefined(params))
				throw new Error('params was not set');
			instance = new UserPopupMenuViewModel(params);
			UserPopupMenuViewModel.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	static dispose(){
		if(isNullOrUndefined(instance))return;
		instance.dispose();
		instance = null;
	}
	constructor({users, api}){
		this._users = users;
		this._api = api;
		eventEnable(this);
		this.pm = this.pm.bind(this);
		this.addFriend = this.addFriend.bind(this);
		this.removeFriend = this.removeFriend.bind(this);
		this.alterFriend = this.alterFriend.bind(this);
		this.ban = this.ban.bind(this);
		this.unban = this.unban.bind(this);
		this.timeout = this.timeout.bind(this);
		this.ignore = this.ignore.bind(this);
		this.unignore = this.unignore.bind(this);
		this.report = this.report.bind(this);
		this.showAccountOptions = this.showAccountOptions.bind(this);
		this.register = this.register.bind(this);
		this.showMyProfileEditor = this.showMyProfileEditor.bind(this);
		this.showProfile = this.showProfile.bind(this);
		this.logOut = this.logOut.bind(this);
		this.dispose = this.dispose.bind(this);
		this._hasForAdministratorPrivilage = this._hasForAdministratorPrivilage.bind(this);
		this._show = this._show.bind(this);
		this._setUser = this._setUser.bind(this);
		this._setPosition = this._setPosition.bind(this);
		this.clickedAvatar = this.clickedAvatar.bind(this);
		exposeBinding(this, 'visible', ()=>this.visible, (value)=>this.visible = value);
		exposeBinding(this, 'user', ()=>this.user, (value)=>this.user = value);
		exposeBinding(this, 'position', ()=>this.position);
		//TODO these are unnecessary tidy up unneded bindings. show event is now used.
	}
	static show(userViewModel, position, conversation){
		UserPopupMenuViewModel.instance._show(userViewModel, position, conversation);
	}
	get visible(){
		return this._visible;
	}
	set visible(value){
		if(this._visible===value)return;
		this._visible = value;
		this.bindingsHandler.changed('visible', value);
	}
	get user(){
		return this._user;
	}
	_setUser(value){
		if(this._user===value)return;
		this._user = value;
		this.bindingsHandler.changed('user', value);
	}
	get position(){
		return this._position;
	}
	_setPosition(value){
		if(this._position===value)return;
		this._position = value;
		this.bindingsHandler.changed('position', value);
	}
	_show(userViewModel, position, conversation){
		this._conversation = conversation;
		this._setUser(userViewModel);
		this.visible = true;
		this._setPosition(position);
		this.dispatchEvent({type:'show'});
	}
	pm(){
		const user = this._user;
		if(!user)return;
		this.dispatchEvent({'type':'showPm', otherUserId:user.userId});
	}
	addFriend(){
		AlterAssociateEntryViewModel.instance.showNew({userId:this._user.userId});
	}
	alterFriend(){
		UsersViewModel.instance.associates.showSentAssociateRequests({userId:this._user.userId});
	}
	removeFriend(){
		askIfUnfriendAndAct(this._user, this._api);
	}
	get hasBanUnban(){
		return this._hasForAdministratorPrivilage(AdministratorPrivilages.BanUsers);
	}
	get isBanned(){
		return this._conversation?.isBanned(this._user?.userId);
	}
	ban(){
		this._conversation.ban(this._user.userId);
	}
	unban(){
		this._conversation.unban(this._user.userId);
	}
	report(){
		ReportMenuViewModel.instance.show({scopeType:FlagScopeType.User, scopeId:this._user.userId});
	}
	showWall(){
		console.log('show wall');
	}
	clickedAvatar(){
		const {user} = this;
		if(!user)return;
		const {mainPicture} = user;
		if(!mainPicture)return;
		ExpandedImageViewModel.instance.show({image:mainPicture});
		this.visible = false;
	}
	get hasTimeout(){
		return this._hasForAdministratorPrivilage(AdministratorPrivilages.TimeoutUsers);
	}
	timeout(){
		
		//this._conversation.timeout(this._user.userId);
	}
	ignore(){
		if(!this._user)return;
		const {userId}= this._user;
		IgnoresManager.instance.ignore(userId).catch(console.error);
		const friendshipStatus = this._user.getFriendshipStatus();
		const hasStatus = (s)=>(s&friendshipStatus)>0;
		if(hasStatus(FriendshipStatus.Friends)){
			this._api.removeAssociate({otherUserId:userId})
			.catch((err)=>{
				console.error(err);
			});
		}
		if(hasStatus(FriendshipStatus.PendingReceived)){
			console.log('was pending received, removing friend');
			this._api.rejectRequest({otherUserId:userId})
			.catch((err)=>{
				console.error(err);
			});
		}
		if(hasStatus(FriendshipStatus.PendingSent)){
			console.log('was pending sent, removing friend');
			this._api.cancelSentRequest({otherUserId:userId})
			.catch((err)=>{
				console.error(err);
			});
		}
	}
	unignore(){
		if(!this._user)return;
		IgnoresManager.instance.unignore(this._user.userId).catch(console.error);
	}
	showAccountOptions(){
		
	}
	register(){
		
	}
	showMyProfileEditor(){
		this._users.showMyProfile();
	}
	showProfile(){
		this._users.showAssociatesEditor();
		this._users.loadUserProfile(this._user);
	}
	logOut(){
		
	}
	dispose(){
		this.bindingsHandler.dispose();
	}
	_hasForAdministratorPrivilage(privilage){
		const conversation = this._conversation;
		if(conversation?.conversationType!==ConversationType.PublicChatroom)return false;
		const myUserId = CurrentUserId.get();
		const userId = this._user?.userId;
		if(userId===myUserId)return false;
		const administratorMe = conversation.getAdministrator(myUserId);
		if(!administratorMe)return false;
		return (administratorMe.privilages&privilage)>0;
	}
}
exposeBinding(UserPopupMenuViewModel, 'instance', ()=>instance);