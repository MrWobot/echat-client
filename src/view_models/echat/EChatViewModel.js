import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import RoomsViewModel from './RoomsViewModel';
import AuthenticationViewModel from '../AuthenticationViewModel';
import PmsViewModel from './PmsViewModel';
import WallsViewModel from './WallsViewModel';
import CalendarViewModel from '../calendar/CalendarViewModel';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import CurrentUserId from '../../authentication/CurrentUserId';
import EChatUserAPI from '../../api/EChatUserAPI';
import Constants from '../../constants/Generated';
import UserPopupMenuViewModel from './UserPopupMenuViewModel';
import MainMenuViewModel from './MainMenuViewModel';
import Handles from '../../core/Handles';
import ConversationSnapshotsAndFriendsViewModel from './ConversationSnapshotsAndFriendsViewModel';
import Storage from '../../core/Storage';
import EChatShowing from '../../enums/EChatShowing';
import UsersViewModel from '../users/UsersViewModel';
import NearbyViewModel from './NearbyViewModel';
import EmoticonsMenuViewModel from '../emoticons/EmoticonsMenuViewModel';
import EmoticonsManager from '../../emoticons/EmoticonsManager';
import RoomSearchViewModel from './RoomSearchViewModel';
import UsernameSearchViewModel from './UsernameSearchViewModel';
import HashTagSearchInlineViewModel from './HashTagSearchInlineViewModel';
import MentionsViewModel from './MentionsViewModel';
import HashTagSearchMenuViewModel from './HashTagSearchMenuViewModel';
import MessageMenuViewModel from './MessageMenuViewModel';
import RoomSummarysManager from '../../rooms/RoomSummarysManager';
import UserRoomsManager from '../../rooms/UserRoomsManager';
import RoomsMenuViewModel from './RoomsMenuViewModel';
import EventEditorViewModel from '../calendar/EventEditorViewModel';
import EventsEditorViewModel from '../calendar/EventsEditorViewModel';
import InjectableVideoPlayerViewModel from '../multimedia/InjectableVideoPlayerViewModel';
import AlterAssociateEntryViewModel from '../users/AlterAssociateEntryViewModel';
import RoomInvitesViewModel from './RoomInvitesViewModel';
import AddAdministratorViewModel from './AddAdministratorViewModel';
import MessagesBulkFetcher from '../../echat/MessagesBulkFetcher';
import ReportMenuViewModel from './ReportMenuViewModel';
import UserNotifications from '../../messages/UserNotifications';
import ExpandedImageViewModel from './ExpandedImageViewModel';
import NotificationType from '../../enums/NotificationType';
import UserNotificationsManager from '../../notifications/UserNotificationsManager';
import AdditionalPayloadsOnSignIn from '../../messages/AdditionalPayloadsOnSignIn';
export default class EChatViewModel{
	constructor(){
		this.showRoom = this.showRoom.bind(this);
		this._setIsSignedIn = this._setIsSignedIn.bind(this);
		this._signedIn = this._signedIn.bind(this);
		this._signedOut = this._signedOut.bind(this);
		this._setMenu = this._setMenu.bind(this);
		this._setRooms = this._setRooms.bind(this);
		this._setUsers = this._setUsers.bind(this);
		this._setPms = this._setPms.bind(this);
		this._setWalls = this._setWalls.bind(this);
		this._setCalendar = this._setCalendar.bind(this);
		this._setShowing = this._setShowing.bind(this);
		this._goToMessage = this._goToMessage.bind(this);
		this.getAbstractLocation = this.getAbstractLocation.bind(this);
		this.showDropDownMenu = this.showDropDownMenu.bind(this);
		this.showChat = this.showChat.bind(this);
		this.showMyProfile = this.showMyProfile.bind(this);
		this.showAssociates = this.showAssociates.bind(this);
		this.showPms = this.showPms.bind(this);
		this.showMyWall = this.showMyWall.bind(this);
		this.showCalendar = this.showCalendar.bind(this);
		this.showNearby = this.showNearby.bind(this);
		this.showChatServers = this.showChatServers.bind(this);
		this.leaveServer = this.leaveServer.bind(this);
		this.logOut = this.logOut.bind(this);
		this.dispose = this.dispose.bind(this);
		this._currentUserIdChanged = this._currentUserIdChanged.bind(this);
		this._handleRoomsActive= this._handleRoomsActive.bind(this);
		this._handlePmsActive = this._handlePmsActive.bind(this);
		this._handleWallsActive = this._handleWallsActive.bind(this);
		this._handleUsersActive = this._handleUsersActive.bind(this);
		this._setMostActiveRooms = this._setMostActiveRooms.bind(this);
		this._handleNearbyActive = this._handleNearbyActive.bind(this);
		
		this._busyHandles = new Handles({
			onChange:(value)=>this.bindingsHandler.changed('busy', value)});
		this._authenticationViewModel = new AuthenticationViewModel({
			storage:Storage, 
			api:EChatUserAPI.instance,
			credentialsSetup:Constants.EChatCredentialsSetup,
			signedIn:this._signedIn
		});
		HashTagSearchMenuViewModel.initialize({api:EChatUserAPI.instance, goToMessage:this._goToMessage, showRoom:this.showRoom});
		MessageMenuViewModel.initialize({});
		this._entranceScreenVisible = true;
		AlterAssociateEntryViewModel.initialize({api:EChatUserAPI.instance});
		EmoticonsManager.initialize({api:EChatUserAPI.instance});
		EmoticonsMenuViewModel.initialize({api:EChatUserAPI.instance});
		RoomsMenuViewModel.initialize({api:EChatUserAPI.instance, goToMessage:this._goToMessage, showRoom:this.showRoom});
		UserRoomsManager.initialize({api:EChatUserAPI.instance});
		RoomInvitesViewModel.initialize({api:EChatUserAPI.instance, showRoom:this.showRoom});
		RoomSummarysManager.initialize({api:EChatUserAPI.instance, 
			clickedRoom:this.showRoom});
		MessagesBulkFetcher.initialize({api:EChatUserAPI.instance});
		EventsEditorViewModel.initialize({api:EChatUserAPI.instance});
		EventEditorViewModel.initialize({api:EChatUserAPI.instance});
		ExpandedImageViewModel.initialize({});
		InjectableVideoPlayerViewModel.initialize({});
		exposeBinding(this, 'entranceScreenVisible', ()=>this.entranceScreenVisible);
		exposeBinding(this, 'rooms', ()=>this.rooms);
		exposeBinding(this, 'nearby', ()=>this.nearby);
		exposeBinding(this, 'showing', ()=>this.showing);
		exposeBinding(this, 'menu', ()=>this.menu);
		exposeBinding(this, 'pms', ()=>this.pms);
		exposeBinding(this, 'walls', ()=>this.walls);
		exposeBinding(this, 'calendar', ()=>this.calendar);
		exposeBinding(this, 'users', ()=>this.users);
		exposeBinding(this, 'mostActiveRooms', ()=>this.mostActiveRooms);
		exposeBinding(this, 'busy', ()=>this.busy);
		exposeBinding(this, 'isSignedIn', ()=>this.isSignedIn);
		PropertyBindingFactory.standard(this, CurrentUserId, 'value', this._currentUserIdChanged);
	}
	get busy(){
		return this._busyHandles.taken;
	}
	get menu(){
		return this._menu;	
	}
	get isSignedIn(){
		return this._isSignedIn;
	}
	_setIsSignedIn(value){
		if(this._isSignedIn===value)return;
		this._isSignedIn = value;
		this.bindingsHandler.changed('isSignedIn', value);
	}
	get showing(){
		return this._showing;
	}
	/*
	get roomsMenuVisible(){
		return this._roomsMenuVisible;
	}
	set roomsMenuVisible(value){
		if(this._roomsMenuVisible===value)return;
		this._roomsMenuVisible = value;
		this.updateMostActiveRooms();
		this.bindingsHandler.changed('roomsMenuVisible', value);
	}*/
	get mostActiveRooms(){
		return this._mostActiveRooms;
	}
	_setMostActiveRooms(value){
		if(this._mostActiveRooms===value)return;
		this._mostActiveRooms = value;
		this.bindingsHandler.changed('mostActiveRooms', value);
	}
	showChat(){
		if(this._showing===EChatShowing.Rooms){
			this.showChatServers();
			return;
		}
		this._setShowing(EChatShowing.Rooms);
	}
	showInvites(){
		RoomInvitesViewModel.instance.show();
	}
	showChatServers(){
		RoomsMenuViewModel.instance.show();
	}
	showDropDownMenu(){
		this.menuVisible = true;
	}
	showPms(){
		this._setShowing(EChatShowing.Pms);
	}
	showMyWall(){
		this._setShowing(EChatShowing.Walls);
		this._walls.showWall({userId:CurrentUserId.get()});
	}
	showCalendar(){
		this._setShowing(EChatShowing.Calendar);
	}
	showNearby(){
		this._nearby = this.nearby;
		this._setShowing(EChatShowing.Nearby);
	}
	/*
	updateMostActiveRooms(){
		return EChatUserAPI.instance.getMostActiveRooms()
			.then(({mostActiveRooms})=>this._setMostActiveRooms(mostActiveRooms));
	}*/
	_setShowing(value){
		if(this._showing ===value)
			return;
		this._showing = value;
		this.bindingsHandler.changed('showing', value);
		let viewModel;
		let pmsIsActive = false;
		switch(value){
			case EChatShowing.Pms:
				viewModel = this._pms;
				this._pms.load();
				pmsIsActive = true;
				break;
			case EChatShowing.Users:
				viewModel = this._users;
				//this._pms.load();
				break;
			case EChatShowing.Nearby:
				viewModel = this._nearby;
				this.nearby.load();
				break;
			case EChatShowing.Rooms:
				viewModel = this._rooms;
				break;
			case EChatShowing.Walls:
				viewModel = this._walls;
				break;
			case EChatShowing.Calendar:
				viewModel = this._calendar;
				break;
		}
		this._pms.isActive = pmsIsActive;
		this._propertyBindingSpecificMenuVisible?.dispose();
		if(viewModel){
			this._propertyBindingSpecificMenuVisible = PropertyBindingFactory.standard(
				this, viewModel, 'menuExpanded', (value)=>{
					this._menu.specificMenuVisible = value;
				});
		}
		else{
			this._propertyBindingSpecificMenuVisible = null;
		}
	}
	get rooms(){
		return this._rooms;
	}
	_setRooms(value){
		if(this._rooms===value)return;
		if(!isNullOrUndefined(this._rooms)){
			this._rooms.dispose();
			this._rooms.removeEventListener('active', this._handleRoomsActive);
		}
		this._rooms = value;
		if(!isNullOrUndefined(value)){
			value.addEventListener('active', this._handleRoomsActive);
		}
		this.bindingsHandler.changed('rooms', value);
	}
	_setMenu(value){
		if(this._menu===value)return;
		this._menu?.dispose();
		this._menu = value;
		this.bindingsHandler.changed('menu', value);
	}
	_setUsers(value){
		if(this._users===value)return;
		this._users = value;
		this.bindingsHandler.changed('users', value);
	}
	get nearby(){
		if(isNullOrUndefined(this._nearby))
		{
			if(!isNullOrUndefined(CurrentUserId.get()))
				this._setNearby(new NearbyViewModel({api:EChatUserAPI.instance, getAbstractLocation:this.getAbstractLocation}));
		}
		return this._nearby;
	}
	_setNearby(value){
		if(this._nearby===value)return;
		if(!isNullOrUndefined(this._nearby)){
			this._nearby.dispose();
			this._nearby.removeEventListener('active', this._handleNearbyActive);
		}
		this._nearby = value;
		if(!isNullOrUndefined(value)){
			value.addEventListener('active', this._handleNearbyActive);
		}
		this.bindingsHandler.changed('nearby', value);
	}
	get pms(){
		return this._pms;
	}
	_setPms(value){
		if(this._pms===value)return;
		if(!isNullOrUndefined(this._pms)){
			this._pms.dispose();
			this._pms.removeEventListener('active', this._handlePmsActive);
		}
		this._pms = value;
		if(!isNullOrUndefined(value)){
			value.addEventListener('active', this._handlePmsActive);
		}
		this.bindingsHandler.changed('pms', value);
	}
	get walls(){
		return this._walls;
	}
	_setWalls(value){
		if(this._walls===value)return;
		if(!isNullOrUndefined(this._walls)){
			this._walls.dispose();
			this._walls.removeEventListener('active', this._handleWallsActive);
		}
		this._walls = value;
		if(!isNullOrUndefined(value)){
			value.addEventListener('active', this._handleWallsActive);
		}
		this.bindingsHandler.changed('walls', value);
	}
	get calendar(){
		return this._calendar;
	}
	_setCalendar(value){
		if(this._calendar===value)return;
		if(!isNullOrUndefined(this._calendar)){
			this._calendar.dispose();
			this._calendar.removeEventListener('active', this._handleCalendarActive);
		}
		this._calendar = value;
		if(!isNullOrUndefined(value)){
			value.addEventListener('active', this._handleCalendarActive);
		}
		this.bindingsHandler.changed('calendar', value);
	}
	get users(){
		return this._users;
	}
	_handleUsersInstanceChanged(value){
		if(this._currentUsers)
			this._currentUsers.removeEventListener('active', this._handleUsersActive);
		if(!isNullOrUndefined(value)){
			this._currentUsers = value;
			value.addEventListener('active', this._handleUsersActive);
		}
		this.bindingsHandler.changed('users', value);
	}
	get calendar(){
		return this._calendar;
	}
	_setCalendar(value){
		if(this._calendar===value)return;
		if(!isNullOrUndefined(this._calendar)){
			this._calendar.dispose();
			this._calendar.removeEventListener('active', this._handleCalendarActive);
		}
		this._calendar = value;
		if(!isNullOrUndefined(value)){
			value.addEventListener('active', this._handleCalendarActive);
		}
		this.bindingsHandler.changed('calendar', value);
	}
	getAbstractLocation(){
		if(isNullOrUndefined(this._users))
			return Promise.resolve(null);
		const myUserProfile = this._users.loadMyProfile();
		return myUserProfile.load().then(p=>p.location).catch(p=>p.location);
	}
	showRoom(conversationId){
		console.log('SHOW ROOM CALLED');
		console.log(new Error().stack);
		return this._rooms.showRoom(conversationId);
	}
	get entranceScreenVisible(){
		return this._entranceScreenVisible;
	}
	_setEntranceScreenVisible(value){
		if(value===this._entranceScreenVisible)return;
		this._entranceScreenVisible = value;
		this.bindingsHandler.changed('entranceScreenVisible', value);
	}
	get authentication(){
		return this._authenticationViewModel;
	}
	showMyProfile(){
		this._users?.showMyProfile()
	}
	showAssociates(){
		this._users?.showAssociatesEditor();
	}
	leaveServer(){
		this.rooms?.leaveCurrent();
	}
	logOut(){
		Storage.setItem('token', null);
		const handleBusy = this._busyHandles.take();
		EChatUserAPI.instance.logOut().then(()=>{
			handleBusy.dispose();
			CurrentUserId.set(null);
		}).catch(err=>{
			handleBusy.dispose();
		});
	}
	dispose(){
		this.bindingsHandler.dispose();
	}
	_currentUserIdChanged(value){
		const had = this._hadCurrentUserId;
		var has = !isNullOrUndefined(value);
		this._setEntranceScreenVisible(!has);
		if(!has){			
			if(had){
				this._hadCurrentUserId=false;
				this._signedOut();
			}
			return;
		}
		this._hadCurrentUserId = true;
		//this._signedIn();
	}
	_signedIn({userId, additionalPayload}){
		if(!isNullOrUndefined(additionalPayload)){
			additionalPayload = AdditionalPayloadsOnSignIn.fromJSON(additionalPayload);
		}
		console.log('additional paylaods is: ');
		console.log(additionalPayload);
		const {userNotifications, allAssociateEntries}= additionalPayload||{};
		const api = EChatUserAPI.instance;
		UserNotificationsManager.initialize({api, userNotifications});
		this._setIsSignedIn(true);
		UsersViewModel.initialize({logOut:this.logOut, api, allAssociateEntries});
		UsersViewModel.instance.addEventListener('active', this._handleUsersActive);
		UserPopupMenuViewModel.initialize({users:UsersViewModel.instance, api:EChatUserAPI.instance});
		MentionsViewModel.initialize({api, goToMessage:this._goToMessage
		});
		const pmsViewModel= PmsViewModel.initialize({});
		this._setMenu(new MainMenuViewModel({
			echatViewModel:this,
			usersViewModel:UsersViewModel.instance,
			mentionsViewModel:MentionsViewModel.instance,
			pmsViewModel
		}));
		this._setUsers(UsersViewModel.instance);
		RoomSearchViewModel.initialize({api:EChatUserAPI.instance});
		UsernameSearchViewModel.initialize({api:EChatUserAPI.instance});
		HashTagSearchInlineViewModel.initialize({api:EChatUserAPI.instance});
		ReportMenuViewModel.initialize({api:EChatUserAPI.instance});
		AddAdministratorViewModel.initialize({});
		this._setRooms(new RoomsViewModel({}));
		this._setPms(pmsViewModel);
		this._setWalls(new WallsViewModel({}));
		this._setCalendar(new CalendarViewModel({}));
		UserRoomsManager.instance.getDefaultRoomConversationId().then((conversationId)=>{
			this.showRoom(conversationId);
		}).catch(console.error);
		this._setShowing(EChatShowing.Rooms);
	}
	_signedOut(){
		this._setIsSignedIn(false);	
		MessageMenuViewModel.instance.hide();
		UserPopupMenuViewModel.dispose();
		RoomSearchViewModel.dispose();
		UsernameSearchViewModel.dispose();
		HashTagSearchInlineViewModel.dispose();
		ReportMenuViewModel.dispose();
		PmsViewModel.dispose();
		MentionsViewModel.dispose();
		UserNotificationsManager.dispose();
		this._setUsers(null);
		this._setCalendar(null);
		this._setWalls(null);
		this._setPms(null);
		this._setRooms(null);
		UsersViewModel.instance.removeEventListener('active', this._handleUsersActive);
		UsersViewModel.dispose();
		AddAdministratorViewModel.dispose();
		this._setNearby(null);
		this._setMenu(null);
	}
	_handleNearbyActive(){
		this._setShowing(EChatShowing.Nearby);
	}
	_handleRoomsActive(){
		this._setShowing(EChatShowing.Rooms);
	}
	_handlePmsActive(){
		this._setShowing(EChatShowing.Pms);
	}
	_handleWallsActive(){
		this._setShowing(EChatShowing.Walls);
	}
	_handleCalendarActive(){
		this._setShowing(EChatShowing.Calendar);
	}
	_handleUsersActive(){
		this._setShowing(EChatShowing.Users);
	}
	_goToMessage(p){
		console.log('GO TO MESSAGE CALLED');
		console.log(p);
		this._rooms.goToMessage(p);
	}
}