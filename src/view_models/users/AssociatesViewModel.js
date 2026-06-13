import enableAcceptBindings from '../../mvvm/enableAcceptBindings';
import eventEnable from '../../core/eventEnable';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import CurrentUserId from '../../authentication/CurrentUserId';
import Handles from '../../core/Handles';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import AssociateEntryType from '../../enums/AssociateEntryType';
import FlagToArray from '../../converters/FlagToArray';
import AssociateType from '../../enums/AssociateType';
import AddAssociatesByUsernameViewModel from './AddAssociatesByUsernameViewModel';
import AssociateEntryViewModel from './AssociateEntryViewModel';
import ReceivedRequestViewModel from './ReceivedRequestViewModel';
import SentRequestViewModel from './SentRequestViewModel';
import AssociatesOperation from '../../enums/AssociatesOperation';
import FriendshipStatus from '../../enums/FriendshipStatus';
import NotificationType from '../../enums/NotificationType';
import UserNotificationsManager from '../../notifications/UserNotificationsManager';
export default class AssociatesViewModel{
	constructor({api, showAssociatesEditor, showMyProfile, loadUserProfile,
			allAssociateEntries}){
		this._api = api;
		this._showAssociatesEditor = showAssociatesEditor;
		this._showMyProfile = showMyProfile;
		eventEnable(this);
		enableAcceptBindings(this);
		const disposes = (this._disposes = []);
		this.dispose = this.dispose.bind(this);
		this.hide = this.hide.bind(this);
		this.show = this.show.bind(this);
		this._setReceivedRequests = this._setReceivedRequests.bind(this);
		this._setSentRequests = this._setSentRequests.bind(this);
		this._setMyAssociates = this._setMyAssociates.bind(this);
		this._getReceivedRequestsFromServer = this._getReceivedRequestsFromServer.bind(this);
		this._getSentRequestsFromServer = this._getSentRequestsFromServer.bind(this);
		this._getMyAssociatesFromServer = this._getMyAssociatesFromServer.bind(this);
		this._getAllAssociateEntries = this._getAllAssociateEntries.bind(this);
		this._setAssociateEntryTypeVisible = this._setAssociateEntryTypeVisible.bind(this);
		this.clickedAddAssociate = this.clickedAddAssociate.bind(this);
		this.showReceivedAssociateRequests = this.showReceivedAssociateRequests.bind(this);
		this.clickedMyAssociates = this.clickedMyAssociates.bind(this);
		this.cickedBackFromAssociateEntries = this.cickedBackFromAssociateEntries.bind(this);
		this.showSentAssociateRequests = this.showSentAssociateRequests.bind(this);
		this._dipatchShowing = this._dipatchShowing.bind(this);
		this.clickedMyProfile = this.clickedMyProfile.bind(this);
		this._removeFromReceivedRequests = this._removeFromReceivedRequests.bind(this);
		this._removeFromSentRequests = this._removeFromSentRequests.bind(this);
		this._removeFromMyAssociates = this._removeFromMyAssociates.bind(this);
		this._handleAssociateUpdate = this._handleAssociateUpdate.bind(this);
		this._updateHasReceivedRequests = this._updateHasReceivedRequests.bind(this);
		this._setHasReceivedRequests = this._setHasReceivedRequests.bind(this);
		this.getFriendshipStatus = this.getFriendshipStatus.bind(this);
		this._remove = this._remove.bind(this);
		this._dispatchAddAssociateEnterEmailOrPhoneNumber = this._dispatchAddAssociateEnterEmailOrPhoneNumber.bind(this);
		this._websocketReconnected = this._websocketReconnected.bind(this);
		this._websocketClosed = this._websocketClosed.bind(this);
		this._setAllAssociateEntries = this._setAllAssociateEntries.bind(this);
		this._mapUserIdToAssociate = new Map();
		this._userProfile = null;
		this._associateEntryTypeVisible=null;
		this._hasReceivedRequests = false;
		this._addAssociatesBusyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('addAssociatesBusy', value)});
		this._receivedRequestsBusyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('receivedRequestsBusy', value)});
		this._sentRequestsBusyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('sentRequestsBusy', value)});
		this._myAssociatesBusyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('myAssociatesBusy', value)});
		this._setAllAssociateEntries(allAssociateEntries);
		exposeBinding(this, 'receivedRequests', ()=>this.receivedRequests);
		exposeBinding(this, 'myAssociates', ()=>this.myAssociates);
		exposeBinding(this, 'hasMyAssociates', ()=>this.hasMyAssociates);
		exposeBinding(this, 'sentRequests', ()=>this.sentRequests);
		exposeBinding(this, 'hasSentRequests', ()=>this.hasSentRequests);
		exposeBinding(this, 'addAssociatesBusy', ()=>this.addAssociatesBusy);
		exposeBinding(this, 'associateEntryTypeVisible', ()=>this.associateEntryTypeVisible);
		exposeBinding(this, 'associateTypes', ()=>this.associateTypes);
		exposeBinding(this, 'addAssociateSelectedAssociateTypes', ()=>this.addAssociateSelectedAssociateTypes, (value)=>this.addAssociateSelectedAssociateTypes=value);
		exposeBinding(this, 'hasReceivedRequests', ()=>this.hasReceivedRequests);
		exposeMethod(this, 'clickedMyProfile', this.clickedMyProfile);
		exposeMethod(this, 'clickedAddAssociate', this.clickedAddAssociate);
		exposeMethod(this, 'showReceivedAssociateRequests', this.showReceivedAssociateRequests);
		exposeMethod(this, 'showSentAssociateRequests', this.showSentAssociateRequests);
		exposeMethod(this, 'cickedBackFromAssociateEntries', this.cickedBackFromAssociateEntries);
		exposeMethod(this, 'clickedSendInvite', this.clickedSendInvite);
		exposeMethod(this, 'clickedMyAssociates', this.clickedMyAssociates);
		this._setAssociateEntryTypeVisible(AssociateEntryType.MyAssociates);
		disposes.push(api.addEventListener('associateUpdate', this._handleAssociateUpdate));
		//this._getMyAssociatesFromServer();
		//this._getSentRequestsFromServer();
		//this._getReceivedRequestsFromServer();//TODO make so does all in single request for efficiency
		/*this._userNotifications = UserNotificationsManager.instance.getHandle({
			notificationType:NotificationType.AssociateRequests
		});*/
		//disposes.push(this._userNotifications.addEventListener('changed', this._updateHasReceivedRequests));
		api.addEventListener('reconnected', this._websocketReconnected);
		api.addEventListener('closed', this._websocketClosed);
	}
	_setAllAssociateEntries({receivedRequests, sentRequests, myAssociates}){
		this._setReceivedRequests(isNullOrUndefined(receivedRequests?.entries)
			?[]
			:receivedRequests.entries.map(e=>new ReceivedRequestViewModel({
					api:this._api, 
					associateRequest:e.associateRequest,
					userProfileSummary:e.userProfileSummary,
					loadUserProfile:this._loadUserProfile,
					remove:this._removeFromReceivedRequests
				}))
		);
		this._setSentRequests(isNullOrUndefined(sentRequests?.entries)
			?[]
			:sentRequests.entries.map(e=>new SentRequestViewModel({
					api:this._api, 
					associateRequest:e.associateRequest, 
					userProfileSummary:e.userProfileSummary,
					loadUserProfile:this._loadUserProfile,
					remove:this._removeFromSentRequests
				}))
		);
		this._setMyAssociates(isNullOrUndefined(myAssociates)
			?[]
			:myAssociates.map(u=>new AssociateEntryViewModel({
				api:this._api,
				userProfileSummary:u,
				loadUserProfile:this._loadUserProfile,
				remove:this._removeFromMyAssociates
			}))
		);
		this._mapUserIdToAssociate.clear();
		this._myAssociates?.forEach(a=>this._mapUserIdToAssociate.set(a.userId, a));
	}
	getFriendshipStatus(userId){
		let friendshipStatus = FriendshipStatus.None;
		if(this._mapUserIdToAssociate.has(userId)){
			friendshipStatus |=FriendshipStatus.Friends;
		}
		if(this._sentRequests?.find(u=>u.userId===userId)){
			friendshipStatus |=FriendshipStatus.PendingSent;
		}
		if(this._receivedRequests?.find(u=>u.userId===userId)){
			friendshipStatus |=FriendshipStatus.PendingReceived;
		}
		return friendshipStatus;
	}
	get addAssociateSelectedAssociateTypes(){
		return this._addAssociateSelectedAssociateTypes;
	}
	set addAssociateSelectedAssociateTypes(value){
		if(this._addAssociateSelectedAssociateTypes===value)return;
		this._addAssociateSelectedAssociateTypes = value;
		this.bindingsHandler.changed('addAssociateSelectedAssociateTypes', value);
	}
	hide(){
	}
	show(){
		this._dipatchShowing();
		if((isNullOrUndefined(this.myAssociates)||this.myAssociates.length<1)
			&&(!isNullOrUndefined(this.receivedRequests)&&this.receivedRequests.length>0)){
			this._setAssociateEntryTypeVisible(AssociateEntryType.ReceivedRequest);
		}
	}
	get addAssociatesByUsername(){
		if(isNullOrUndefined(this._addAssociatesByUsername)){
			this._addAssociatesByUsername = new AddAssociatesByUsernameViewModel({api:this._api});
		}
		return this._addAssociatesByUsername;
	}
	get inviteEmail(){
		return this._inviteEmail;
	}
	set inviteEmail(value){
		if(this._inviteEmail===value)return;
		this._inviteEmail = value;
		this.bindingsHandler.changed('inviteEmail', value);
	}
	get invitePhoneNumber(){
		return this._invitePhoneNumber;
	}
	set invitePhoneNumber(value){
		if(this._invitePhoneNumber===value)return;
		this._invitePhoneNumber = value;
		this.bindingsHandler.changed('invitePhoneNumber', value);
	}
	get associateEntryTypeVisible(){
		return this._associateEntryTypeVisible;
	}
	_setAssociateEntryTypeVisible(value){
		if(value===this._associateEntryTypeVisible)return;
		this._associateEntryTypeVisible=value;
		this.bindingsHandler.changed('associateEntryTypeVisible', value);
		switch(value){
			case AssociateEntryType.ReceivedRequest:
				//this._getReceivedRequestsFromServer();
				break;
			case AssociateEntryType.SentRequest:
				//this._getSentRequestsFromServer();
				break;
			case AssociateEntryType.MyAssociates:
				//this._getMyAssociatesFromServer();
				break;
			case AssociateEntryType.AddAssociate:
				break;
		}
	}
	_remove(entry, entries){
		return entries?.filter(e=>e!==entry);
	}
	_removeFromReceivedRequests(entry){
		this._setReceivedRequests(this._remove(entry, this._receivedRequests));
	}
	_removeFromSentRequests(entry){
		this._setSentRequests(this._remove(entry, this._sentRequests));
	}
	_removeFromMyAssociates(entry){
		this._setMyAssociates(this._remove(entry, this._myAssociates));
	}
	_getAllAssociateEntries(){
		const handles = [this._receivedRequestsBusyHandles.take(),
			this._sentRequestsBusyHandles.take(),
			this._myAssociatesBusyHandles.take()
		];
		const disposeHandles =()=> handles.forEach(h=>h.dispose());
		this._api.getAllAssociateEntries().then(res=>{
			this._setAllAssociateEntries(res);
			this._loadedReceivedRequests = true;
			disposeHandles();
		}).catch(err=>{
			console.error(err);
			disposeHandles();
		});
	}
	_getReceivedRequestsFromServer(){
		const handle = this._receivedRequestsBusyHandles.take();
		this._api.getMyReceivedRequests().then(({entries})=>{
			this._setReceivedRequests(entries?.map(e=>new ReceivedRequestViewModel({
					api:this._api, 
					associateRequest:e.associateRequest,
					userProfileSummary:e.userProfileSummary,
					loadUserProfile:this._loadUserProfile,
					remove:this._removeFromReceivedRequests
				})));
			this._loadedReceivedRequests = true;
			handle.dispose();
		}).catch(err=>{
			console.error(err);
			handle.dispose();
		});
	}
	_getSentRequestsFromServer(){
		const handle = this._sentRequestsBusyHandles.take();
		this._api.getMySentRequests().then(({entries})=>{
			this._setSentRequests(entries?.map(e=>new SentRequestViewModel({
				api:this._api, 
				associateRequest:e.associateRequest, 
				userProfileSummary:e.userProfileSummary,
				loadUserProfile:this._loadUserProfile,
				remove:this._removeFromSentRequests
			})));
			handle.dispose();
		}).catch(err=>{
			console.error(err);
			handle.dispose();
		});
	}
	_getMyAssociatesFromServer(){
		const handle = this._myAssociatesBusyHandles.take();
		this._api.getMyAssociatesProfileSummaries().then(({userProfileSummarys})=>{
			this._setMyAssociates(userProfileSummarys?.map(u=>new AssociateEntryViewModel({
				api:this._api,
				userProfileSummary:u,
				loadUserProfile:this._loadUserProfile,
				remove:this._removeFromMyAssociates
			})));
			this._mapUserIdToAssociate.clear();
			this._myAssociates?.forEach(a=>this._mapUserIdToAssociate.set(a.userId, a));
			handle.dispose();
		}).catch(err=>{
			console.error(err);
			handle.dispose();
		});
	}
	get receivedRequests(){
		return this._receivedRequests;
	}
	get hasReceivedRequests(){
		return !isNullOrUndefined(this._receivedRequests)&&this._receivedRequests.length>0;
	}
	_setReceivedRequests(value){
		this._receivedRequests = value;
		this.bindingsHandler.changed('receivedRequests', value);
		this._updateHasReceivedRequests();
	}
	get hasReceivedRequests(){
		return this._hasReceivedRequests;
	}
	_setHasReceivedRequests(value){
		if(this._hasReceivedRequests===value)
			return;
		this._hasReceivedRequests = value;
		this.bindingsHandler.changed('hasReceivedRequests', value);
	}
	_updateHasReceivedRequests(){/*
		if(!this._loadedReceivedRequests){
			this._setHasReceivedRequests(this._userNotifications.has);
			return;
		}*/
		const hasReceivedRequests = (!isNullOrUndefined(this._receivedRequests))&&(this._receivedRequests.length>0);
		this._setHasReceivedRequests(hasReceivedRequests);
	}
	get sentRequests(){
		return this._sentRequests;
	}
	get hasSentRequests(){
		return !isNullOrUndefined(this._sentRequests)&&this._sentRequests.length>0;
	}
	_setSentRequests(value){
		this._sentRequests= value;
		this.bindingsHandler.changed('sentRequests', value);
		this.bindingsHandler.changed('hasSentRequests', this.hasSentRequests);
	}
	get myAssociates(){
		return this._myAssociates;
	}
	get associateTypes(){
		return AssociateType.textValueObjs;
	}
	_setMyAssociates(value){
		this._myAssociates= value;
		this.bindingsHandler.changed('myAssociates', value);
	}
	editAssociateTypeOnAssociate(){
		
	}
	clickedMyProfile(){
		this._showMyProfile();
	}
	clickedAddAssociate(){
		this._showAssociatesEditor();
		this._setAssociateEntryTypeVisible(AssociateEntryType.AddAssociate);
	}
	showReceivedAssociateRequests(){
		this._showAssociatesEditor();
		this._setAssociateEntryTypeVisible(AssociateEntryType.ReceivedRequest);
	}
	clickedMyAssociates(){
		this._showAssociatesEditor(); 
		this._setAssociateEntryTypeVisible(AssociateEntryType.MyAssociates);
	}
	showSentAssociateRequests(){
		this._showAssociatesEditor();
		this._setAssociateEntryTypeVisible(AssociateEntryType.SentRequest);
	}
	cickedBackFromAssociateEntries(){
		this._setAssociateEntryTypeVisible(null);
	}
	_dispatchAddAssociateEnterEmailOrPhoneNumber(){
		this.dispatchEvent({type:'addAssociateEnterEmailOrPhoneNumber'});
	}
	_dipatchShowing(){
		console.log('dispatching showing');
		this.dispatchEvent({type:'showing'});
	}
	_handleAssociateUpdate(params){
		const {operation, actingUserId, otherUserId, associateType,
			actingAssociateRequestUserProfileSummary,
			otherUserAssociateRequestUserProfileSummary,
			actingUserProfileSummary,
			otherUserProfileSummary
		} = params;
		const A = AssociatesOperation;
		const isMeActing = actingUserId===CurrentUserId.get();
		const userId = isMeActing?otherUserId:actingUserId;
		switch(operation){
			case A.Alter:
				break;
			case A.Cancel:
				if(isMeActing)
				{
					this._setSentRequests(this._sentRequests?.filter(r=>r.userId!==otherUserId));
				}
				else
				{
					this._setReceivedRequests(this._receivedRequests?.filter(r=>r.userId!==actingUserId));
				}
				return;
			case A.Counter:
				
				if(isMeActing)
				{
					this._setReceivedRequests(this._receivedRequests?.filter(r=>r.userId!==otherUserId));
				}
				else
				{
					this._setSentRequests(this._sentRequests?.filter(r=>r.userId!==actingUserId));
				}
				//this._setReceivedRequests(this._receivedRequests.filter(r=>r.userId!==userId))
				return;
			case A.Downgrade:
				let found = false;
				let userId = isMeActing?otherUserId:actingUserId;
				this._myAssociates?.filter(m=>m.userId===userId).forEach(m=>{
					found = true;
					m.handleDowngrade(associateType);
				});
				if(found)
					this._setMyAssociates(this._myAssociates);
				return;
			case A.Reject:
				if(isMeActing){
					this._setReceivedRequests(this._receivedRequests?.filter(r=>r.userId!==otherUserId));
				}
				else{
					this._setSentRequests(this._sentRequests?.filter(r=>r.userId!==actingUserId));
				}
				return;
			case A.Remove:
				if(isMeActing){
					this._setMyAssociates(this._myAssociates?.filter(r=>r.userId!==otherUserId));
					this._mapUserIdToAssociate.delete(otherUserId);
				}
				else{
					this._setMyAssociates(this._myAssociates?.filter(r=>r.userId!==actingUserId));
					this._mapUserIdToAssociate.delete(actingUserId);
				}
				return;
			case A.Request:
				if(isMeActing){
					const {userProfileSummary, associateRequest} =otherUserAssociateRequestUserProfileSummary;
					this._sentRequests?.filter(s=>s.userId===otherUserId)?.forEach(s=>s.dispose());
					let sentRequests = this._sentRequests;
					if(!sentRequests)sentRequests=[];
					sentRequests.push(new SentRequestViewModel({
						associateRequest, 
						userProfileSummary,
						api:this._api, 
						loadUserProfile:this._loadUserProfile,
						remove:this._removeFromSentRequests
					}));
					this._setSentRequests(sentRequests);
					return;
				}
				const {userProfileSummary, associateRequest} =actingAssociateRequestUserProfileSummary;
				this._receivedRequests?.filter(s=>s.userId===actingUserId)?.forEach(r=>r.dispose());
				let receivedRequests = this._receivedRequests;
				if(!receivedRequests)receivedRequests=[];
				receivedRequests.push(new ReceivedRequestViewModel({
					associateRequest, 
					userProfileSummary,
					api:this._api, 
					loadUserProfile:this._loadUserProfile,
					remove:this._removeFromReceivedRequests
				}));
				this._setReceivedRequests(receivedRequests);
				return;
			case A.Accept:
				if(isMeActing){
					this._setReceivedRequests(this._receivedRequests?.filter(r=>r.userId!==otherUserId));
					this._myAssociates?.filter(s=>s.userId===otherUserId)?.forEach(m=>m.dispose());
					let myAssociates = this._myAssociates;
					if(!myAssociates)myAssociates = [];
					const entry = new AssociateEntryViewModel({
						api:this._api,
						userProfileSummary:otherUserProfileSummary,
						loadUserProfile:this._loadUserProfile,
						remove:this._removeFromMyAssociates
					});
					myAssociates.push(entry);
					this._mapUserIdToAssociate.set(otherUserId, entry);
					this._setMyAssociates(myAssociates);
					return;
				}
				this._setSentRequests(this._sentRequests?.filter(r=>r.userId!==actingUserId));
				this._myAssociates?.filter(s=>s.userId===actingUserId)?.forEach(m=>m.dispose());
				let myAssociates = this._myAssociates;
				if(!myAssociates)myAssociates = [];
				const entry = new AssociateEntryViewModel({
					api:this._api,
					userProfileSummary:actingUserProfileSummary,
					loadUserProfile:this._loadUserProfile,
					remove:this._removeFromMyAssociates
				});
				myAssociates.push(entry);
				this._mapUserIdToAssociate.set(actingUserId, entry);
				this._setMyAssociates(myAssociates);
				return;
		}
	}
	dispose(){
		this.bindingsHandler.dispose();
		this.myBindings.dispose();
	}
	_websocketReconnected(){
		console.log('websocket reconnected');
		this._getAllAssociateEntries();
	}
	_websocketClosed(){
		console.log('websocket closed');
	}
}