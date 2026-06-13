import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import PmConversationViewModel from './PmConversationViewModel';
import EChatShowing from '../../enums/EChatShowing';
import eventEnable from '../../core/eventEnable';
import EChatUserAPI from '../../api/EChatUserAPI';
import ConversationSnapshotsAndFriendsViewModel from './ConversationSnapshotsAndFriendsViewModel';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import UserNotification from '../../messages/UserNotification';
import NotificationType from '../../enums/NotificationType';
import CurrentUserId from '../../authentication/CurrentUserId';
import UserIsActiveWatcher from '../../core/UserIsActiveWatcher';
import UserNotificationsManager from '../../notifications/UserNotificationsManager';
let instance = null;
export default class PmsViewModel{
	static initialize(params){
		if(!isNullOrUndefined(instance)){
			throw new Error('Already initialized');
		}
		instance = new PmsViewModel(params);
		return instance;
	}
	static get instance(){
		if(isNullOrUndefined(instance)){
			throw new Error('Not initialized');
		}
		return instance;
	}
	static dispose(){
		instance?.dispose();
		instance = null;
	}
	constructor({}){
		eventEnable(this);
		this._visible = false;
		const disposes = (this._dispose = []);
		this._pms = [];
		//snapshots of latest messages
		//friends onLine
		//friends offline
		
		this._mapConversationIdToConversation = new Map();
		this._gotConversationId = this._gotConversationId.bind(this);
		this.removeConveration = this.removeConveration.bind(this);
		this.load = this.load.bind(this);
		this._setPm = this._setPm.bind(this);
		this.showPm = this.showPm.bind(this);
		this._handleMessage = this._handleMessage.bind(this);
		this.dispose = this.dispose.bind(this);
		this._setContextInfo = this._setContextInfo.bind(this);
		this._handleUserIsActiveChanged = this._handleUserIsActiveChanged.bind(this);
		this._getActivePmConversationId= this._getActivePmConversationId.bind(this);
		this._hasUnseenChanged = this._hasUnseenChanged.bind(this);
		this._updateHasNotifications = this._updateHasNotifications.bind(this);
		this._handleSetSeenMessage = this._handleSetSeenMessage.bind(this);
		this._setHasNotifications = this._setHasNotifications.bind(this);
		this._userNotifications = UserNotificationsManager.instance.getHandle({
			notificationType:NotificationType.Pms
		});
		disposes.push(this._userNotifications.addEventListener('changed', this._updateHasNotifications));
		this._menuExpanded = true;
		this._conversationSnapshotsAndFriends = new ConversationSnapshotsAndFriendsViewModel({
			showPm:this.showPm, 
			getPmOtherUserIdFromConversationId:(c)=>this._mapConversationIdToConversation.get(c)?.otherUserId,
			getActivePmConversationId:this._getActivePmConversationId
		});
		UserPopupMenuViewModel.instance.addEventListener('showPm', this.showPm);
		EChatUserAPI.instance.addEventListener('message', this._handleMessage);
		EChatUserAPI.instance.addEventListener('setSeenMessage', this._handleSetSeenMessage);
		exposeBinding(this, 'menuExpanded', ()=>this.menuExpanded, (value)=>this.menuExpanded = value);
		exposeBinding(this, 'contextInfo', ()=>this.contextInfo);
		exposeBinding(this, 'pm', ()=>this.pm);
		exposeBinding(this, 'hasNotifications', ()=>this.hasNotifications);
		PropertyBindingFactory.standard(this, this._conversationSnapshotsAndFriends.conversationSnapshots, 'hasUnseen', this._hasUnseenChanged);
		this._updateHasNotifications();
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
	get hasNotifications(){
		return this._hasNotifications;
	}
	_setHasNotifications(value){
		if(this._hasNotifications===value)return;
		this._hasNotifications = value;
		this.bindingsHandler.changed('hasNotifications', value);
	}
	get conversationSnapshotsAndFriends(){
		return this._conversationSnapshotsAndFriends;
	}
	get isActive(){
		return this._isActive;
	}
	set isActive(value){
		const oldValue = this._isActive;
		this._isActive = value;
		if(this._disposeUserIsActiveEvent){
			this._disposeUserIsActiveEvent();
		}
		if(value){
			this._disposeUserIsActiveEvent = UserIsActiveWatcher.addEventListener('isActive', this._handleUserIsActiveChanged);
			if(this._pm)this._pm.isActive = UserIsActiveWatcher.isActive;
		}
		else{
			if(oldValue&&!value){
				if(this._pm)this._pm.wasActiveWhenUserClickedPage();
			}
			this._disposeUserIsActiveEvent = null;
			if(this._pm)this._pm.isActive = false;
		}
	}
	removeConveration(conversationId){
		const conversation = this._mapConversationIdToConversation.get(conversationId);
		if(isNullOrUndefined(conversation))return;
		conversation.dispose();
		this._mapConversationIdToConversation.delete(conversationId);
	}
	get pm(){
		return this._pm;
	}
	_setPm(value){
		if(!isNullOrUndefined(this._pm)){
			this._pm.visible = false;
			const oldPmIsActive = this._pm.isActive;
			this._pm.isActive = false;
			if(oldPmIsActive)
				this._pm.wasActiveWhenUserClickedPage();
		}
		this._pm = value;
		value.visible = true;
		if(UserIsActiveWatcher.isActive&&this.isActive){
			this._pm.isActive = true;
		}
		this.bindingsHandler.changed('pm', value);
	}
	get _conversationSnapshots(){
		return this._conversationSnapshotsAndFriends.conversationSnapshots;
	}
	load(){
		this._conversationSnapshotsAndFriends.load()
		.then((didLoad)=>{
			if(didLoad){
				this._updateHasNotifications();
				//this._userNotifications.at =.at = null;
			}
		});
	}
	showPm({otherUserId}){
		let pm = this._pms.filter(p=>p.otherUserId===otherUserId)[0];
		this.menuExpanded = false;
		this._setContextInfo(null);
		if(isNullOrUndefined(pm))
		{	
			pm = new PmConversationViewModel({
				otherUserId, 
				gotConversationId:this._gotConversationId,
				getConversationSnapshot:this._conversationSnapshots.getByConversationId
			});
			this._pms.push(pm);
			this.dispatchEvent({type:'addConversation', conversation:pm});
		}
		this._setPm(pm);
		pm.userProfileSummary.whenLoaded().then(()=>{
			if(this._pm !== pm)return;
			const {username}=pm.userProfileSummary;
			this._setContextInfo({title:username?username:'?', titleExtraInfo:'(DM)'});
		}).catch(console.error);
		this.dispatchEvent({type:'active'});
	}
	_gotConversationId(conversation){
		this._mapConversationIdToConversation.set(conversation.conversationId, conversation);
	}
	_handleMessage(message){
		const {conversationId, sentAt}=message;
		const conversation = this._mapConversationIdToConversation.get(conversationId);
		const hasConversation = !isNullOrUndefined(conversation);
		const newAt = message.userId!==CurrentUserId.get()?this._userNotifications.setNonNullAt(sentAt):null;
		if(hasConversation){
			conversation._handleIncomingMessage(message);
		}
		if(newAt){
			this._updateHasNotifications();
		}
	}
	dispose(){
		this._pms.forEach(p=>p.dispose());
		this._mapConversationIdToConversation.clear();
		this.myBindings?.dispose();
		this.bindingsHandler.dispose();
		this.dispatchEvent({type:'dispose'});
	}
	_handleUserIsActiveChanged({isActive}){
		if(!this._pm)return;
		if(!isActive){
			this._pm.isActive = false;
			return;
		}
		this._pmWasActiveWhenUserClickedPage = null;
		this._pm.isActive = this.isActive;
	}
	_getActivePmConversationId(){
		const pm = this._pm;
		if(!pm||!pm.canSeeNewMessageFromOtherUser)return null;
		return pm.conversationId;
	}
	_hasUnseenChanged(hasUnseen){
		this._updateHasNotifications();
	}
	_considerClearingUserNotifications(){
		if(this._triggeredBySetSeenMessageComingIn||(!this._userNotifications.has)||this._conversationSnapshots.hasUnseen)return;
		const latestConversationSnapshot = this._conversationSnapshotsAndFriends.conversationSnapshots.latest;
		if(isNullOrUndefined(latestConversationSnapshot))return;
		this._userNotifications.clearAt(latestConversationSnapshot.sentAtLatest);
	}
	_updateHasNotifications(){
		if(!this._conversationSnapshots.loadedToEnd){
			this._setHasNotifications(
				this._userNotifications.has
			);				
			return;
		}
		this._considerClearingUserNotifications();
		this._setHasNotifications(
			this._conversationSnapshots.hasUnseen
		);
	}
	_handleSetSeenMessage({conversationId, messageId}){
			this._triggeredBySetSeenMessageComingIn = true;
		try{
			const conversationSnapshot = this._conversationSnapshotsAndFriends.conversationSnapshots.getByConversationId(conversationId);
			conversationSnapshot?.setSeenOnMessage(messageId, true);
		}
		finally{
			this._triggeredBySetSeenMessageComingIn = false;
		}	
		
	}
}